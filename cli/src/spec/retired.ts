import { existsSync, readFileSync, realpathSync } from 'node:fs';
import { join, posix, relative, sep } from 'node:path';
import { git } from '../git/git.ts';

export const RETIRED_HEADING = '## Lo que se retira o cambia de forma';
const MIN_LITERAL = 4;
const MAX_UNNAMED_FILES = 20;
const CHECK_ATTR_CHUNK = 200;
const EVENT_FOLDERS = ['changes', 'decisions', 'field-reports', 'kit-feedback'];

export interface RetiredRow {
  index: number;
  literals: string[];
  shortLiterals: string[];
  tokens: string[];
}

interface Span {
  text: string;
  start: number;
  end: number;
}

export interface RetiredResult {
  lines: string[];
  code: number;
}

function splitCells(line: string): string[] {
  const cells = line.trim().replace(/^\|/, '').replace(/(?<!\\)\|$/, '').split(/(?<!\\)\|/);
  return cells.map((cell) => cell.replaceAll('\\|', '|').trim());
}

function sectionTable(lines: string[]): string[] | null {
  const start = lines.findIndex((line) => line.trimEnd() === RETIRED_HEADING);
  if (start < 0) return null;
  const rest = lines.slice(start + 1);
  const end = rest.findIndex((line) => /^#{1,2} /.test(line));
  return (end < 0 ? rest : rest.slice(0, end)).filter((line) => line.trim().startsWith('|'));
}

function closingAt(cell: string, from: number): Span | null {
  if (cell[from] === '«') {
    const close = cell.indexOf('»', from + 1);
    return close < 0 ? null : { text: cell.slice(from + 1, close), start: from, end: close + 1 };
  }
  const fence = /^`+/.exec(cell.slice(from))?.[0] ?? '';
  const close = cell.indexOf(fence, from + fence.length);
  return close < 0 ? null : { text: cell.slice(from + fence.length, close), start: from, end: close + fence.length };
}

// Lo de dentro de un «» o de unas comillas invertidas, de izquierda a derecha; una → fuera de ellos corta la celda.
function quotedSpans(cell: string, stopAtArrow: boolean): Span[] {
  const spans: Span[] = [];
  for (let at = 0; at < cell.length; at++) {
    if (stopAtArrow && cell[at] === '→') break;
    if (cell[at] !== '«' && cell[at] !== '`') continue;
    const span = closingAt(cell, at);
    if (!span) break;
    spans.push(span);
    at = span.end - 1;
  }
  return spans;
}

const LINE_TAIL = /(:\d+([,-]\d+)*)+$/;
const looksLikePath = (word: string) => word.includes('/') || /\.[A-Za-z0-9]+$/.test(word);

function fileTokens(cell: string): string[] {
  const spans = quotedSpans(cell, false).filter((span) => cell[span.start] === '`');
  const outside = spans.reduceRight((text, span) => text.slice(0, span.start) + ' ' + text.slice(span.end), cell);
  const words = outside.split(/[\s;,()]+/).filter((word) => !word.startsWith(':')).map((word) => word.replace(LINE_TAIL, '')).filter(looksLikePath);
  const quoted = spans.map((span) => span.text.trim()).filter((token) => token !== '' && !token.startsWith(':'));
  return [...quoted.map((token) => token.replace(LINE_TAIL, '')), ...words];
}

function parseRow(cells: string[], columns: { what: number; where: number }, index: number): RetiredRow {
  const found = quotedSpans(cells[columns.what] ?? '', true).map((span) => span.text.trim()).filter((text) => text !== '');
  return {
    index,
    literals: found.filter((text) => text.length >= MIN_LITERAL),
    shortLiterals: found.filter((text) => text.length < MIN_LITERAL),
    tokens: fileTokens(cells[columns.where] ?? ''),
  };
}

export function retiredRows(specLines: string[]): RetiredRow[] | null {
  const table = sectionTable(specLines.map((line) => line.replace(/\r$/, '')));
  if (!table) return null;
  if (table.length < 2) return [];
  const header = splitCells(table[0]);
  const columns = { what: header.indexOf('Qué'), where: header.indexOf('Dónde aparece') };
  return table.slice(2).flatMap((line, i) => {
    const cells = splitCells(line);
    if (/^<.*>$/.test(cells[columns.what] ?? '')) return [];
    return [parseRow(cells, columns, i + 1)];
  });
}

function globRegex(glob: string): RegExp | null {
  if (!glob.includes('/') || glob.split('/').every((segment) => segment.includes('*'))) return null;
  const body = glob.split(/(\*\*|\*)/).map((part) => (part === '**' ? '.*' : part === '*' ? '[^/]*' : part.replace(/[.+?^${}()|[\]\\]/g, '\\$&'))).join('');
  return new RegExp(`(^|/)${body}$`);
}

export function isNamed(hitPath: string, tokens: string[], hitPaths: string[]): boolean {
  const base = posix.basename(hitPath);
  return tokens.some((raw) => {
    const token = raw.replaceAll('\\', '/').replace(/^\.\//, '');
    if (token.includes('*')) return globRegex(token)?.test(hitPath) ?? false;
    if (token.includes('/')) return hitPath === token || hitPath.endsWith(`/${token}`);
    return token === base && new Set(hitPaths.filter((path) => posix.basename(path) === base)).size === 1;
  });
}

const firstLine = (text: string) => text.split(/\r?\n/).find((line) => line.trim() !== '') ?? '';
const gitFailure = (stderr: string): RetiredResult => ({ lines: [`git dijo: ${firstLine(stderr)}`], code: 1 });

function excludedPathspecs(top: string, project: string): string[] {
  const prefix = project === '' ? '' : `${project}/`;
  const events = EVENT_FOLDERS.map((folder) => `:(exclude)${prefix}.docs/sdd/${folder}/`);
  const kitEvidence = existsSync(join(top, 'skills')) ? [':(exclude,glob)tests/*.md'] : [];
  return [...events, ':(exclude,icase,glob)**/changelog.md', ...kitEvidence];
}

// Fichero → su primera línea con el literal; null si git falla.
async function grepHits(top: string, literal: string, pathspecs: string[]): Promise<Map<string, number> | RetiredResult> {
  const result = await git(top, ['grep', '-z', '-n', '-F', '--untracked', '-e', literal, '--', '.', ...pathspecs]);
  if (result.code === 1) return new Map();
  if (result.code !== 0) return gitFailure(result.stderr);
  const hits = new Map<string, number>();
  for (const line of result.stdout.split('\n')) {
    const [path, number] = line.split('\0');
    if (number !== undefined && !hits.has(path)) hits.set(path, Number(number));
  }
  return hits;
}

async function generatedFiles(top: string, paths: string[]): Promise<Set<string> | RetiredResult> {
  const generated = new Set<string>();
  for (let at = 0; at < paths.length; at += CHECK_ATTR_CHUNK) {
    const result = await git(top, ['check-attr', '-z', 'linguist-generated', '--', ...paths.slice(at, at + CHECK_ATTR_CHUNK)]);
    if (result.code !== 0) return gitFailure(result.stderr);
    const fields = result.stdout.split('\0');
    for (let i = 0; i + 2 < fields.length; i += 3) {
      if (fields[i + 2] === 'set' || fields[i + 2] === 'true') generated.add(fields[i]);
    }
  }
  return generated;
}

function rowWarnings(row: RetiredRow): string[] {
  const short = row.shortLiterals.map((text) => `fila ${row.index} «${text}»: menos de ${MIN_LITERAL} caracteres, no se comprueba; cítalo con su contexto`);
  const none = row.literals.length + row.shortLiterals.length === 0 ? [`fila ${row.index} sin literal entre «» ni comillas invertidas: no se comprueba`] : [];
  return [...short, ...none];
}

function unnamedLines(row: RetiredRow, literal: string, unnamed: [string, number][]): string[] {
  if (unnamed.length > MAX_UNNAMED_FILES) {
    const sample = unnamed.slice(0, 3).map(([path]) => path).join(', ');
    return [`fila ${row.index} «${literal}»: ${unnamed.length} ficheros sin nombrar (${sample}…); si es contexto, quítale las comillas`];
  }
  return unnamed.map(([path, line]) => `fila ${row.index} «${literal}»: ${path}:${line} no sale en «Dónde aparece»`);
}

async function repoRoot(projectRoot: string): Promise<{ top: string; project: string } | RetiredResult> {
  const result = await git(projectRoot, ['rev-parse', '--show-toplevel']);
  if (result.code !== 0) return gitFailure(result.stderr);
  const top = result.stdout.trim();
  return { top, project: relative(realpathSync(top), realpathSync(projectRoot)).split(sep).join('/') };
}

const isFailure = (value: unknown): value is RetiredResult => typeof value === 'object' && value !== null && 'code' in value;

export async function checkRetired(specPath: string, projectRoot: string): Promise<RetiredResult> {
  const rows = retiredRows(readFileSync(specPath, 'utf8').split('\n'));
  if (!rows) return { lines: [`${specPath}: falta la sección «${RETIRED_HEADING}»`], code: 1 };
  if (!rows.length) return { lines: ['Lo que se retira: sin filas'], code: 0 };
  const root = await repoRoot(projectRoot);
  if (isFailure(root)) return root;
  const pathspecs = excludedPathspecs(root.top, root.project);
  const searched: { row: RetiredRow; literal: string; hits: Map<string, number> }[] = [];
  for (const row of rows) {
    for (const literal of row.literals) {
      const hits = await grepHits(root.top, literal, pathspecs);
      if (isFailure(hits)) return hits;
      searched.push({ row, literal, hits });
    }
  }
  const generated = await generatedFiles(root.top, [...new Set(searched.flatMap(({ hits }) => [...hits.keys()]))]);
  if (isFailure(generated)) return generated;
  const warnings = rows.flatMap(rowWarnings);
  const failures = searched.flatMap(({ row, literal, hits }) => {
    const kept = [...hits].filter(([path]) => !generated.has(path));
    const paths = kept.map(([path]) => path);
    return unnamedLines(row, literal, kept.filter(([path]) => !isNamed(path, row.tokens, paths)));
  });
  if (failures.length) return { lines: [...failures, ...warnings], code: 1 };
  const literalCount = searched.length;
  const summary = literalCount
    ? `Lo que se retira: nombrados todos los aciertos (literales: ${literalCount}, filas: ${new Set(searched.map(({ row }) => row.index)).size})`
    : 'Lo que se retira: ningún literal que comprobar';
  return { lines: [...warnings, summary], code: 0 };
}
