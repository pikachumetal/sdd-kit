import { gitSync } from '../git/git.ts';
import { STATE_COLUMN, assigneeOf } from './columns.ts';
import { kindOf } from './now-next-later.ts';
import { parseSections, tableBlocks } from './parse.ts';
import { escapeRegExp } from './releases.ts';
import { canonicalState } from './sort.ts';
import { rowsOf } from './tables.ts';
import type { Row } from './tables.ts';

const STALE_AFTER_WORKING_DAYS = 3;
const WEEKEND = [0, 6];

interface Tip {
  branch: string;
  seconds: number;
}

const startOfDay = (date: Date, offset = 0) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + offset);

export function workingDaysSince(last: Date, today: Date): number {
  const end = startOfDay(today);
  let count = 0;
  for (let day = startOfDay(last, 1); day <= end; day = startOfDay(day, 1)) {
    if (!WEEKEND.includes(day.getDay())) count++;
  }
  return count;
}

function branchTips(root: string): Tip[] {
  const lines = gitSync(root, ['for-each-ref', '--format=%(committerdate:unix) %(refname)', 'refs/heads', 'refs/remotes']) ?? [];
  return lines.map((line) => {
    const [seconds = '', branch = ''] = line.split(' ');
    return { branch, seconds: Number(seconds) };
  });
}

function lastActivity(root: string, rowId: string, tips: Tip[]): Date | null {
  const id = escapeRegExp(rowId);
  const naming = gitSync(root, ['log', '-1', '--branches', '--remotes', '--format=%ct', '--extended-regexp', `--grep=(^|[^0-9])${id}([^0-9]|$)`]) ?? [];
  const own = tips.filter(({ branch }) => new RegExp(`(?<!\\d)${id}(?!\\d)`).test(branch));
  const latest = Math.max(0, ...naming.map(Number), ...own.map(({ seconds }) => seconds));
  return latest === 0 ? null : new Date(latest * 1000);
}

function rowsInProgress(lines: string[]): Row[] {
  return tableBlocks(lines, parseSections(lines))
    .filter((block) => block.section && kindOf(block.section) === 'Now')
    .flatMap((block) => rowsOf(lines, block))
    .filter((row) => canonicalState(row.cells[STATE_COLUMN] ?? '') === '🔄');
}

export function staleWarnings(lines: string[], root: string, today: Date): string[] {
  const rows = rowsInProgress(lines);
  if (rows.length === 0) return [];
  const tips = branchTips(root);
  return rows.flatMap((row) => {
    const id = row.cells[0] ?? '';
    const last = lastActivity(root, id, tips);
    const days = last ? workingDaysSince(last, today) : 0;
    if (days <= STALE_AFTER_WORKING_DAYS) return [];
    return [`aviso: línea ${row.index + 1}: la ${id} (${assigneeOf(row.cells) || 'sin asignar'}) lleva ${days} días laborables sin commits`];
  });
}
