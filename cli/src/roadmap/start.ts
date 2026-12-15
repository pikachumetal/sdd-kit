import { parseSections, tableBlocks } from './parse.ts';
import type { Block } from './parse.ts';
import { kindOf } from './now-next-later.ts';
import { canonicalState, ownerOf } from './sort.ts';
import { rowsOf } from './tables.ts';
import type { Row } from './tables.ts';

export type MarkOutcome = { kind: 'marked'; lines: string[] } | { kind: 'none' } | { kind: 'later' } | { kind: 'ambiguous' };

const WILDCARD_ID = '0000';
const PENDING = '⏳';
const STARTED = '🔄';
const SETTLED_IN_NOW = new Set(['✅', '🧪', '🔄']);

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

const startedBy = (row: Row, owner: string) => canonicalState(row.cells[3] ?? '') === STARTED && ownerOf(row.cells[3] ?? '') === owner;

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
  const at = insertionIndex(rest, ownerOf(started) ?? '');
  return [...rest.slice(0, at), moved, ...rest.slice(at)];
}

export function markStarted(lines: string[], id: string): MarkOutcome {
  const found = rowsWithId(lines, id);
  if (id === WILDCARD_ID || found.length > 1) return { kind: 'ambiguous' };
  const [match] = found;
  if (!match || canonicalState(match.row.cells[3] ?? '') !== PENDING) return { kind: 'none' };
  if (match.kind === 'Later') return { kind: 'later' };
  if (!blockOf(lines, 'Now')) return { kind: 'none' };
  return { kind: 'marked', lines: moveToNow(lines, match) };
}
