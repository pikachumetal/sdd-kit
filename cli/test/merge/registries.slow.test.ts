import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { git, mergeFixture, pushRemoteCommit, runMerge, saveAll, write, type Fixture } from './helpers.ts';

function seedBase(fx: Fixture, relative: string, content: string): void {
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

async function mergeBoth(fx: Fixture): Promise<{ code: number; text: string }> {
  const first = await runMerge(join(fx.wt, '0001'), ['--push']);
  expect(first.code, first.text).toBe(0);
  return runMerge(join(fx.wt, '0002'), ['--push']);
}

const fileAt = (fx: Fixture, path: string) => git(fx.repo, 'show', `develop:${path}`);

describe('los registros se unen por id', () => {
  it('debt.md: dos filas distintas con el mismo ítem se quedan y se avisan', async () => {
    const fx = mergeFixture('deuda-doble');
    const path = '.docs/sdd/steering/debt.md';
    const debt = (rows: string[]) => ['# Deuda', '', '## Por triar', '', '| Ítem | Origen | Fecha |', '| --- | --- | --- |', '| base | x | 2026-10-01 |', ...rows, '', '## En espera', ''].join('\n');
    seedBase(fx, path, debt([]));
    onBranch(fx, '0001', path, debt(['| Lento | ticket 1 | 2026-10-19 |']));
    onBranch(fx, '0002', path, debt(['| Lento | ticket 2 | 2026-10-19 |']));

    const result = await mergeBoth(fx);

    expect(result.code, result.text).toBe(0);
    expect(result.text).toContain(`registros: dos filas distintas con el id 'Lento' en ${path}; se quedan las dos, revísalas`);
    expect(fileAt(fx, path)).toContain('| Lento | ticket 1 | 2026-10-19 |\n| Lento | ticket 2 | 2026-10-19 |');
  });

  it('con el proyecto en una subcarpeta, --sync no toca una fila que ya estaba repetida en develop', async () => {
    const fx = mergeFixture('subcarpeta');
    const changelog = '# Changelog\n\n## [Unreleased]\n\n### Fixed\n\n- **0009** igual\n- **0009** igual\n';
    write(fx.seed, 'sub/.docs/sdd/sdd-kit.json', '{"merge": {"into": "develop", "noFf": true, "removeWorktree": false}}');
    seedBase(fx, 'sub/CHANGELOG.md', changelog);
    pushRemoteCommit(fx, 'otra.txt', 'otra\n');
    const project = join(fx.wt, '0001', 'sub');

    const result = await runMerge(project, ['--sync']);

    expect(result.code, result.text).toBe(0);
    expect(result.text).toContain('base: integrada');
    expect(readFileSync(join(project, 'CHANGELOG.md'), 'utf8')).toBe(changelog);
  });
});
