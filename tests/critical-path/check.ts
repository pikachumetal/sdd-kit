// Check del camino crítico de los *.slow.test.ts de la CLI (moon run kit:critical-path; con --extras lista los tests
// de feature y con --extras --run los pasa una vez). El pre-commit solo lo corre en el commit de cierre: antes del cierre,
// con los tests de la rama dentro, sale con 1.
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { isolatedEnv } from '../../cli/src/git/git.ts';

export const LIST_PATH = '.docs/sdd/steering/critical-path.md';
const TEST_DIR = 'cli/test';
const TIMEOUT = ['--test-timeout', '120000'];
const NO_BASE = 'sin-base: no encuentro develop ni origin/develop';
// Fija lo que la configuración de quien corre el check cambiaría en la salida de git.
const STABLE_GIT = ['-c', 'core.quotePath=false', '-c', 'color.ui=never', '-c', 'color.diff=never', '-c', 'diff.noprefix=false', '-c', 'diff.mnemonicPrefix=false'];

export interface ListedTest { id: string; file: string; line: number; title: string; name: string }
export interface BaseView {
  isHead: boolean;
  fileText(file: string): string | null;
  added(file: string): 'new' | Set<number>;
}
export interface GitBase extends BaseView { ref: string }
export interface ClassifyInput {
  tests: ListedTest[];
  unreadable: string[];
  listIds: string[] | null;
  unreadableRows?: string[];
  listChanged: boolean;
  base: BaseView | null;
}
export interface Classification { lines: string[]; exitCode: 0 | 1; extras: ListedTest[] }
export type CheckMode = 'check' | 'extras' | 'run';

const slash = (path: string): string => path.replaceAll('\\', '/');

function toListedTest(entry: unknown, testDirPrefix: string): ListedTest | null {
  const { name, file, location } = (entry ?? {}) as { name?: unknown; file?: unknown; location?: { line?: unknown } };
  if (typeof name !== 'string' || typeof file !== 'string' || typeof location?.line !== 'number') return null;
  const normalized = slash(file);
  if (!normalized.toLowerCase().startsWith(testDirPrefix.toLowerCase())) return null;
  const relativeFile = normalized.slice(testDirPrefix.length);
  const segments = name.split(' > ');
  return { id: [relativeFile, ...segments].join(' › '), file: relativeFile, line: location.line, title: segments.at(-1)!, name };
}

export function readVitestList(json: unknown, cliTestDir: string): { tests: ListedTest[]; unreadable: string[] } {
  if (!Array.isArray(json)) return { tests: [], unreadable: ['la salida de vitest list no es una lista'] };
  const prefix = `${slash(cliTestDir).replace(/\/$/, '')}/`;
  const tests: ListedTest[] = [];
  const unreadable: string[] = [];
  for (const entry of json) {
    const test = toListedTest(entry, prefix);
    if (test) tests.push(test);
    else unreadable.push(`sin name, file bajo ${TEST_DIR} o location: ${JSON.stringify(entry)}`);
  }
  return { tests, unreadable };
}

function dataRows(markdown: string): { row: string; id: string | undefined }[] {
  const rows: { row: string; id: string | undefined }[] = [];
  for (const row of markdown.split(/\r?\n/).map((line) => line.trim())) {
    if (!row.startsWith('|') && !row.endsWith('|')) continue;
    if (/^\|?[\s:|-]+\|?$/.test(row)) continue;
    const cells = row.replace(/^\|/, '').replace(/\|$/, '').split('|').map((cell) => cell.trim());
    if (cells[0] !== 'Nivel') rows.push({ row, id: /`([^`]+)`/.exec(cells[3] ?? '')?.[1] });
  }
  return rows;
}

export function readListIds(markdown: string): string[] {
  return dataRows(markdown).flatMap(({ id }) => (id ? [id] : []));
}

export function unreadableListRows(markdown: string): string[] {
  return dataRows(markdown).filter(({ id }) => !id).map(({ row }) => row);
}

export function addedLines(diffU0: string): Set<number> {
  const lines = new Set<number>();
  for (const hunk of diffU0.matchAll(/^@@ -\S+ \+(\d+)(?:,(\d+))? @@/gm)) {
    const start = Number(hunk[1]);
    const count = hunk[2] === undefined ? 1 : Number(hunk[2]);
    for (let line = start; line < start + count; line++) lines.add(line);
  }
  return lines;
}

// vitest list une describe y título con ' > ', y un título puede llevarlo dentro: vale cualquier final del nombre.
function titleInBase(test: ListedTest, text: string): boolean {
  const segments = test.name.split(' > ');
  return segments.some((_, start) => {
    const title = segments.slice(start).join(' > ');
    return ["'", '"', '`'].some((quote) => text.includes(`${quote}${title}${quote}`));
  });
}

// shortcut: un título que vitest list ya evaluó (interpolado, con escapes) no está literal en la base; si la rama retoca
// su línea sale fuera:. Se compararían ids con un vitest list sobre el merge-base si una rama lo nota.
function addedByBranch(test: ListedTest, base: BaseView): boolean {
  const added = base.added(test.file);
  if (added !== 'new' && !added.has(test.line)) return false;
  const text = base.fileText(test.file);
  return text === null || !titleInBase(test, text);
}

function splitOffList(tests: ListedTest[], listIds: Set<string>, base: BaseView): { outside: ListedTest[]; alreadyInBase: string[] } {
  const byId = Map.groupBy(tests.filter((test) => !listIds.has(test.id)), (test) => test.id);
  const outside: ListedTest[] = [];
  const alreadyInBase: string[] = [];
  for (const [id, instances] of byId) {
    if (instances.every((test) => addedByBranch(test, base))) outside.push(...instances);
    else alreadyInBase.push(id);
  }
  return { outside, alreadyInBase };
}

function listFailures(tests: ListedTest[], listIds: string[] | null, unreadableRows: string[]): string[] {
  if (listIds === null) return [`sin-lista: ${LIST_PATH}`];
  const present = new Set(tests.map((test) => test.id));
  const missing = [...unreadableRows, ...[...new Set(listIds)].filter((id) => !present.has(id))].map((id) => `fila-sin-test: ${id}`);
  return [...missing, ...repeatedIds(listIds).map((id) => `fila-repetida: ${id}`)];
}

function repeatedIds(ids: string[]): string[] {
  return [...new Set(ids)].filter((id) => ids.indexOf(id) !== ids.lastIndexOf(id));
}

export function classify({ tests, unreadable, listIds, unreadableRows = [], listChanged, base }: ClassifyInput): Classification {
  const failures = [...unreadable.map((reason) => `test-ilegible: ${reason}`), ...listFailures(tests, listIds, unreadableRows)];
  const notes: string[] = [];
  let extras: ListedTest[] = [];
  if (base && !base.isHead) {
    const { outside, alreadyInBase } = splitOffList(tests, new Set(listIds ?? []), base);
    extras = outside;
    failures.push(...[...new Set(outside.map((test) => test.id))].map((id) => `fuera: ${id}`));
    notes.push(...alreadyInBase.map((id) => `ya-en-base: ${id}`));
  }
  if (listChanged) notes.push(`lista-tocada: ${LIST_PATH}`);
  if (base === null) notes.push(NO_BASE);
  return { lines: [...failures, ...notes], exitCode: failures.length > 0 ? 1 : 0, extras };
}

const escapeRegex = (text: string): string => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Vitest 5 casa -t con el mismo nombre que lista (describe > título), pero ya expandido el test.each.
function namePattern(test: ListedTest): string {
  return escapeRegex(test.name).replace(/%[sdifjo]/g, '.*').replace(/\\\$\w+/g, '.*');
}

export function extrasCommands(extras: ListedTest[], base: BaseView): string[][] {
  const fresh = extras.filter((test) => base.added(test.file) === 'new');
  const old = extras.filter((test) => base.added(test.file) !== 'new');
  const files = (tests: ListedTest[]): string[] => [...new Set(tests.map((test) => test.file))];
  const commands: string[][] = [];
  if (fresh.length > 0) commands.push(['run', ...files(fresh), ...TIMEOUT]);
  if (old.length > 0) commands.push(['run', ...files(old), '-t', `^(${[...new Set(old.map(namePattern))].join('|')})$`, ...TIMEOUT]);
  return commands;
}

function gitIn(repoRoot: string): (...args: string[]) => string {
  return (...args) => execFileSync('git', ['-C', repoRoot, ...STABLE_GIT, ...args], {
    encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 64 * 1024 * 1024, env: isolatedEnv(),
  });
}

// Para las órdenes de git cuyo fallo es la respuesta (una ref que no existe, un fichero ausente, un diff con cambios).
function attempt(run: () => string): string | null {
  try {
    return run();
  } catch {
    return null;
  }
}

function renamesIn(diff: string): Map<string, string> {
  const renames = new Map<string, string>();
  for (const match of diff.matchAll(/^rename from (.+)\r?\nrename to (.+)$/gm)) renames.set(match[2], match[1]);
  return renames;
}

function addedLinesByFile(diff: string): Map<string, Set<number>> {
  const byFile = new Map<string, Set<number>>();
  for (const chunk of diff.split(/^diff --git /m)) {
    const path = /^\+\+\+ b\/(.+?)\r?$/m.exec(chunk)?.[1] ?? /^rename to (.+?)\r?$/m.exec(chunk)?.[1];
    if (path) byFile.set(path, addedLines(chunk));
  }
  return byFile;
}

// Con origin/develop además de develop: un develop local atrasado tomaría por de la rama lo que trajo el sync.
function mergeBase(git: (...args: string[]) => string): string | undefined {
  const refs = ['develop', 'origin/develop'].filter((ref) => attempt(() => git('rev-parse', '--verify', '-q', `${ref}^{commit}`)) !== null);
  return refs.length > 0 ? attempt(() => git('merge-base', 'HEAD', ...refs))?.trim() : undefined;
}

export function gitBase(repoRoot: string): GitBase | null {
  const git = gitIn(repoRoot);
  const ref = mergeBase(git);
  if (!ref) return null;
  const baseFiles = new Set(git('ls-tree', '-r', '--name-only', ref, '--', TEST_DIR).split(/\r?\n/));
  const diff = git('diff', '-U0', '-M', '--no-color', '--no-ext-diff', '--src-prefix=a/', '--dst-prefix=b/', ref, '--', TEST_DIR);
  const renames = renamesIn(diff);
  const changed = addedLinesByFile(diff);
  const basePath = (file: string): string | undefined => {
    const path = renames.get(`${TEST_DIR}/${file}`) ?? `${TEST_DIR}/${file}`;
    return baseFiles.has(path) ? path : undefined;
  };
  return {
    ref,
    isHead: ref === git('rev-parse', 'HEAD').trim(),
    fileText: (file) => {
      const path = basePath(file);
      return path ? git('show', `${ref}:${path}`) : null;
    },
    added: (file) => (basePath(file) ? (changed.get(`${TEST_DIR}/${file}`) ?? new Set()) : 'new'),
  };
}

// cli/vitest.config.ts excluye tests según SDD_KIT_HEADLESS: sin ella, vitest list ve lo mismo que cli:test-slow.
function vitestEnv(): NodeJS.ProcessEnv {
  const env = { ...process.env };
  delete env.SDD_KIT_HEADLESS;
  return env;
}

function runVitest(repoRoot: string, args: string[], inherit: boolean): number {
  const vitest = join(repoRoot, 'cli', 'node_modules', 'vitest', 'vitest.mjs');
  const result = spawnSync(process.execPath, [vitest, ...args], { cwd: join(repoRoot, 'cli'), env: vitestEnv(), stdio: inherit ? 'inherit' : 'pipe', encoding: 'utf8' });
  if (result.status !== 0 && !inherit) throw new Error(`vitest ${args.join(' ')} salió con ${result.status}: ${result.stderr}`);
  return result.status ?? 1;
}

function listSlowTests(repoRoot: string): { tests: ListedTest[]; unreadable: string[] } {
  const dir = mkdtempSync(join(tmpdir(), 'critical-path-'));
  try {
    const output = join(dir, 'list.json');
    runVitest(repoRoot, ['list', 'slow.test', `--json=${output}`], false);
    return readVitestList(JSON.parse(readFileSync(output, 'utf8')), join(repoRoot, TEST_DIR));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

function listText(repoRoot: string): string {
  const path = join(repoRoot, LIST_PATH);
  return existsSync(path) ? readFileSync(path, 'utf8') : '';
}

export function listIdsAt(repoRoot: string): string[] | null {
  const ids = readListIds(listText(repoRoot));
  return ids.length > 0 ? ids : null;
}

export function checkMode(args: string[]): CheckMode | null {
  if (!args.includes('--extras')) return args.includes('--run') ? null : 'check';
  return args.includes('--run') ? 'run' : 'extras';
}

function runExtras(extras: ListedTest[], base: BaseView | null, repoRoot: string): number {
  if (base === null) {
    console.log(NO_BASE);
    return 0;
  }
  const commands = extrasCommands(extras, base);
  if (commands.length === 0) {
    console.log('sin tests de feature');
    return 0;
  }
  return Math.max(...commands.map((command) => runVitest(repoRoot, command, true)));
}

export function runCheck(args: string[], repoRoot: string): number {
  const mode = checkMode(args);
  if (mode === null) throw new Error('uso: node tests/critical-path/check.ts [--extras [--run]]');
  const base = gitBase(repoRoot);
  const listChanged = base !== null && attempt(() => gitIn(repoRoot)('diff', '--quiet', base.ref, '--', LIST_PATH)) === null;
  const unreadableRows = unreadableListRows(listText(repoRoot));
  const result = classify({ ...listSlowTests(repoRoot), listIds: listIdsAt(repoRoot), unreadableRows, listChanged, base });
  if (mode === 'run') return runExtras(result.extras, base, repoRoot);
  if (mode === 'extras') new Set(result.extras.map((test) => test.id)).forEach((id) => console.log(id));
  else result.lines.forEach((line) => console.log(line));
  return mode === 'extras' ? 0 : result.exitCode;
}

if (resolve(process.argv[1] ?? '') === import.meta.filename) {
  try {
    process.exitCode = runCheck(process.argv.slice(2), resolve(import.meta.dirname, '../..'));
  } catch (error) {
    console.error(`Error: ${(error as Error).message}`);
    process.exitCode = 1;
  }
}
