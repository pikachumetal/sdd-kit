// Construye dist/, lo único que viaja en el plugin: la lista blanca, con las marcas del kit quitadas de los .md,
// y el manifest y el hook de Antigravity y de Codex, que se generan aquí.
// Uso: node build/dist.ts (moon run kit:build); con --check no escribe: sale con 1 si dist/ no es lo que sale del build.
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative, resolve } from 'node:path';
import { git } from '../cli/src/git/git.ts';
import { BuildError } from './errors.ts';

const PLUGIN_MANIFEST = '.claude-plugin/plugin.json';

export const WHITELIST: readonly string[] = [
  PLUGIN_MANIFEST,
  'agents/',
  'cli/bin/',
  'cli/src/',
  'cli/package.json',
  'hooks/',
  'skills/',
  'LICENSE',
  'THIRD_PARTY_NOTICES.md',
];

const AGY_MANIFEST = '.antigravity-plugin/plugin.json';
const AGY_HOOKS = 'hooks.json';
const CODEX_MANIFEST = '.codex-plugin/plugin.json';
const CODEX_HOOKS = 'codex-hooks.json';
export const GENERATED: readonly string[] = [AGY_MANIFEST, AGY_HOOKS, CODEX_MANIFEST, CODEX_HOOKS];
const DESCRIPTION = 'Skills de proceso y plantillas para Spec-Driven Development: spec, plan, implementación y cierre.';

const MARK_OPENER = '<!-- kit:';
export const WHOLE_LINE_MARK = /^\s*<!-- kit:(?:(?!-->).)*-->\s*$/;
// Sin tope de sangría: una valla dentro de una lista anidada va sangrada cuatro espacios o más.
const FENCE = /^\s*(`{3,}|~{3,})/;
const MISPLACED = 'marca mal puesta: una marca va sola en su línea, <!-- kit: … -->, fuera del frontmatter y de un bloque de código';

export type Block = 'frontmatter' | 'text' | { fence: string };

export function nextBlock(block: Block, content: string, index: number): Block {
  if (block === 'frontmatter') return index > 0 && content.trimEnd() === '---' ? 'text' : 'frontmatter';
  const fence = FENCE.exec(content)?.[1];
  if (block === 'text') return fence ? { fence } : 'text';
  const closes = fence !== undefined && fence[0] === block.fence[0] && fence.length >= block.fence.length && content.trim() === fence;
  return closes ? 'text' : block;
}

function isMarkToDrop(block: Block, content: string, location: string): boolean {
  if (!content.includes(MARK_OPENER)) return false;
  if (typeof block === 'object') return WHOLE_LINE_MARK.test(content);
  if (block === 'text' && WHOLE_LINE_MARK.test(content)) return true;
  throw new BuildError(`${location}: ${MISPLACED}`);
}

// Sin includes/ a mano, una inclusión en el texto sale vacía, como cualquier otra marca.
export const stripMarks = (text: string, file: string): string =>
  renderLines(text, file, () => '')
    .map((line) => line.text)
    .join('');

export const INCLUDE_MARK = /^\s*<!-- kit: incluye ([a-z0-9-]+) -->\s*$/;

export interface OutputLine {
  text: string;
  source: number | null;
}

export type IncludeReader = (name: string) => string | null;

function includedLines(name: string, location: string, readInclude: IncludeReader): OutputLine[] {
  const content = readInclude(name);
  if (content === null) throw new BuildError(`${location}: la inclusión ${name} no existe: crea includes/${name}.md`);
  const withNewline = content.endsWith('\n') || content === '' ? content : `${content}\n`;
  return withNewline.split(/(?<=\n)/).filter(Boolean).map((text) => ({ text, source: null }));
}

interface RenderState {
  block: Block;
  file: string;
  readInclude: IncludeReader;
}

function renderLine(line: string, index: number, state: RenderState): OutputLine[] {
  const content = line.replace(/\r?\n$/, '');
  const location = `${state.file}:${index + 1}`;
  const include = INCLUDE_MARK.exec(content)?.[1];
  if (include !== undefined && state.block === 'text') return includedLines(include, location, state.readInclude);
  if (include !== undefined && typeof state.block === 'object') throw new BuildError(`${location}: una inclusión va en el texto, fuera de un bloque de código`);
  return isMarkToDrop(state.block, content, location) ? [] : [{ text: line, source: index }];
}

export function renderLines(text: string, file: string, readInclude: IncludeReader): OutputLine[] {
  const lines = text.split(/(?<=\n)/);
  const state: RenderState = { block: lines[0]?.trimEnd() === '---' ? 'frontmatter' : 'text', file, readInclude };
  const rendered: OutputLine[] = [];
  lines.forEach((line, index) => {
    rendered.push(...renderLine(line, index, state));
    state.block = nextBlock(state.block, line.replace(/\r?\n$/, ''), index);
  });
  return rendered;
}

export function includesFrom(repoRoot: string): IncludeReader {
  return (name) => {
    const path = join(repoRoot, 'includes', `${name}.md`);
    if (!existsSync(path)) return null;
    const content = readFileSync(path, 'utf8').replace(/\r\n/g, '\n');
    if (content.includes(MARK_OPENER)) throw new BuildError(`includes/${name}.md: una inclusión no lleva marcas del kit`);
    return content;
  };
}

const inWhitelist = (path: string): boolean => WHITELIST.some((entry) => (entry.endsWith('/') ? path.startsWith(entry) : path === entry));

export async function listSources(repoRoot: string): Promise<string[]> {
  const result = await git(repoRoot, ['ls-files', '--cached', '--others', '--exclude-standard', '-z']);
  if (result.code !== 0) throw new BuildError(`git ls-files falló en ${repoRoot}: ${result.stderr.trim()}`);
  return result.stdout.split('\0').filter((path) => path !== '' && inWhitelist(path)).sort();
}

function writeJson(file: string, content: unknown): void {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, `${JSON.stringify(content, null, 2)}\n`);
}

function pluginVersion(repoRoot: string): string {
  const { version } = JSON.parse(readFileSync(join(repoRoot, PLUGIN_MANIFEST), 'utf8')) as { version?: string };
  if (!version) throw new BuildError(`${PLUGIN_MANIFEST}: falta la version`);
  return version;
}

function writeAntigravityFiles(version: string, outDir: string): void {
  writeJson(join(outDir, AGY_MANIFEST), {
    $schema: 'https://antigravity.google/schemas/v1/plugin.json',
    name: 'sdd-kit',
    displayName: 'SDD Kit',
    version,
    description: DESCRIPTION,
  });
  writeJson(join(outDir, AGY_HOOKS), {
    'sdd-kit': { SessionStart: [{ type: 'command', command: 'node ./cli/bin/sdd.js hook session-start --harness agy', timeout: 30 }] },
  });
}

// Codex no ejecuta un hook con args y corre en cada orden uno con if: por eso no lee hooks/hooks.json
function writeCodexFiles(version: string, outDir: string): void {
  writeJson(join(outDir, CODEX_MANIFEST), { name: 'sdd-kit', version, description: DESCRIPTION, skills: './skills/', hooks: `./${CODEX_HOOKS}` });
  const command = 'node "${CLAUDE_PLUGIN_ROOT}/cli/bin/sdd.js" hook session-start --harness codex';
  writeJson(join(outDir, CODEX_HOOKS), { hooks: { SessionStart: [{ hooks: [{ type: 'command', command, timeout: 30 }] }] } });
}

export function buildDist(repoRoot: string, files: string[], outDir: string): void {
  const readInclude = includesFrom(repoRoot);
  for (const file of files) {
    const source = join(repoRoot, file);
    if (!existsSync(source)) continue;
    const target = join(outDir, file);
    mkdirSync(dirname(target), { recursive: true });
    if (file.endsWith('.md')) writeFileSync(target, renderLines(readFileSync(source, 'utf8'), file, readInclude).map((line) => line.text).join(''));
    else copyFileSync(source, target);
  }
  if (!files.includes(PLUGIN_MANIFEST)) return;
  const version = pluginVersion(repoRoot);
  writeAntigravityFiles(version, outDir);
  writeCodexFiles(version, outDir);
}

export function relativeFiles(root: string): string[] {
  if (!existsSync(root)) return [];
  return readdirSync(root, { recursive: true, encoding: 'utf8' })
    .filter((path) => statSync(join(root, path)).isFile())
    .map((path) => path.replaceAll('\\', '/'));
}

function removeEmptyDirs(dir: string): void {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (!statSync(path).isDirectory()) continue;
    removeEmptyDirs(path);
    if (readdirSync(path).length === 0) rmdirSync(path);
  }
}

export function syncDir(from: string, to: string): void {
  const wanted = relativeFiles(from);
  for (const path of wanted) {
    const content = readFileSync(join(from, path));
    const target = join(to, path);
    if (existsSync(target) && readFileSync(target).equals(content)) continue;
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, content);
  }
  const keep = new Set(wanted);
  for (const path of relativeFiles(to)) if (!keep.has(path)) rmSync(join(to, path));
  removeEmptyDirs(to);
}

async function withBuild<T>(repoRoot: string, use: (staging: string) => T): Promise<T> {
  const files = await listSources(repoRoot);
  const staging = mkdtempSync(join(tmpdir(), 'sdd-dist-'));
  try {
    buildDist(repoRoot, files, staging);
    return use(staging);
  } finally {
    rmSync(staging, { recursive: true, force: true });
  }
}

export async function buildInto(repoRoot: string, distDir: string): Promise<void> {
  await withBuild(repoRoot, (staging) => {
    mkdirSync(distDir, { recursive: true });
    syncDir(staging, distDir);
  });
}

// Sin contar los finales de línea: un fuente guardado con CRLF no hace viejo a dist/.
export async function staleFiles(repoRoot: string, distDir: string): Promise<string[]> {
  return withBuild(repoRoot, (staging) => {
    const read = (root: string, path: string): string | null =>
      existsSync(join(root, path)) ? readFileSync(join(root, path), 'utf8').replace(/\r\n/g, '\n') : null;
    const paths = new Set([...relativeFiles(staging), ...relativeFiles(distDir)]);
    return [...paths].filter((path) => read(staging, path) !== read(distDir, path)).sort();
  });
}

async function checkDist(root: string): Promise<void> {
  const stale = await staleFiles(root, join(root, 'dist'));
  if (stale.length === 0) return;
  console.error(['dist/ no es lo que sale del build: ejecuta moon run kit:build', ...stale.map((path) => `dist/${path}`)].join('\n'));
  process.exitCode = 1;
}

if (resolve(process.argv[1] ?? '') === import.meta.filename) {
  const root = resolve(import.meta.dirname, '..');
  try {
    if (process.argv.includes('--check')) await checkDist(root);
    else {
      await buildInto(root, join(root, 'dist'));
      console.log(`dist/: ${relativeFiles(join(root, 'dist')).length} ficheros desde ${relative(process.cwd(), root) || '.'}`);
    }
  } catch (error) {
    if (!(error instanceof BuildError)) throw error;
    console.error(error.message);
    process.exitCode = 1;
  }
}
