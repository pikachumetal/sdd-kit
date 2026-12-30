import { describe, it, expect } from 'vitest';
import { join } from 'node:path';
import { HEADER, LEGACY_HEADER, completeRoadmap } from '../../src/roadmap/columns.ts';
import { checkProject, row } from '../roadmap/project.ts';
import { git, mergeFixture, runMerge, saveAll, write, type Fixture } from './helpers.ts';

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
});

describe('un ROADMAP.md de seis columnas se une a uno de ocho', () => {
  const legacy = (id: string, state: string, size = 'M') => row({ id, state, size }).replace(/ \| — \| — \|$/, ' |');
  const inNow = legacy('0901', '🔄 Ana');
  const later = legacy('0909', '⏳');
  const table = (title: string, rows: string[]) => [title, '', LEGACY_HEADER, '| --- | --- | --- | --- | --- | --- |', ...rows, ''];
  const six = (now: string[], next: string[] = []) => ['# Roadmap — salas', '', ...table('## Now', now), ...table('## Next', next), ...table('## Later', [later])].join('\n');
  const eight = (now: string[], next: string[] = []) => completeRoadmap(six(now, next).split('\n')).join('\n');

  async function mergeRoadmaps(name: string, base: string, sides: [string, string]) {
    const fx = mergeFixture(name);
    seedBase(fx, 'ROADMAP.md', base);
    onBranch(fx, '0001', 'ROADMAP.md', sides[0]);
    onBranch(fx, '0002', 'ROADMAP.md', sides[1]);
    const result = await mergeBoth(fx);
    return { ...result, lines: fileAt(fx, 'ROADMAP.md').split('\n') };
  }

  const closed = six([legacy('0901', '✅ Ana')]);

  it.each([
    ['la rama', [eight([inNow]), closed]],
    ['la destino', [closed, eight([inNow])]],
  ] as [string, [string, string]][])('writes a merge that ends without hunks: %s cierra la 0901 con seis', async (_name, sides) => {
    const { code, text, lines } = await mergeRoadmaps('cierre', six([inNow]), sides);

    expect(code, text).toBe(0);
    expect(lines.filter((line) => line === HEADER)).toHaveLength(3);
    expect(lines).toContain(row({ id: '0901', state: '✅', assignee: 'Ana' }));
    expect((await checkProject({ roadmap: lines })).lines).toEqual(['Roadmap válido']);
  });

  it('une por id las filas que añaden los dos lados a una tabla vacía', async () => {
    const { code, text, lines } = await mergeRoadmaps('filas', six([inNow]), [eight([inNow], [legacy('0902', '⏳')]), six([inNow], [legacy('0903', '⏳ Bea')])]);

    expect(code, text).toBe(0);
    expect(lines).toEqual(expect.arrayContaining([row({ id: '0902' }), row({ id: '0903', assignee: 'Bea' })]));
  });

  it('la misma celda cambiada en los dos lados sigue siendo conflicto', async () => {
    const { code, text, lines } = await mergeRoadmaps('choque', six([inNow]), [eight([legacy('0901', '🔄 Ana', 'L')]), six([legacy('0901', '🔄 Ana', 'S')])]);

    expect(code).not.toBe(0);
    expect(text).toContain('ROADMAP.md');
    expect(lines).toContain(row({ id: '0901', state: '🔄', assignee: 'Ana', size: 'L' }));
  });

  it('con los dos lados de seis, el resultado es de seis y queda ordenado', async () => {
    const pending = legacy('0902', '🔄 Ana');
    const [done, other] = [legacy('0902', '✅ Ana'), legacy('0901', '🔄 Ana', 'L')];
    const { code, text, lines } = await mergeRoadmaps('seis', six([inNow, pending]), [six([other, pending]), six([done, inNow])]);

    expect(code, text).toBe(0);
    expect(lines).not.toContain(HEADER);
    expect(lines.indexOf(done)).toBe(lines.indexOf(other) - 1);
  });
});
