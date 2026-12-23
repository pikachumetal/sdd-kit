import { existsSync } from 'node:fs';
import { caseInsensitiveGet, isRecord, sameText, type Json } from '../cli/records.ts';
import { kitConfigPath } from '../cli/files.ts';
import { parseJsonFile } from '../cli/json-file.ts';
import type { Session } from './session.ts';
import { CATEGORIES, mergeTotals, type ModelTotals, type Usage } from './usage.ts';

export interface BorrowedPrice {
  model: string;
  from: string;
}

export type SessionCost =
  | { kind: 'unpriced' }
  | { kind: 'missing'; models: string[] }
  | { kind: 'priced'; thread: number; subagents: number; hasDispatches: boolean; borrowed: BorrowedPrice[] };

export function readPrices(worktreePath: string): Json | null {
  const configPath = kitConfigPath(worktreePath);
  if (!existsSync(configPath)) return null;
  const config = parseJsonFile(configPath);
  const pricing = isRecord(config) ? caseInsensitiveGet(config, 'pricing') : undefined;
  const prices = isRecord(pricing) ? caseInsensitiveGet(pricing, 'usdPerMillionTokens') : undefined;
  return isRecord(prices) ? prices : null;
}

export function modelCost(usage: Usage, modelPrices: unknown): number | null {
  if (!isRecord(modelPrices)) return null;
  let cost = 0;
  for (const category of CATEGORIES) {
    if (usage[category] === 0) continue;
    const price = caseInsensitiveGet(modelPrices, category);
    if (price == null || Number.isNaN(Number(price))) return null;
    cost += (usage[category] * Number(price)) / 1000000;
  }
  return cost;
}

// La fecha final del id no cuenta como versión, y el modo rápido es otra familia porque tiene otro precio.
function parseModel(id: string): { family: string; version: number } | null {
  const parts = /^claude-([a-z]+)-(\d{1,2})(?:-(\d{1,2}))?(?:-\d{8})?(:fast)?$/.exec(id.toLowerCase());
  return parts && { family: `${parts[1]}${parts[4] ?? ''}`, version: Number(parts[2]) * 100 + Number(parts[3] ?? 0) };
}

export function priceSource(model: string, prices: Json): string | null {
  const rows = Object.keys(prices);
  const own = rows.find((row) => sameText(row, model));
  if (own !== undefined) return own;
  const wanted = parseModel(model);
  if (wanted === null) return null;
  const relatives = rows.flatMap((row) => {
    const parsed = parseModel(row);
    return parsed?.family === wanted.family ? [{ row, version: parsed.version }] : [];
  });
  if (relatives.length === 0) return null;
  const versions = relatives.map(({ version }) => version);
  const previous = versions.filter((version) => version <= wanted.version);
  const lender = previous.length > 0 ? Math.max(...previous) : Math.min(...versions);
  return relatives.find(({ version }) => version === lender)?.row ?? null;
}

export function costOfModel(usage: Usage, model: string, prices: Json): number | null {
  const source = priceSource(model, prices);
  return source === null ? null : modelCost(usage, prices[source]);
}

function borrowedPrices(models: Iterable<string>, prices: Json): BorrowedPrice[] {
  return [...new Set(models)].flatMap((model) => {
    const from = priceSource(model, prices);
    return from === null || sameText(from, model) ? [] : [{ model, from }];
  });
}

function scopeCost(totals: ModelTotals, prices: Json): { sum: number; missing: string[] } {
  let sum = 0;
  const missing: string[] = [];
  for (const [model, usage] of totals) {
    const cost = costOfModel(usage, model, prices);
    if (cost === null) missing.push(model);
    else sum += cost;
  }
  return { sum, missing };
}

export function sessionCost(session: Session, prices: Json | null): SessionCost {
  if (prices === null) return { kind: 'unpriced' };
  const thread = scopeCost(session.thread, prices);
  const agentTotals = mergeTotals(session.dispatches.map((dispatch) => dispatch.totals));
  const subagents = scopeCost(agentTotals, prices);
  const missing = [...new Set([...thread.missing, ...subagents.missing])];
  if (missing.length > 0) return { kind: 'missing', models: missing };
  const borrowed = borrowedPrices([...session.thread.keys(), ...agentTotals.keys()], prices);
  return { kind: 'priced', thread: thread.sum, subagents: subagents.sum, hasDispatches: session.dispatches.length > 0, borrowed };
}
