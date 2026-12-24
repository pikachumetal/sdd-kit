import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { prepareReview, type Mode, type ReviewRequest } from '../../src/review/prepare.ts';
import { commitAll, emptyRepo, git, write } from '../tasks/harness.ts';

const FOLDER = '.docs/sdd/changes/20261210-000000-feature-0010-measure';
const FIXED = ['research.md', 'tasks.md', 'out/tabla.md'];
const EVIDENCE = ['red/run.md', 'green/run.md'];

function reviewedRepo(mode: Mode): { repo: string; reviewed: string } {
  const repo = emptyRepo();
  write(join(repo, 'README.md'), 'base\n');
  commitAll(repo, 'chore: base');
  git(repo, 'checkout', '-q', '-b', 'feature/0010-measure');
  write(join(repo, FOLDER, 'spec.md'), `---\nmode: ${mode}\n---\n\n# Spec\n`);
  const measured = ['steps.mjs', ...FIXED, ...EVIDENCE];
  for (const name of measured) write(join(repo, FOLDER, name), 'medido\n');
  const reviewed = commitAll(repo, 'spike: medidas');
  for (const name of measured) write(join(repo, FOLDER, name), 'corregido\n');
  write(join(repo, 'src/app.js'), 'export const free = 1;\n');
  commitAll(repo, 'fix: hallazgos de la revisión final');
  return { repo, reviewed };
}

async function packagedFiles(repo: string, request: Omit<ReviewRequest, 'plan'>): Promise<string[]> {
  const previous = process.cwd();
  process.chdir(repo);
  try {
    const review = await prepareReview({ plan: join(repo, FOLDER, 'spec.md'), ...request });
    const headers = readFileSync(review.packagePath, 'utf8').matchAll(/^diff --git a\/(\S+)/gm);
    return [...headers].map(([, path]) => path.replace(`${FOLDER}/`, '')).sort();
  } finally {
    process.chdir(previous);
  }
}

describe('the diff of the review package', { timeout: 60_000 }, () => {
  it('brings what the fix pass of a spike changed in its documents and out/ to the re-review', async () => {
    const { repo, reviewed } = reviewedRepo('spike');
    expect(await packagedFiles(repo, { reReview: reviewed })).toEqual([...FIXED, 'src/app.js', 'steps.mjs'].sort());
  });

  it('leaves the documents and out/ of a spike out of the final review', async () => {
    const { repo } = reviewedRepo('spike');
    expect(await packagedFiles(repo, { base: 'main' })).toEqual(['src/app.js', 'steps.mjs']);
  });

  it('leaves the whole folder of a feature out of its re-review', async () => {
    const { repo, reviewed } = reviewedRepo('full');
    expect(await packagedFiles(repo, { reReview: reviewed })).toEqual(['src/app.js']);
  });
});
