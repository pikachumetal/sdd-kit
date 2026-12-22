import { afterEach, describe, expect, it, vi } from 'vitest';
import { execFileSync } from 'node:child_process';
import { chmodSync, mkdirSync, readFileSync, truncateSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Io } from '../../src/cli/io.ts';
import { isolatedEnv } from '../../src/git/git.ts';
import { nextIds } from '../../src/ids/next.ts';
import { idsOutsideTask } from '../../src/ids/scan.ts';
import { counterOf, git, tempDir } from './helpers.ts';

type BranchFile = [file: string, text: string];

const io = { out: () => {}, err: () => {} } as unknown as Io;

function sequenceRepo(): string {
  const repo = tempDir();
  mkdirSync(join(repo, '.docs/sdd'), { recursive: true });
  writeFileSync(join(repo, '.docs/sdd/sdd-kit.json'), '{ "ids": { "mode": "sequence" } }');
  git(repo, ['init', '-q', '-b', 'main']);
  return repo;
}

// Una rama por fichero, todas con un solo proceso de git.
function addBranches(repo: string, prefix: string, files: BranchFile[]): void {
  const commits = files.map(([file, text], index) => {
    const header = [`commit refs/heads/${prefix}-${index}`, 'committer Fixture <fixture@local> 0 +0000', 'data 0'];
    return [...header, `M 100644 inline ${file}`, `data ${Buffer.byteLength(text)}`, text, ''].join('\n');
  });
  execFileSync('git', ['fast-import', '--quiet'], { cwd: repo, env: isolatedEnv(), input: commits.join('\n') });
}

const roadmapsWith = (ids: string[]): BranchFile[] => ids.map((id) => ['ROADMAP.md', `| ${id} | fila |`]);

function next(projectRoot: string, reserve = false): Promise<string[]> {
  return nextIds({ projectRoot, reserve, count: 1, lockTimeoutMinutes: 1 }, io);
}

async function gitProcesses(body: () => Promise<unknown>): Promise<number> {
  const trace = join(tempDir(), 'trace.jsonl');
  vi.stubEnv('GIT_TRACE2_EVENT', trace);
  await body();
  vi.unstubAllEnvs();
  return readFileSync(trace, 'utf8').split('\n').filter((line) => line.includes('"event":"start"')).length;
}

afterEach(() => {
  vi.unstubAllEnvs();
});

// Cada test lanza una veintena de procesos de git: 4-7 s suelto y hasta 29 s con la CPU llena de otros gates.
describe('id scan over the branches', { timeout: 60_000 }, () => {
  it.each([
    ['id next', (repo: string) => next(repo)],
    ['id claim without a row', (repo: string) => idsOutsideTask(repo)],
  ])('%s starts as many git processes with nine branches as with two', async (_verb, scan) => {
    const repo = sequenceRepo();
    addBranches(repo, 'few', roadmapsWith(['0011', '0012']));
    const few = await gitProcesses(() => scan(repo));
    addBranches(repo, 'many', roadmapsWith(['0013', '0014', '0015', '0016', '0017', '0018', '0019']));
    expect(await gitProcesses(() => scan(repo))).toBe(few);
    expect(few).toBeGreaterThan(0);
  });

  it('finds the ids that only a branch has, in its roadmaps and in its folders', async () => {
    const repo = sequenceRepo();
    const filler = '| texto con tildes: ñáé |\n'.repeat(8000);
    addBranches(repo, 'topic', [
      ['ROADMAP.md', `${filler}| 0021 | fila |\r\n| 2026-10-01 | 0022 | fila |\r\n`],
      ['.docs/sdd/roadmap.md', '| 0023 | fila |\n'],
      ['.docs/sdd/changes/20261010-090000-feature-0024-a/spec.md', 'x'],
      ['.docs/sdd/specs/20261010-090000-patch-0025-b/patch.md', 'x'],
      ['.docs/sdd/changes/20261010-090000-feature-0099-a-file.md', 'x'],
    ]);
    expect((await idsOutsideTask(repo)).sort()).toEqual(['0021', '0022', '0023', '0024', '0025']);
    expect(await next(repo)).toEqual(['0026']);
  });

  it('fails without an id when git cannot read the content of a branch', async () => {
    const repo = sequenceRepo();
    const rows = Array.from({ length: 5000 }, (_, index) => `| fila ${Math.sin(index)} |`).join('\n');
    addBranches(repo, 'topic', [['ROADMAP.md', `${rows}\n| 0030 | fila |\n`]]);
    const blob = git(repo, ['rev-parse', 'topic-0:ROADMAP.md']);
    const object = join(repo, '.git/objects', blob.slice(0, 2), blob.slice(2));
    chmodSync(object, 0o644);
    truncateSync(object, 20_000);
    await expect(next(repo)).rejects.toThrow('git cat-file');
    await expect(next(repo, true)).rejects.toThrow('git cat-file');
    expect(counterOf(repo)).toBeNull();
  });
});
