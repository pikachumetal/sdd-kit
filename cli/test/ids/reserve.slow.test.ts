import { describe, it, expect } from 'vitest';
import { spawn } from 'node:child_process';
import { unlinkSync, writeFileSync } from 'node:fs';
import { hostname } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { copyFixtureToRepo, counterOf, addWorktree } from './helpers.ts';

const bin = fileURLToPath(new URL('../../bin/sdd.js', import.meta.url));
const host = process.env.COMPUTERNAME ?? hostname();

function holdLock(repo: string, pid: number): string {
  const lockPath = join(repo, '.git/sdd-ids.lock');
  const owner = { branch: 'feature/9999', worktree: 'otra-sesion', pid, host, since: new Date().toISOString() };
  writeFileSync(lockPath, JSON.stringify(owner));
  return lockPath;
}

function reserveInBackground(root: string): Promise<{ code: number | null; stdout: string }> {
  const child = spawn(process.execPath, [bin, 'id', 'next', '--project-root', root, '--reserve']);
  let stdout = '';
  child.stdout.on('data', (chunk) => (stdout += chunk));
  return new Promise((done) => child.on('close', (code) => done({ code, stdout: stdout.trim() })));
}

describe('id next --reserve with worktrees and processes', () => {
  it('gives distinct ids to two processes of two worktrees reserving at once', async () => {
    const repo = copyFixtureToRepo('sequence-project', [], '0059-Reserva-simultánea');
    const other = addWorktree(repo, 'feature/otra', 'worktree-simultáneo');
    const lockPath = holdLock(repo, process.pid);
    const jobs = [reserveInBackground(repo), reserveInBackground(other)];
    await new Promise((done) => setTimeout(done, 3000));
    unlinkSync(lockPath);
    const results = await Promise.all(jobs);
    expect(results.map((result) => result.code)).toEqual([0, 0]);
    expect(results.map((result) => result.stdout).sort()).toEqual(['0006', '0007']);
    expect(counterOf(repo)).toBe('0007');
  }, 60_000);
});

