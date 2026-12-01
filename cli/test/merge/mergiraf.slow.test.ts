import { describe, it, expect } from 'vitest';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { solveWithMergiraf } from '../../src/merge/mergiraf.ts';
import { failGate, git, mergeFixture, runMerge, saveAll, sha, write } from './helpers.ts';

const conflicted = '<<<<<<< ours\na\n||||||| base\n=======\nb\n>>>>>>> theirs\n';

describe('mergiraf sin el programa', () => {
  it('una salida con marcas no cuenta como resuelta aunque mergiraf salga con 0', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'sdd-mergiraf-'));
    writeFileSync(join(dir, 'a.ts'), conflicted);
    const lines: string[] = [];
    try {
      const left = await solveWithMergiraf(dir, ['a.ts'], { onSolved: (line) => lines.push(line), onUnsolved: (line) => lines.push(line), command: [process.execPath, '-e', ''] });
      expect(left).toEqual(['a.ts']);
      expect(lines).toEqual(['mergiraf: no resuelve a.ts']);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});

const base = 'import { a } from "./a";\n\nexport class Rooms {\n  list(): string[] {\n    return [];\n  }\n}\n';
const variant = (name: string, method: string) =>
  `import { a, ${name} } from "./a";\n\nexport class Rooms {\n  list(): string[] {\n    return [];\n  }\n\n  ${method}\n}\n`;

function twoMethodsFixture(name: string) {
  const fx = mergeFixture(name);
  write(fx.seed, 'src/rooms.ts', base);
  saveAll(fx.seed, 'feat: rooms');
  git(fx.seed, 'push', '-q', fx.remote, 'develop');
  const methods: Record<string, [string, string]> = { '0001': ['b', 'count(): number {\n    return 0;\n  }'], '0002': ['c', 'free(): boolean {\n    return true;\n  }'] };
  for (const id of ['0001', '0002']) {
    const feature = join(fx.wt, id);
    git(feature, 'fetch', '-q', 'origin');
    git(feature, 'merge', '-q', 'origin/develop');
    write(feature, 'src/rooms.ts', variant(...methods[id]));
    saveAll(feature, `feat: método de ${id}`);
  }
  return fx;
}

describe('mergiraf solo sobre código', () => {
  it('con un fichero resuelto por mergiraf, --verified-at no omite --verify', async () => {
    const fx = twoMethodsFixture('mergiraf-verified-at');
    expect((await runMerge(join(fx.wt, '0001'), ['--push'])).code).toBe(0);
    const verified = sha(fx.repo, 'feature/0002');

    const result = await runMerge(join(fx.wt, '0002'), ['--push', '--verify', failGate, '--verified-at', verified]);

    expect(result.code).toBe(1);
    expect(result.text).toContain('verificación: código de salida 1');
    expect(result.text).not.toContain('omitida');
  });
});
