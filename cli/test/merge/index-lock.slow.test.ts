import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { mergeAndClean } from '../../src/merge/steps.ts';
import { commitOnBranch, git, mergeFixture, sha, write } from './helpers.ts';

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

  it('con el index.lock fijo, el error nombra el índice bloqueado y dice que el destino no cambió', async () => {
    const { worktree, indexLock, merge } = lockedMerge('lock-fijo');
    const before = sha(worktree, 'HEAD');
    writeFileSync(indexLock, '');

    try {
      await expect(merge()).rejects.toThrow(/merge: el índice de '.+' lo tiene bloqueado otro proceso git \(index\.lock\) tras 4 intentos; el destino no cambió/);
    } finally {
      rmSync(indexLock, { force: true });
    }

    expect(sha(worktree, 'HEAD')).toBe(before);
  });
});

describe('git merge que falla sin conflictos', () => {
  it('enseña la salida entera de git, no solo la cola', async () => {
    const fx = mergeFixture('salida-entera');
    const files = Array.from({ length: 30 }, (_, n) => `docs/f${String(n).padStart(2, '0')}.md`);
    commitOnBranch(fx, 'develop', Object.fromEntries(files.map((file) => [file, 'de develop\n'])));
    const worktree = join(fx.wt, '0001');
    files.forEach((file) => write(worktree, file, 'sin seguimiento\n'));

    const failed = mergeAndClean({ worktree, stepName: 'merge', report: () => {} }, ['--no-ff', '--no-edit', 'develop']);

    await expect(failed).rejects.toThrow(/merge: git merge falló sin conflictos\.[\s\S]*docs\/f00\.md[\s\S]*docs\/f29\.md/);
  });
});
