// Check del camino crítico de los *.slow.test.ts de la CLI: compara lo que lista Vitest con
// .docs/sdd/steering/critical-path.md y con la base (develop), y habla los prefijos que lee el cierre.
//
// Uso: node tests/critical-path/check.ts (moon run kit:critical-path). Con --extras lista los tests de
// feature (fuera:), y con --extras --run además los pasa una vez. Corre en el CI y en el cierre, no en
// el pre-commit: con los tests de la rama dentro sale con 1.
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { isolatedEnv } from '../../cli/src/git/git.ts';

export const LIST_PATH = '.docs/sdd/steering/critical-path.md';
const TEST_DIR = 'cli/test';
const FAILING = ['test-ilegible:', 'sin-lista:', 'fila-sin-test:', 'fuera:'];
const TIMEOUT = ['--test-timeout', '120000'];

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
  listChanged: boolean;
  base: BaseView | null;
}
export interface Classification { lines: string[]; exitCode: 0 | 1; extras: ListedTest[] }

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

export function readListIds(markdown: string): string[] {
  const ids: string[] = [];
  for (const row of markdown.split(/\r?\n/).map((line) => line.trim())) {
    if (!row.startsWith('|') && !row.endsWith('|')) continue;
    if (/^\|?[\s:|-]+\|?$/.test(row)) continue;
    const cells = row.replace(/^\|/, '').replace(/\|$/, '').split('|').map((cell) => cell.trim());
    const id = /`([^`]+)`/.exec(cells[3] ?? '')?.[1];
    if (cells[0] !== 'Nivel' && id) ids.push(id);
  }
  return ids;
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

// Las dos condiciones: la línea es nueva y el título no estaba en la base; un retoque de línea no es un test nuevo.
function addedByBranch(test: ListedTest, base: BaseView): boolean {
  const added = base.added(test.file);
  if (added !== 'new' && !added.has(test.line)) return false;
  const text = base.fileText(test.file);
  return text === null || !text.includes(test.title);
}

function splitOffList(tests: ListedTest[], listIds: Set<string>, base: BaseView): { outside: ListedTest[]; inBase: string[] } {
  const byId = Map.groupBy(tests.filter((test) => !listIds.has(test.id)), (test) => test.id);
  const outside: ListedTest[] = [];
  const inBase: string[] = [];
  for (const [id, instances] of byId) {
    if (instances.every((test) => addedByBranch(test, base))) outside.push(...instances);
    else inBase.push(id);
  }
  return { outside, inBase };
}

function listLines(tests: ListedTest[], listIds: string[] | null): string[] {
  if (listIds === null) return [`sin-lista: ${LIST_PATH}`];
  const present = new Set(tests.map((test) => test.id));
  return listIds.filter((id) => !present.has(id)).map((id) => `fila-sin-test: ${id}`);
}

export function classify({ tests, unreadable, listIds, listChanged, base }: ClassifyInput): Classification {
  const lines = [...unreadable.map((reason) => `test-ilegible: ${reason}`), ...listLines(tests, listIds)];
  let extras: ListedTest[] = [];
  if (base && !base.isHead) {
    const { outside, inBase } = splitOffList(tests, new Set(listIds ?? []), base);
    extras = outside;
    lines.push(...[...new Set(outside.map((test) => test.id))].map((id) => `fuera: ${id}`), ...inBase.map((id) => `ya-en-base: ${id}`));
  }
  if (listChanged) lines.push(`lista-tocada: ${LIST_PATH}`);
  if (base === null) lines.push('sin-base: no encuentro develop ni origin/develop');
  const exitCode = lines.some((line) => FAILING.some((prefix) => line.startsWith(prefix))) ? 1 : 0;
  return { lines, exitCode, extras };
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

function gitIn(repoRoot: string): (...args: string[]) => string | null {
  return (...args) => {
    try {
      return execFileSync('git', ['-C', repoRoot, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 64 * 1024 * 1024, env: isolatedEnv() });
    } catch {
      return null;
    }
  };
}

// Con origin/develop además de develop: un develop local atrasado tomaría por de la rama lo que trajo el sync.
export function gitBase(repoRoot: string): GitBase | null {
  const git = gitIn(repoRoot);
  const refs = ['develop', 'origin/develop'].filter((ref) => git('rev-parse', '--verify', '-q', `${ref}^{commit}`) !== null);
  const ref = refs.length > 0 ? git('merge-base', 'HEAD', ...refs)?.trim() : undefined;
  if (!ref) return null;
  const inBase = new Set((git('ls-tree', '-r', '--name-only', ref, '--', TEST_DIR) ?? '').split(/\r?\n/));
  const changed = addedLinesByFile(git('diff', '-U0', '--no-renames', ref, '--', TEST_DIR) ?? '');
  return {
    ref,
    isHead: ref === git('rev-parse', 'HEAD')?.trim(),
    fileText: (file) => (inBase.has(`${TEST_DIR}/${file}`) ? git('show', `${ref}:${TEST_DIR}/${file}`) : null),
    added: (file) => (inBase.has(`${TEST_DIR}/${file}`) ? (changed.get(`${TEST_DIR}/${file}`) ?? new Set()) : 'new'),
  };
}

function addedLinesByFile(diff: string): Map<string, Set<number>> {
  const byFile = new Map<string, Set<number>>();
  for (const chunk of diff.split(/^diff --git /m)) {
    const path = /^\+\+\+ b\/(.+)$/m.exec(chunk)?.[1];
    if (path) byFile.set(path, addedLines(chunk));
  }
  return byFile;
}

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

function listIdsAt(repoRoot: string): string[] | null {
  const path = join(repoRoot, LIST_PATH);
  const ids = existsSync(path) ? readListIds(readFileSync(path, 'utf8')) : [];
  return ids.length > 0 ? ids : null;
}

function runExtras(extras: ListedTest[], base: BaseView | null, repoRoot: string): number {
  const commands = base ? extrasCommands(extras, base) : [];
  if (commands.length === 0) {
    console.log('sin tests de feature');
    return 0;
  }
  return Math.max(...commands.map((command) => runVitest(repoRoot, command, true)));
}

export function runCheck(args: string[], repoRoot: string): number {
  const base = gitBase(repoRoot);
  const listChanged = base !== null && gitIn(repoRoot)('diff', '--quiet', base.ref, '--', LIST_PATH) === null;
  const result = classify({ ...listSlowTests(repoRoot), listIds: listIdsAt(repoRoot), listChanged, base });
  if (!args.includes('--extras')) {
    result.lines.forEach((line) => console.log(line));
    return result.exitCode;
  }
  if (args.includes('--run')) return runExtras(result.extras, base, repoRoot);
  new Set(result.extras.map((test) => test.id)).forEach((id) => console.log(id));
  return 0;
}

if (resolve(process.argv[1] ?? '') === import.meta.filename) {
  try {
    process.exitCode = runCheck(process.argv.slice(2), resolve(import.meta.dirname, '../..'));
  } catch (error) {
    console.error(`Error: ${(error as Error).message}`);
    process.exitCode = 1;
  }
}
