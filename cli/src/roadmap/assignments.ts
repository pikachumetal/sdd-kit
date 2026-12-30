import { STATE_COLUMN, assigneeOf } from './columns.ts';
import { parseSections, tableBlocks } from './parse.ts';
import { canonicalState } from './sort.ts';
import { rowsOf } from './tables.ts';

function pendingByPerson(lines: string[]): Map<string, string[]> {
  const pending = new Map<string, string[]>();
  for (const row of tableBlocks(lines, parseSections(lines)).flatMap((block) => rowsOf(lines, block))) {
    const person = assigneeOf(row.cells);
    if (person === '' || canonicalState(row.cells[STATE_COLUMN] ?? '') !== '⏳') continue;
    pending.set(person, [...(pending.get(person) ?? []), row.cells[0] ?? '']);
  }
  return pending;
}

// Sin historial no hay firmas con las que comparar, y no se avisa de nadie.
export function assignmentLines(lines: string[], signers: Set<string>): string[] {
  return [...pendingByPerson(lines)].map(([person, ids]) => {
    const unknown = signers.size > 0 && !signers.has(person) ? `; nadie firma commits como «${person}»` : '';
    return `${person}: ${ids.length} ⏳ ${ids.length === 1 ? 'asignada' : 'asignadas'} (${ids.join(', ')})${unknown}`;
  });
}
