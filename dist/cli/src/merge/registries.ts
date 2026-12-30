import { readFileSync, writeFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { DomainError } from '../cli/args.ts';
import { estimationLogPath } from '../cli/layout.ts';
import { generateEstimationLog, writeEstimationLog } from '../estimation/log.ts';
import { git } from '../git/git.ts';
import { sortRoadmap } from '../roadmap/sort.ts';
import { abortMerge } from './abort.ts';
import type { MergeAttempt } from './attempt.ts';
import { completed, headerOf, mergeCompleted, mixesColumns } from './columns.ts';
import { dedupeRows, idColumn, lineKey, mergeKeyedHunk, TABLE_SEPARATOR, tableHeaders, type KeyedMerge } from './keyed.ts';
import { MARKER, mergirafRuns, solveWithMergiraf } from './mergiraf.ts';
import { mergeRequirementLines } from './requirement-lines.ts';
import { failureReport } from './verify.ts';

const ROADMAP_FILE = 'ROADMAP.md';
const LOG = /estimation-log\.md$/i;
const HUNK = /^<<<<<<< [^\n]*\n(.*?)^\|\|\|\|\|\|\| [^\n]*\n(.*?)^=======\r?\n(.*?)^>>>>>>> [^\n]*(?:\n|(?![\s\S]))/gms;

export const KEYED_REGISTRIES = ['.docs/sdd/roadmap.md', '.docs/sdd/changelog.md', ROADMAP_FILE, 'CHANGELOG.md', '.docs/sdd/steering/debt.md'];

export function isRegistry(file: string): boolean {
  return KEYED_REGISTRIES.includes(file) || basename(file).toLowerCase() === 'estimation-log.md';
}

interface Conflict {
  path: string;
  content: string;
  hunks: RegExpMatchArray[];
  headers: Set<string>;
  base: string[];
  // Solo ROADMAP.md lo ordena «roadmap sort»: en los demás registros no se mueve ninguna fila.
  isRoadmap: boolean;
}

const staged = async (worktree: string, stage: number, file: string) => (await git(worktree, ['show', `:${stage}:${file}`])).stdout;

// null: las tres versiones tienen las mismas columnas y vale el conflicto de git.
async function completedConflict(worktree: string, base: string): Promise<Pick<Conflict, 'content' | 'base'> | null> {
  const versions = { ours: await staged(worktree, 2, ROADMAP_FILE), base, theirs: await staged(worktree, 3, ROADMAP_FILE) };
  if (!mixesColumns(versions)) return null;
  return { content: await mergeCompleted(versions), base: completed(base).split(/\r?\n/) };
}

async function readConflict(worktree: string, file: string): Promise<Conflict | null> {
  // Sin versión en la base (los dos lados crean el fichero) no hay líneas existentes que respetar: decide una persona.
  if ((await git(worktree, ['rev-parse', '--verify', '--quiet', `:1:${file}`])).code !== 0) return null;
  // diff3 y no zdiff3: zdiff3 saca las líneas comunes del trozo, y unir los dos lados dejaría un bloque sin cerrar; mergiraf tampoco lee zdiff3.
  if ((await git(worktree, ['checkout', '--conflict=diff3', '--', file])).code !== 0) return null;
  const path = join(worktree, file);
  const original = await staged(worktree, 1, file);
  const isRoadmap = file === ROADMAP_FILE;
  const widened = isRoadmap ? await completedConflict(worktree, original) : null;
  const { content, base } = widened ?? { content: readFileSync(path, 'utf8'), base: original.split(/\r?\n/) };
  const hunks = [...content.matchAll(HUNK)];
  // La persona resuelve el choque ya con todas las columnas; sin trozos se deja el fichero de git, que sí lleva marcas.
  if (widened && hunks.length > 0) writeFileSync(path, content, 'utf8');
  // Un binario no lleva marcas: no hay nada que unir.
  if (hunks.length === 0 && widened === null) return null;
  return { path, content, hunks, headers: tableHeaders(base), base, isRoadmap };
}

function rowsById(lines: string[]): Map<string, string[]> {
  const rows = new Map<string, string[]>();
  for (const line of lines.filter((candidate) => candidate.startsWith('|'))) {
    const id = lineKey(line);
    if (id !== null) rows.set(id, [...(rows.get(id) ?? []), line.trimEnd()]);
  }
  return rows;
}

// Git puede partir el movimiento de una fila en trozos que solo añaden: unidos, quedaría dos veces.
function splitsARow(base: string[], merged: string): boolean {
  const found = rowsById(merged.split('\n'));
  return [...rowsById(base)].some(([id, rows]) => rows.length === 1 && new Set(found.get(id)).size > 1);
}

function writeMerged(path: string, merged: string): boolean {
  if (MARKER.test(merged)) return false;
  writeFileSync(path, merged, 'utf8');
  return true;
}

// La rama destino va primero: en un merge de sincronización es el lado de fuera.
const inDestinationOrder = (attempt: MergeAttempt, ours: string, theirs: string) => (attempt.mergedDestination !== undefined ? [theirs, ours] : [ours, theirs]);

const reportDuplicates = (attempt: MergeAttempt, file: string, ids: string[]) =>
  ids.forEach((id) => attempt.report(`registros: dos filas distintas con el id '${id}' en ${file}; se quedan las dos, revísalas`));

function joinAdded(attempt: MergeAttempt, file: string, [ours, theirs]: string[]): string {
  const joined = inDestinationOrder(attempt, ours, theirs).join('');
  if (!KEYED_REGISTRIES.includes(file)) return joined;
  const { lines, duplicates } = dedupeRows(toLines(joined));
  reportDuplicates(attempt, file, duplicates);
  return linesToText(lines);
}

async function mergeAddedLines(attempt: MergeAttempt, file: string): Promise<boolean> {
  const conflict = await readConflict(attempt.worktree, file);
  if (conflict === null || conflict.hunks.some((match) => match[2] !== '')) return false;
  const warnings: string[] = [];
  const buffered = { ...attempt, report: (line: string) => { warnings.push(line); } };
  const merged = conflict.content.replace(HUNK, (_all, ours: string, _base: string, theirs: string) => joinAdded(buffered, file, [ours, theirs]));
  if ((conflict.isRoadmap && splitsARow(conflict.base, merged)) || !writeMerged(conflict.path, merged)) return false;
  warnings.forEach((line) => attempt.report(line));
  return true;
}

const toLines = (text: string) => (text === '' ? [] : text.replace(/\n$/, '').split('\n'));
const linesToText = (lines: string[]) => lines.map((line) => `${line}\n`).join('');

// La columna de id es la de la tabla en la que cae el trozo: se busca su cabecera en las filas de encima.
function columnBefore(content: string, index: number): number {
  const above = content.slice(0, index).split(/\r?\n/).slice(0, -1);
  for (let at = above.length - 1; at >= 0 && above[at].startsWith('|'); at--) {
    if (TABLE_SEPARATOR.test(above[at + 1] ?? '')) return idColumn(above[at]);
  }
  return 0;
}

const headingBefore = (content: string, index: number) => content.slice(0, index).split(/\r?\n/).findLast((line) => line.startsWith('## '));

function mergeHunkById(attempt: MergeAttempt, hunk: RegExpMatchArray, conflict: Conflict): KeyedMerge | null {
  const [, ours, base, theirs] = hunk;
  const [first, second] = inDestinationOrder(attempt, ours, theirs);
  const at = hunk.index ?? 0;
  const above = conflict.isRoadmap ? (headingBefore(conflict.content, at) ?? '') : undefined;
  const context = { headers: conflict.headers, column: columnBefore(conflict.content, at), above };
  return mergeKeyedHunk({ ours: toLines(first), base: toLines(base), theirs: toLines(second) }, context);
}

// null: «roadmap sort» no puede con el fichero.
function sortedRoadmap(text: string): string | null {
  try {
    return sortRoadmap(text.split('\n'), headerOf(text)).join('\n');
  } catch (error) {
    if (error instanceof DomainError) return null;
    throw error;
  }
}

// null: decide una persona. Sin filas movidas, un fichero que «sort» no entiende se queda como lo dejó la unión.
function finished(conflict: Conflict, joined: string, moved: boolean): string | null {
  if (!conflict.isRoadmap) return joined;
  if (splitsARow(conflict.base, joined)) return null;
  return sortedRoadmap(joined) ?? (moved ? null : joined);
}

async function mergeRowsById(attempt: MergeAttempt, file: string): Promise<boolean> {
  const conflict = await readConflict(attempt.worktree, file);
  if (conflict === null) return false;
  const merges = conflict.hunks.map((hunk) => mergeHunkById(attempt, hunk, conflict));
  const resolved = merges.filter((merge): merge is KeyedMerge => merge !== null);
  if (resolved.length !== merges.length) return false;
  let next = 0;
  const joined = conflict.content.replace(HUNK, () => linesToText(resolved[next++].lines));
  const merged = finished(conflict, joined, resolved.some((merge) => merge.reordered));
  if (merged === null || !writeMerged(conflict.path, merged)) return false;
  reportDuplicates(attempt, file, resolved.flatMap((merge) => merge.duplicates));
  return true;
}

function regenerateLog(worktree: string): void {
  const { text, docsPath } = generateEstimationLog(worktree, () => undefined);
  writeEstimationLog(text, estimationLogPath(docsPath), () => undefined);
}

const isCapability = (file: string) => file.startsWith('.docs/sdd/capabilities/');

function mergeRequirementHunk(attempt: MergeAttempt, file: string, [, ours, base, theirs]: RegExpMatchArray): string | null {
  if (base === '') return joinAdded(attempt, file, [ours, theirs]);
  const lines = mergeRequirementLines({ ours: toLines(ours), base: toLines(base), theirs: toLines(theirs) });
  return lines === null ? null : linesToText(lines);
}

async function mergeRequirements(attempt: MergeAttempt, file: string): Promise<boolean> {
  const conflict = await readConflict(attempt.worktree, file);
  if (conflict === null) return false;
  const merges = conflict.hunks.map((hunk) => mergeRequirementHunk(attempt, file, hunk));
  const resolved = merges.filter((merge): merge is string => merge !== null);
  if (resolved.length !== merges.length) return false;
  let next = 0;
  return writeMerged(conflict.path, conflict.content.replace(HUNK, () => resolved[next++]));
}

async function resolvedByKit(attempt: MergeAttempt, file: string): Promise<boolean> {
  if (KEYED_REGISTRIES.includes(file) && (await mergeRowsById(attempt, file))) return true;
  if (isCapability(file)) return mergeRequirements(attempt, file);
  return mergeAddedLines(attempt, file);
}

async function unresolvedByKit(attempt: MergeAttempt, files: string[]): Promise<string[]> {
  const left: string[] = [];
  for (const file of files) {
    if (!(await resolvedByKit(attempt, file))) left.push(file);
  }
  return left;
}

async function stageResolution(worktree: string, files: string[]): Promise<void> {
  if (files.length === 0) return;
  if (files.some((file) => LOG.test(file))) regenerateLog(worktree);
  await git(worktree, ['add', '--', ...files]);
}

// Sin nada en conflicto, un commit rechazado es del hook: decir «conflicto» manda a buscar marcas que no hay.
async function commitResolution(worktree: string, conflicted: string[]): Promise<void> {
  await stageResolution(worktree, conflicted);
  const { code, stdout, stderr } = await git(worktree, ['commit', '--no-edit']);
  if (code === 0) return;
  await abortMerge(worktree);
  const output = `${stdout}\n${stderr}`.split(/\r?\n/).filter((line) => line !== '');
  throw new DomainError(`verificación: el hook rechazó el merge.\n${failureReport(output)}`);
}

// Mergiraf solo une código: lo que une lo verifica la suite, y en los documentos nadie lo haría.
const isCode = (file: string) => !file.startsWith('.docs/') && !file.toLowerCase().endsWith('.md');

async function stillConflicted(buffered: MergeAttempt, conflicted: string[], reportNow: (line: string) => void): Promise<string[]> {
  const left = await unresolvedByKit(buffered, conflicted.filter((name) => !LOG.test(name)));
  const code = left.filter(isCode);
  if (code.length === 0 || !mergirafRuns()) return left;
  const unsolved = await solveWithMergiraf(buffered.worktree, code, { onSolved: buffered.report, onUnsolved: reportNow });
  return [...left.filter((file) => !isCode(file)), ...unsolved];
}

// Devuelve los ficheros que siguen en conflicto; sin ninguno, el merge queda commiteado.
// En un merge de sincronización lo resuelto se queda en el índice aunque quede algo: el merge sigue a medias para una persona.
// Los avisos de lo resuelto solo valen si lo resuelto se queda; lo que no se resuelve se dice siempre.
export async function resolveConflicts(attempt: MergeAttempt, conflicted: string[]): Promise<string[]> {
  const pending: string[] = [];
  const buffered = { ...attempt, report: (line: string) => { pending.push(line); } };
  const left = await stillConflicted(buffered, conflicted, attempt.report);
  if (left.length > 0 && attempt.mergedDestination === undefined) return left;
  if (left.length > 0) await stageResolution(attempt.worktree, conflicted.filter((file) => !left.includes(file)));
  else await commitResolution(attempt.worktree, conflicted);
  pending.forEach((line) => attempt.report(line));
  return left;
}
