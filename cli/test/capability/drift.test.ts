import { describe, expect, it } from 'vitest';
import { driftJson, driftLines, GREP, isTestPath, mentionsOf, namesIn, PATCH, readRemovals, type Notice, type Removal } from '../../src/capabilities/drift.ts';

const rooms = [
  '# Capacidad — rooms',
  '',
  '## Propósito',
  '',
  'Exportar con `--proposito`.',
  '',
  '## Requisitos',
  '',
  '### Exportar las salas',
  '',
  '- GIVEN las salas Norte y Sur',
  '- WHEN se ejecuta `salas exportar --formato csv`',
  '- THEN crea el fichero, y `--formato` con `--destino` lo deja en otra carpeta',
  '',
  '## Reglas de la capacidad',
  '',
  '- **Avisos**: `--formato` sin valor responde «falta el formato»',
];

const capability = { name: 'rooms', fileName: 'rooms.md', lines: rooms, purpose: '' };

async function removalsIn(lines: string[], ...spans: string[]): Promise<Map<string, Removal>> {
  const found = new Map<string, Removal>();
  async function* stream() {
    yield* lines;
  }
  await readRemovals(stream(), spans.flatMap(namesIn), found);
  return found;
}

const patch = (path: string, ...removed: string[]) => [
  `diff --git a/${path} b/${path}`,
  'index 1111111..2222222 100644',
  `--- a/${path}`,
  `+++ b/${path}`,
  `@@ -1,${removed.length} +0,0 @@`,
  ...removed.map((line) => `-${line}`),
];

const deletion = (path: string, ...removed: string[]) => {
  const [header, index, from, , ...hunk] = patch(path, ...removed);
  return [header, 'deleted file mode 100644', index, from, '+++ /dev/null', ...hunk];
};

// Sin ellos, `diff.interHunkContext` o `grep.lineNumber` en la configuración de alguien pierden avisos o los dan falsos.
it('la configuración de git de cada persona no cambia la salida que se lee', () => {
  expect(PATCH).toEqual(expect.arrayContaining(['--inter-hunk-context=0', '--no-renames', '--no-ext-diff', '--no-textconv', '--no-color', '--src-prefix=a/', '--dst-prefix=b/']));
  expect(GREP).toEqual(expect.arrayContaining(['--no-line-number', '--no-column', '--no-color']));
});

describe('namesIn', () => {
  it.each([
    ['salas exportar --formato csv', [{ kind: 'option', name: '--formato' }, { kind: 'order', name: 'salas exportar' }]],
    ['--formato=csv', [{ kind: 'option', name: '--formato' }]],
    ['BookingRefreshTests', [{ kind: 'class', name: 'BookingRefreshTests' }]],
    ['src/save.ts', [{ kind: 'file', name: 'src/save.ts' }]],
    ['manifest.json', []],
    ['src/exportación.js', [{ kind: 'file', name: 'src/exportación.js' }]],
    ['--noEmit', [{ kind: 'option', name: '--noEmit' }]],
    ['salas', []],
    ['GET /salas', []],
  ])('%s', (span, expected) => {
    expect(namesIn(span)).toEqual(expected);
  });
});

describe('isTestPath', () => {
  it.each(['test/a.js', 'src/Bookings.Tests/A.cs', 'src/ExportTests.cs', 'src/a.spec.ts', 'src/a.test.ts', 'test_export.py', 'export_test.go', 'a/fixtures/x.js', 'web/__tests__/a.js', 'e2e/a.mjs'])('%s es un test', (path) => {
    expect(isTestPath(path)).toBe(true);
  });

  it.each(['src/latest.ts', 'src/contest/a.js', 'src/export.js'])('%s no lo es', (path) => {
    expect(isTestPath(path)).toBe(false);
  });
});

describe('mentionsOf', () => {
  it('da cada nombre una vez por requisito, con su línea, y los de las reglas', () => {
    expect(mentionsOf(capability).map(({ name, line, title, rule }) => [name, line, title, rule])).toEqual([
      ['--formato', 12, 'Exportar las salas', false],
      ['salas exportar', 12, 'Exportar las salas', false],
      ['--destino', 13, 'Exportar las salas', false],
      ['--formato', 17, 'Avisos', true],
    ]);
  });
});

describe('readRemovals', () => {
  it('gana el commit más reciente', async () => {
    const found = await removalsIn(
      ['commit 4f1c2ab 2026-11-18', '', ...patch('src/export.js', "  '--formato': csv,"), 'commit 0000001 2026-01-02', '', ...patch('src/viejo.js', '--formato')],
      '--formato',
    );
    expect(found.get('--formato')).toEqual({ path: 'src/export.js', commit: '4f1c2ab', date: '2026-11-18', deleted: false });
  });

  it('un fichero citado con ruta en un sitio y sin ella en otro da los dos', async () => {
    const found = await removalsIn(['commit 4f1c2ab 2026-11-18', '', ...deletion('src/export.js', 'x')], 'src/export.js', 'export.js');
    expect([...found.keys()].sort()).toEqual(['export.js', 'src/export.js']);
  });

  it('una línea quitada que parece cabecera', async () => {
    const found = await removalsIn(['commit 4f1c2ab 2026-11-18', '', ...patch('src/export.js', '-- a/otro.js', '--formato')], '--formato');
    expect(found.get('--formato')?.path).toBe('src/export.js');
  });

  it('una orden cuenta si la línea la nombraba entera', async () => {
    const found = await removalsIn(['commit 4f1c2ab 2026-11-18', '', ...patch('src/cli.js', 'uso: salas exportar', 'salas y listar')], 'salas exportar', 'salas listar');
    expect([...found.keys()]).toEqual(['salas exportar']);
  });

  it('lo quitado de un test no cuenta, y un fichero de test borrado sí', async () => {
    const found = await removalsIn(['commit 4f1c2ab 2026-11-18', '', ...deletion('tests/BookingRefreshTests.cs', '--formato')], '--formato', 'BookingRefreshTests');
    expect([...found]).toEqual([['BookingRefreshTests', { path: 'tests/BookingRefreshTests.cs', commit: '4f1c2ab', date: '2026-11-18', deleted: true }]]);
  });

  it('un fichero que sigue no da por borrado el nombre que estaba en su texto', async () => {
    const found = await removalsIn(['commit 4f1c2ab 2026-11-18', '', ...patch('src/export.js', 'Notas.docx')], 'Notas.docx');
    expect(found.size).toBe(0);
  });
});

describe('la salida', () => {
  const committed: Removal = { path: 'src/export.js', commit: '4f1c2ab', date: '2026-11-18', deleted: false };
  const pending: Removal = { path: 'src/export.js', commit: null, date: null, deleted: false };
  const notice = (over: Partial<Notice> = {}): Notice => ({ file: 'rooms.md', line: 14, title: 'Exportar las salas', rule: false, names: [{ name: '--formato', ...committed }], ...over });

  it('una línea por requisito y otra por nombre', () => {
    const names = [
      { name: '--formato', ...committed },
      { name: 'Hoja.cs', ...committed, path: 'src/Hoja.cs', deleted: true },
      { name: '--destino', ...pending },
      { name: 'Vieja.cs', ...pending, path: 'src/Vieja.cs', deleted: true },
    ];
    expect(driftLines([notice({ names }), notice({ line: 40, title: 'Avisos', rule: true })], 1)).toEqual([
      'rooms.md:14 · «Exportar las salas»',
      '  --formato: estaba en src/export.js, quitado en 4f1c2ab (2026-11-18)',
      '  Hoja.cs: estaba en src/Hoja.cs, borrado en 4f1c2ab (2026-11-18)',
      '  --destino: estaba en src/export.js, quitado sin commitear',
      '  Vieja.cs: estaba en src/Vieja.cs, borrado sin commitear',
      'rooms.md:40 · regla «Avisos»',
      '  --formato: estaba en src/export.js, quitado en 4f1c2ab (2026-11-18)',
    ]);
  });

  it('sin avisos', () => {
    expect(driftLines([], 3)).toEqual(['Sin divergencias: 3 capacidades']);
  });

  it('en JSON', () => {
    expect(JSON.stringify(driftJson([notice()]))).toBe(
      '[{"file":"rooms.md","line":14,"title":"Exportar las salas","rule":false,"names":[{"name":"--formato","path":"src/export.js","commit":"4f1c2ab","date":"2026-11-18"}]}]',
    );
    expect(JSON.stringify(driftJson([notice({ names: [{ name: '--formato', ...pending }] })]))).toContain('"commit":null,"date":null');
    expect(driftJson([])).toEqual([]);
  });
});
