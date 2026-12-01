import { describe, it, expect } from 'vitest';
import { join } from 'node:path';
import { git, mergeFixture, publishFromSeed, runMerge, sha } from './helpers.ts';

describe('el push del cierre reintenta si la rama destino avanzó', () => {
  it('un conflicto al reintegrar deja la rama destino como estaba', async () => {
    const fx = mergeFixture('reintento-conflicto');
    const branch = sha(fx.repo, 'feature/0001');

    const result = await runMerge(join(fx.wt, '0001'), ['--push', '--verify', publishFromSeed(fx, 'feature-0001.txt', true)]);

    expect(result.code).toBe(1);
    expect(result.text).toContain('merge: conflicto en feature-0001.txt');
    expect(git(fx.repo, 'branch', '--contains', branch)).not.toContain('develop');
    expect(sha(fx.repo, 'feature/0001')).toBe(branch);
    expect(git(join(fx.wt, '0001'), 'status', '--porcelain')).toBe('');
  });
});

