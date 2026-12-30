import type { Person } from '../git/people.ts';
import { ASSIGNEE_COLUMN, STATE_COLUMN, assigneeOf, withCells } from './columns.ts';
import { cells, parseSections, tableBlocks } from './parse.ts';
import type { Block } from './parse.ts';
import { kindOf } from './now-next-later.ts';
import { canonicalState } from './sort.ts';
import { rowsOf } from './tables.ts';
import type { Row } from './tables.ts';

export type MarkOutcome = { kind: 'marked'; lines: string[] } | { kind: 'none' } | { kind: 'taken' } | { kind: 'later' } | { kind: 'ambiguous' } | { kind: 'assigned'; to: string } | { kind: 'anonymous' };

export interface Starting {
  person: Person | null;
  // El nombre que el usuario ha confirmado quitar de la fila.
  reassign: string | null;
}

export const ROADMAP_FILE = 'ROADMAP.md';
const WILDCARD_ID = '0000';
const PENDING = '⏳';
const STARTED = '🔄';
const PARKED = '⏸️';
const SETTLED_IN_NOW = new Set(['✅', '🧪', '🔄']);
const COMMIT_MARK = '\0';

export const BRANCH_TRAILER = 'Rama';
export const STARTS_LOG_FORMAT = `--format=%x00%aN%x09%ad%x09%H%x09%(trailers:key=${BRANCH_TRAILER},valueonly,separator=)`;

export interface Starter {
  name: string;
  when: string;
  sha: string;
  branch: string;
}

export interface OwnStart {
  starter: Starter | null;
  person: Person | null;
  branch: string;
}

interface RowCommit extends Starter {
  added: string[];
  removed: string[];
}

interface Located {
  row: Row;
  kind: string;
}

function blockOf(lines: string[], kind: string): Block | undefined {
  return tableBlocks(lines, parseSections(lines)).find((block) => block.section && kindOf(block.section) === kind);
}

function rowsWithId(lines: string[], id: string): Located[] {
  return ['Now', 'Next', 'Later'].flatMap((kind) => {
    const block = blockOf(lines, kind);
    return block ? rowsOf(lines, block).filter((row) => row.cells[0] === id).map((row) => ({ row, kind })) : [];
  });
}

const startedBy = (row: Row, owner: string) => canonicalState(row.cells[STATE_COLUMN] ?? '') === STARTED && assigneeOf(row.cells) === owner;

// Donde `sort` la pondría: tras la última 🔄 de su persona o, sin ella, por delante de las 🔄 sin persona; las demás no se mueven.
function insertionIndex(lines: string[], owner: string): number {
  const block = blockOf(lines, 'Now')!;
  const rows = rowsOf(lines, block);
  const settled = rows.filter((row) => SETTLED_IN_NOW.has(canonicalState(row.cells[STATE_COLUMN] ?? '') ?? ''));
  const before = owner ? settled.filter((row) => !startedBy(row, '')) : settled;
  const anchor = settled.filter((row) => startedBy(row, owner)).at(-1) ?? before.at(-1);
  return anchor ? anchor.index + 1 : (block.header ?? block.start) + 2;
}

// Con seis columnas la persona sigue en el Estado: ahí no hay dónde asignar.
const hasAssigneeColumn = (row: Row) => row.cells.length > ASSIGNEE_COLUMN;

function moveToNow(lines: string[], { row }: Located, person: Person | null): string[] {
  const state = `${STARTED}${(row.cells[STATE_COLUMN] ?? '').slice(PENDING.length)}`;
  const owner = hasAssigneeColumn(row) && person ? person.name : assigneeOf(row.cells);
  const changes: Record<number, string> = hasAssigneeColumn(row) ? { [STATE_COLUMN]: state, [ASSIGNEE_COLUMN]: owner } : { [STATE_COLUMN]: state };
  const moved = withCells(lines[row.index]!, changes);
  const rest = lines.filter((_, index) => index !== row.index);
  const at = insertionIndex(rest, owner);
  return [...rest.slice(0, at), moved, ...rest.slice(at)];
}

function isOfAnother(row: Row, person: Person | null): boolean {
  const owner = assigneeOf(row.cells);
  return hasAssigneeColumn(row) && owner !== '' && !person?.aliases.includes(owner);
}

function startProblem(row: Row, { person, reassign }: Starting): MarkOutcome | null {
  if (!hasAssigneeColumn(row)) return null;
  const owner = assigneeOf(row.cells);
  if (isOfAnother(row, person) && owner !== reassign) return { kind: 'assigned', to: owner };
  return person ? null : { kind: 'anonymous' };
}

export function markStarted(lines: string[], id: string, starting: Starting): MarkOutcome {
  const found = rowsWithId(lines, id);
  if (id === WILDCARD_ID || found.length > 1) return { kind: 'ambiguous' };
  const [match] = found;
  const state = canonicalState(match?.row.cells[STATE_COLUMN] ?? '') ?? '';
  if (SETTLED_IN_NOW.has(state)) return { kind: 'taken' };
  if (!match || (state !== PENDING && state !== PARKED)) return { kind: 'none' };
  const problem = startProblem(match.row, starting);
  if (problem) return problem;
  if (state === PARKED) return { kind: 'none' };
  if (match.kind === 'Later') return { kind: 'later' };
  if (!blockOf(lines, 'Now')) return { kind: 'none' };
  return { kind: 'marked', lines: moveToNow(lines, match, starting.person) };
}

export function isSettled(lines: string[], id: string): boolean {
  return markStarted(lines, id, { person: null, reassign: null }).kind === 'taken';
}

export function assignedTo(lines: string[], id: string): string {
  const [match] = rowsWithId(lines, id);
  return match ? assigneeOf(match.row.cells) : '';
}

export function hasRow(lines: string[], id: string): boolean {
  return rowsWithId(lines, id).length > 0;
}

// La persona que la arrancó sigue siendo la de la fila, sin mirar la rama.
export function isStartOf(lines: string[], id: string, { starter, person }: Omit<OwnStart, 'branch'>): boolean {
  if (!starter || !person?.aliases.includes(starter.name)) return false;
  const [match] = rowsWithId(lines, id);
  if (!match || canonicalState(match.row.cells[STATE_COLUMN] ?? '') !== STARTED) return false;
  const owner = assigneeOf(match.row.cells);
  return owner === '' || person.aliases.includes(owner);
}

// Al renumerar, la rama cambia de id y sigue siendo la misma.
const withoutId = (branch: string) => branch.replace(/(^|\/)\d+(?=$|-)/, '$1');

export function isOwnStart(lines: string[], id: string, { branch, ...start }: OwnStart): boolean {
  return branch !== '' && withoutId(start.starter?.branch ?? '') === withoutId(branch) && isStartOf(lines, id, start);
}

function rowCommits(log: string[], id: string): RowCommit[] {
  const commits: RowCommit[] = [];
  for (const line of log) {
    if (line.startsWith(COMMIT_MARK)) {
      const [name = '', when = '', sha = '', branch = ''] = line.slice(COMMIT_MARK.length).split('\t');
      commits.push({ name, when, sha, branch, added: [], removed: [] });
      continue;
    }
    const [rowId, , , state = ''] = cells(line.slice(1));
    if (rowId !== id) continue;
    const symbol = canonicalState(state) ?? '';
    if (line.startsWith('+|')) commits.at(-1)?.added.push(symbol);
    if (line.startsWith('-|')) commits.at(-1)?.removed.push(symbol);
  }
  return commits;
}

// Un ✅ o un 🧪 pudo llegar sin pasar por 🔄: entonces cuenta quien lo puso.
export function whoStarted(log: string[], id: string): Starter | null {
  const commits = rowCommits(log, id);
  const entering = (states: Set<string>) => commits.find(({ added, removed }) => added.some((state) => states.has(state)) && !removed.some((state) => states.has(state)));
  const found = entering(new Set([STARTED])) ?? entering(SETTLED_IN_NOW);
  return found ? { name: found.name, when: found.when, sha: found.sha, branch: found.branch } : null;
}
