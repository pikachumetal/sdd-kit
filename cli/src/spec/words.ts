import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, isAbsolute, join, relative, resolve, sep } from 'node:path';
import { countWords, signed } from '../anchors/words.ts';
import { catFileBatch, git, gitSync } from '../git/git.ts';
import { splitCells } from './retired.ts';

export const WORDS_HEADING = '## Topes de palabras';
const BALANCE_MARK = 'saldo ≤ 0';
const NUMBER = String.raw`\d{1,3}(?:\.\d{3})+|\d+`;
const WHOLE_NUMBER = new RegExp(`^(?:${NUMBER})$`);
const LEADING_NUMBER = new RegExp(`^(${NUMBER})\\s*(?:$|\\(|·)`);
const MEASURED_CAP = new RegExp(`^[^/]*/\\s*(${NUMBER})$`);
const MIGRATIONS = /(^|\/)references\/migrations\//;

export interface BudgetRow {
  index: number;
  cell: string;
  path: string | null;
  cap: number | null;
  promisesBalance: boolean;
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

export function wordNumber(text: string): number | null {
  return WHOLE_NUMBER.test(text) ? Number(text.replaceAll('.', '')) : null;
}

function sectionTable(lines: string[]): string[] | null {
  const plain = lines.map((line) => line.replace(/\r$/, ''));
  const start = plain.findIndex((line) => line.startsWith(WORDS_HEADING));
  if (start < 0) return null;
  const rest = plain.slice(start + 1);
  const end = rest.findIndex((line) => /^#{1,2} /.test(line));
  return (end < 0 ? rest : rest.slice(0, end)).filter((line) => line.trim().startsWith('|'));
}

function rowCap(measured: string, proposed: string): number | null {
  if (/^sin cambio/i.test(proposed)) return wordNumber(MEASURED_CAP.exec(measured)?.[1] ?? '');
  return wordNumber(LEADING_NUMBER.exec(proposed)?.[1] ?? '');
}

function parseRow(cells: string[], index: number): BudgetRow {
  const [cell = '', measured = '', , proposed = ''] = cells;
  const path = /`+([^`]+?)`+/.exec(cell)?.[1].trim() || null;
  return { index, cell, path, cap: rowCap(measured.trim(), proposed.trim()), promisesBalance: proposed.includes(BALANCE_MARK) };
}

export function budgetRows(specLines: string[]): BudgetRow[] | null {
  const table = sectionTable(specLines);
  if (!table) return null;
  return table.slice(2).flatMap((line, i) => {
    const cells = splitCells(line);
    return (cells[0] ?? '').startsWith('<') ? [] : [parseRow(cells, i + 1)];
  });
}

function rowFailures({ row, base, now }: RowMeasure, ref: string): string[] {
  if (row.path === null || (base === null && now === null)) return [`fila ${row.index} «${row.cell}»: sin ruta que exista entre comillas invertidas`];
  if (row.cap === null) return [`fila ${row.index} «${row.path}»: sin tope en «Medido / tope» ni en «Tope propuesto»`];
  const before = base ?? 0;
  const after = now ?? 0;
  return [
    ...(after > row.cap ? [`${row.path}: ${after} palabras pasan del tope ${row.cap} que promete la spec`] : []),
    ...(row.promisesBalance && after > before ? [`${row.path}: saldo ${signed(after - before)} (${ref} ${before} → ${after}) y la spec promete saldo ≤ 0`] : []),
  ];
}

export function rowLines(measure: RowMeasure, ref: string): string[] {
  const failures = rowFailures(measure, ref);
  if (failures.length > 0) return failures;
  const { row, base, now } = measure;
  return [`${row.path}: ${base ?? 0} → ${now ?? 0} (${signed((now ?? 0) - (base ?? 0))}), tope ${row.cap}`];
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
function wordsAtBase(root: string, sha: string, path: string): number | null {
  const listed = gitSync(root, ['ls-tree', '-r', '--name-only', sha, '--', path]) ?? [];
  if (listed.length === 0) return null;
  const isFile = listed.length === 1 && listed[0] === path.replace(/\/$/, '');
  const files = isFile ? listed : listed.filter(countsInFolder);
  const contents = catFileBatch(root, files.map((file) => `${sha}:./${file}`)) ?? [];
  return contents.reduce((sum, content) => sum + countWords(content ?? ''), 0);
}

function measure(row: BudgetRow, root: string, sha: string): RowMeasure {
  if (row.path === null) return { row, base: null, now: null };
  return { row, base: wordsAtBase(root, sha, row.path), now: wordsOnDisk(root, row.path) };
}

function checkRows(rows: BudgetRow[], root: string, base: { sha: string; ref: string }): WordsResult {
  const measures = rows.map((row) => measure(row, root, base.sha));
  const failed = measures.filter((measure) => rowFailures(measure, base.ref).length > 0).length;
  const lines = [...measures.flatMap((measure) => rowLines(measure, base.ref)), summaryLine(failed, rows.length)];
  return { lines, code: failed === 0 ? 0 : 1 };
}

function ownFolder(root: string, artifact: string): string | null {
  const folder = relative(resolve(root), dirname(resolve(artifact)));
  return folder === '' || folder.startsWith('..') || isAbsolute(folder) ? null : `${toPosix(folder)}/`;
}

function changedMarkdown(root: string, sha: string, artifact: string): string[] {
  const tracked = gitSync(root, ['diff', '--name-only', '--relative', sha, '--', '*.md']) ?? [];
  const untracked = gitSync(root, ['ls-files', '--others', '--exclude-standard', '--', '*.md']) ?? [];
  const own = ownFolder(root, artifact);
  const paths = [...new Set([...tracked, ...untracked])].filter((path) => own === null || !path.startsWith(own));
  return paths.sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
}

function listChanges(root: string, base: { sha: string; ref: string }, artifact: string): WordsResult {
  const changed = changedMarkdown(root, base.sha, artifact);
  if (changed.length === 0) return { lines: [`Sin tabla «Topes de palabras» y ningún .md cambia frente a ${base.ref}`], code: 0 };
  const lines = changed.map((path) => {
    const before = wordsAtBase(root, base.sha, path) ?? 0;
    const after = wordsOnDisk(root, path) ?? 0;
    return `${path}: ${before} → ${after} (${signed(after - before)})`;
  });
  return { lines: ['Sin tabla «Topes de palabras»: si alguno de estos tiene tope, la spec lleva su fila', ...lines], code: 0 };
}

const firstLine = (text: string) => text.split(/\r?\n/).find((line) => line.trim() !== '') ?? '';

export async function checkWords(artifact: string, projectRoot: string, ref: string): Promise<WordsResult> {
  const mergeBase = await git(projectRoot, ['merge-base', 'HEAD', ref]);
  if (mergeBase.code !== 0) return { lines: [`git dijo: ${firstLine(mergeBase.stderr)}`], code: 1 };
  const base = { sha: mergeBase.stdout.trim(), ref };
  const rows = budgetRows(readFileSync(artifact, 'utf8').split('\n'));
  return rows === null || rows.length === 0 ? listChanges(projectRoot, base, artifact) : checkRows(rows, projectRoot, base);
}
