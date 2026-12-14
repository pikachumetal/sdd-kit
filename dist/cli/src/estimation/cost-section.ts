import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { readText } from '../cli/files.ts';
import type { Row } from './artifacts.ts';
import { formatNumber, median } from './numbers.ts';
import { MISSING } from './text.ts';
import { COST_PHASES, type PhaseCost, type Timing } from './timing-file.ts';

const HEADING = '## Coste por fase';
const NO_DATA = 'Sin datos: ningún timing.json lleva coste.';
const TABLE_HEADER = '| Id | spec | plan | implementación | revisión | cierre | Total ($) |';
const TABLE_RULE = '| --- | --- | --- | --- | --- | --- | --- |';
const UNPRICED = 'sin precio';
const MILLION = 1_000_000;

interface CostRow {
  id: string;
  phases: PhaseCost[];
}

function parseTiming(path: string): Timing | null {
  try {
    return JSON.parse(readText(path)) as Timing;
  } catch {
    return null;
  }
}

function readCost(roots: string[], { id, folder }: Row): CostRow | null {
  const path = roots.map((root) => join(root, folder, 'timing.json')).find((candidate) => existsSync(candidate));
  const timing = path === undefined ? null : parseTiming(path);
  if (timing === null || !timing.measured || timing.cost?.measured !== true || !Array.isArray(timing.cost.phases)) return null;
  return { id, phases: timing.cost.phases };
}

const tokensOf = (phase: PhaseCost): number => (phase.threadTokens ?? 0) + (phase.subagentTokens ?? 0);

const millions = (tokens: number): string => `${formatNumber(Math.round(tokens / (MILLION / 10)) / 10)} M`;

const dollars = (usd: number | null): string => (usd === null ? UNPRICED : `${formatNumber(usd)} $`);

function totalUsd(phases: PhaseCost[]): number | null {
  const measured = phases.filter((phase) => phase.measured);
  return measured.some((phase) => phase.usd === null) ? null : measured.reduce((total, phase) => total + phase.usd!, 0);
}

function cell(phase: PhaseCost | undefined): string {
  if (phase === undefined || !phase.measured) return MISSING;
  return `${millions(tokensOf(phase))} · ${dollars(phase.usd)}`;
}

function costRow({ id, phases }: CostRow): string {
  const cells = COST_PHASES.map((name) => cell(phases.find((phase) => phase.name === name)));
  return `| ${id} | ${cells.join(' | ')} | ${dollars(totalUsd(phases))} |`;
}

function medianCell(phases: PhaseCost[]): string {
  if (phases.length === 0) return MISSING;
  const priced = phases.filter((phase) => phase.usd !== null).map((phase) => phase.usd!);
  const usd = priced.length === 0 ? UNPRICED : dollars(median(priced));
  return `${millions(median(phases.map(tokensOf)))} · ${usd}`;
}

function medianRow(rows: CostRow[]): string {
  const measuredIn = (name: string): PhaseCost[] => rows.flatMap((row) => row.phases.filter((phase) => phase.name === name && phase.measured));
  const totals = rows.map((row) => totalUsd(row.phases)).filter((total): total is number => total !== null);
  const total = totals.length === 0 ? MISSING : dollars(median(totals));
  return `| **Mediana** | ${COST_PHASES.map((name) => medianCell(measuredIn(name))).join(' | ')} | ${total} |`;
}

export function costSection(rows: Row[], roots: string[]): string[] {
  const costs = rows.map((row) => readCost(roots, row)).filter((cost): cost is CostRow => cost !== null);
  if (costs.length === 0) return ['', HEADING, '', NO_DATA];
  return ['', HEADING, '', TABLE_HEADER, TABLE_RULE, ...costs.map(costRow), medianRow(costs)];
}
