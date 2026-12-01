import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { emptyRepo, planText, sdd, write } from './harness.ts';

const plan = 'plan.md';

function repoWithoutCommits(): string {
  const repo = emptyRepo();
  write(join(repo, plan), planText('Plan', 'First thing', 'Do the first thing.'));
  return repo;
}

describe('El workspace no pisa su .gitignore', () => {
  it('keeps an existing .temp/sdd/.gitignore', () => {
    const repo = repoWithoutCommits();
    const ignore = join(repo, '.temp', 'sdd', '.gitignore');
    write(ignore, '*\n!*/progress.md\n');
    expect(sdd(repo, 'workspace', plan).code).toBe(0);
    expect(readFileSync(ignore, 'utf8')).toBe('*\n!*/progress.md\n');
  });
});
