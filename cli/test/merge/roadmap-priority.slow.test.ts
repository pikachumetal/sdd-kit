import { describe, it, expect } from 'vitest';
import { join } from 'node:path';
import { HEADER, LEGACY_HEADER, PEOPLE_HEADER } from '../../src/roadmap/columns.ts';
import { runSdd } from '../capability/helpers.ts';
import { checkProject, row } from '../roadmap/project.ts';
import { git, mergeFixture, runMerge, saveAll, write, type Fixture } from './helpers.ts';

const columnsOf = (header: string) => header.split('|').length - 2;
const shorten = (line: string, header: string) => (line.startsWith('|') ? `${line.split('|').slice(0, columnsOf(header) + 1).join('|')}|` : line);

function roadmap(now: string[], next: string[], header = HEADER): string {
  const table = (title: string, rows: string[]) => [title, '', header, `|${' --- |'.repeat(columnsOf(header))}`, ...rows.map((line) => shorten(line, header)), ''];
  return ['# Roadmap — salas', '', ...table('## Now', now), ...table('## Next', next), ...table('## Later', [])].join('\n');
}

const branchRoot = (fx: Fixture) => join(fx.wt, '0001');
const save = (root: string, content: string) => {
  write(root, 'ROADMAP.md', content);
  saveAll(root, 'docs: roadmap');
};

function seeded(name: string, base: string): Fixture {
  const fx = mergeFixture(name);
  save(fx.seed, base);
  git(fx.seed, 'push', '-q', fx.remote, 'develop');
  git(branchRoot(fx), 'fetch', '-q', 'origin');
  git(branchRoot(fx), 'merge', '-q', 'origin/develop');
  return fx;
}

function onDevelop(fx: Fixture, content: string): void {
  save(fx.seed, content);
  git(fx.seed, 'push', '-q', fx.remote, 'develop');
}

async function sortedOnBranch(fx: Fixture, content: string): Promise<void> {
  write(branchRoot(fx), 'ROADMAP.md', content);
  expect((await runSdd(['roadmap', 'sort', 'ROADMAP.md', '--project-root', branchRoot(fx)])).code).toBe(0);
  saveAll(branchRoot(fx), 'docs: roadmap ordenado');
}

async function synced(fx: Fixture) {
  const { code, text } = await runMerge(branchRoot(fx), ['--sync']);
  return { code, text, lines: git(branchRoot(fx), 'show', 'HEAD:ROADMAP.md').split(/\r?\n/) };
}

const nextIds = (lines: string[]) => lines.slice(lines.indexOf('## Next')).flatMap((line) => /^\| (\d{4}) /.exec(line)?.[1] ?? []);

describe('sdd merge --sync con la columna «Prioridad»', () => {
  it.each([
    ['seis', LEGACY_HEADER],
    ['ocho', PEOPLE_HEADER],
  ])('une una rama que ordenó su roadmap con un develop de %s columnas', async (_name, header) => {
    const started = row({ id: '0901', state: '🔄' });
    const fx = seeded('sin-columna', roadmap([started], [row({ id: '0950' })], header));
    await sortedOnBranch(fx, roadmap([row({ id: '0901', state: '✅' })], [row({ id: '0950' })], header));
    onDevelop(fx, roadmap([started], [row({ id: '0950' }), row({ id: '0953' })], header));

    const { code, text, lines } = await synced(fx);

    expect(code, text).toBe(0);
    expect(lines.filter((line) => line === HEADER)).toHaveLength(3);
    expect(lines).toContain(row({ id: '0901', state: '✅', after: '' }));
    expect(nextIds(lines)).toEqual(['0950', '0953']);
    expect((await checkProject({ roadmap: lines })).lines).toContain('Roadmap válido');
  });

  const next = (priorities: Record<string, string>, ids: string[]) => roadmap([], ids.map((id) => row({ id, priority: priorities[id] ?? '—' })));

  it('une dos ramas que cambian prioridades en Next', async () => {
    const fx = seeded('prioridades', next({}, ['0950', '0951', '0952']));
    await sortedOnBranch(fx, next({ '0952': 'Critical' }, ['0950', '0951', '0952']));
    onDevelop(fx, next({ '0951': 'Blocker', '0950': 'Minor' }, ['0951', '0952', '0950']));

    const { code, text, lines } = await synced(fx);

    expect(code, text).toBe(0);
    expect(nextIds(lines)).toEqual(['0951', '0952', '0950']);
    expect((await checkProject({ roadmap: lines })).lines).toContain('Roadmap válido');
  });

  it('coloca en su nivel una fila nueva de la rama', async () => {
    const fx = seeded('fila-nueva', next({}, ['0950', '0951']));
    await sortedOnBranch(fx, next({ '0954': 'Critical' }, ['0950', '0951', '0954']));
    onDevelop(fx, next({ '0951': 'Blocker', '0950': 'Minor' }, ['0951', '0950']));

    const { code, text, lines } = await synced(fx);

    expect(code, text).toBe(0);
    expect(nextIds(lines)).toEqual(['0951', '0954', '0950']);
  });

  it('dos niveles distintos en la misma fila son conflicto', async () => {
    const fx = seeded('choque', next({}, ['0950', '0951']));
    await sortedOnBranch(fx, next({ '0951': 'Critical' }, ['0950', '0951']));
    onDevelop(fx, next({ '0951': 'Blocker' }, ['0951', '0950']));

    const { code, text } = await synced(fx);

    expect(code).not.toBe(0);
    expect(text).toContain('ROADMAP.md');
  });
});
