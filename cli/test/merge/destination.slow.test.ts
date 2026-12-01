import { describe, it, expect } from 'vitest';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { FOLDER_A, FOLDER_B, FOLDER_CLASH, SEQUENCE_CONFIG, commitFiles, commitOnBranch, git, mergeFixture, runMerge } from './helpers.ts';

describe('el merge para si la rama trae un id o un número de ADR que el destino ya usa', () => {
  const CONFIG = '.docs/sdd/sdd-kit.json';

  it('--check para con una carpeta de cambio cuyo id ya usa develop, sin tocar nada', async () => {
    const fx = mergeFixture('numeracion-carpeta');
    commitOnBranch(fx, 'develop', { [CONFIG]: SEQUENCE_CONFIG, [`.docs/sdd/changes/${FOLDER_A}/spec.md`]: 'a\n' });
    commitFiles(join(fx.wt, '0001'), { [CONFIG]: SEQUENCE_CONFIG, [`.docs/sdd/changes/${FOLDER_B}/patch.md`]: 'b\n' }, 'docs: patch 0756');
    const refs = git(fx.repo, 'for-each-ref');

    const result = await runMerge(join(fx.wt, '0001'), ['--check']);

    expect(result.code, result.text).toBe(1);
    expect(result.text).toContain(FOLDER_CLASH.replace('<ref>', 'develop'));
    expect(git(fx.repo, 'for-each-ref')).toBe(refs);
    expect(existsSync(fx.lock)).toBe(false);
  });
});
