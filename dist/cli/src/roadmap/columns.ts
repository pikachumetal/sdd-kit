import { cells, lineAt, parseSections, tableBlocks } from './parse.ts';
import type { Block } from './parse.ts';
import { headerIs } from './tables.ts';

export const LEGACY_HEADER = '| Id | Externo | Tarea | Estado | Tras | Tamaño |';
export const PEOPLE_HEADER = `${LEGACY_HEADER} Asignada a | Reporta |`;
export const HEADER = `${PEOPLE_HEADER} Prioridad |`;
export const HEADERS = [HEADER, PEOPLE_HEADER, LEGACY_HEADER];
export const STATE_COLUMN = 3;
export const ASSIGNEE_COLUMN = 6;
export const PRIORITY_COLUMN = 8;
export const PRIORITIES = ['Blocker', 'Critical', 'Major', 'Minor', 'Trivial'];

const COLUMNS = cells(HEADER).length;
const PEOPLE_COLUMNS = cells(PEOPLE_HEADER).length;
const LEGACY_COLUMNS = cells(LEGACY_HEADER).length;
const EMPTY = '—';
const DEFAULT_PRIORITY = 'Major';
const DIVIDER = /(?<!\\)\|/;
// Solo estos tres emojis admitían un nombre detrás; 🧪 y ⏸️ llevan su motivo.
const PLAIN_STATE = /^(⏳|🔄|✅)(.*)$/;
const NOT_A_PERSON = new Set(['', 'en curso']);

export function stateExtra(state: string): string {
  const [, symbol, rest = ''] = PLAIN_STATE.exec(state) ?? [];
  const extra = rest.trim();
  return symbol === '✅' && extra.startsWith('→') ? '' : extra;
}

function personInState(state: string): string {
  const extra = stateExtra(state);
  return NOT_A_PERSON.has(extra) ? '' : extra;
}

export function assigneeOf(rowCells: string[]): string {
  if (rowCells.length <= ASSIGNEE_COLUMN) return personInState(rowCells[STATE_COLUMN] ?? '');
  const assignee = rowCells[ASSIGNEE_COLUMN] ?? '';
  return assignee === EMPTY ? '' : assignee.replaceAll('\\|', '|');
}

// -1 es un nivel que no existe.
export function priorityRank(rowCells: string[]): number {
  const level = rowCells[PRIORITY_COLUMN] ?? EMPTY;
  return PRIORITIES.indexOf(level === EMPTY || level === '' ? DEFAULT_PRIORITY : level);
}

const escaped = (value: string) => value.replace(/(?<!\\)\|/g, '\\|');

export function withCells(line: string, changes: Record<number, string>): string {
  const parts = line.split(DIVIDER);
  for (const [column, value] of Object.entries(changes)) parts[Number(column) + 1] = ` ${escaped(value)} `;
  return parts.join('|');
}

function appendCells(line: string, values: string[]): string {
  const row = line.trimEnd();
  return `${row.replace(/(?<!\\)\|$/, '')}| ${values.map(escaped).join(' | ')} |${line.slice(row.length)}`;
}

function completeRow(line: string): string {
  const rowCells = cells(line);
  if (rowCells.length === PEOPLE_COLUMNS) return appendCells(line, [EMPTY]);
  if (rowCells.length !== LEGACY_COLUMNS) return line;
  const state = rowCells[STATE_COLUMN] ?? '';
  const extra = stateExtra(state);
  const completed = appendCells(line, [assigneeOf(rowCells) || EMPTY, EMPTY, EMPTY]);
  return extra === '' ? completed : withCells(completed, { [STATE_COLUMN]: state.slice(0, state.indexOf(extra)).trim() });
}

function completeTable(lines: string[], block: Block): void {
  const header = block.header ?? block.start;
  const shorter = [PEOPLE_HEADER, LEGACY_HEADER].find((candidate) => headerIs(lines, block, candidate));
  if (shorter) {
    lines[header] = lineAt(lines, header).replace(shorter, HEADER);
    lines[header + 1] = appendCells(lineAt(lines, header + 1), Array(COLUMNS - cells(shorter).length).fill('---'));
  }
  if (!headerIs(lines, block, HEADER)) return;
  for (let index = header + 2; index <= block.end; index++) lines[index] = completeRow(lineAt(lines, index));
}

export function completeRoadmap(lines: string[]): string[] {
  const completed = [...lines];
  tableBlocks(lines, parseSections(lines)).forEach((block) => completeTable(completed, block));
  return completed;
}
