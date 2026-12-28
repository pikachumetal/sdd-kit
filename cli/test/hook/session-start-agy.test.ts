import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { cp } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { gitBashTmpPath, repairGitBashTmp } from '../../bin/git-bash-tmp.js';
import { agySessionStartOutput, harnessOf, runAgySessionStart, runSessionStart, sessionMarkerPath } from '../../bin/session-start.js';

vi.mock('../../bin/git-bash-tmp.js', async (original) => ({
  ...(await original<typeof import('../../bin/git-bash-tmp.js')>()),
  gitBashTmpPath: vi.fn(() => ''),
  repairGitBashTmp: vi.fn(() => ''),
}));

const fixtures = fileURLToPath(new URL('../fixtures/hook/', import.meta.url));
const sdd = fileURLToPath(new URL('../../bin/sdd.js', import.meta.url));
const pluginRoot = join(fixtures, 'plugin');
const project = (name: string): string => join(fixtures, 'projects', name);
const NODE = '26.10.0';
const TELL = 'Cuenta estos avisos al usuario en tu primera respuesta: en Antigravity solo los ves tú.';
const DISPATCH = [
  'Los despachos de subagentes de las skills y de los planes están escritos para Claude Code. Al escribir un plan, déjalos así, aunque la plantilla pida «effort: no disponible». Al lanzarlos en Antigravity, traduce cada uno con esta tabla; manda sobre lo que diga la skill, también si no encuentras el tipo de agente:',
  '',
  '| El kit dice | Tu modelo es Gemini | Cualquier otro modelo |',
  '| --- | --- | --- |',
  '| `sdd-kit:effort-<nivel>` o `general-purpose` | `TypeName: self` | `TypeName: self` |',
  '| `opus` o `fable` | `Model: inherit` | `Model: inherit` |',
  '| `sonnet` o `haiku` | `Model: flash` | `Model: inherit` |',
  '',
  'El effort no se traduce: vale el de la sesión. Si el encargo lanza `node`, dile al subagente que lo ejecute fuera del sandbox (`BypassSandbox: true`).',
].join('\n');
const temps: string[] = [];

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
  temps.splice(0).forEach((dir) => rmSync(dir, { recursive: true, force: true }));
});

function tempDir(): string {
  const dir = mkdtempSync(join(tmpdir(), 'hook-agy-'));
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
  return `La CLI del kit se lanza con \`node "${path}/cli/bin/sdd.js" <verbo>\`: donde una skill escriba \`\${CLAUDE_PLUGIN_ROOT}\`, pon \`${path}\`. Ejecútala siempre fuera del sandbox (\`BypassSandbox: true\`), desde el primer intento: dentro, \`node\` puede no arrancar.`;
}

const message = (output: string): string => JSON.parse(output).injectSteps[0].userMessage;

function run(root: string, input: string): { code: number; output: string } {
  const write = vi.spyOn(process.stdout, 'write').mockReturnValue(true);
  const code = runAgySessionStart(root, () => input);
  const output = write.mock.calls.map(([chunk]) => String(chunk)).join('');
  write.mockRestore();
  return { code, output };
}

describe('sdd hook session-start --harness agy', () => {
  it('injects the project of cwd, in order', () => {
    vi.stubEnv('CLAUDE_PROJECT_DIR', project('up-to-date'));
    const input = JSON.stringify({ hookEventName: 'SessionStart', cwd: project('pending-migration'), conversationId: 'ec33ebf9' });
    const { code, output } = run(pluginRoot, input);
    expect(code).toBe(0);
    expect(Object.keys(JSON.parse(output))).toEqual(['injectSteps']);
    const pieces = ['trae migraciones hasta la', TELL, 'ofrece aplicarlas', cliText(pluginRoot), '| El kit dice |', '# using-sdd'];
    const positions = pieces.map((piece) => message(output).indexOf(piece));
    expect(positions).not.toContain(-1);
    expect(positions).toEqual([...positions].sort((a, b) => a - b));
  });

  it('starts with the CLI text without warnings', () => {
    const text = message(agySessionStartOutput(project('up-to-date'), pluginRoot, NODE));
    expect(text.startsWith(cliText(pluginRoot))).toBe(true);
    expect(text).not.toContain('Cuenta estos avisos');
  });

  it('translates the kit dispatches', () => {
    const text = message(agySessionStartOutput(project('up-to-date'), pluginRoot, NODE));
    expect(text).toContain(`\n\n${DISPATCH}\n\n`);
    expect(text).not.toContain('spawn_agent');
  });

  it('gives the CLI path of a folder with spaces', async () => {
    const root = join(tempDir(), 'Ana López', 'sdd-kit');
    await cp(pluginRoot, root, { recursive: true });
    expect(message(agySessionStartOutput(project('up-to-date'), `${root}/`, NODE))).toContain(cliText(root));
  });

  it('gives the Antigravity order to update', () => {
    const text = message(agySessionStartOutput(projectAt('99.0.0'), pluginRoot, NODE));
    expect(text.startsWith('AVISO sdd-kit: esta sesión carga el kit 3.0.0 y el proyecto pide el 99.0.0 (.docs/sdd/sdd-kit.json), así que las skills pueden ser las de una versión vieja. Actualiza con `agy plugin install https://github.com/pikachumetal/sdd-kit/tree/main/dist` y abre una conversación nueva.')).toBe(true);
    expect(text).not.toContain('claude plugin update');
    expect(text).not.toContain('reinicia Claude Code');
  });

  it('asks once to tell the user, after the last warning', () => {
    const text = message(agySessionStartOutput(projectAt('99.0.0'), pluginRoot, '20.11.0'));
    expect(text.split(TELL)).toHaveLength(2);
    expect(text).toContain(`sdd-kit necesita Node 22.18 o posterior; tienes 20.11.0\n\n${TELL}`);
  });

  it('keeps the template warning without the offer', () => {
    const root = projectAt('1.0.0');
    writeFileSync(join(root, 'PRODUCT.md'), '<!-- sdd-template: pending -->\n');
    const text = message(agySessionStartOutput(root, pluginRoot, NODE));
    expect(text).toContain('viene de un template sin inicializar');
    expect(text).toContain(TELL);
    expect(text).not.toContain('ofrece aplicarlas');
  });

  it.each(['{"cwd":""}', '{}', '{"cwd":42}', 'null', 'no es json', ''])('writes an empty object without a project: %s', (input) => {
    expect(run(pluginRoot, input)).toEqual({ code: 0, output: '{}\n' });
  });

  it('writes an empty object outside the project root', () => {
    const root = projectAt('3.0.0');
    mkdirSync(join(root, 'src'));
    for (const cwd of [tempDir(), join(root, 'src')]) expect(run(pluginRoot, JSON.stringify({ cwd }))).toEqual({ code: 0, output: '{}\n' });
    expect(agySessionStartOutput(tempDir(), pluginRoot, '20.11.0')).toBe('{}\n');
  });

  it('writes an empty object when the skill is missing', () => {
    const root = tempDir();
    cpSync(pluginRoot, root, { recursive: true });
    rmSync(join(root, 'skills', 'using-sdd'), { recursive: true });
    expect(run(root, JSON.stringify({ cwd: project('up-to-date') }))).toEqual({ code: 0, output: '{}\n' });
  });

  it('does not mark the session', () => {
    const id = `agy-${process.pid}`;
    run(pluginRoot, JSON.stringify({ cwd: project('up-to-date'), session_id: id, conversationId: id }));
    expect(existsSync(sessionMarkerPath(id))).toBe(false);
  });

  it('does not repair the /tmp of Git Bash', () => {
    vi.mocked(gitBashTmpPath).mockClear();
    vi.mocked(repairGitBashTmp).mockClear();
    run(pluginRoot, JSON.stringify({ cwd: project('up-to-date') }));
    expect(gitBashTmpPath).not.toHaveBeenCalled();
    expect(repairGitBashTmp).not.toHaveBeenCalled();
    vi.spyOn(process.stdout, 'write').mockReturnValue(true);
    runSessionStart(pluginRoot, () => '');
    expect(repairGitBashTmp).toHaveBeenCalledOnce();
  });

  it('reads the harness as the rest of the CLI: = form, and the last one wins', () => {
    expect(harnessOf(['--harness=agy'])).toBe('agy');
    expect(harnessOf(['--harness=otro'])).toBe('');
    expect(harnessOf(['--harness', 'otro', '--harness', 'agy'])).toBe('agy');
    expect(harnessOf(['--harness', 'agy', '--harness', 'otro'])).toBe('');
  });

  it('reads the harness in a Node without Array.prototype.at', () => {
    const { at } = Array.prototype;
    Reflect.deleteProperty(Array.prototype, 'at');
    try {
      expect(harnessOf(['--harness', 'agy'])).toBe('agy');
    } finally {
      Object.defineProperty(Array.prototype, 'at', { value: at, writable: true, configurable: true });
    }
  });

  it('reads the harness only from its value', () => {
    const start = ['hook', 'session-start'];
    expect(harnessOf([...start, '--harness', 'agy'])).toBe('agy');
    for (const rest of [[], ['--harness'], ['--harness', 'otro'], ['--otra', 'agy']]) expect(harnessOf([...start, ...rest])).toBe('');
  });

  it.each([
    [['--harness', 'agy'], 'injectSteps'],
    [[], 'hookSpecificOutput'],
    [['--harness', 'otro'], 'hookSpecificOutput'],
    [['--harness'], 'hookSpecificOutput'],
  ])('sdd.js answers %j with %s', (rest, key) => {
    const cwd = projectAt('99.0.0');
    const { status, stdout } = spawnSync(process.execPath, [sdd, 'hook', 'session-start', ...rest], {
      input: JSON.stringify({ cwd }),
      env: { ...process.env, CLAUDE_PROJECT_DIR: cwd },
      encoding: 'utf8',
    });
    expect(status).toBe(0);
    expect(Object.keys(JSON.parse(stdout))).toContain(key);
  });
});
