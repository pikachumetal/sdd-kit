import { describe, it, expect } from 'vitest';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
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

const text = (dir: string, relative: string) => readFileSync(join(dir, relative), 'utf8');

function withPrefs(name: string): { fx: Fixture; feature: string } {
  const fx = mergeFixture(name);
  write(fx.seed, PREFS, '{"theme": "team"}\n');
  write(fx.seed, 'editor.json', '{}\n');
  saveAll(fx.seed, 'chore: preferencias');
  pushSeed(fx);
  return { fx, feature: join(fx.wt, '0001') };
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
});
