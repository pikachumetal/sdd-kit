import { describe, it, expect } from 'vitest';
import { join } from 'node:path';
import { git, mergeFixture, runMerge, saveAll, write, type Fixture } from './helpers.ts';
import { memoryIo } from '../../src/cli/io.ts';
import { run } from '../../src/main.ts';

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

describe('ROADMAP.md con filas de Now movidas al cerrar', () => {
  const row = (id: string, state = '🔄') =>
    `| ${id} | — | **T ${id}**<br>*x*<details><summary>Brief</summary>**Carril:** patch<br>**Requisitos:** x<br>**Decisiones ya tomadas:** x<br>**Salda:** nada<br>**Toca:** x</details> | ${state} | — | S |`;
  const head = ['| Id | Externo | Tarea | Estado | Tras | Tamaño |', '| --- | --- | --- | --- | --- | --- |'];
  const roadmap = (rows: string[]) => ['# Roadmap', '', '## Now', '', ...head, ...rows, '', '## Next', '', ...head, '', '## Later', '', ...head, ''].join('\n');
  // Con estos cierres git deja las filas movidas en un trozo con las de la base; con otros los parte en trozos que solo añaden.
  const base = roadmap([row('0901'), row('0902'), row('0903'), row('0904')]);
  const first = roadmap([row('0901', '✅'), row('0902'), row('0903'), row('0904')]);
  const second = roadmap([row('0902', '✅'), row('0904', '✅'), row('0901'), row('0903')]);
  const united = roadmap([row('0901', '✅'), row('0902', '✅'), row('0904', '✅'), row('0903')]);
  const broken = (text: string) => text.replace('## Later', '## Luego');

  async function closeBoth(name: string, [start, one, two]: string[], extra: string[] = []) {
    const fx = mergeFixture(name);
    seedBase(fx, 'ROADMAP.md', start);
    onBranch(fx, '0001', 'ROADMAP.md', one);
    onBranch(fx, '0002', 'ROADMAP.md', two);
    expect((await runMerge(join(fx.wt, '0001'), ['--push'])).code).toBe(0);
    const wt = join(fx.wt, '0002');
    return { fx, wt, result: await runMerge(wt, extra) };
  }

  it('--sync une, ordena y pasa roadmap check', async () => {
    const { wt, result } = await closeBoth('now-movido', [base, first, second], ['--sync']);

    expect(result.code, result.text).toBe(0);
    expect(git(wt, 'show', 'HEAD:ROADMAP.md')).toBe(united.trim());
    const io = memoryIo();
    expect(await run(['roadmap', 'check', '--project-root', wt], io), [...io.stdout, ...io.stderr].join('\n')).toBe(0);
  });

  const deferredState = '🧪 validación diferida a la release';
  const deferring = roadmap([row('0903', deferredState), row('0901'), row('0902'), row('0904')]);

  it('sin filas perdonadas también ordena', async () => {
    const { fx, result } = await closeBoth('sin-mover', [base, first, deferring]);

    expect(result.code, result.text).toBe(0);
    expect(fileAt(fx, 'ROADMAP.md')).toBe(roadmap([row('0901', '✅'), row('0903', deferredState), row('0902'), row('0904')]).trim());
  });

  it('sin exención, un fichero que sort rechaza se escribe sin ordenar', async () => {
    const { fx, result } = await closeBoth('sin-sort', [broken(base), broken(first), broken(deferring)]);

    expect(result.code, result.text).toBe(0);
    expect(fileAt(fx, 'ROADMAP.md')).toContain('## Luego');
  });

  it('la misma fila movida por los dos lados es conflicto y no avisa de duplicada', async () => {
    const short = [row('0901'), row('0902'), row('0903')];
    const moved = (state: string) => roadmap([row('0902', state), row('0901'), row('0903')]);
    const { result } = await closeBoth('movida-dos-veces', [roadmap(short), moved('✅'), moved(deferredState)], ['--sync']);

    expect(result.code, result.text).not.toBe(0);
    expect(result.text).toContain('conflicto en ROADMAP.md');
    expect(result.text).not.toContain('dos filas distintas');
  });

  it('la misma celda en los dos lados es conflicto', async () => {
    const deferred = roadmap([row('0902', '✅'), row('0904', '✅'), row('0901', '🧪 validación diferida a la release'), row('0903')]);
    const { result } = await closeBoth('misma-celda', [base, first, deferred]);

    expect(result.code, result.text).not.toBe(0);
    expect(result.text).toContain('conflicto en ROADMAP.md');
  });

  it('si sort rechaza el fichero unido es conflicto', async () => {
    const { result } = await closeBoth('sort-rechaza', [broken(base), broken(first), broken(second)]);

    expect(result.code, result.text).not.toBe(0);
    expect(result.text).toContain('conflicto en ROADMAP.md');
  });
});
