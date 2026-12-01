import { describe, it, expect } from 'vitest';
import { join } from 'node:path';
import { failGate, mergeFixture, pushRemoteCommit, runMerge, sha } from './helpers.ts';

describe('la suite no se repite si desde el commit verificado solo cambian docs', () => {
  it('verifica si desde el sha cambió código de la base', async () => {
    const fx = mergeFixture('verificado-codigo');
    const verified = sha(fx.repo, 'feature/0001');
    pushRemoteCommit(fx, 'src.txt', 'código\n');

    const result = await runMerge(join(fx.wt, '0001'), ['--verify', failGate, '--verified-at', verified]);

    expect(result.code).toBe(1);
    expect(result.text).toContain('verificación: código de salida 1');
    expect(result.text).not.toContain('omitida');
  });

  it('verifica si el sha es de otra rama', async () => {
    const fx = mergeFixture('verificado-otra-rama');
    const other = sha(fx.repo, 'feature/0002');

    const result = await runMerge(join(fx.wt, '0001'), ['--verify', failGate, '--verified-at', other]);

    expect(result.code).toBe(1);
    expect(result.text).toContain('verificación: código de salida 1');
    expect(result.text).not.toContain('omitida');
  });
});

