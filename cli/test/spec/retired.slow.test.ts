import { describe, it, expect, vi, afterAll } from 'vitest';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { memoryIo } from '../../src/cli/io.ts';
import { run } from '../../src/main.ts';

vi.setConfig({ testTimeout: 120_000 });

const SPEC = '.docs/sdd/changes/20261130-000000-feature-0001-x/spec.md';
const cleanEnv = Object.fromEntries(Object.entries(process.env).filter(([key]) => !key.startsWith('GIT_')));
const roots: string[] = [];

afterAll(() => {
  roots.splice(0).forEach((root) => rmSync(root, { recursive: true, force: true }));
});

function git(cwd: string, args: string[]): void {
  const result = spawnSync('git', args, { cwd, env: cleanEnv, encoding: 'utf8' });
  if (result.status !== 0) throw new Error(`git ${args.join(' ')}: ${result.stderr}`);
}

function put(root: string, path: string, text: string): void {
  mkdirSync(dirname(join(root, path)), { recursive: true });
  writeFileSync(join(root, path), text);
}

function table(...rows: string[]): string {
  return ['# Spec', '', '## Lo que se retira o cambia de forma', '', '| Qué | Dónde aparece | Destino |', '| --- | --- | --- |', ...rows, '', '## Approach', ''].join('\n');
}

const row = (what: string, where: string) => `| ${what} | ${where} | Scope |`;

function repo(files: Record<string, string>, specText: string, commit = true): string {
  const root = mkdtempSync(join(tmpdir(), 'sdd-retired-'));
  roots.push(root);
  git(root, ['init', '-q', '-b', 'main']);
  put(root, SPEC, specText);
  Object.entries(files).forEach(([path, text]) => put(root, path, text));
  if (commit) {
    git(root, ['add', '-A']);
    git(root, ['-c', 'user.email=t@example.com', '-c', 'user.name=T', 'commit', '-qm', 'base']);
  }
  return root;
}

async function check(root: string, extra: string[] = [], spec = join(root, SPEC)) {
  const io = memoryIo();
  const code = await run(['spec', 'retired', '--artifact', spec, '--project-root', root, ...extra], io);
  return { code, out: [...io.stdout, ...io.stderr].join('\n') };
}

const lines = (count: number, at: number, text: string) => Array.from({ length: count }, (_, i) => (i + 1 === at ? text : 'x')).join('\n');

describe('sdd spec retired', () => {
  it('fails naming capabilities/<fichero>:<línea>', async () => {
    const files = { '.docs/sdd/capabilities/estimation.md': lines(14, 12, '- Real: 2h') };
    const failing = await check(repo(files, table(row('`- Real:`', 'a.md:8'))));
    expect(failing.code, failing.out).toBe(1);
    expect(failing.out).toContain('fila 1 «- Real:»: .docs/sdd/capabilities/estimation.md:12 no sale en «Dónde aparece»');

    const passing = await check(repo(files, table(row('`- Real:`', 'a.md:8; estimation.md:12'))));
    expect(passing.code, passing.out).toBe(0);
    expect(passing.out).toContain('Lo que se retira: nombrados todos los aciertos (literales: 1, filas: 1)');
  });

  it('sees an untracked file', async () => {
    const root = repo({}, table(row('`- Real:`', 'a.md:8')));
    put(root, 'capabilities/nuevo.md', '- Real: 1h\n');
    const result = await check(root);
    expect(result.code, result.out).toBe(1);
    expect(result.out).toContain('capabilities/nuevo.md:1 no sale');
  });

  it('ignores event folders', async () => {
    const hit = 'cita el texto retirado\n';
    const events = {
      '.docs/sdd/changes/x/spec.md': hit, '.docs/sdd/decisions/0001-a.md': hit, '.docs/sdd/field-reports/t.md': hit,
      '.docs/sdd/kit-feedback/t.md': hit, '.docs/sdd/specs/x/spec.md': hit, '.docs/sdd/releases/v1.0.0/release-notes.md': hit,
      'specs/a.md': hit, 'CHANGELOG.md': hit, 'tests/x-green.md': hit, 'dist/a.md': hit,
      'dist/keep.md': hit, '.gitattributes': 'dist/** linguist-generated\ndist/keep.md -linguist-generated\n',
      'tests/batteries/a/battery.md': hit,
    };
    const spec = table(row('«texto retirado»', 'ninguno'));

    const withSkills = await check(repo({ ...events, 'skills/a/SKILL.md': 'nada\n' }, spec));
    const failed = withSkills.out.split('\n').filter((line) => line.includes('no sale'));
    expect(failed.map((line) => line.split(': ')[1].split(':')[0]).sort()).toEqual(['dist/keep.md', 'specs/a.md', 'tests/batteries/a/battery.md']);

    const withoutSkills = await check(repo(events, spec));
    expect(withoutSkills.out).toContain('tests/x-green.md:1 no sale');
  });

  it('ignores the spec itself', async () => {
    const root = repo({ 'docs/otro.md': '- Real: 1h\n' }, '');
    put(root, 'docs/spec.md', table(row('`- Real:`', 'ninguno')));
    const result = await check(root, [], join(root, 'docs/spec.md'));
    expect(result.code, result.out).toBe(1);
    expect(result.out.split('\n').filter((line) => line.includes('no sale'))).toEqual(['fila 1 «- Real:»: docs/otro.md:1 no sale en «Dónde aparece»']);
  });

  it('ignores the spec itself in a monorepo', async () => {
    const root = repo({}, '');
    put(root, 'apps/web/docs/spec.md', table(row('`- Real:`', 'ninguno')));
    const result = await check(join(root, 'apps/web'), [], join(root, 'apps/web/docs/spec.md'));
    expect(result.code, result.out).toBe(0);
    expect(result.out).toContain('Lo que se retira: nombrados todos los aciertos (literales: 1, filas: 1)');
  });

  it('matches suffix, lines and globs', async () => {
    const files = {
      'tests/batteries/a/battery.md': lines(3, 3, 'literal largo'),
      'tests/batteries/b/battery.md': lines(5, 5, 'literal largo'),
      'tests/upstream/x.ts': `${lines(18, 18, 'literal largo')}\n${lines(70, 70, 'literal largo')}`,
    };
    const named = await check(repo(files, table(row('`literal largo`', 'a/battery.md:3; tests/upstream/x.ts:18,88'))));
    expect(named.code, named.out).toBe(1);
    expect(named.out.split('\n').filter((line) => line.includes('no sale'))).toEqual(['fila 1 «literal largo»: tests/batteries/b/battery.md:5 no sale en «Dónde aparece»']);

    const globbed = await check(repo(files, table(row('`literal largo`', '`tests/batteries/*/battery.md`; x.ts:18,88'))));
    expect(globbed.code, globbed.out).toBe(0);

    for (const where of ['battery.md; x.ts', 'tery.md; x.ts', '`*`; x.ts']) {
      const loose = await check(repo(files, table(row('`literal largo`', where))));
      expect(loose.code, where).toBe(1);
      expect(loose.out.split('\n').filter((line) => line.includes('battery.md') && line.includes('no sale')), where).toHaveLength(2);
    }
  });

  it('extracts only quoted literals', async () => {
    const files = { 'docs/otros.md': '- Esfuerzo real: 2h\nsdd-archive suelto\nab|cd\n' };
    const spec = table(
      row('etiqueta `- Real:` → `- Esfuerzo real:`', 'ninguno'),
      row('«the ticket offer of `sdd-archive` names it»', 'ninguno'),
      row('`ab\\|cd`', 'ninguno'),
    );
    const result = await check(repo(files, spec));
    expect(result.code, result.out).toBe(1);
    expect(result.out.split('\n').filter((line) => line.includes('no sale'))).toEqual(['fila 3 «ab|cd»: docs/otros.md:3 no sale en «Dónde aparece»']);
  });

  it('warns on short and empty literals', async () => {
    const files = { 'test/config.test.js': "expect(x).toBe('.')\n" };
    const result = await check(repo(files, table(row('`.`', 'ninguno'), row('`  `', 'ninguno'), row("`toBe('.')`", 'config.test.js:1'))));
    expect(result.code, result.out).toBe(0);
    expect(result.out).toContain('fila 1 «.»: menos de 4 caracteres, no se comprueba; cítalo con su contexto');
    expect(result.out).toContain('fila 2 sin literal entre «» ni comillas invertidas: no se comprueba');
    expect(result.out).toContain('Lo que se retira: nombrados todos los aciertos (literales: 1, filas: 1)');
  });

  it('warns on a row without literal', async () => {
    const result = await check(repo({}, table(row('Lectores de la negrita', 'ninguno'))));
    expect(result.code, result.out).toBe(0);
    expect(result.out).toContain('fila 1 sin literal entre «» ni comillas invertidas: no se comprueba');
    expect(result.out).toContain('Lo que se retira: ningún literal que comprobar');
  });

  it('summarizes a too common literal', async () => {
    const files = Object.fromEntries(Array.from({ length: 25 }, (_, i) => [`docs/f${String(i).padStart(2, '0')}.md`, 'lee CLAUDE.md\n']));
    const result = await check(repo(files, table(row('`CLAUDE.md`', 'ninguno'))));
    expect(result.code, result.out).toBe(1);
    const failing = result.out.split('\n').filter((line) => line.startsWith('fila 1'));
    expect(failing).toEqual(['fila 1 «CLAUDE.md»: 25 ficheros sin nombrar (docs/f00.md, docs/f01.md, docs/f02.md…); si es contexto, quítale las comillas']);
  });

  it('fails without the section', async () => {
    const root = repo({}, '# Spec\n\n## Scope\n');
    const result = await check(root);
    expect(result.code).toBe(1);
    expect(result.out).toContain(`${join(root, SPEC)}: falta la sección «## Lo que se retira o cambia de forma»`);
  });

  it('passes an empty table', async () => {
    const result = await check(repo({}, table('| <qué se retira o cambia de forma> | <fichero:línea, por sitio> | <destino> |')));
    expect(result.code, result.out).toBe(0);
    expect(result.out).toContain('Lo que se retira: sin filas');
  });

  it('reports a git failure', async () => {
    const outside = mkdtempSync(join(tmpdir(), 'sdd-retired-nogit-'));
    roots.push(outside);
    put(outside, 'spec.md', table(row('`- Real:`', 'a.md')));
    // tmpdir() puede caer dentro de un repo (el .temp del worktree): el techo impide que git lo encuentre.
    vi.stubEnv('GIT_CEILING_DIRECTORIES', dirname(outside));
    const failing = await check(outside, [], join(outside, 'spec.md')).finally(() => vi.unstubAllEnvs());
    expect(failing.code).toBe(1);
    expect(failing.out).toContain('git dijo:');
    expect(failing.out).not.toContain('nombrados todos los aciertos');

    const io = memoryIo();
    expect(await run(['spec', 'retired', '--project-root', outside], io)).toBe(2);

    const missing = await check(outside, [], join(outside, 'no.md'));
    expect(missing.code).toBe(1);
    expect(missing.out).toContain(`no existe el artefacto: ${join(outside, 'no.md')}`);
  });

  it('searches from the repo root', async () => {
    const root = mkdtempSync(join(tmpdir(), 'sdd-retired-mono-'));
    roots.push(root);
    git(root, ['init', '-q', '-b', 'main']);
    put(root, 'libs/a.md', 'texto retirado\n');
    put(root, 'apps/web/.docs/sdd/changes/x/spec.md', table(row('«texto retirado»', 'ninguno')));
    const spec = join(root, 'apps/web/.docs/sdd/changes/x/spec.md');
    const result = await check(join(root, 'apps/web'), [], spec);
    expect(result.code, result.out).toBe(1);
    expect(result.out.split('\n').filter((line) => line.includes('no sale'))).toEqual(['fila 1 «texto retirado»: libs/a.md:1 no sale en «Dónde aparece»']);
  });

  it('fails only the unnamed literal of a two-literal row', async () => {
    const files = { 'docs/a.md': 'primer literal\n', 'docs/b.md': 'segundo literal\n' };
    const result = await check(repo(files, table(row('`primer literal` y `segundo literal`', 'docs/a.md'))));
    expect(result.code, result.out).toBe(1);
    expect(result.out.split('\n').filter((line) => line.includes('no sale'))).toEqual(['fila 1 «segundo literal»: docs/b.md:1 no sale en «Dónde aparece»']);
  });

  it('matches a non-ASCII path', async () => {
    const files = { 'docs/guía de uso.md': 'texto retirado\n' };
    const failing = await check(repo(files, table(row('«texto retirado»', 'ninguno'))));
    expect(failing.code, failing.out).toBe(1);
    expect(failing.out).toContain('fila 1 «texto retirado»: docs/guía de uso.md:1 no sale');
    const passing = await check(repo(files, table(row('«texto retirado»', '`docs/guía de uso.md:1`'))));
    expect(passing.code, passing.out).toBe(0);
  });
});
