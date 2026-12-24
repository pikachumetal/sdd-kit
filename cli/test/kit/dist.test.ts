import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import { cp } from 'node:fs/promises';
import { join, relative } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import {
  buildDist,
  buildInto,
  GENERATED,
  includesFrom,
  relativeFiles as unsortedFiles,
  renderLines,
  staleFiles,
  stripMarks,
  syncDir,
  WHITELIST,
  type OutputLine,
} from '../../../build/dist.ts';
import { isolatedEnv } from '../../src/git/git.ts';
import { filesUnder, repoRoot } from './kit-files.ts';
import { tempDirs, writeTree } from './temp-tree.ts';

const MISPLACED = 'marca mal puesta: una marca va sola en su línea, <!-- kit: … -->, fuera del frontmatter y de un bloque de código';
const MARK = '<!-- kit: 0186 · sustituye: «x» -->';

const tempDir = tempDirs();
const relativeFiles = (root: string): string[] => unsortedFiles(root).sort();

describe('stripMarks', () => {
  it('strips a whole-line kit mark with its LF and CRLF', () => {
    expect(stripMarks(`a\n${MARK}\nb\n`, 'x.md')).toBe('a\nb\n');
    expect(stripMarks(`a\r\n${MARK}\r\nb\r\n`, 'x.md')).toBe('a\r\nb\r\n');
    expect(stripMarks(`a\n  ${MARK}  \nb\n`, 'x.md')).toBe('a\nb\n');
  });

  it('strips a whole-line kit mark inside a fenced code block', () => {
    for (const fence of ['```', '~~~', '   ```markdown']) {
      const close = fence.trim().slice(0, 3);
      const inside = `a\n${fence}\n%s\nx <!-- kit: a\n${close}\nb\n`;
      expect(stripMarks(inside.replace('%s', MARK), 'x.md')).toBe(inside.replace('%s\n', ''));
    }
  });

  it('fails on a misplaced kit mark', () => {
    expect(() => stripMarks('a\nx <!-- kit: a -->\n', 'x.md')).toThrow(`x.md:2: ${MISPLACED}`);
    expect(() => stripMarks('a\n<!-- kit: a --> x\n', 'x.md')).toThrow(`x.md:2: ${MISPLACED}`);
    expect(() => stripMarks('a\nb\n<!-- kit: a\n', 'x.md')).toThrow(`x.md:3: ${MISPLACED}`);
    expect(() => stripMarks(`---\nname: x\n${MARK}\n---\nb\n`, 'x.md')).toThrow(`x.md:3: ${MISPLACED}`);
  });

  it('fails on text after a closed mark', () => {
    expect(() => stripMarks('<!-- kit: a --> texto -->\n', 'x.md')).toThrow(`x.md:1: ${MISPLACED}`);
    expect(() => stripMarks('<!-- kit: a --><!-- kit: b -->\n', 'x.md')).toThrow(`x.md:1: ${MISPLACED}`);
  });

  it('strips a kit mark inside a fence nested in a list', () => {
    const fenced = (inside: string): string => `- paso:\n\n    \`\`\`text\n${inside}    \`\`\`\n`;
    expect(stripMarks(fenced(`    ${MARK}\n`), 'x.md')).toBe(fenced(''));
  });
});

describe('renderLines', () => {
  const INCLUDE = '<!-- kit: incluye user-language -->';
  const reader = (includes: Record<string, string>) => (name: string): string | null => includes[name] ?? null;
  const render = (text: string, includes: Record<string, string> = {}) => renderLines(text, 'skills/a/SKILL.md', reader(includes));
  const joined = (lines: OutputLine[]): string => lines.map((line) => line.text).join('');

  it('expands an include and strips the other marks', () => {
    const lines = render(`a\n${INCLUDE}\n<!-- kit: 0186 -->\nb\n`, { 'user-language': 'Write everything.\n' });
    expect(joined(lines)).toBe('a\nWrite everything.\nb\n');
    expect(lines.map((line) => line.source)).toEqual([0, null, 3]);
  });

  it('expands an include inside the kit block of a copy', () => {
    const copy = `Original.\n\n<!-- kit: 0311 -->\n${INCLUDE}\nForked from the source.\n`;
    expect(joined(render(copy, { 'user-language': 'Write everything.\n' }))).toBe('Original.\n\nWrite everything.\nForked from the source.\n');
  });

  it('adds the missing newline of an include', () => {
    expect(joined(render(`a\n${INCLUDE}\nb\n`, { 'user-language': 'x' }))).toBe('a\nx\nb\n');
  });

  it('fails on a missing include', () => {
    expect(() => render(`a\n${INCLUDE}\n`)).toThrow('skills/a/SKILL.md:2: la inclusión user-language no existe: crea includes/user-language.md');
  });

  it('fails on an include inside a fence', () => {
    expect(() => render(`a\n\`\`\`\n${INCLUDE}\n\`\`\`\n`, { 'user-language': 'x\n' })).toThrow(
      'skills/a/SKILL.md:3: una inclusión va en el texto, fuera de un bloque de código',
    );
  });

  it('fails on an include in the frontmatter', () => {
    expect(() => render(`---\nname: a\n${INCLUDE}\n---\nb\n`, { 'user-language': 'x\n' })).toThrow(`skills/a/SKILL.md:3: ${MISPLACED}`);
  });

  it('includesFrom fails on an include with a kit mark', () => {
    const root = tempDir('dist-inc-');
    writeTree(root, { 'includes/x.md': `a\n${MARK}\n` });
    expect(() => includesFrom(root)('x')).toThrow('includes/x.md: una inclusión no lleva marcas del kit');
  });

  it('includesFrom reads an include in LF and gives null for a missing one', () => {
    const root = tempDir('dist-inc-');
    writeTree(root, { 'includes/x.md': 'a\r\nb\r\n' });
    expect(includesFrom(root)('x')).toBe('a\nb\n');
    expect(includesFrom(root)('gone')).toBeNull();
  });
});

describe('buildDist', () => {
  it('writes includes and leaves includes/ out of dist', () => {
    const source = tempDir('dist-src-');
    writeTree(source, { 'skills/a/SKILL.md': '# a\n<!-- kit: incluye user-language -->\n', 'includes/user-language.md': 'Write everything.\n' });
    const out = tempDir('dist-out-');
    buildDist(source, ['skills/a/SKILL.md'], out);
    expect(readFileSync(join(out, 'skills/a/SKILL.md'), 'utf8')).toBe('# a\nWrite everything.\n');
    expect(existsSync(join(out, 'includes'))).toBe(false);
  });

  it('copies a source without marks byte for byte', () => {
    const source = tempDir('dist-src-');
    const files = { 'skills/a/SKILL.md': '---\nname: a\n---\n\n# a\r\n', 'skills/a/NOTICE': 'MIT\n', 'cli/src/x.ts': 'export {};\n' };
    writeTree(source, files);
    const out = tempDir('dist-out-');
    buildDist(source, Object.keys(files), out);
    for (const [path, content] of Object.entries(files)) expect(readFileSync(join(out, path), 'utf8')).toBe(content);
  });

  it('strips marks from every travelling markdown file', () => {
    const source = tempDir('dist-src-');
    writeTree(source, { 'agents/x.md': `a\n${MARK}\nb\n` });
    const out = tempDir('dist-out-');
    buildDist(source, ['agents/x.md'], out);
    expect(readFileSync(join(out, 'agents/x.md'), 'utf8')).toBe('a\nb\n');
  });

  it('generates the Antigravity files from the plugin version', () => {
    const source = tempDir('dist-src-');
    writeTree(source, { '.claude-plugin/plugin.json': '{ "name": "sdd-kit", "version": "3.3.0" }\n' });
    const out = tempDir('dist-out-');
    buildDist(source, ['.claude-plugin/plugin.json'], out);
    expect(relativeFiles(out)).toEqual([...GENERATED, '.claude-plugin/plugin.json'].sort());
    expect(JSON.parse(readFileSync(join(out, '.antigravity-plugin/plugin.json'), 'utf8'))).toEqual({
      $schema: 'https://antigravity.google/schemas/v1/plugin.json',
      name: 'sdd-kit',
      displayName: 'SDD Kit',
      version: '3.3.0',
      description: 'Skills de proceso y plantillas para Spec-Driven Development: spec, plan, implementación y cierre.',
    });
    expect(JSON.parse(readFileSync(join(out, 'hooks.json'), 'utf8'))).toEqual({
      'sdd-kit': { SessionStart: [{ type: 'command', command: 'node ./cli/bin/sdd.js hook session-start --harness agy', timeout: 30 }] },
    });
  });

  it('generates the Codex files from the plugin version', () => {
    const source = tempDir('dist-src-');
    writeTree(source, { '.claude-plugin/plugin.json': '{ "name": "sdd-kit", "version": "3.3.0" }\n' });
    const out = tempDir('dist-out-');
    buildDist(source, ['.claude-plugin/plugin.json'], out);
    expect(JSON.parse(readFileSync(join(out, '.codex-plugin/plugin.json'), 'utf8'))).toEqual({
      name: 'sdd-kit',
      version: '3.3.0',
      description: 'Skills de proceso y plantillas para Spec-Driven Development: spec, plan, implementación y cierre.',
      skills: './skills/',
      hooks: './codex-hooks.json',
    });
    const command = 'node "${CLAUDE_PLUGIN_ROOT}/cli/bin/sdd.js" hook session-start --harness codex';
    expect(JSON.parse(readFileSync(join(out, 'codex-hooks.json'), 'utf8'))).toEqual({
      hooks: { SessionStart: [{ hooks: [{ type: 'command', command, timeout: 30 }] }] },
    });
  });

  it('fails on a plugin manifest without a version', () => {
    const source = tempDir('dist-src-');
    writeTree(source, { '.claude-plugin/plugin.json': '{ "name": "sdd-kit" }\n' });
    expect(() => buildDist(source, ['.claude-plugin/plugin.json'], tempDir('dist-out-'))).toThrow('.claude-plugin/plugin.json: falta la version');
  });

  it('skips listed files that no longer exist', () => {
    const source = tempDir('dist-src-');
    writeTree(source, { 'skills/a/SKILL.md': '# a\n' });
    const out = tempDir('dist-out-');
    expect(() => buildDist(source, ['skills/a/SKILL.md', 'skills/a/gone.md'], out)).not.toThrow();
    expect(relativeFiles(out)).toEqual(['skills/a/SKILL.md']);
  });
});

describe('syncDir', () => {
  it('syncs dist without emptying it', () => {
    const from = tempDir('dist-from-');
    const to = tempDir('dist-to-');
    writeTree(from, { 'same.md': 'igual\n', 'changed.md': 'nuevo\n' });
    writeTree(to, { 'same.md': 'igual\n', 'changed.md': 'viejo\n', 'stale/old.md': 'sobra\n' });
    const sameBefore = statSync(join(to, 'same.md')).mtimeMs;
    syncDir(from, to);
    expect(relativeFiles(to)).toEqual(['changed.md', 'same.md']);
    expect(readFileSync(join(to, 'changed.md'), 'utf8')).toBe('nuevo\n');
    expect(statSync(join(to, 'same.md')).mtimeMs).toBe(sameBefore);
    expect(readdirSync(to)).not.toContain('stale');
  });
});

describe('staleFiles', () => {
  it('names each dist file that differs, is missing or is left over, and leaves dist as it was', async () => {
    const root = tempDir('dist-stale-');
    const dist = join(root, 'dist');
    spawnSync('git', ['init', '-q', root], { env: isolatedEnv() });
    writeTree(root, { 'cli/src/x.ts': 'export const x = 1;\n', 'skills/a/SKILL.md': '# a\n', 'skills/gone/SKILL.md': '# gone\n' });
    await buildInto(root, dist);
    expect(await staleFiles(root, dist)).toEqual([]);

    writeTree(root, { 'cli/src/x.ts': 'export const x = 2;\n', 'skills/new/SKILL.md': '# new\n' });
    rmSync(join(root, 'skills/gone'), { recursive: true });

    expect(await staleFiles(root, dist)).toEqual(['cli/src/x.ts', 'skills/gone/SKILL.md', 'skills/new/SKILL.md']);
    expect(readFileSync(join(dist, 'cli/src/x.ts'), 'utf8')).toBe('export const x = 1;\n');
  });
});

describe('dist/ del repo', () => {
  vi.setConfig({ testTimeout: 20_000 });
  const dist = join(repoRoot, 'dist');

  it('dist/ is what the build outputs', async () => {
    const differing = (await staleFiles(repoRoot, dist)).map((path) => `dist/${path}`);
    expect(differing, `dist/ no es lo que sale del build: ejecuta moon run kit:build\n${differing.join('\n')}`).toEqual([]);
  });

  it('the command of dist/hooks.json answers Antigravity', () => {
    const { command } = JSON.parse(readFileSync(join(dist, 'hooks.json'), 'utf8'))['sdd-kit'].SessionStart[0];
    const { status, stdout } = spawnSync(command, { cwd: dist, shell: true, input: JSON.stringify({ cwd: repoRoot }), encoding: 'utf8' });
    expect(status).toBe(0);
    expect(JSON.parse(stdout).injectSteps[0].userMessage).toContain(`node "${dist.replaceAll('\\', '/')}/cli/bin/sdd.js"`);
  });

  it('the command of dist/codex-hooks.json answers Codex', async () => {
    const installed = join(tempDir('dist-codex-'), 'Ana López', 'sdd-kit');
    await cp(dist, installed, { recursive: true });
    const { command } = JSON.parse(readFileSync(join(installed, 'codex-hooks.json'), 'utf8')).hooks.SessionStart[0].hooks[0];
    const line = command.replaceAll('${CLAUDE_PLUGIN_ROOT}', installed);
    const [shell, ...args] = process.platform === 'win32' ? ['powershell.exe', '-NoProfile', '-Command', line] : ['sh', '-c', line];
    const { status, stdout } = spawnSync(shell as string, args, { input: JSON.stringify({ source: 'startup', cwd: repoRoot }), encoding: 'utf8' });
    expect(status).toBe(0);
    const context = JSON.parse(stdout).hookSpecificOutput.additionalContext;
    expect(context).toContain(`node "${installed.replaceAll('\\', '/')}/cli/bin/sdd.js"`);
    expect(context).toContain('# using-sdd');
  });

  it('dist has no kit mark outside code blocks', () => {
    const marked = filesUnder(dist, (path) => path.endsWith('.md')).filter((path) => {
      const text = readFileSync(path, 'utf8');
      try {
        return stripMarks(text, path) !== text;
      } catch {
        return true;
      }
    });
    expect(marked.map((path) => relative(repoRoot, path))).toEqual([]);
  });

  it('dist holds only the whitelist and the generated files', () => {
    const top = new Set([...WHITELIST, ...GENERATED].map((entry) => entry.split('/')[0]));
    const underCli = new Set(WHITELIST.filter((entry) => entry.startsWith('cli/')).map((entry) => entry.split('/')[1]));
    expect(new Set(readdirSync(dist))).toEqual(top);
    expect(new Set(readdirSync(join(dist, 'cli')))).toEqual(underCli);
  });
});
