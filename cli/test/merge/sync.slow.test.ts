import { describe, it, expect } from 'vitest';
import { spawnSync } from 'node:child_process';
import { chmodSync, existsSync, readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { memoryIo } from '../../src/cli/io.ts';
import { run } from '../../src/main.ts';
import { cleanEnv, edit, git, mergeFixture, pushRemoteCommit, runMerge, saveAll, sha, write, type Fixture } from './helpers.ts';

const CAPABILITY = '.docs/sdd/capabilities/routing.md';
const RULES = ['Dónde viven los datos', 'Idioma de los nombres', 'Límites', 'Avisos', 'Regla ante conflicto'].map((rule) => `- **${rule}**: no aplica\n`).join('');
const requirement = (title: string) => `### ${title}\n\n- GIVEN una petición\n- WHEN entra\n- THEN va a ${title}\n\n`;
const capability = (extra: string) => `# Capacidad — routing\n\n## Propósito\n\nEnruta las peticiones.\n\n## Requisitos\n\n${requirement('Requisito base')}${extra}## Reglas de la capacidad\n\n${RULES}`;

function pushSeed(fx: Fixture): void {
  git(fx.seed, 'push', '-q', fx.remote, 'develop');
  for (const id of ['0001', '0002']) {
    git(join(fx.wt, id), 'fetch', '-q', 'origin');
    git(join(fx.wt, id), 'merge', '-q', 'origin/develop');
  }
}

function seedCapability(fx: Fixture): void {
  write(fx.seed, CAPABILITY, capability(''));
  saveAll(fx.seed, 'docs: routing');
  pushSeed(fx);
}

const sync = (fx: Fixture) => runMerge(join(fx.wt, '0001'), ['--sync']);

const PREFS = 'prefs.json';
const MINE = '{"theme": "mine"}\n';
const PENDING = "base: 'feature/0001' tiene cambios sin commitear; commitéalos antes de integrar la base";
const LEFT_ALONE = 'base: cambios sin commitear que la base no toca, se quedan como están: ';

const text = (dir: string, relative: string) => readFileSync(join(dir, relative), 'utf8');
const status = (dir: string) => spawnSync('git', ['status', '--short'], { cwd: dir, env: cleanEnv, encoding: 'utf8' }).stdout;

function withPrefs(name: string): { fx: Fixture; feature: string } {
  const fx = mergeFixture(name);
  write(fx.seed, PREFS, '{"theme": "team"}\n');
  write(fx.seed, 'editor.json', '{}\n');
  saveAll(fx.seed, 'chore: preferencias');
  pushSeed(fx);
  return { fx, feature: join(fx.wt, '0001') };
}

const roadmapWith = (rows: string[]) => ['# Roadmap', '', '## Patches', '', '| Id | Fix |', '| --- | --- |', ...rows, '', '## Deuda', ''].join('\n');

// La misma fila en dos sitios: git la fusiona dos veces sin conflicto, y la limpieza hace su propio commit.
function repeatedRowInBase(fx: Fixture, feature: string): void {
  const rows = ['| 0100 | base |', '| 0110 | uno |', '| 0120 | dos |', '| 0130 | tres |'];
  const row = '| 0210 | x |';
  write(fx.seed, '.docs/sdd/roadmap.md', roadmapWith(rows));
  saveAll(fx.seed, 'docs: roadmap');
  pushSeed(fx);
  write(feature, '.docs/sdd/roadmap.md', roadmapWith([rows[0], row, ...rows.slice(1)]));
  saveAll(feature, 'docs: 0210 en la rama');
  write(fx.seed, 'from-base.txt', 'de la base\n');
  pushRemoteCommit(fx, '.docs/sdd/roadmap.md', roadmapWith([...rows, row]));
}

async function syncRejectedByHook(fx: Fixture, name: string, script: string): Promise<{ code: number; text: string }> {
  const hooks = join(fx.root, 'no-hooks');
  write(hooks, name, `#!/bin/sh\n${script}\nexit 1\n`);
  chmodSync(join(hooks, name), 0o755);
  const result = await sync(fx);
  rmSync(join(hooks, name));
  return result;
}

describe('sdd merge --sync', () => {
  it('integra la base y se queda con los dos requisitos de la capacidad y las dos filas', async () => {
    const fx = mergeFixture('sync-capacidad');
    seedCapability(fx);
    for (const [id, title] of [['0002', 'Requisito de la 0002'], ['0001', 'Requisito de la 0001']]) {
      const feature = join(fx.wt, id);
      write(feature, CAPABILITY, capability(requirement(title)));
      edit(feature, '.docs/sdd/roadmap.md', '| 0100 | base |\n', `| 0100 | base |\n| ${id} | fila de ${id} |\n`);
      saveAll(feature, `docs: requisito de ${id}`);
    }
    expect((await runMerge(join(fx.wt, '0002'), ['--push'])).code).toBe(0);

    const result = await sync(fx);

    expect(result.code, result.text).toBe(0);
    expect(result.text).toMatch(/base: integrada 'origin\/develop' en 'feature\/0001': [0-9a-f]{7,}/);
    const merged = git(join(fx.wt, '0001'), 'show', `HEAD:${CAPABILITY}`);
    expect(merged.indexOf('### Requisito de la 0002')).toBeGreaterThan(merged.indexOf('### Requisito base'));
    expect(merged.indexOf('### Requisito de la 0001')).toBeGreaterThan(merged.indexOf('### Requisito de la 0002'));
    expect(git(join(fx.wt, '0001'), 'show', 'HEAD:.docs/sdd/roadmap.md')).toContain('| 0002 | fila de 0002 |\n| 0001 | fila de 0001 |');
    const io = memoryIo();
    expect(await run(['capability', 'check', '--path', join(fx.wt, '0001', '.docs/sdd')], io), [...io.stdout, ...io.stderr].join('\n')).toBe(0);
  });

  it('con cambios sin commitear no toca nada', async () => {
    const { fx, feature } = withPrefs('sync-sucio');
    write(feature, PREFS, MINE);
    write(feature, 'editor.json', '{"tab": 2}\n');
    pushRemoteCommit(fx, PREFS, '{"theme": "new"}\n');
    const before = sha(feature, 'HEAD');

    const result = await sync(fx);

    expect(result.code).toBe(1);
    expect(result.text.split('\n')).toContain(`${PENDING}: ${PREFS}`);
    expect(sha(feature, 'HEAD')).toBe(before);
    expect(text(feature, PREFS)).toBe(MINE);
  });

  it('con un cambio solo en el índice no toca nada', async () => {
    const fx = mergeFixture('sync-staged');
    edit(join(fx.wt, '0001'), 'README.md', 'base\n', 'en el índice\n');
    git(join(fx.wt, '0001'), 'add', 'README.md');

    const result = await sync(fx);

    expect(result.code).toBe(1);
    expect(result.text).toContain("base: 'feature/0001' tiene cambios sin commitear; commitéalos antes de integrar la base");
  });

  it('con otro merge a medias no toca nada', async () => {
    const fx = mergeFixture('sync-a-medias');
    const feature = join(fx.wt, '0001');
    git(feature, 'checkout', '-q', '-b', 'otra');
    edit(feature, 'README.md', 'base\n', 'otra\n');
    saveAll(feature, 'docs: otra');
    git(feature, 'checkout', '-q', 'feature/0001');
    edit(feature, 'README.md', 'base\n', 'la 0001\n');
    saveAll(feature, 'docs: la 0001');
    spawnSync('git', ['merge', 'otra'], { cwd: feature, env: cleanEnv });

    const result = await sync(fx);

    expect(result.code).toBe(1);
    expect(result.text).toContain("base: 'feature/0001' tiene cambios sin commitear");
  });

  it('con ficheros modificados que la base no toca, integra, los nombra y los deja como estaban', async () => {
    const { fx, feature } = withPrefs('sync-ajeno');
    edit(feature, '.docs/sdd/roadmap.md', '| 0100 | base |\n', '| 0100 | base |\n| 0001 | de la rama |\n');
    saveAll(feature, 'docs: fila de 0001');
    pushRemoteCommit(fx, '.docs/sdd/roadmap.md', text(fx.seed, '.docs/sdd/roadmap.md').replace('| 0100 | base |\n', '| 0100 | base |\n| 0002 | de la base |\n'));
    write(feature, PREFS, MINE);
    write(feature, 'editor.json', '{"tab": 2}\n');

    const result = await sync(fx);

    expect(result.code, result.text).toBe(0);
    expect(result.text.split('\n')).toContain(`${LEFT_ALONE}editor.json, ${PREFS}`);
    expect(git(feature, 'show', 'HEAD:.docs/sdd/roadmap.md')).toContain('| 0002 | de la base |\n| 0001 | de la rama |');
    expect(text(feature, PREFS)).toBe(MINE);
    expect(status(feature)).toBe(' M editor.json\n M prefs.json\n');
  });

  it.each([
    ['borra', (seed: string) => git(seed, 'rm', '-q', PREFS)],
    ['renombra', (seed: string) => git(seed, 'mv', PREFS, 'settings.json')],
  ])('si la base %s el fichero modificado, no toca nada', async (_name, change) => {
    const { fx, feature } = withPrefs('sync-base-quita');
    write(feature, PREFS, MINE);
    change(fx.seed);
    pushRemoteCommit(fx, 'otro.txt', 'otro\n');
    const before = sha(feature, 'HEAD');

    const result = await sync(fx);

    expect(result.code).toBe(1);
    expect(result.text.split('\n')).toContain(`${PENDING}: ${PREFS}`);
    expect(sha(feature, 'HEAD')).toBe(before);
    expect(text(feature, PREFS)).toBe(MINE);
  });

  it('con la base ya integrada y un fichero modificado, está al día y no avisa', async () => {
    const { fx, feature } = withPrefs('sync-al-dia');
    write(feature, PREFS, MINE);

    const result = await sync(fx);

    expect(result).toEqual({ code: 0, text: "base: al día: 'origin/develop' ya está en 'feature/0001'" });
    expect(text(feature, PREFS)).toBe(MINE);
  });

  it('si el commit de limpieza falla, deshace el merge y conserva el fichero modificado', async () => {
    const { fx, feature } = withPrefs('sync-limpieza-falla');
    repeatedRowInBase(fx, feature);
    write(feature, PREFS, MINE);
    const before = sha(feature, 'HEAD');

    const result = await syncRejectedByHook(fx, 'pre-commit', '');

    expect(result.code).toBe(1);
    expect(result.text).toContain('registros: no se pudo commitear la limpieza de filas repetidas');
    expect(result.text).not.toContain('no se pudo deshacer');
    expect(sha(feature, 'HEAD')).toBe(before);
    expect(text(feature, PREFS)).toBe(MINE);
    expect(status(feature)).toBe(' M prefs.json\n');
  });

  it('si no puede deshacer sin perder un cambio, no lo fuerza y dice dónde estaba la rama', async () => {
    const { fx, feature } = withPrefs('sync-sin-deshacer');
    repeatedRowInBase(fx, feature);
    write(feature, PREFS, MINE);
    const before = git(feature, 'rev-parse', '--short', 'HEAD');

    const result = await syncRejectedByHook(fx, 'pre-commit', 'echo "del hook" >> from-base.txt');

    expect(result.code).toBe(1);
    expect(result.text).toContain('registros: no se pudo commitear la limpieza de filas repetidas');
    expect(result.text).toContain(`base: el merge no se pudo deshacer sin perder cambios; la rama estaba en ${before}`);
    expect(text(feature, 'from-base.txt')).toBe('de la base\ndel hook\n');
    expect(text(feature, PREFS)).toBe(MINE);
  });

  it('si el hook rechaza el merge, conserva el fichero modificado', async () => {
    const { fx, feature } = withPrefs('sync-hook');
    pushRemoteCommit(fx, 'otro.txt', 'otro\n');
    write(feature, PREFS, MINE);
    const before = sha(feature, 'HEAD');

    const result = await syncRejectedByHook(fx, 'pre-merge-commit', '');

    expect(result.code).toBe(1);
    expect(result.text).toContain('verificación: el hook rechazó el merge.');
    expect(sha(feature, 'HEAD')).toBe(before);
    expect(status(feature)).toBe(' M prefs.json\n');
    expect(text(feature, PREFS)).toBe(MINE);
  });

  it('con conflicto, avisa del fichero modificado y lo deja como estaba', async () => {
    const { fx, feature } = withPrefs('sync-conflicto');
    edit(feature, 'README.md', 'base\n', 'la rama\n');
    saveAll(feature, 'docs: README de la rama');
    pushRemoteCommit(fx, 'README.md', 'la base\n');
    write(feature, PREFS, MINE);

    const result = await sync(fx);

    expect(result.code).toBe(1);
    expect(result.text).toContain('base: conflicto en README.md.');
    expect(result.text.split('\n')).toContain(`${LEFT_ALONE}${PREFS}`);
    expect(status(feature)).toBe('UU README.md\n M prefs.json\n');
    expect(text(feature, PREFS)).toBe(MINE);
  });

  it('un registro modificado sin commitear no se limpia ni entra en el commit de limpieza', async () => {
    const { fx, feature } = withPrefs('sync-registro');
    repeatedRowInBase(fx, feature);
    const entry = '- **Feature 0210** — x\n';
    edit(feature, '.docs/sdd/changelog.md', '- base\n', `- base\n${entry}${entry}`);
    const mine = text(feature, '.docs/sdd/changelog.md');

    const result = await sync(fx);

    expect(result.code, result.text).toBe(0);
    expect(git(feature, 'show', '--format=%s', '--name-only', 'HEAD')).toBe('docs(registros): quita las filas repetidas del merge\n\n.docs/sdd/roadmap.md');
    expect(text(feature, '.docs/sdd/changelog.md')).toBe(mine);
    expect(status(feature)).toBe(' M .docs/sdd/changelog.md\n');
  });

  it('un fichero borrado sin stagear cuenta como modificado y sigue borrado', async () => {
    const { fx, feature } = withPrefs('sync-borrado');
    pushRemoteCommit(fx, 'otro.txt', 'otro\n');
    rmSync(join(feature, PREFS));

    const result = await sync(fx);

    expect(result.code, result.text).toBe(0);
    expect(result.text.split('\n')).toContain(`${LEFT_ALONE}${PREFS}`);
    expect(existsSync(join(feature, PREFS))).toBe(false);
    expect(status(feature)).toBe(' D prefs.json\n');
  });

  it('un fichero que solo cambia de finales de línea no cuenta, aunque la base lo toque', async () => {
    const { fx, feature } = withPrefs('sync-eol');
    write(fx.seed, '.gitattributes', '* text=auto eol=lf\n');
    saveAll(fx.seed, 'chore: finales de línea');
    pushSeed(fx);
    pushRemoteCommit(fx, 'editor.json', '{"tab": 4}\n');
    write(feature, 'editor.json', '{}\r\n');
    write(feature, PREFS, MINE);

    const result = await sync(fx);

    expect(result.code, result.text).toBe(0);
    expect(result.text.split('\n')).toContain(`${LEFT_ALONE}${PREFS}`);
    expect(text(feature, 'editor.json')).toBe('{"tab": 4}\n');
    expect(status(feature)).toBe(' M prefs.json\n');
  });
});
