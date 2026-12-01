import { describe, it, expect } from 'vitest';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const bin = fileURLToPath(new URL('../../bin/sdd.js', import.meta.url));
const cleanEnv = Object.fromEntries(Object.entries(process.env).filter(([key]) => !key.startsWith('GIT_')));
const plan = 'docs/plan.md';

function git(cwd: string, ...args: string[]): string {
  const result = spawnSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@t', ...args], { cwd, env: cleanEnv, encoding: 'utf8' });
  if (result.status !== 0) throw new Error(`git ${args.join(' ')}: ${result.stderr}`);
  return result.stdout.trim();
}

function newRepo(): string {
  const repo = mkdtempSync(join(tmpdir(), 'sdd-native-'));
  git(repo, 'init', '-q', '-b', 'main');
  mkdirSync(join(repo, 'docs'));
  writeFileSync(join(repo, plan), '# Plan\n\n### Task 1: Primera\n\nHacer la primera.\n\n### Task 2: Segunda\n\nHacer la segunda.\n');
  writeFileSync(join(repo, 'docs', 'tasks.md'), '# Tasks\n');
  git(repo, 'add', '-A');
  git(repo, 'commit', '-q', '-m', 'base');
  return repo;
}

function sdd(repo: string, ...args: string[]) {
  const result = spawnSync(process.execPath, [bin, ...args], { cwd: repo, env: cleanEnv, encoding: 'utf8' });
  return { code: result.status, out: result.stdout, err: result.stderr };
}

describe('sdd task start / task done', () => {
  it.runIf(process.platform === 'win32')('start prints a windows path', () => {
    const repo = newRepo();
    const result = sdd(repo, 'task', 'start', plan, '1');
    expect(result.code).toBe(0);
    expect(result.out).toMatch(/^brief: [A-Za-z]:\\/m);
    expect(result.out).toMatch(/^base: [0-9a-f]{40}$/m);
  });
});
