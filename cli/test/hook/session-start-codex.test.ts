import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { cp } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { gitBashTmpPath, repairGitBashTmp } from '../../bin/git-bash-tmp.js';
import { codexSessionStartOutput, harnessOf, runCodexSessionStart, sessionMarkerPath } from '../../bin/session-start.js';

vi.mock('../../bin/git-bash-tmp.js', async (original) => ({
  ...(await original<typeof import('../../bin/git-bash-tmp.js')>()),
  gitBashTmpPath: vi.fn(() => ''),
  repairGitBashTmp: vi.fn(() => ''),
}));

const fixtures = fileURLToPath(new URL('../fixtures/hook/', import.meta.url));
const sdd = fileURLToPath(new URL('../../bin/sdd.js', import.meta.url));
const dist = fileURLToPath(new URL('../../../dist', import.meta.url));
const pluginRoot = join(fixtures, 'plugin');
const project = (name: string): string => join(fixtures, 'projects', name);
const NODE = '26.10.0';
const CODEX_CONTEXT_CHARS = 7500;
const DISPATCH = [
  'Los despachos de subagentes de las skills y de los planes están escritos para Claude Code. Al escribir un plan, déjalos así, aunque la plantilla pida «effort: no disponible». Al lanzarlos en Codex, traduce cada uno con esta tabla; manda sobre lo que diga la skill, también si no encuentras el tipo de agente:',
  '',
  '| El kit dice | En `spawn_agent` |',
  '| --- | --- |',
  '| `sdd-kit:effort-<nivel>` | sin tipo de agente, con `reasoning_effort: <nivel>` |',
  '| `general-purpose` | sin tipo de agente |',
  '| `opus`, `sonnet`, `haiku` o `fable` | sin modelo: hereda el de la sesión |',
].join('\n');
const temps: string[] = [];

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
  temps.splice(0).forEach((dir) => rmSync(dir, { recursive: true, force: true }));
});

function tempDir(): string {
  const dir = mkdtempSync(join(tmpdir(), 'hook-codex-'));
  temps.push(dir);
  return dir;
}

function projectAt(version: string): string {
  const root = tempDir();
  mkdirSync(join(root, '.docs', 'sdd'), { recursive: true });
  writeFileSync(join(root, '.docs', 'sdd', 'sdd-kit.json'), JSON.stringify({ version }));
  return root;
}

function cliText(root: string): string {
  const path = resolve(root).replaceAll('\\', '/');
  return `La CLI del kit se lanza con \`node "${path}/cli/bin/sdd.js" <verbo>\`: donde una skill escriba \`\${CLAUDE_PLUGIN_ROOT}\`, pon \`${path}\`.`;
}

const context = (output: string): string => JSON.parse(output).hookSpecificOutput.additionalContext;

function run(root: string, input: string): { code: number; output: string } {
  const write = vi.spyOn(process.stdout, 'write').mockReturnValue(true);
  const code = runCodexSessionStart(root, () => input);
  const output = write.mock.calls.map(([chunk]) => String(chunk)).join('');
  write.mockRestore();
  return { code, output };
}

describe('sdd hook session-start --harness codex', () => {
  it('injects the project of cwd, in order', () => {
    vi.stubEnv('CLAUDE_PROJECT_DIR', project('up-to-date'));
    const { code, output } = run(pluginRoot, JSON.stringify({ hook_event_name: 'SessionStart', source: 'startup', cwd: project('pending-migration') }));
    expect(code).toBe(0);
    expect(Object.keys(JSON.parse(output))).toEqual(['systemMessage', 'hookSpecificOutput']);
    expect(JSON.parse(output).hookSpecificOutput.hookEventName).toBe('SessionStart');
    const positions = ['trae migraciones hasta la', 'ofrece aplicarlas', cliText(pluginRoot), '| El kit dice |', '# using-sdd'].map((piece) => context(output).indexOf(piece));
    expect(positions).not.toContain(-1);
    expect(positions).toEqual([...positions].sort((a, b) => a - b));
  });

  it('starts with the CLI text without warnings', () => {
    const output = codexSessionStartOutput(project('up-to-date'), pluginRoot, NODE);
    expect(context(output).startsWith(`${cliText(pluginRoot)}\n\n`)).toBe(true);
    expect(JSON.parse(output)).not.toHaveProperty('systemMessage');
  });

  it('translates the kit dispatches', () => {
    const text = context(codexSessionStartOutput(project('up-to-date'), pluginRoot, NODE));
    expect(text).toContain(`\n\n${DISPATCH}\n\n`);
    expect(text).not.toContain('TypeName');
  });

  it('gives the CLI path of a folder with spaces', async () => {
    const root = join(tempDir(), 'Ana López', 'sdd-kit');
    await cp(pluginRoot, root, { recursive: true });
    expect(context(codexSessionStartOutput(project('up-to-date'), `${root}/`, NODE))).toContain(cliText(root));
  });

  it('gives the Codex order to update', () => {
    const warning = 'AVISO sdd-kit: esta sesión carga el kit 3.0.0 y el proyecto pide el 99.0.0 (.docs/sdd/sdd-kit.json), así que las skills pueden ser las de una versión vieja. Actualiza con `codex plugin marketplace upgrade sdd-kit`, abre una sesión nueva y aprueba el hook con `/hooks`.';
    const output = codexSessionStartOutput(projectAt('99.0.0'), pluginRoot, NODE);
    expect(JSON.parse(output).systemMessage).toBe(warning);
    expect(context(output).startsWith(warning)).toBe(true);
    expect(output).not.toContain('claude plugin update');
    expect(output).not.toContain('reinicia Claude Code');
  });

  it('warns about an old Node last', () => {
    const { systemMessage } = JSON.parse(codexSessionStartOutput(projectAt('99.0.0'), pluginRoot, '20.11.0'));
    expect(systemMessage).toMatch(/\n\nsdd-kit necesita Node 22\.18 o posterior; tienes 20\.11\.0$/);
  });

  it.each(['startup', 'clear', 'compact', 'fork', 'otro', undefined])('answers the source %s', (source) => {
    expect(context(run(pluginRoot, JSON.stringify({ source, cwd: project('up-to-date') })).output)).toContain('# using-sdd');
  });

  it.each(['{"cwd":""}', '{}', '{"cwd":42}', 'null', 'no es json', ''])('writes nothing without a project: %s', (input) => {
    expect(run(pluginRoot, input)).toEqual({ code: 0, output: '' });
  });

  it('writes nothing on resume', () => {
    expect(run(pluginRoot, JSON.stringify({ source: 'resume', cwd: project('pending-migration') }))).toEqual({ code: 0, output: '' });
  });

  it('writes nothing outside the project root', () => {
    const root = projectAt('3.0.0');
    mkdirSync(join(root, 'src'));
    for (const cwd of [tempDir(), join(root, 'src')]) expect(run(pluginRoot, JSON.stringify({ cwd }))).toEqual({ code: 0, output: '' });
  });

  it('writes nothing when the skill is missing', () => {
    const root = tempDir();
    cpSync(pluginRoot, root, { recursive: true });
    rmSync(join(root, 'skills', 'using-sdd'), { recursive: true });
    expect(run(root, JSON.stringify({ cwd: project('up-to-date') }))).toEqual({ code: 0, output: '' });
  });

  it('does not mark the session', () => {
    const id = `codex-${process.pid}`;
    run(pluginRoot, JSON.stringify({ cwd: project('up-to-date'), session_id: id, source: 'startup' }));
    expect(existsSync(sessionMarkerPath(id))).toBe(false);
  });

  it('does not repair the /tmp of Git Bash', () => {
    vi.mocked(gitBashTmpPath).mockClear();
    vi.mocked(repairGitBashTmp).mockClear();
    run(pluginRoot, JSON.stringify({ cwd: project('up-to-date') }));
    expect(gitBashTmpPath).not.toHaveBeenCalled();
    expect(repairGitBashTmp).not.toHaveBeenCalled();
  });

  it.each(['99.0.0', '3.0.0', '2.0.0'])('keeps the whole context under the Codex limit with the project at %s', (version) => {
    const output = codexSessionStartOutput(projectAt(version), dist, '20.11.0');
    expect(context(output).length).toBeLessThan(CODEX_CONTEXT_CHARS);
  });

  it('reads codex as a harness, and nothing inherited from Object', () => {
    expect(harnessOf(['--harness', 'codex'])).toBe('codex');
    expect(harnessOf(['--harness=codex'])).toBe('codex');
    expect(harnessOf(['--harness', 'codex', '--harness', 'agy'])).toBe('agy');
    expect(harnessOf(['--harness', 'constructor'])).toBe('');
  });

  it('sdd.js answers --harness codex', () => {
    const { status, stdout } = spawnSync(process.execPath, [sdd, 'hook', 'session-start', '--harness', 'codex'], {
      input: JSON.stringify({ source: 'startup', cwd: project('up-to-date') }),
      encoding: 'utf8',
    });
    expect(status).toBe(0);
    expect(context(stdout)).toContain('La CLI del kit se lanza con');
  });
});
