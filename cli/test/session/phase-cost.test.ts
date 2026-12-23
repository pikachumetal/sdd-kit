import { describe, it, expect } from 'vitest';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { kitEvents } from '../../src/session/phases.ts';
import { phaseCost } from '../../src/session/phase-cost.ts';
import { costOf as costOfMeasurement, type Measurement } from '../../src/session/measure.ts';
import { readSession, sessionFiles } from '../../src/session/session.ts';
import type { PhaseCost } from '../../src/estimation/timing-file.ts';
import { sonnet, tempDir } from './helpers.ts';

const branch = 'feature/0397';
const at = (time: string): string => `2026-12-14T${time}.000Z`;
const zero = { input_tokens: 0, cache_read_input_tokens: 0, output_tokens: 0 };

type Entry = Record<string, unknown>;

let ids = 0;
function reply(times: string[], read: number, model = 'claude-sonnet-5'): Entry[] {
  ids += 1;
  const usage = { input_tokens: 0, cache_read_input_tokens: read, output_tokens: 0 };
  return times.map((time, index) => ({ type: 'assistant', uuid: `r${ids}-${index}`, timestamp: at(time), gitBranch: branch, message: { model, id: `m${ids}`, role: 'assistant', content: [{ type: 'text', text: 'ok' }], usage } }));
}

function skill(time: string, name: string): Entry[] {
  ids += 1;
  const call = { type: 'tool_use', id: `t${ids}`, name: 'Skill', input: { skill: `sdd-kit:${name}` } };
  const message = { model: 'claude-sonnet-5', id: `m${ids}`, role: 'assistant', content: [call], usage: zero };
  const result = { type: 'user', timestamp: at(time), gitBranch: branch, message: { role: 'user', content: [{ type: 'tool_result', tool_use_id: `t${ids}`, content: 'ok' }] } };
  return [{ type: 'assistant', uuid: `s${ids}`, timestamp: at(time), gitBranch: branch, message }, result];
}

const skills = {
  propose: skill('13:48:00', 'sdd-propose'),
  planWriting: skill('14:30:00', 'sdd-plan-writing'),
  implement: skill('14:54:00', 'sdd-implement'),
  validate: skill('15:20:00', 'sdd-validate'),
  verify: skill('15:35:00', 'sdd-verify'),
  retro: skill('15:59:00', 'sdd-retro'),
};

const replies = {
  spec: reply(['13:50:00'], 1_000_000),
  plan: reply(['14:31:00'], 2_000_000),
  implementation: reply(['15:00:00'], 3_000_000),
  crossing: reply(['15:19:50', '15:20:30'], 4_000_000),
  review: reply(['15:25:00'], 5_000_000),
  closing: reply(['16:00:00'], 6_000_000),
};

const subagent = [...reply(['15:22:00'], 250_000), ...reply(['16:05:00'], 250_000)];

interface Flow {
  thread: Entry[];
  agents?: Entry[];
}

const jsonl = (entries: Entry[]): string => entries.map((entry) => JSON.stringify(entry)).join('\n');

function costOf({ thread, agents = subagent, second = [] }: Flow & { second?: Entry[] }, prices: Record<string, unknown> | null = { 'claude-sonnet-5': sonnet }): PhaseCost[] {
  const folder = tempDir();
  writeFileSync(join(folder, 's1.jsonl'), jsonl(thread));
  if (second.length > 0) writeFileSync(join(folder, 's2.jsonl'), jsonl(second));
  mkdirSync(join(folder, 's1', 'subagents'), { recursive: true });
  writeFileSync(join(folder, 's1', 'subagents', 'agent-x1.jsonl'), agents.map((entry) => JSON.stringify(entry)).join('\n'));
  const selector = { branch };
  const events = kitEvents(readSession([folder], selector).timelines, []);
  const cost = phaseCost(sessionFiles([folder], selector), selector, { events, prices });
  if (!cost.measured) throw new Error(cost.reason);
  return cost.phases;
}

const fullFlow = (): Entry[] => [
  ...skills.propose, ...replies.spec, ...skills.planWriting, ...replies.plan, ...skills.implement, ...replies.implementation,
  ...replies.crossing, ...skills.validate, ...replies.review, ...skills.verify, ...skills.retro, ...replies.closing,
];

const pick = (phases: PhaseCost[], key: keyof PhaseCost): unknown[] => phases.map((phase) => phase[key]);

describe('coste por fase', () => {
  it('reparte el hilo por la primera marca', () => {
    const phases = costOf({ thread: fullFlow() });
    expect(pick(phases, 'name')).toEqual(['spec', 'plan', 'implementacion', 'revision', 'cierre']);
    expect(pick(phases, 'threadTokens')).toEqual([1e6, 2e6, 7e6, 5e6, 6e6]);
  });

  it('cuenta el subagente donde empieza', () => {
    expect(pick(costOf({ thread: fullFlow() }), 'subagentTokens')).toEqual([0, 0, 0, 5e5, 0]);
  });

  it('da los dólares por fase', () => {
    const usd = pick(costOf({ thread: fullFlow() }), 'usd') as number[];
    [0.2, 0.4, 1.4, 1.1, 1.2].forEach((expected, index) => expect(usd[index]).toBeCloseTo(expected, 10));
    expect(usd.reduce((total, value) => total + value, 0)).toBeCloseTo(4.3, 10);
  });

  it('sin plan-writing, plan no mide', () => {
    const thread = fullFlow().filter((entry) => !skills.planWriting.includes(entry));
    const [spec, plan] = costOf({ thread });
    expect(plan).toEqual({ name: 'plan', measured: false, reason: 'sin eventos: su coste queda en spec', threadTokens: null, subagentTokens: null, threadUsd: null, subagentUsd: null, usd: null });
    expect(spec!.threadTokens).toBe(3e6);
  });

  it('sin validate, la revisión empieza en verify', () => {
    const thread = fullFlow().filter((entry) => !skills.validate.includes(entry));
    const phases = costOf({ thread });
    expect(phases[2]).toMatchObject({ threadTokens: 12e6, subagentTokens: 5e5 });
    expect(phases[3]).toMatchObject({ measured: true, threadTokens: 0 });
  });

  it('sin precio', () => {
    const thread = fullFlow().filter((entry) => !replies.closing.includes(entry)).concat(reply(['16:00:00'], 6_000_000, 'claude-x'));
    const phases = costOf({ thread });
    expect(phases[4]).toMatchObject({ threadTokens: 6e6, threadUsd: null, subagentUsd: null, usd: null });
    expect(phases[0]!.usd).toBeCloseTo(0.2, 10);
  });

  it('cuenta un modelo sin fila con el precio de su familia', () => {
    const thread = fullFlow().filter((entry) => !replies.closing.includes(entry)).concat(reply(['16:00:00'], 6_000_000, 'claude-sonnet-5-7'));
    expect(costOf({ thread })[4]!.usd).toBeCloseTo(1.2, 10);
  });

  it('cuenta en la última fase una respuesta sin marca de tiempo', () => {
    const untimed = reply(['00:00:00'], 9_000_000).map(({ timestamp, ...rest }) => rest);
    const phases = costOf({ thread: [...fullFlow(), ...untimed] });
    expect(phases[4]!.threadTokens).toBe(15e6);
    expect((pick(phases, 'threadTokens') as number[]).reduce((total, value) => total + value, 0)).toBe(30e6);
  });

  it('sin precios en la configuración, mide los tokens y deja los dólares sin precio', () => {
    const phases = costOf({ thread: fullFlow() }, null);
    expect(pick(phases, 'threadTokens')).toEqual([1e6, 2e6, 7e6, 5e6, 6e6]);
    expect(pick(phases, 'usd')).toEqual([null, null, null, null, null]);
  });

  it('reparte las respuestas de dos transcripts del hilo', () => {
    const thread = fullFlow().filter((entry) => !replies.closing.includes(entry));
    expect(pick(costOf({ thread, second: replies.closing }), 'threadTokens')).toEqual([1e6, 2e6, 7e6, 5e6, 6e6]);
  });

  it('una medida por ventana no da fases', () => {
    const windowed = { kind: 'measured', window: { folder: 'otro', from: 0 } } as unknown as Measurement;
    expect(costOfMeasurement(windowed, { options: { path: '.', branch, projectsRoots: [] }, repo: null })).toEqual({ measured: false, reason: 'medida por ventana: sin fases' });
  });
});
