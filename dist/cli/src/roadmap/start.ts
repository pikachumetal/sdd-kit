import { assigneeOf } from './columns.ts';
import { cells, parseSections, tableBlocks } from './parse.ts';
import type { Block } from './parse.ts';
import { kindOf } from './now-next-later.ts';
import { canonicalState } from './sort.ts';
import { rowsOf } from './tables.ts';
import type { Row } from './tables.ts';

export type MarkOutcome = { kind: 'marked'; lines: string[] } | { kind: 'none' } | { kind: 'taken' } | { kind: 'later' } | { kind: 'ambiguous' };

const WILDCARD_ID = '0000';
const PENDING = '⏳';
const STARTED = '🔄';
const SETTLED_IN_NOW = new Set(['✅', '🧪', '🔄']);
const COMMIT_MARK = '\0';

export const STARTS_LOG_FORMAT = '--format=%x00%aN%x09%ad';

export interface Starter {
  name: string;
  when: string;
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

const startedBy = (row: Row, owner: string) => canonicalState(row.cells[3] ?? '') === STARTED && assigneeOf(row.cells) === owner;

// Donde `sort` la pondría: tras la última 🔄 de su persona o, sin ella, por delante de las 🔄 sin persona; las demás no se mueven.
function insertionIndex(lines: string[], owner: string): number {
  const block = blockOf(lines, 'Now')!;
  const rows = rowsOf(lines, block);
  const settled = rows.filter((row) => SETTLED_IN_NOW.has(canonicalState(row.cells[3] ?? '') ?? ''));
  const before = owner ? settled.filter((row) => !startedBy(row, '')) : settled;
  const anchor = settled.filter((row) => startedBy(row, owner)).at(-1) ?? before.at(-1);
  return anchor ? anchor.index + 1 : (block.header ?? block.start) + 2;
}

function moveToNow(lines: string[], { row }: Located): string[] {
  const pending = row.cells[3] ?? '';
  const started = `${STARTED}${pending.slice(PENDING.length)}`;
  const moved = lines[row.index]!.replace(`| ${pending} |`, `| ${started} |`);
  const rest = lines.filter((_, index) => index !== row.index);
  const at = insertionIndex(rest, assigneeOf(row.cells));
  return [...rest.slice(0, at), moved, ...rest.slice(at)];
}

export function markStarted(lines: string[], id: string): MarkOutcome {
  const found = rowsWithId(lines, id);
  if (id === WILDCARD_ID || found.length > 1) return { kind: 'ambiguous' };
  const [match] = found;
  const state = canonicalState(match?.row.cells[3] ?? '') ?? '';
  if (SETTLED_IN_NOW.has(state)) return { kind: 'taken' };
  if (!match || state !== PENDING) return { kind: 'none' };
  if (match.kind === 'Later') return { kind: 'later' };
  if (!blockOf(lines, 'Now')) return { kind: 'none' };
  return { kind: 'marked', lines: moveToNow(lines, match) };
}

function rowCommits(log: string[], id: string): RowCommit[] {
  const commits: RowCommit[] = [];
  for (const line of log) {
    if (line.startsWith(COMMIT_MARK)) {
      const [name = '', when = ''] = line.slice(COMMIT_MARK.length).split('\t');
      commits.push({ name, when, added: [], removed: [] });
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
  return found ? { name: found.name, when: found.when } : null;
}
