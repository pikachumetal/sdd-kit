import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import {
  addedLines, checkMode, classify, extrasCommands, gitBase, listIdsAt, readListIds, readVitestList, unreadableListRows,
  type BaseView, type ClassifyInput, type ListedTest,
} from '../../../tests/critical-path/check.ts';
import { cleanGitEnv } from './process.ts';
import { tempDirs, writeTree } from './temp-tree.ts';

const LIST = '.docs/sdd/steering/critical-path.md';

function listed(file: string, name: string, line = 1): ListedTest {
  const segments = name.split(' > ');
  return { id: [file, ...segments].join(' › '), file, line, title: segments.at(-1)!, name };
}

function baseView(files: Record<string, { text: string | null; added: 'new' | number[] }>, isHead = false): BaseView {
  return {
    isHead,
    fileText: (file) => files[file]?.text ?? null,
    added: (file) => {
      const added = files[file]?.added ?? [];
      return added === 'new' ? 'new' : new Set(added);
    },
  };
}

function input(overrides: Partial<ClassifyInput>): ClassifyInput {
  return { tests: [], unreadable: [], listIds: [], listChanged: false, base: baseView({}), ...overrides };
}

describe('readVitestList', () => {
  it('normaliza la ruta de Windows', () => {
    const json = [{ name: 'a > b', file: 'D:\\r\\cli\\test\\merge\\x.slow.test.ts', location: { line: 3, column: 1 } }];
    expect(readVitestList(json, 'D:/r/cli/test')).toEqual({
      tests: [{ id: 'merge/x.slow.test.ts › a › b', file: 'merge/x.slow.test.ts', line: 3, title: 'b', name: 'a > b' }],
      unreadable: [],
    });
  });

  it('compara la unidad sin distinguir mayúsculas', () => {
    const json = [{ name: 'a > b', file: 'D:\\r\\cli\\test\\x.slow.test.ts', location: { line: 1, column: 1 } }];
    expect(readVitestList(json, 'd:/r/cli/test').tests.map((test) => test.id)).toEqual(['x.slow.test.ts › a › b']);
  });

  it('JSON sin campos', () => {
    const { tests, unreadable } = readVitestList([{ name: 'a > b', file: 'D:/r/cli/test/x.slow.test.ts' }], 'D:/r/cli/test');
    expect(tests).toEqual([]);
    expect(unreadable).toHaveLength(1);
    const result = classify(input({ unreadable }));
    expect(result.lines[0]).toMatch(/^test-ilegible: /);
    expect(result.exitCode).toBe(1);
  });
});

describe('readListIds', () => {
  const header = '# Camino crítico\n\n| Nivel | Camino | Crit. | Test | Evidencia |\n| --- | --- | --- | --- | --- |\n';

  it('lee los ids de la columna Test', () => {
    const rows = '| integración | fusionar | A | `merge/a.slow.test.ts › m › fusiona` | ticket |\n'
      + '  | integración | reservar | B | `ids/b.slow.test.ts › r › reserva` | ticket\n';
    expect(readListIds(header + rows)).toEqual(['merge/a.slow.test.ts › m › fusiona', 'ids/b.slow.test.ts › r › reserva']);
  });

  it('lee la lista con finales de línea CRLF', () => {
    const rows = '| integración | fusionar | A | `merge/a.slow.test.ts › m › fusiona` | ticket |\n';
    expect(readListIds((header + rows).replaceAll('\n', '\r\n'))).toEqual(['merge/a.slow.test.ts › m › fusiona']);
  });

  it('una fila sin id en la columna Test es ilegible', () => {
    const row = '| integración | fusionar | A | merge/a.slow.test.ts | ticket |';
    expect(unreadableListRows(`${header}${row}\n`)).toEqual([row]);
    const result = classify(input({ unreadableRows: [row] }));
    expect(result.lines).toEqual([`fila-sin-test: ${row}`]);
    expect(result.exitCode).toBe(1);
  });

  it('una tabla sin filas no tiene ids', () => {
    expect(readListIds(header)).toEqual([]);
  });
});

describe('addedLines', () => {
  it('lee las líneas añadidas de un diff -U0', () => {
    const diff = 'diff --git a/x b/x\n--- a/x\n+++ b/x\n@@ -4,0 +5,2 @@\n+uno\n+dos\n@@ -10 +12 @@\n-viejo\n+nuevo\n@@ -20,3 +21,0 @@\n';
    expect(addedLines(diff)).toEqual(new Set([5, 6, 12]));
  });
});

describe('classify', () => {
  const old = listed('merge/old.slow.test.ts', 'merge > fusiona la rama', 7);
  const fresh = listed('merge/new.slow.test.ts', 'merge > publica la rama', 3);

  it('sin lista', () => {
    const result = classify(input({ listIds: null }));
    expect(result.lines).toEqual([`sin-lista: ${LIST}`]);
    expect(result.exitCode).toBe(1);
  });

  it('fila sin su test', () => {
    const result = classify(input({ listIds: ['merge/gone.slow.test.ts › merge › ya no está'] }));
    expect(result.lines).toEqual(['fila-sin-test: merge/gone.slow.test.ts › merge › ya no está']);
    expect(result.exitCode).toBe(1);
  });

  it('una fila dos veces', () => {
    const result = classify(input({ tests: [old], listIds: [old.id, old.id] }));
    expect(result.lines).toEqual([`fila-repetida: ${old.id}`]);
    expect(result.exitCode).toBe(1);
  });

  it('una fila tres veces da una sola línea', () => {
    const result = classify(input({ tests: [old], listIds: [old.id, old.id, old.id] }));
    expect(result.lines).toEqual([`fila-repetida: ${old.id}`]);
  });

  it('dos ids repetidos dan dos líneas', () => {
    const result = classify(input({ tests: [old, fresh], listIds: [old.id, fresh.id, old.id, fresh.id] }));
    expect(result.lines).toEqual([`fila-repetida: ${old.id}`, `fila-repetida: ${fresh.id}`]);
  });

  it('las filas repetidas salen en el orden de su primera aparición', () => {
    const result = classify(input({ tests: [old, fresh], listIds: [old.id, fresh.id, fresh.id, old.id] }));
    expect(result.lines).toEqual([`fila-repetida: ${old.id}`, `fila-repetida: ${fresh.id}`]);
  });

  it('una fila repetida sin test da una sola línea fila-sin-test', () => {
    const row = 'merge/gone.slow.test.ts › merge › ya no está';
    const result = classify(input({ tests: [old], listIds: [old.id, row, row] }));
    expect(result.lines).toEqual([`fila-sin-test: ${row}`, `fila-repetida: ${row}`]);
  });

  it('la fila repetida con CRLF', () => {
    const row = `| integración | fusionar | A | \`${old.id}\` | ticket |`;
    const list = ['| Nivel | Camino | Crit. | Test | Evidencia |', '| --- | --- | --- | --- | --- |', row, row, ''].join('\r\n');
    const result = classify(input({ tests: [old], listIds: readListIds(list) }));
    expect(result.lines).toEqual([`fila-repetida: ${old.id}`]);
    expect(result.exitCode).toBe(1);
  });

  it('test nuevo fuera de la lista', () => {
    const base = baseView({ 'merge/new.slow.test.ts': { text: null, added: 'new' } });
    const result = classify(input({ tests: [fresh], base }));
    expect(result.lines).toEqual([`fuera: ${fresh.id}`]);
    expect(result.exitCode).toBe(1);
    expect(result.extras).toEqual([fresh]);
  });

  it('retoque de línea de un test de la base', () => {
    const base = baseView({ 'merge/old.slow.test.ts': { text: "it('fusiona la rama', () => {})", added: [7] } });
    const result = classify(input({ tests: [old], base }));
    expect(result.lines).toEqual([`ya-en-base: ${old.id}`]);
    expect(result.exitCode).toBe(0);
  });

  it('renombre', () => {
    const base = baseView({ 'merge/old.slow.test.ts': { text: "it('fusionaba', () => {})", added: [7] } });
    expect(classify(input({ tests: [old], base })).lines).toEqual([`fuera: ${old.id}`]);
  });

  it('título interpolado que la rama no toca', () => {
    const base = baseView({ 'merge/old.slow.test.ts': { text: 'it(`fusiona ${what}`, () => {})', added: [] } });
    expect(classify(input({ tests: [old], base })).lines).toEqual([`ya-en-base: ${old.id}`]);
  });

  it('id repetido con una instancia de la base', () => {
    const twin = { ...old, line: 40 };
    const base = baseView({ 'merge/old.slow.test.ts': { text: "it('fusionaba', () => {})", added: [40] } });
    expect(classify(input({ tests: [old, twin], base })).lines).toEqual([`ya-en-base: ${old.id}`]);
  });

  it('base igual que la rama', () => {
    const base = baseView({ 'merge/new.slow.test.ts': { text: null, added: 'new' } }, true);
    const result = classify(input({ tests: [old, fresh], listIds: [old.id], base }));
    expect(result.lines).toEqual([]);
    expect(result.exitCode).toBe(0);
  });

  it('sin base', () => {
    const result = classify(input({ tests: [old], listIds: ['x.slow.test.ts › falta'], base: null }));
    expect(result.lines).toEqual(['fila-sin-test: x.slow.test.ts › falta', 'sin-base: no encuentro develop ni origin/develop']);
  });

  it('lista tocada', () => {
    const result = classify(input({ tests: [old], listIds: [old.id], listChanged: true }));
    expect(result.lines).toEqual([`lista-tocada: ${LIST}`]);
    expect(result.exitCode).toBe(0);
  });

  it('rama que no toca cli/test', () => {
    const base = baseView({ 'merge/old.slow.test.ts': { text: "it('fusiona la rama', () => {})", added: [] } });
    const result = classify(input({ tests: [old], base }));
    expect(result.lines).toEqual([`ya-en-base: ${old.id}`]);
    expect(result.exitCode).toBe(0);
  });

  it('título con > dentro de la cadena', () => {
    const nested = listed('merge/old.slow.test.ts', 'merge > a > b', 7);
    const base = baseView({ 'merge/old.slow.test.ts': { text: "it('a > b', () => {})", added: [7] } });
    expect(classify(input({ tests: [nested], base })).lines).toEqual([`ya-en-base: ${nested.id}`]);
  });

  it('el título fuera de su cadena no cuenta como de la base', () => {
    const base = baseView({ 'merge/old.slow.test.ts': { text: "// fusiona la rama\nit('otra', () => {})", added: [7] } });
    expect(classify(input({ tests: [old], base })).lines).toEqual([`fuera: ${old.id}`]);
  });
});

describe('listIdsAt', () => {
  const tempDir = tempDirs();

  it('una lista sin filas es sin-lista', () => {
    const root = tempDir('critical-path-');
    writeTree(root, { [LIST]: '| Nivel | Camino | Crit. | Test | Evidencia |\n| --- | --- | --- | --- | --- |\n' });
    expect(listIdsAt(root)).toBeNull();
  });
});

describe('checkMode', () => {
  it('distingue el check, --extras y --extras --run', () => {
    expect([checkMode([]), checkMode(['--extras']), checkMode(['--extras', '--run'])]).toEqual(['check', 'extras', 'run']);
  });

  it('rechaza --run sin --extras', () => {
    expect(checkMode(['--run'])).toBeNull();
  });
});

describe('extrasCommands', () => {
  it('pasa los ficheros nuevos enteros y los viejos con -t', () => {
    const fresh = listed('merge/new.slow.test.ts', 'merge > publica');
    const each = listed('kit/old.slow.test.ts', 'deny-kill.mjs > deniega %s');
    const base = baseView({ 'merge/new.slow.test.ts': { text: null, added: 'new' }, 'kit/old.slow.test.ts': { text: '', added: [1] } });
    expect(extrasCommands([fresh, each], base)).toEqual([
      ['run', 'merge/new.slow.test.ts', '--test-timeout', '120000'],
      ['run', 'kit/old.slow.test.ts', '-t', '^(deny-kill\\.mjs > deniega .*)$', '--test-timeout', '120000'],
    ]);
  });

  it('un $nombre de test.each pasa a .*', () => {
    const each = listed('kit/old.slow.test.ts', 'pasa $file');
    const base = baseView({ 'kit/old.slow.test.ts': { text: '', added: [1] } });
    expect(extrasCommands([each], base)).toEqual([['run', 'kit/old.slow.test.ts', '-t', '^(pasa .*)$', '--test-timeout', '120000']]);
  });

  it('sin tests de feature no hay órdenes', () => {
    expect(extrasCommands([], baseView({}))).toEqual([]);
  });
});

// Cada test lanza de 6 a 8 git en serie: con dos gates más en la máquina tardó hasta 8,3 s (patch 0400).
describe('gitBase', { timeout: 30_000 }, () => {
  const git = (repo: string, ...args: string[]) =>
    execFileSync('git', ['-C', repo, '-c', 'user.name=t', '-c', 'user.email=t@t', ...args], { encoding: 'utf8', env: cleanGitEnv }).trim();
  let repo = '';
  let plainRepo = '';

  // Los repos se montan una vez, en el hook, que admite más tiempo: cada test mide solo gitBase.
  beforeAll(() => {
    repo = mkdtempSync(join(tmpdir(), 'critical-path-'));
    git(repo, 'init', '-q', '-b', 'develop');
    // La configuración de quien cierra no puede cambiar la lectura del diff.
    for (const [key, value] of [['diff.noprefix', 'true'], ['color.ui', 'always'], ['color.diff', 'always'], ['core.quotePath', 'true']]) git(repo, 'config', key, value);
    writeTree(repo, {
      'cli/test/merge/old.slow.test.ts': "it('uno', () => {});\nit('dos', () => {});\n",
      'cli/test/merge/kept.slow.test.ts': "it('cuatro', () => {});\nit('cinco', () => {});\nit('seis', () => {});\n",
      'cli/test/merge/año.slow.test.ts': "it('siete', () => {});\n",
    });
    git(repo, 'add', '.');
    git(repo, 'commit', '-q', '-m', 'base');
    git(repo, 'checkout', '-q', '-b', 'feature/1');
    git(repo, 'mv', 'cli/test/merge/kept.slow.test.ts', 'cli/test/merge/moved.slow.test.ts');
    writeTree(repo, {
      'cli/test/merge/old.slow.test.ts': "it('uno', () => {});\nit('dos', { timeout: 9 }, () => {});\n",
      'cli/test/merge/new.slow.test.ts': "it('tres', () => {});\n",
      'cli/test/merge/año.slow.test.ts': "it('siete', () => {});\nit('ocho', () => {});\n",
    });
    git(repo, 'add', '.');
    git(repo, 'commit', '-q', '-m', 'rama');
    plainRepo = mkdtempSync(join(tmpdir(), 'critical-path-'));
    git(plainRepo, 'init', '-q', '-b', 'main');
    git(plainRepo, 'commit', '-q', '--allow-empty', '-m', 'x');
  }, 30_000);

  afterAll(() => {
    for (const dir of [repo, plainRepo]) rmSync(dir, { recursive: true, force: true });
  });

  it('da el fichero nuevo y la línea retocada', () => {
    const base = gitBase(repo)!;
    expect(base.isHead).toBe(false);
    expect(base.added('merge/new.slow.test.ts')).toBe('new');
    expect(base.added('merge/old.slow.test.ts')).toEqual(new Set([2]));
    expect(base.fileText('merge/old.slow.test.ts')).toContain("it('dos'");
  });

  it('un fichero movido por la rama sigue siendo de la base', () => {
    const base = gitBase(repo)!;
    expect(base.added('merge/moved.slow.test.ts')).toEqual(new Set());
    expect(base.fileText('merge/moved.slow.test.ts')).toContain("it('cinco'");
  });

  it('lee un fichero con tilde en el nombre', () => {
    expect(gitBase(repo)!.added('merge/año.slow.test.ts')).toEqual(new Set([2]));
  });

  it('con develop atrasado usa origin/develop', () => {
    git(repo, 'update-ref', 'refs/remotes/origin/develop', 'HEAD');
    try {
      expect(gitBase(repo)!.isHead).toBe(true);
    } finally {
      git(repo, 'update-ref', '-d', 'refs/remotes/origin/develop');
    }
  });

  it('sin develop ni origin/develop no hay base', () => {
    expect(gitBase(plainRepo)).toBeNull();
  });
});
