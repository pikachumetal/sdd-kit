import { DomainError } from '../cli/args.ts';
import { cells, lineAt, parseSections, tableBlocks } from './parse.ts';
import type { Block } from './parse.ts';
import { HEADER, STATE_COLUMN, assigneeOf, priorityRank, stateExtra } from './columns.ts';
import { kindOf } from './now-next-later.ts';
import { STATE_PREFIXES, rowsOf } from './tables.ts';
import type { Row } from './tables.ts';

export type Kind = 'Now' | 'Next' | 'Later';
const KINDS: Kind[] = ['Now', 'Next', 'Later'];
const SYMBOLS = ['⏳', '🔄', '✅', '🧪', '⏸️'] as const;
export type StateSymbol = (typeof SYMBOLS)[number];
export const NOW_ORDER: StateSymbol[] = ['✅', '🧪', '🔄'];
export const LATER_ORDER: StateSymbol[] = ['⏳', '⏸️'];
const ORDER: Record<Kind, StateSymbol[]> = { Now: NOW_ORDER, Next: ['⏳'], Later: LATER_ORDER };

function prefixIndex(state: string): number {
  return STATE_PREFIXES.findIndex((prefix) => state.startsWith(prefix));
}

export function canonicalState(state: string): StateSymbol | null {
  const index = prefixIndex(state);
  return index < 0 ? null : SYMBOLS[index]!;
}

export function targetKind(symbol: StateSymbol, current: Kind): Kind {
  if (symbol === '✅' || symbol === '🧪' || symbol === '🔄') return 'Now';
  if (symbol === '⏸️') return 'Later';
  return current === 'Later' ? 'Later' : 'Next';
}

function groupByPerson(rows: Row[]): Row[] {
  const people = [...new Set(rows.map((row) => assigneeOf(row.cells)))].filter((person) => person !== '');
  return [...people, ''].flatMap((person) => rows.filter((row) => assigneeOf(row.cells) === person));
}

// Dentro de cada estado, Now agrupa por persona y Next va por prioridad; Later solo ordena por estado. Todos, estables.
export function orderedRows(rows: Row[], kind: Kind): Row[] {
  return ORDER[kind].flatMap((symbol) => {
    const ofState = rows.filter((row) => canonicalState(row.cells[STATE_COLUMN] ?? '') === symbol);
    if (kind === 'Next') return ofState.sort((a, b) => priorityRank(a.cells) - priorityRank(b.cells));
    return kind === 'Now' ? groupByPerson(ofState) : ofState;
  });
}

function sectionBlocks(lines: string[], blocks: Block[], header: string): Record<Kind, Block> {
  const found = {} as Record<Kind, Block>;
  for (const kind of KINDS) {
    const block = blocks.find((candidate) => candidate.section && kindOf(candidate.section) === kind);
    if (!block) throw new DomainError(`sdd roadmap sort: falta la sección ## ${kind}: corre sdd roadmap check`);
    if (block.header === null || lineAt(lines, block.header).trim() !== header) {
      throw new DomainError(`sdd roadmap sort: la cabecera de «${kind}» no es la esperada: corre sdd roadmap check`);
    }
    found[kind] = block;
  }
  return found;
}

function classify(lines: string[], found: Record<Kind, Block>, header: string): Record<Kind, Row[]> {
  const headerCells = cells(header).length;
  const buckets: Record<Kind, Row[]> = { Now: [], Next: [], Later: [] };
  for (const kind of KINDS) {
    for (const row of rowsOf(lines, found[kind])) {
      if (row.cells.length !== headerCells) {
        throw new DomainError(`sdd roadmap sort: la fila de la línea ${row.index + 1} no tiene ${headerCells} celdas: corre sdd roadmap check`);
      }
      const symbol = canonicalState(row.cells[STATE_COLUMN] ?? '');
      if (!symbol) throw new DomainError(`sdd roadmap sort: estado no reconocido en la línea ${row.index + 1}: corre sdd roadmap check`);
      if (header === HEADER && stateExtra(row.cells[STATE_COLUMN] ?? '') !== '') {
        throw new DomainError(`sdd roadmap sort: estado con texto de más en la línea ${row.index + 1}: corre sdd roadmap check`);
      }
      if (priorityRank(row.cells) < 0) {
        throw new DomainError(`sdd roadmap sort: prioridad no reconocida en la línea ${row.index + 1}: corre sdd roadmap check`);
      }
      buckets[targetKind(symbol, kind)].push(row);
    }
  }
  return buckets;
}

interface Region {
  start: number;
  end: number;
  rows: string[];
}

function rewrite(lines: string[], regions: Region[]): string[] {
  const out: string[] = [];
  let index = 0;
  let next = 0;
  while (index < lines.length) {
    const region = regions[next];
    if (region && index === region.start) {
      out.push(...region.rows);
      index = Math.max(index, region.end + 1);
      next++;
    } else {
      out.push(lines[index]!);
      index++;
    }
  }
  // Una región cuyo start quedó en lines.length (Later vacío al final sin salto) no se vuelca en el bucle.
  for (; next < regions.length; next++) out.push(...regions[next]!.rows);
  return out;
}

export function sortRoadmap(lines: string[], header = HEADER): string[] {
  const sections = parseSections(lines);
  const found = sectionBlocks(lines, tableBlocks(lines, sections), header);
  const buckets = classify(lines, found, header);
  const regions = KINDS.map((kind) => ({
    start: (found[kind].header ?? 0) + 2,
    end: found[kind].end,
    rows: orderedRows(buckets[kind], kind).map((row) => lineAt(lines, row.index)),
  })).sort((a, b) => a.start - b.start);
  return rewrite(lines, regions);
}
