import { existsSync, readFileSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { firstLine, git, GitError } from '../git/git.ts';
import { inlineCode, PROVEN_HEADING, specElements, withBlankFences, withoutInlineCode, type SpecElement } from './elements.ts';
import { EVENT_FOLDERS, splitCells } from './retired.ts';
import { mergeBaseOf } from './words.ts';

const COLUMNS = ['Qué', 'Debe cumplirse', 'Debe fallar'];
const WITH_THE_CODE = 'con el código';
const RECORD_FILES = ['roadmap.md', 'debt.md', 'changelog.md'].map((name) => `:(top,exclude,icase,glob)**/${name}`);
const RECORD_FOLDERS = EVENT_FOLDERS.map((name) => `:(top,exclude,glob)**/.docs/sdd/${name}/**`);
const UNAPPROVED = ['draft', 'in-review'];
// Al principio de la celda o tras un caso, una coma o una flecha: una salida que solo cita las palabras no cuenta.
const UNMEASURED = /(?:^|[→:;,.(]\s*)`?sin medir/i;
const UNMEASURED_WITH_REASON = /(?:^|[→:;,.(]\s*)`?sin medir — falta (?!<)\S/i;

export interface ProvenRow {
  index: number;
  source: string;
  what: string;
  cells: string[];
}

export interface ProvenResult {
  lines: string[];
  code: number;
}

interface ApprovedSpec {
  elements: SpecElement[];
  rows: Set<string>;
}

interface Contrast {
  rows: ProvenRow[];
  addedTitles: string[];
  approved: ApprovedSpec | null;
}

export function provenRows(specLines: string[]): ProvenRow[] | 'bad-header' | null {
  const lines = withBlankFences(specLines);
  const start = lines.findIndex((line) => line.trimEnd() === PROVEN_HEADING);
  if (start < 0) return null;
  const rest = lines.slice(start + 1);
  const end = rest.findIndex((line) => /^#{1,3} /.test(line));
  const table = rest.slice(0, end < 0 ? undefined : end).map((line) => line.trim()).filter((line) => line.startsWith('|'));
  if (table.length === 0) return null;
  if (splitCells(table[0]!).join('|') !== COLUMNS.join('|')) return 'bad-header';
  return table.slice(2).flatMap((source, i) => {
    const [what = '', holds = '', fails = ''] = splitCells(source);
    return /^<[^<>]*>$/.test(what) ? [] : [{ index: i + 1, source, what, cells: [holds, fails] }];
  });
}

function withoutTitles(what: string, titles: string[]): string {
  const longestFirst = [...titles].sort((a, b) => b.length - a.length);
  return longestFirst.reduce((text, title) => text.replaceAll(title, ''), what);
}

function hasOnlyAdded(what: string, addedTitles: string[]): boolean {
  const rest = withoutTitles(what, addedTitles);
  return rest !== what && /^[\s·]*$/.test(rest);
}

function cellFailure(wrapped: string, codeAllowed: boolean): string | null {
  const cell = /^`([^`]+)`$/.exec(wrapped)?.[1] ?? wrapped;
  if (cell === WITH_THE_CODE) return codeAllowed ? null : '«con el código» solo vale en «Debe cumplirse» de una fila que solo lleve ADDED';
  if (UNMEASURED.test(cell)) return UNMEASURED_WITH_REASON.test(cell) ? null : 'di qué falta para ejecutarlo («sin medir — falta <qué>»)';
  const prose = withoutInlineCode(cell);
  const isFilled = /\S\s*→\s*\S/.test(prose) && !/<caso>|<salida>/.test(prose);
  return isFilled ? null : 'falta «<caso> → <salida>»';
}

function missingLinks(row: ProvenRow, folder: string): string[] {
  const targets = [...withoutInlineCode(row.cells.join(' ')).matchAll(/\]\(([^)\s]+)\)/g)].map(([, target]) => target!);
  const files = targets.filter((target) => !/^(?:[a-z]+:|#)/i.test(target)).map((target) => target.replace(/#.*$/, ''));
  return files.filter((file) => !existsSync(join(folder, file)));
}

export function rowFailures(row: ProvenRow, addedTitles: string[], folder: string): string[] {
  const onlyAdded = hasOnlyAdded(row.what, addedTitles);
  const cells = row.cells.flatMap((cell, i) => {
    const failure = cellFailure(cell, onlyAdded && i === 0);
    return failure === null ? [] : [`fila ${row.index} «${COLUMNS[i + 1]}»: ${failure}`];
  });
  return [...cells, ...missingLinks(row, folder).map((file) => `fila ${row.index}: no existe ${file}`)];
}

function covers(row: ProvenRow, { kind, text }: SpecElement, addedTitles: string[]): boolean {
  if (kind === 'added') return withoutTitles(row.what, addedTitles.filter((title) => title !== text && title.includes(text))).includes(text);
  if (kind === 'objective') return new RegExp(`\\b${text}\\b`).test(row.what);
  return inlineCode(row.what).includes(text);
}

export function elementFailure(element: SpecElement, { rows, addedTitles, approved }: Contrast): string | null {
  const covering = rows.filter((row) => covers(row, element, addedTitles));
  const name = `línea ${element.line} «${element.text}»`;
  if (covering.length === 0) return `${name}: sin fila en «Lo nuevo, ejecutado»`;
  const isStale = approved !== null && element.kind !== 'literal' && covering.every((row) => approved.rows.has(row.source));
  return isStale ? `${name}: ha cambiado y su fila no` : null;
}

async function isInBase(cwd: string, base: string, text: string): Promise<boolean> {
  const forms = [...new Set([text, text.replaceAll('|', '\\|')])].flatMap((form) => ['-e', form]);
  const result = await git(cwd, ['grep', '-q', '-I', '-F', ...forms, base, '--', ':(top)', ...RECORD_FILES, ...RECORD_FOLDERS]);
  if (result.code !== 0 && result.stderr !== '') throw new GitError(result.stderr);
  return result.code === 0;
}

export function approvedFrom(lines: string[]): ApprovedSpec | null {
  const status = lines.map((line) => /^status:\s*["']?([\w-]+)/.exec(line)?.[1]).find(Boolean) ?? 'draft';
  if (UNAPPROVED.includes(status)) return null;
  const rows = provenRows(lines);
  return { elements: specElements(lines), rows: new Set(Array.isArray(rows) ? rows.map(({ source }) => source) : []) };
}

async function approvedSpec(artifact: string): Promise<ApprovedSpec | null> {
  const { code, stdout } = await git(dirname(artifact), ['show', `HEAD:./${basename(artifact)}`]);
  return code === 0 ? approvedFrom(stdout.split(/\r?\n/)) : null;
}

async function newElements(elements: SpecElement[], cwd: string, base: string): Promise<SpecElement[]> {
  const fresh: SpecElement[] = [];
  for (const element of elements) {
    if (element.kind !== 'literal' || !(await isInBase(cwd, base, element.text))) fresh.push(element);
  }
  return fresh;
}

export function provenVerdict(failures: string[], elementCount: number, rows: ProvenRow[]): ProvenResult {
  if (failures.length > 0) return { lines: failures, code: 1 };
  const unmeasured = rows.filter(({ what, cells }) => /sin medir/i.test([what, ...cells].join(' '))).length;
  if (unmeasured === 0) return { lines: [`Lo nuevo: todo con su salida (elementos: ${elementCount})`], code: 0 };
  return { lines: [`Lo nuevo: sin fallos (elementos: ${elementCount}, filas con sin medir: ${unmeasured})`], code: 0 };
}

async function contrastWithBase(artifact: string, projectRoot: string, ref: string): Promise<ProvenResult> {
  const lines = readFileSync(artifact, 'utf8').split(/\r?\n/);
  const base = await mergeBaseOf(projectRoot, ref);
  if (typeof base === 'string') return { lines: [base], code: 1 };
  const approved = await approvedSpec(artifact);
  const unchanged = new Set(approved?.elements.map(({ kind, block }) => `${kind} ${block}`));
  const all = specElements(lines);
  const elements = await newElements(all.filter(({ kind, block }) => !unchanged.has(`${kind} ${block}`)), projectRoot, base.sha);
  if (elements.length === 0) return { lines: ['Lo nuevo: nada que ejecutar'], code: 0 };
  const rows = provenRows(lines) ?? [];
  if (rows === 'bad-header') return { lines: [`Lo nuevo, ejecutado: la cabecera es «| ${COLUMNS.join(' | ')} |»`], code: 1 };
  const addedTitles = all.filter(({ kind }) => kind === 'added').map(({ text }) => text);
  const failures = [
    ...elements.flatMap((element) => elementFailure(element, { rows, addedTitles, approved }) ?? []),
    ...rows.flatMap((row) => rowFailures(row, addedTitles, dirname(artifact))),
  ];
  return provenVerdict(failures, elements.length, rows);
}

export async function checkProven(artifact: string, projectRoot: string, ref: string): Promise<ProvenResult> {
  try {
    return await contrastWithBase(artifact, projectRoot, ref);
  } catch (error) {
    if (error instanceof GitError) return { lines: [`git dijo: ${firstLine(error.message)}`], code: 1 };
    throw error;
  }
}
