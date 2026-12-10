import { afterAll, beforeAll, describe, it, expect, vi } from 'vitest';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative } from 'node:path';
import { resultLine } from '../../src/tasks/done.ts';
import { memoryIo } from '../../src/cli/io.ts';
import { run } from '../../src/main.ts';
import { commitAll, emptyRepo, git, write } from './harness.ts';

describe('sdd task done result line', () => {
  it('takes the vitest Tests count, not the trailing Duration', () => {
    const vitest = [' Test Files  12 passed (12)', '      Tests  99 passed (99)', '   Start at  10:57:12', '   Duration  458.37s (tests 99%)', ''];
    expect(resultLine(vitest)).toBe('      Tests  99 passed (99)');
  });

  it('falls back to the last non-empty line', () => {
    expect(resultLine(['8 passing', '', 'done in 2s', ''])).toBe('done in 2s');
    expect(resultLine([])).toBe('(sin salida)');
  });
});

const PLAN = '.docs/sdd/changes/x/plan.md';
const COMPACTED = readFileSync(new URL('../fixtures/compaction/compacted.jsonl', import.meta.url), 'utf8').split(/\r?\n/).filter(Boolean);
const SPEC = '.docs/sdd/changes/x/spec.md';
const A_ROW = '| `docs/a.md` | 52 / 60 | 8 | sin cambio · saldo ≤ 0 |';
const NEW_ROW = '| `docs/nuevo.md` | 0 / 30 | 30 | sin cambio |';

const words = (count: number, word = 'w') => `${Array.from({ length: count }, (_, i) => `${word}${i}`).join(' ')}\n`;

function budgetSpec(...rows: string[]): string {
  return ['# Spec', '', '## Topes de palabras', '', '| Fichero | Medido / tope | Margen | Tope propuesto |', '| --- | --- | --- | --- |', ...rows, ''].join('\n');
}

interface Branch {
  config?: string;
  spec?: string | null;
}

let develop = '';
let cases = 0;

function developRepo(): string {
  const repo = emptyRepo();
  write(join(repo, 'docs/a.md'), words(52));
  write(join(repo, 'docs/b.md'), words(10));
  write(join(repo, 'docs/guia/a.md'), words(300));
  commitAll(repo, 'develop');
  git(repo, 'branch', '-M', 'develop');
  git(repo, 'remote', 'add', 'origin', repo);
  git(repo, 'fetch', '-q', 'origin');
  return repo;
}

function featureBranch({ config = '{"merge":{"into":"develop"}}', spec = budgetSpec(A_ROW, NEW_ROW) }: Branch = {}) {
  const repo = develop;
  cases += 1;
  git(repo, 'checkout', '-q', '-f', '-B', `feature/${cases}`, 'develop');
  rmSync(join(repo, '.temp/sdd/plan/progress.md'), { force: true });
  write(join(repo, '.docs/sdd/sdd-kit.json'), config);
  write(join(repo, PLAN), '# Plan\n\n## Task 1: a\n\nx\n\n## Task 2: b\n\ny\n');
  if (spec !== null) write(join(repo, SPEC), spec);
  return { repo, base: commitAll(repo, 'apertura') };
}

// En proceso, como `sddIn` de rulings.test.ts: lanzar la CLI por caso multiplicaba por diez el tiempo del fichero.
async function taskDone(branch: { repo: string; base: string }, changes: Record<string, string | null>, from = '.') {
  Object.entries(changes).forEach(([path, text]) => (text === null ? rmSync(join(branch.repo, path)) : write(join(branch.repo, path), text)));
  commitAll(branch.repo, 'task');
  const previous = process.cwd();
  process.chdir(join(branch.repo, from));
  try {
    const io = memoryIo();
    const plan = relative(process.cwd(), join(branch.repo, PLAN));
    const code = await run(['task', 'done', plan, '2', branch.base, '--', 'node', '-e', 'console.log("tests ok")'], io);
    const ledger = join(branch.repo, '.temp/sdd/plan/progress.md');
    return { code, out: io.stdout.join('\n'), err: io.stderr.join('\n'), ledger: existsSync(ledger) ? readFileSync(ledger, 'utf8') : '' };
  } finally {
    process.chdir(previous);
  }
}

describe('sdd task done con «Topes de palabras»', { timeout: 60_000 }, () => {
  beforeAll(() => {
    vi.stubEnv('CLAUDE_CODE_SESSION_ID', '');
    vi.stubEnv('CLAUDECODE', '');
    develop = developRepo();
  });

  afterAll(() => {
    vi.unstubAllEnvs();
  });

  it('does not record a task that breaks the balance', async () => {
    const result = await taskDone(featureBranch(), { 'docs/a.md': words(55) });
    expect(result.err).toContain('docs/a.md: saldo +3 (origin/develop 52 → 55) y la spec promete saldo ≤ 0');
    expect(result.err).toContain('Task 2 NOT recorded: «Topes de palabras» de .docs/sdd/changes/x/spec.md: 1 de 1 filas no cumplen');
    expect(result.code).toBe(1);
    expect(result.out).not.toContain('tests ok');
    expect(result.ledger).not.toContain('Task 2: complete');
  });

  it('records a task within the budget', async () => {
    const shorter = await taskDone(featureBranch(), { 'docs/a.md': words(50) });
    expect(shorter.out).toContain('docs/a.md: 52 → 50 (-2), tope 60');
    expect(shorter.code).toBe(0);
    expect(shorter.ledger).toContain('Task 2: complete');
    const deleted = await taskDone(featureBranch(), { 'docs/a.md': null });
    expect(deleted.out).toContain('docs/a.md: 52 → 0 (-52), tope 60');
    expect(deleted.code).toBe(0);
    expect(deleted.ledger).toContain('Task 2: complete');
  });

  it('does not check a row whose file the branch does not change', async () => {
    const changeSets: Record<string, string>[] = [{ 'docs/b.md': words(30) }, { 'docs/a.md': words(52, 'z') }];
    for (const changes of changeSets) {
      const result = await taskDone(featureBranch(), changes);
      expect(`${result.out}${result.err}`).not.toMatch(/docs\/a\.md|docs\/nuevo\.md/);
      expect(result.code).toBe(0);
    }
  });

  it('checks a new file and a folder', async () => {
    const tooLong = await taskDone(featureBranch(), { 'docs/nuevo.md': words(35) });
    expect(tooLong.err).toContain('docs/nuevo.md: 35 palabras pasan del tope 30 que promete la spec');
    expect(tooLong.code).toBe(1);
    const two = await taskDone(featureBranch(), { 'docs/a.md': words(55), 'docs/nuevo.md': words(20) });
    expect(two.err).toContain('docs/a.md: saldo +3 (origin/develop 52 → 55) y la spec promete saldo ≤ 0');
    expect(two.err).toContain('docs/nuevo.md: 0 → 20 (+20), tope 30');
    expect(two.err).toContain('Task 2 NOT recorded: «Topes de palabras» de .docs/sdd/changes/x/spec.md: 1 de 2 filas no cumplen');
    const folder = featureBranch({ spec: budgetSpec('| `docs/guia/` | 300 / 320 | 20 | sin cambio |') });
    const grown = await taskDone(folder, { 'docs/guia/b.md': words(30) });
    expect(grown.err).toContain('docs/guia/: 330 palabras pasan del tope 320 que promete la spec');
    expect(grown.code).toBe(1);
  });

  it('measures from a subfolder of the repo', async () => {
    const result = await taskDone(featureBranch(), { 'docs/a.md': words(55) }, 'docs');
    expect(result.err).toContain('docs/a.md: saldo +3 (origin/develop 52 → 55) y la spec promete saldo ≤ 0');
    expect(result.code).toBe(1);
  });

  it('stops on compaction before measuring', async () => {
    const config = mkdtempSync(join(tmpdir(), 'sdd-config-'));
    const session = '33333333-3333-4333-8333-333333333333';
    const boundary = { ...JSON.parse(COMPACTED[1]), timestamp: new Date(Date.now() + 60_000).toISOString() };
    write(join(config, 'projects', 'proj', `${session}.jsonl`), `${[COMPACTED[0], JSON.stringify(boundary), COMPACTED[2]].join('\n')}\n`);
    vi.stubEnv('CLAUDE_CODE_SESSION_ID', session);
    vi.stubEnv('CLAUDE_CONFIG_DIR', config);
    try {
      const result = await taskDone(featureBranch(), { 'docs/a.md': words(55) });
      expect(result.code).toBe(3);
      expect(`${result.out}${result.err}`).not.toContain('docs/a.md');
    } finally {
      vi.stubEnv('CLAUDE_CODE_SESSION_ID', '');
      vi.stubEnv('CLAUDE_CONFIG_DIR', '');
    }
  });

  it('stops on an unmeasured row the branch changes', async () => {
    const branch = featureBranch({ spec: budgetSpec('| `docs/a.md` | 52 / 60 | 8 | sin cambio, sin medir, y al ✋ |') });
    const result = await taskDone(branch, { 'docs/a.md': words(55) });
    expect(result.err).toContain('docs/a.md: tope sin medir y la rama lo cambia (52 → 55); mide el tope y escríbelo en la spec: es un desvío');
    expect(result.code).toBe(1);
  });

  it('skips a spec without budget rows', async () => {
    const placeholder = '| <`ruta` con tope> | <palabras / tope> | <tope − medido> | <tope · sin cambio> |';
    for (const spec of [null, budgetSpec(placeholder)]) {
      const result = await taskDone(featureBranch({ spec }), { 'docs/a.md': words(55) });
      expect(`${result.out}${result.err}`).not.toContain('docs/a.md');
      expect(result.code).toBe(0);
    }
  });

  it('warns once without merge.into', async () => {
    const result = await taskDone(featureBranch({ config: '{}' }), { 'docs/a.md': words(55) });
    expect(result.err.split('aviso: sin merge.into en sdd-kit.json; task done no mide «Topes de palabras»')).toHaveLength(2);
    expect(result.code).toBe(0);
  });

  it('does not record when git cannot find the base', async () => {
    const result = await taskDone(featureBranch({ config: '{"merge":{"into":"nada"}}' }), { 'docs/a.md': words(55) });
    expect(result.err).toMatch(/^Task 2 NOT recorded: git dijo: /m);
    expect(result.code).toBe(1);
  });
});
