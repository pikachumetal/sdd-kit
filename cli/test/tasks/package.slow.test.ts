import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { commitAll, emptyRepo, git, planText, sdd, write } from './harness.ts';

function repoWithBody(): { repo: string; base: string; head: string } {
  const repo = emptyRepo();
  write(join(repo, 'plan.md'), planText('Plan', 'Uno', 'Haz uno.'));
  const base = commitAll(repo, 'docs: plan');
  write(join(repo, 'a.txt'), 'a\n');
  git(repo, 'add', '-A');
  git(repo, 'commit', '-q', '-m', 'feat: añadir a', '-m', 'Porque la Task 1 lo pide en su cuerpo.');
  return { repo, base, head: git(repo, 'rev-parse', 'HEAD') };
}

describe('sdd review package', () => {
  it('writes each commit with its body, not only its subject', () => {
    const { repo, base, head } = repoWithBody();
    const out = join(repo, '..', 'review.diff');
    const result = sdd(repo, 'review', 'package', 'plan.md', base, head, out);
    expect(result.code).toBe(0);
    expect(readFileSync(out, 'utf8')).toContain('Porque la Task 1 lo pide en su cuerpo.');
  });

  it('refuses a BASE that is a tree, not a commit', () => {
    const { repo, head } = repoWithBody();
    const tree = git(repo, 'rev-parse', `${head}^{tree}`);
    const result = sdd(repo, 'review', 'package', 'plan.md', tree, head, join(repo, '..', 'r.diff'));
    expect(result.code).not.toBe(0);
    expect(result.err).toContain(`bad BASE: ${tree}`);
  });
});
