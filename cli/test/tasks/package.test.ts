import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { memoryIo } from '../../src/cli/io.ts';
import { run } from '../../src/main.ts';
import { commitAll, emptyRepo, git, planText, write } from './harness.ts';

function repoWithBody(): { repo: string; base: string; head: string } {
  const repo = emptyRepo();
  write(join(repo, 'plan.md'), planText('Plan', 'Uno', 'Haz uno.'));
  const base = commitAll(repo, 'docs: plan');
  write(join(repo, 'a.txt'), 'a\n');
  git(repo, 'add', '-A');
  git(repo, 'commit', '-q', '-m', 'feat: añadir a', '-m', 'Porque la Task 1 lo pide en su cuerpo.');
  return { repo, base, head: git(repo, 'rev-parse', 'HEAD') };
}

async function reviewPackage(repo: string, base: string, head: string, out: string): Promise<{ code: number; err: string }> {
  const previous = process.cwd();
  process.chdir(repo);
  try {
    const io = memoryIo();
    const code = await run(['review', 'package', 'plan.md', base, head, out], io);
    return { code, err: io.stderr.join('\n') };
  } finally {
    process.chdir(previous);
  }
}

describe('sdd review package', () => {
  it('writes each commit with its body, not only its subject', async () => {
    const { repo, base, head } = repoWithBody();
    const out = join(repo, '..', 'review.diff');
    const result = await reviewPackage(repo, base, head, out);
    expect(result.code).toBe(0);
    expect(readFileSync(out, 'utf8')).toContain('Porque la Task 1 lo pide en su cuerpo.');
  });

  it('refuses a BASE that is a tree, not a commit', async () => {
    const { repo, head } = repoWithBody();
    const tree = git(repo, 'rev-parse', `${head}^{tree}`);
    const result = await reviewPackage(repo, tree, head, join(repo, '..', 'r.diff'));
    expect(result.code).not.toBe(0);
    expect(result.err).toContain(`bad BASE: ${tree}`);
  });
});
