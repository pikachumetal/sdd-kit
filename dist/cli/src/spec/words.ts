import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, isAbsolute, join, relative, resolve, sep } from 'node:path';
import { byCodeUnits, countWords, signed } from '../anchors/words.ts';
import { catFileBatch, firstLine, git, gitSync } from '../git/git.ts';
import { configuredMergeInto } from '../merge/policy.ts';
import { remoteForBranch } from '../merge/steps.ts';
import { sectionTable, splitCells } from './retired.ts';

export const WORDS_HEADING = '## Topes de palabras';
const BALANCE_MARK = 'saldo ≤ 0';
const NUMBER = String.raw`\d{1,3}(?:\.\d{3})+|\d+`;
const WHOLE_NUMBER = new RegExp(`^(?:${NUMBER})$`);
const LEADING_NUMBER = new RegExp(`^(${NUMBER})\\s*(?:$|\\(|·|,)`);
const MEASURED_CAP = new RegExp(`^(?:${NUMBER})\\s*/\\s*(${NUMBER})$`);
const UNMEASURED = /sin medir/i;
// word-budget.test.ts no cuenta las migraciones en el total de una skill.
const MIGRATIONS = /(^|\/)references\/migrations\//;

export interface BudgetRow {
  index: number;
  cell: string;
  path: string | null;
  cap: number | null;
  promisesBalance: boolean;
  unmeasured: boolean;
}

export interface RowMeasure {
  row: BudgetRow;
  base: number | null;
  now: number | null;
}

export interface WordsResult {
  lines: string[];
  code: number;
}

interface Base {
  sha: string;
  ref: string;
}

export function wordNumber(text: string): number | null {
  return WHOLE_NUMBER.test(text) ? Number(text.replaceAll('.', '')) : null;
}

function rowCap(measured: string, proposed: string): number | null {
  if (/^sin cambio/i.test(proposed)) return wordNumber(MEASURED_CAP.exec(measured)?.[1] ?? '');
  return wordNumber(LEADING_NUMBER.exec(proposed)?.[1] ?? '');
}

function parseRow(cells: string[], index: number): BudgetRow {
  const [cell = '', measured = '', , proposed = ''] = cells;
  const path = /`+([^`]+?)`+/.exec(cell)?.[1].trim() || null;
  const unmeasured = UNMEASURED.test(measured) || UNMEASURED.test(proposed);
  return { index, cell, path, cap: rowCap(measured.trim(), proposed.trim()), promisesBalance: proposed.includes(BALANCE_MARK), unmeasured };
}

export function budgetRows(specLines: string[]): BudgetRow[] | null {
  const table = sectionTable(specLines, (line) => line.startsWith(WORDS_HEADING));
  if (!table) return null;
  return table.slice(2).flatMap((line, i) => {
    const cells = splitCells(line);
    return (cells[0] ?? '').startsWith('<') ? [] : [parseRow(cells, i + 1)];
  });
}

function rowFailures({ row, base, now }: RowMeasure, ref: string): string[] {
  if (row.path === null || (base === null && now === null)) return [`fila ${row.index} «${row.cell}»: sin ruta que exista entre comillas invertidas`];
  if (row.cap === null && !row.unmeasured) return [`fila ${row.index} «${row.path}»: sin tope en «Medido / tope» ni en «Tope propuesto»`];
  const before = base ?? 0;
  const after = now ?? 0;
  return [
    ...(row.cap !== null && after > row.cap ? [`${row.path}: ${after} palabras pasan del tope ${row.cap} que promete la spec`] : []),
    ...(row.promisesBalance && after > before ? [`${row.path}: saldo ${signed(after - before)} (${ref} ${before} → ${after}) y la spec promete saldo ≤ 0`] : []),
    ...(row.unmeasured && after !== before ? [`${row.path}: tope sin medir y la rama lo cambia (${before} → ${after}); mide el tope y escríbelo en la spec: es un desvío`] : []),
  ];
}

export function rowVerdict(measure: RowMeasure, ref: string): { lines: string[]; failed: boolean } {
  const failures = rowFailures(measure, ref);
  if (failures.length > 0) return { lines: failures, failed: true };
  const { row, base, now } = measure;
  const change = `${base ?? 0} → ${now ?? 0} (${signed((now ?? 0) - (base ?? 0))})`;
  return { lines: [row.unmeasured ? `${row.path}: tope sin medir, ${change}` : `${row.path}: ${change}, tope ${row.cap}`], failed: false };
}

export function summaryLine(failed: number, total: number): string {
  return failed === 0 ? `Topes de palabras: ${total} filas, todas cumplen` : `Topes de palabras: ${failed} de ${total} filas no cumplen`;
}

const toPosix = (path: string) => path.split(sep).join('/');
const countsInFolder = (path: string) => path.endsWith('.md') && !MIGRATIONS.test(path);

function wordsOnDisk(root: string, path: string): number | null {
  const full = join(root, path);
  if (!existsSync(full)) return null;
  if (!statSync(full).isDirectory()) return countWords(readFileSync(full, 'utf8'));
  return readdirSync(full, { recursive: true, encoding: 'utf8' })
    .filter((entry) => countsInFolder(toPosix(join(path, entry))) && statSync(join(full, entry)).isFile())
    .reduce((sum, entry) => sum + countWords(readFileSync(join(full, entry), 'utf8')), 0);
}

// git en la raíz del proyecto: ls-tree da rutas relativas a ella y `<sha>:./<ruta>` las resuelve igual, aunque el repo empiece más arriba.
function contentsAtBase(root: string, base: Base, files: string[]): (string | null)[] {
  const contents = catFileBatch(root, files.map((file) => `${base.sha}:./${file}`));
  if (contents === null) throw new Error(`git dijo: no pudo leer ${files.join(', ')} en ${base.ref}`);
  return contents;
}

// Con el merge-base ya resuelto, ls-tree solo falla por la ruta (fuera del repo): la fila no tiene ruta que exista.
function wordsAtBase(root: string, base: Base, path: string): number | null {
  const listed = gitSync(root, ['ls-tree', '-r', '--name-only', base.sha, '--', path]) ?? [];
  if (listed.length === 0) return null;
  const isFile = listed.length === 1 && listed[0] === path.replace(/\/$/, '');
  const files = isFile ? listed : listed.filter(countsInFolder);
  return contentsAtBase(root, base, files).reduce((sum, content) => sum + countWords(content ?? ''), 0);
}

function measureRow(row: BudgetRow, root: string, base: Base): RowMeasure {
  if (row.path === null) return { row, base: null, now: null };
  return { row, base: wordsAtBase(root, base, row.path), now: wordsOnDisk(root, row.path) };
}

function checkRows(rows: BudgetRow[], root: string, base: Base): WordsResult {
  const verdicts = rows.map((row) => rowVerdict(measureRow(row, root, base), base.ref));
  const failed = verdicts.filter((verdict) => verdict.failed).length;
  return { lines: [...verdicts.flatMap((verdict) => verdict.lines), summaryLine(failed, rows.length)], code: failed === 0 ? 0 : 1 };
}

function ownFolder(root: string, artifact: string): string | null {
  const folder = relative(resolve(root), dirname(resolve(artifact)));
  return folder === '' || folder.startsWith('..') || isAbsolute(folder) ? null : `${toPosix(folder)}/`;
}

function changedMarkdown(root: string, sha: string, artifact: string): string[] {
  const tracked = gitSync(root, ['diff', '--name-only', '--no-renames', '--relative', sha, '--', '*.md']) ?? [];
  const untracked = gitSync(root, ['ls-files', '--others', '--exclude-standard', '--', '*.md']) ?? [];
  const own = ownFolder(root, artifact);
  return [...new Set([...tracked, ...untracked])].filter((path) => own === null || !path.startsWith(own)).sort(byCodeUnits);
}

function listChanges(root: string, base: Base, artifact: string): WordsResult {
  const changed = changedMarkdown(root, base.sha, artifact);
  if (changed.length === 0) return { lines: [`Sin tabla «Topes de palabras» y ningún .md cambia frente a ${base.ref}`], code: 0 };
  const before = contentsAtBase(root, base, changed);
  const lines = changed.map((path, index) => {
    const was = countWords(before[index] ?? '');
    const now = wordsOnDisk(root, path) ?? 0;
    return `${path}: ${was} → ${now} (${signed(now - was)})`;
  });
  return { lines: ['Sin tabla «Topes de palabras»: si alguno de estos tiene tope, la spec lleva su fila', ...lines], code: 0 };
}

export interface ChangedWords {
  lines: string[];
  failed: number;
  checked: number;
  gitError: string | null;
}

export async function baseRef(explicit: string | null, projectRoot: string): Promise<string | null> {
  if (explicit !== null) return explicit;
  const into = configuredMergeInto(projectRoot);
  if (into === null) return null;
  const remote = await remoteForBranch(projectRoot, into);
  return remote === null ? into : `${remote}/${into}`;
}

export async function mergeBaseOf(projectRoot: string, ref: string): Promise<Base | string> {
  const mergeBase = await git(projectRoot, ['merge-base', 'HEAD', ref]);
  return mergeBase.code === 0 ? { sha: mergeBase.stdout.trim(), ref } : `git dijo: ${firstLine(mergeBase.stderr) || `sin historia común entre HEAD y ${ref}`}`;
}

const specRows = (artifact: string) => budgetRows(readFileSync(artifact, 'utf8').split('\n'));

export async function checkWords(artifact: string, projectRoot: string, ref: string): Promise<WordsResult> {
  const base = await mergeBaseOf(projectRoot, ref);
  if (typeof base === 'string') return { lines: [base], code: 1 };
  const rows = specRows(artifact);
  return rows === null || rows.length === 0 ? listChanges(projectRoot, base, artifact) : checkRows(rows, projectRoot, base);
}

// Solo las filas cuyo recuento cambia frente al merge-base: una fila que la rama no toca no puede romper lo que promete.
export async function checkChangedWords(rows: BudgetRow[], projectRoot: string, ref: string): Promise<ChangedWords> {
  const base = await mergeBaseOf(projectRoot, ref);
  if (typeof base === 'string') return { lines: [], failed: 0, checked: 0, gitError: base };
  const changed = rows.map((row) => measureRow(row, projectRoot, base)).filter(({ base: was, now }) => (was ?? 0) !== (now ?? 0));
  const verdicts = changed.map((measure) => rowVerdict(measure, base.ref));
  return { lines: verdicts.flatMap((verdict) => verdict.lines), failed: verdicts.filter((verdict) => verdict.failed).length, checked: changed.length, gitError: null };
}
