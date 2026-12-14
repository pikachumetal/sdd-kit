import type { Json } from '../cli/records.ts';
import { COST_PHASES, type CostPhase, type PhaseCost, type TimingCost } from '../estimation/timing-file.ts';
import { costOfModel } from './cost.ts';
import { phaseStarts, type KitEvents } from './phases.ts';
import { readResponses, tokenSum, type Response, type Selector } from './usage.ts';

export type CostStarts = Record<CostPhase, number | null>;

export interface CostContext {
  events: KitEvents;
  prices: Json | null;
}

type Kind = 'thread' | 'agents';

interface Bucket {
  thread: number;
  agents: number;
  threadUsd: number;
  agentsUsd: number;
  priced: boolean;
}

function firstSkill(events: KitEvents, name: string, { from, to }: { from: number; to: number }): number | null {
  return events.skills.find((stamp) => stamp.name === name && stamp.time >= from && stamp.time < to)?.time ?? null;
}

export function costStarts(events: KitEvents): CostStarts {
  const starts = phaseStarts(events);
  const implementation = starts.implementacion ?? Infinity;
  const validate = firstSkill(events, 'sdd-validate', { from: implementation, to: starts.cierre ?? Infinity });
  const plan = firstSkill(events, 'sdd-plan-writing', { from: -Infinity, to: implementation });
  return { spec: -Infinity, plan, implementacion: starts.implementacion, revision: validate ?? starts.revision, cierre: starts.cierre };
}

function phaseAt(time: number, starts: CostStarts): CostPhase {
  return COST_PHASES.filter((name) => starts[name] !== null && time >= starts[name]!).at(-1) ?? 'spec';
}

// Una respuesta sin marca de tiempo da Infinity y cae en la última fase abierta, como en el script de la research.
const firstTime = (response: Response): number => Math.min(...response.times.map((time) => Date.parse(time)).filter(Number.isFinite));

function add(bucket: Bucket, response: Response, { kind, prices }: { kind: Kind; prices: Json | null }): void {
  bucket[kind] += tokenSum(response.usage);
  const cost = prices === null ? null : costOfModel(response.usage, response.model, prices);
  if (cost === null) bucket.priced = false;
  else bucket[kind === 'thread' ? 'threadUsd' : 'agentsUsd'] += cost;
}

function unmeasured(name: CostPhase, starts: CostStarts): PhaseCost {
  const previous = COST_PHASES.slice(0, COST_PHASES.indexOf(name)).filter((other) => starts[other] !== null).at(-1)!;
  const nothing = { threadTokens: null, subagentTokens: null, threadUsd: null, subagentUsd: null, usd: null };
  return { name, measured: false, reason: `sin eventos: su coste queda en ${previous}`, ...nothing };
}

function toPhase(name: CostPhase, bucket: Bucket, starts: CostStarts): PhaseCost {
  if (starts[name] === null) return unmeasured(name, starts);
  const usd = bucket.priced ? { threadUsd: bucket.threadUsd, subagentUsd: bucket.agentsUsd, usd: bucket.threadUsd + bucket.agentsUsd } : { threadUsd: null, subagentUsd: null, usd: null };
  return { name, measured: true, threadTokens: bucket.thread, subagentTokens: bucket.agents, ...usd };
}

export function phaseCost(files: { files: string[]; agents: string[] }, selector: Selector, { events, prices }: CostContext): TimingCost {
  const starts = costStarts(events);
  const buckets = new Map(COST_PHASES.map((name) => [name, { thread: 0, agents: 0, threadUsd: 0, agentsUsd: 0, priced: true }]));
  for (const file of files.files) {
    for (const response of readResponses(file, selector)) add(buckets.get(phaseAt(firstTime(response), starts))!, response, { kind: 'thread', prices });
  }
  for (const file of files.agents) {
    const responses = readResponses(file, selector);
    if (responses.length === 0) continue;
    const bucket = buckets.get(phaseAt(Math.min(...responses.map(firstTime)), starts))!;
    responses.forEach((response) => add(bucket, response, { kind: 'agents', prices }));
  }
  return { measured: true, phases: COST_PHASES.map((name) => toPhase(name, buckets.get(name)!, starts)) };
}
