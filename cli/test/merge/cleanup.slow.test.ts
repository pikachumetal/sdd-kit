import { describe, it, expect } from 'vitest';
import { chmodSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { git, mergeFixture, runMerge, saveAll, sha, write, type Fixture } from './helpers.ts';

const ROADMAP = '.docs/sdd/roadmap.md';
const roadmap = (rows: string[]) => ['# Roadmap', '', '## Próximo', '', '| # | Ítem | Estado |', '| --- | --- | --- |', ...rows, '', '## Deuda', ''].join('\n');
const BASE_ROWS = ['| 0100 | base | ✅ |', '| 0110 | uno | ⏳ |', '| 0120 | dos | ⏳ |', '| 0130 | tres | ⏳ |'];
const withRow = (after: string, added: string, rows = BASE_ROWS) => rows.flatMap((row) => (row.startsWith(`| ${after} |`) ? [row, added] : [row]));

function seed(fx: Fixture, relative: string, content: string): void {
  write(fx.seed, relative, content);
  saveAll(fx.seed, `docs: ${relative}`);
  git(fx.seed, 'push', '-q', fx.remote, 'develop');
  for (const id of ['0001', '0002']) {
    git(join(fx.wt, id), 'fetch', '-q', 'origin');
    git(join(fx.wt, id), 'merge', '-q', 'origin/develop');
  }
}

function onBranch(fx: Fixture, id: string, relative: string, content: string): void {
  write(join(fx.wt, id), relative, content);
  saveAll(join(fx.wt, id), `docs: ${relative} en ${id}`);
}

function sameRowInTwoPlaces(name: string, second = '| 0210 | x | ⏳ |'): Fixture {
  const fx = mergeFixture(name);
  seed(fx, ROADMAP, roadmap(BASE_ROWS));
  onBranch(fx, '0001', ROADMAP, roadmap(withRow('0100', '| 0210 | x | ⏳ |')));
  onBranch(fx, '0002', ROADMAP, roadmap(withRow('0130', second)));
  return fx;
}

describe('tras fusionar, las filas repetidas de los registros se limpian', () => {
  it('si el commit de limpieza falla, el merge se deshace', async () => {
    const fx = sameRowInTwoPlaces('limpieza-falla');
    expect((await runMerge(join(fx.wt, '0001'), ['--push'])).code).toBe(0);
    const before = sha(fx.repo, 'develop');
    const hook = join(fx.root, 'no-hooks', 'pre-commit');
    write(join(fx.root, 'no-hooks'), 'pre-commit', '#!/bin/sh\nexit 1\n');
    chmodSync(hook, 0o755);

    const result = await runMerge(join(fx.wt, '0002'), ['--push']);
    rmSync(hook);

    expect(result.code).toBe(1);
    expect(result.text).toContain('registros: no se pudo commitear la limpieza de filas repetidas');
    expect(sha(fx.repo, 'develop')).toBe(before);
  });
});

