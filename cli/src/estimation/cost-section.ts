import { existsSync } from 'node:fs';
import { join } from 'node:path';
import type { Row } from './artifacts.ts';
import { formatNumber, median } from './numbers.ts';
import { MISSING } from './text.ts';
import { COST_PHASES, TIMING_VERSION, parseTiming, type PhaseCost } from './timing-file.ts';

const HEADING = '## Coste por fase';
const NO_DATA = 'Sin datos: ningún timing.json lleva coste.';
const TABLE_HEADER = '| Id | spec | plan | implementación | revisión | cierre | Total ($) |';
const TABLE_RULE = '| --- | --- | --- | --- | --- | --- | --- |';
const UNPRICED = 'sin precio';
const TOKENS_PER_TENTH_OF_MILLION = 100_000;

interface CostRow {
  id: string;
  phases: PhaseCost[];
}

function readCost(roots: string[], { id, folder }: Row): CostRow | null {
  const path = roots.map((root) => join(root, folder, 'timing.json')).find((candidate) => existsSync(candidate));
  const timing = path === undefined ? null : parseTiming(path);
  if (timing?.version !== TIMING_VERSION || !timing.measured || timing.cost?.measured !== true || !Array.isArray(timing.cost.phases)) return null;
  return { id, phases: timing.cost.phases };
}

const tokensOf = (phase: PhaseCost): number => (phase.threadTokens ?? 0) + (phase.subagentTokens ?? 0);

const millions = (tokens: number): string => `${formatNumber(Math.round(tokens / TOKENS_PER_TENTH_OF_MILLION) / 10)} M`;

const dollars = (usd: number | null): string => (usd === null ? UNPRICED : `${formatNumber(usd)} $`);

const pricesOf = (phases: PhaseCost[]): number[] => phases.flatMap((phase) => (phase.usd === null ? [] : [phase.usd]));

function totalUsd(phases: PhaseCost[]): number | null {
  const measured = phases.filter((phase) => phase.measured);
  const prices = pricesOf(measured);
  return prices.length < measured.length ? null : prices.reduce((total, usd) => total + usd, 0);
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
  const priced = pricesOf(phases);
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
