import { describe, it, expect } from 'vitest';
import { readFileSync, realpathSync } from 'node:fs';
import { join, sep } from 'node:path';
import { emptyRepo, git, planText, sdd, write } from './harness.ts';

const workspaceRoot = (repo: string) => join(repo, '.temp', 'sdd');

function repoWithPlans(): string {
  const repo = emptyRepo();
  write(join(repo, 'plan-a.md'), planText('Plan A', 'First thing', 'Do the first thing.'));
  write(join(repo, 'plan-b.md'), planText('Plan B', 'Other thing', 'Do the other thing.'));
  return repo;
}

describe('sdd workspace (test-sdd-workspace.sh)', () => {
  it('creates a self-ignoring .gitignore and keeps the workspace out of git add -A', () => {
    const repo = repoWithPlans();
    const dir = sdd(repo, 'workspace', 'plan-a.md').out.trim();
    write(join(dir, 'artifact.md'), 'x\n');
    expect(readFileSync(join(workspaceRoot(repo), '.gitignore'), 'utf8').trim()).toBe('*');
    expect(git(repo, 'status', '--porcelain')).not.toContain('.temp');
    git(repo, 'add', '-A');
    expect(git(repo, 'diff', '--cached', '--name-only')).not.toContain('.temp');
  });

  it.runIf(process.platform === 'win32')('reuses a workspace whose marker holds the MSYS or drive spelling of the plan', () => {
    const repo = repoWithPlans();
    const absolute = join(realpathSync.native(repo), 'plan-a.md').split(sep).join('/');
    const spellings = [`/${absolute[0].toLowerCase()}${absolute.slice(2)}`, absolute, absolute.split('/').join('\\'), absolute.toLowerCase()];
    const dir = join(workspaceRoot(repo), 'plan-a');
    for (const spelling of spellings) {
      write(join(dir, 'plan-path'), `${spelling}\n`);
      expect(sdd(repo, 'workspace', 'plan-a.md').out.trim(), spelling).toBe(dir);
    }
  });
});
