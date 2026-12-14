import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { commitFiles, git, mergeFixture, publishFromSeed, runMerge, sha, type Fixture } from './helpers.ts';

const branch = 'feature/0001';
const folder = '20261214-100000-feature-0001-example';
const timingPath = `.docs/sdd/changes/${folder}/timing.json`;
const clockPhases = [{ name: 'cierre', ceremony: true, measured: true, agentSeconds: 60, execSeconds: 0, waitSeconds: 0, idleSeconds: 0, gateSeconds: null, estimateHours: null }];
const costPhase = (name: string, threadTokens: number): Record<string, unknown> => ({ name, measured: true, threadTokens, subagentTokens: 0, threadUsd: null, subagentUsd: null, usd: null });
const closingCost = { measured: true, phases: ['spec', 'plan', 'implementacion', 'revision'].map((name) => costPhase(name, 0)).concat(costPhase('cierre', 2_000_000)) };
const closingTiming = JSON.stringify({ version: 1, branch, measured: true, clockSeconds: 60, withinMargin: true, totals: {}, gateCommand: null, phases: clockPhases, cost: closingCost }, null, 2);

let configDir: string;
let previousConfig: string | undefined;

beforeEach(() => {
  previousConfig = process.env.CLAUDE_CONFIG_DIR;
});

afterEach(() => {
  if (previousConfig === undefined) delete process.env.CLAUDE_CONFIG_DIR;
  else process.env.CLAUDE_CONFIG_DIR = previousConfig;
});

function transcripts(fx: Fixture, reads: number[]): void {
  configDir = join(fx.root, 'claude-config');
  const worktree = join(fx.wt, '0001');
  const projectFolder = join(configDir, 'projects', worktree.replace(/[^A-Za-z0-9]/g, '-'));
  mkdirSync(projectFolder, { recursive: true });
  const lines = reads.map((read, index) => ({
    type: 'assistant',
    uuid: `u${index}`,
    timestamp: `2026-12-14T12:${String(index * 5).padStart(2, '0')}:00.000Z`,
    gitBranch: branch,
    message: { model: 'claude-sonnet-5', id: `m${index}`, role: 'assistant', content: [{ type: 'text', text: 'ok' }], usage: { input_tokens: 0, cache_read_input_tokens: read, output_tokens: 0 } },
  }));
  writeFileSync(join(projectFolder, 's1.jsonl'), lines.map((line) => JSON.stringify(line)).join('\n'));
  process.env.CLAUDE_CONFIG_DIR = configDir;
}

function closedFeature(name: string, extra: Record<string, string> = {}): Fixture {
  const fx = mergeFixture(name);
  commitFiles(join(fx.wt, '0001'), { [timingPath]: closingTiming, ...extra }, 'docs: cierre de la 0001');
  transcripts(fx, [2_000_000, 1_000_000, 1_500_000]);
  return fx;
}

const timingIn = (dir: string, ref: string, path = timingPath): Record<string, any> => JSON.parse(git(dir, 'show', `${ref}:${path}`));
const threadTotal = (timing: Record<string, any>): number => timing.cost.phases.reduce((total: number, phase: { threadTokens: number | null }) => total + (phase.threadTokens ?? 0), 0);

describe('sdd merge vuelve a medir el coste de timing.json', () => {
  it('remide cost en el commit de merge', async () => {
    const fx = closedFeature('remide');
    const result = await runMerge(join(fx.wt, '0001'));
    expect(result.code).toBe(0);
    const merged = timingIn(fx.repo, 'develop');
    expect(threadTotal(merged)).toBe(4_500_000);
    expect(merged.phases).toEqual(clockPhases);
    expect(result.text).toContain(`timing: remedido hasta el merge (${folder})`);
  });

  it('no toca la rama', async () => {
    const fx = closedFeature('rama-intacta');
    const before = sha(fx.repo, branch);
    await runMerge(join(fx.wt, '0001'));
    expect(sha(fx.repo, branch)).toBe(before);
    expect(git(join(fx.wt, '0001'), 'status', '--porcelain')).toBe('');
    expect(timingIn(fx.repo, branch)).toEqual(JSON.parse(closingTiming));
  });

  it('sin timing.json no dice nada', async () => {
    const fx = mergeFixture('sin-timing');
    transcripts(fx, [1_000_000]);
    const result = await runMerge(join(fx.wt, '0001'));
    expect(result.code).toBe(0);
    expect(result.text).not.toContain('timing:');
  });

  it('en fast-forward no remide', async () => {
    const fx = closedFeature('fast-forward', { '.docs/sdd/sdd-kit.json': '{"merge": {"into": "develop", "noFf": false, "removeWorktree": false}}' });
    const result = await runMerge(join(fx.wt, '0001'));
    expect(result.code).toBe(0);
    expect(result.text).toContain('timing: no remedido (merge en fast-forward)');
    expect(timingIn(fx.repo, 'develop')).toEqual(JSON.parse(closingTiming));
  });

  it('un hook que rechaza deja el merge sin enmendar', async () => {
    const fx = closedFeature('hook-rechaza');
    writeFileSync(join(fx.root, 'no-hooks', 'pre-commit'), '#!/bin/sh\nexit 1\n');
    const result = await runMerge(join(fx.wt, '0001'));
    expect(result.code).toBe(0);
    expect(result.text).toContain('timing: no remedido (');
    expect(timingIn(fx.repo, 'develop')).toEqual(JSON.parse(closingTiming));
    expect(git(fx.repo, 'log', '-1', '--format=%P', 'develop').split(' ')).toHaveLength(2);
    expect(git(fx.repo, 'worktree', 'list')).not.toContain('merge-0001');
  });

  it('elige la carpeta del prefijo de la rama', async () => {
    const patchPath = '.docs/sdd/changes/20261214-090000-patch-0001-other/timing.json';
    const fx = closedFeature('prefijo', { [patchPath]: closingTiming });
    await runMerge(join(fx.wt, '0001'));
    expect(threadTotal(timingIn(fx.repo, 'develop'))).toBe(4_500_000);
    expect(timingIn(fx.repo, 'develop', patchPath)).toEqual(JSON.parse(closingTiming));
  });

  it('con --verify, el reintento lleva el cost', async () => {
    const fx = closedFeature('reintento');
    const result = await runMerge(join(fx.wt, '0001'), ['--push', '--verify', publishFromSeed(fx, 'otro.txt')]);
    expect(result.code).toBe(0);
    expect(threadTotal(timingIn(fx.remote, 'develop'))).toBe(4_500_000);
  });
});
