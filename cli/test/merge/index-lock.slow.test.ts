import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { mergeAndClean } from '../../src/merge/steps.ts';
import { commitOnBranch, git, mergeFixture } from './helpers.ts';

// El merge de develop en feature/0001, en su worktree: develop trae un commit que la rama no tiene.
function lockedMerge(name: string) {
  const fx = mergeFixture(name);
  commitOnBranch(fx, 'develop', { 'docs/nuevo.md': 'nuevo\n' });
  const worktree = join(fx.wt, '0001');
  const indexLock = git(worktree, 'rev-parse', '--path-format=absolute', '--git-path', 'index.lock');
  const merge = () => mergeAndClean({ worktree, stepName: 'merge', report: () => {} }, ['--no-ff', '--no-edit', 'develop']);
  return { worktree, indexLock, merge };
}

describe('git merge con el índice bloqueado por otro proceso', () => {
  it('con un index.lock ajeno que se suelta durante el merge, reintenta y fusiona', async () => {
    const { worktree, indexLock, merge } = lockedMerge('lock-suelto');
    // El lock se suelta cuando git ya ha salido con 128 por él, no a un tiempo fijo: así el primer intento siempre choca.
    const trace = join(dirname(indexLock), 'trace2.log');
    writeFileSync(indexLock, '');
    process.env.GIT_TRACE2 = trace;
    // Se suelta una sola vez: después, el index.lock que haya es el del reintento de git.
    const release = setInterval(() => {
      if (!existsSync(trace) || !/\bexit\b.*code:128/.test(readFileSync(trace, 'utf8'))) return;
      clearInterval(release);
      rmSync(indexLock, { force: true });
    }, 20);

    try {
      await merge();
    } finally {
      clearInterval(release);
      delete process.env.GIT_TRACE2;
    }

    expect(readFileSync(trace, 'utf8')).toMatch(/\bexit\b.*code:128/);

    expect(git(worktree, 'log', '-1', '--format=%P').split(' ')).toHaveLength(2);
    expect(git(worktree, 'show', 'HEAD:docs/nuevo.md')).toBe('nuevo');
  });
});
