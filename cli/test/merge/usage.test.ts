import { describe, it, expect, vi } from 'vitest';

const { mergeBranch } = vi.hoisted(() => ({ mergeBranch: vi.fn() }));
vi.mock('../../src/merge/run.ts', () => ({ mergeBranch }));

const { run } = await import('../../src/main.ts');
const { memoryIo } = await import('../../src/cli/io.ts');

describe('sdd merge without arguments', () => {
  it('prints the usage and exits 2 without merging', async () => {
    const io = memoryIo();
    expect(await run(['merge'], io)).toBe(2);
    expect(io.stderr.join('\n')).toContain('uso: sdd merge [--project-root <valor>]');
    expect(mergeBranch).not.toHaveBeenCalled();
  });
});

describe('sdd merge --sync', () => {
  it('rechaza las opciones del merge con 2 y sin fusionar', async () => {
    const io = memoryIo();
    expect(await run(['merge', '--sync', '--push', '--project-root', '.'], io)).toBe(2);
    expect(io.stderr.join('\n')).toContain('--sync no admite --push');
    expect(mergeBranch).not.toHaveBeenCalled();
  });
});

describe('sdd merge en la sesión de revisión', () => {
  it('refuses to merge inside a review session', async () => {
    process.env.SDD_REVIEW_SESSION = '0404';
    try {
      for (const args of [['--check'], ['--sync'], ['--project-root', '.']]) {
        const io = memoryIo();
        expect(await run(['merge', ...args], io)).toBe(1);
        expect([...io.stdout, ...io.stderr].join('\n')).toContain('sdd merge: estás en la sesión de revisión; el cierre es del hilo');
      }
      expect(mergeBranch).not.toHaveBeenCalled();
    } finally {
      delete process.env.SDD_REVIEW_SESSION;
    }
  });

  it('refuses to merge with the review session variable set but empty', async () => {
    process.env.SDD_REVIEW_SESSION = '';
    try {
      const io = memoryIo();
      expect(await run(['merge', '--check'], io)).toBe(1);
      expect(mergeBranch).not.toHaveBeenCalled();
    } finally {
      delete process.env.SDD_REVIEW_SESSION;
    }
  });
});

describe('sdd merge --sync y --branch', () => {
  it('rechaza --branch con 2', async () => {
    const io = memoryIo();
    expect(await run(['merge', '--sync', '--branch', 'feature/x', '--project-root', '.'], io)).toBe(2);
    expect(io.stderr.join('\n')).toContain('--sync no admite --branch');
  });
});
