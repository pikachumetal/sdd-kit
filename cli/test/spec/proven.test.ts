import { readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { describe, it, expect } from 'vitest';
import { specElements } from '../../src/spec/elements.ts';
import { approvedFrom, elementFailure, provenRows, provenVerdict, rowFailures, type ProvenRow } from '../../src/spec/proven.ts';

const HEADING = '### Lo nuevo, ejecutado';
const HEADER = '| Qué | Debe cumplirse | Debe fallar |';
const RULE = '| --- | --- | --- |';
const PLACEHOLDER = '| <elemento> | <caso> → <salida> | <caso> → <salida> |';
const TITLE = 'El README da una regla de permiso';
const REGEX = '^node "[^"]*sala\\.js"( |$)';
const ADDED_ROW = `| ${TITLE} | con el código | leer el README → no hay regla |`;

const table = (...rows: string[]) => [HEADING, '', HEADER, RULE, ...rows, ''];
const rowsOf = (...rows: string[]) => provenRows(table(...rows)) as ProvenRow[];
const failuresOf = (row: string, titles = [TITLE]) => rowsOf(row).flatMap((parsed) => rowFailures(parsed, titles, tmpdir()));

describe('provenRows', () => {
  it('returns null without the table', () => {
    expect(provenRows(['# Spec', '## Scope'])).toBeNull();
    expect(provenRows([HEADING, '', '### Otra', HEADER])).toBeNull();
  });

  it('rejects other columns', () => {
    expect(provenRows([HEADING, '| Qué | Debe cumplirse |', '| --- | --- |'])).toBe('bad-header');
  });

  it('accepts a header with extra spaces', () => {
    expect(provenRows([HEADING, '|  Qué  | Debe cumplirse|Debe fallar  |', RULE, ADDED_ROW])).toHaveLength(1);
  });

  it('reads the table of the template', () => {
    const template = new URL('../../../skills/sdd-templates/templates/spec-template.md', import.meta.url);
    expect(provenRows(readFileSync(template, 'utf8').split(/\r?\n/))).toEqual([]);
  });

  it('skips the template row but keeps its number', () => {
    expect(rowsOf(PLACEHOLDER, ADDED_ROW).map(({ index }) => index)).toEqual([2]);
  });

  it('skips a table quoted in a fenced block', () => {
    expect(provenRows(['```text', HEADING, '| Qué | Salida |', '```', ...table(ADDED_ROW)])).toHaveLength(1);
  });
});

describe('rowFailures', () => {
  const codeOnly = (column: string) => `fila 1 «${column}»: «con el código» solo vale en «Debe cumplirse» de una fila que solo lleve ADDED`;

  it('accepts «con el código» in a row with only ADDED', () => {
    expect(failuresOf(ADDED_ROW)).toEqual([]);
    expect(failuresOf(`| ${TITLE} · \`sdd x\` lista | con el código | a → b |`, [TITLE, '`sdd x` lista'])).toEqual([]);
  });

  it.each([`${TITLE}, con la orden \`git log x\``, 'O1', `${TITLE} \`${REGEX.replace('|', '\\|')}\``])('rejects «con el código» in %s', (what) => {
    expect(failuresOf(`| ${what} | con el código | a → b |`)).toEqual([codeOnly('Debe cumplirse')]);
  });

  it('rejects «con el código» in «Debe fallar»', () => {
    expect(failuresOf(`| ${TITLE} | a → b | con el código |`)).toEqual([codeOnly('Debe fallar')]);
  });

  it.each(['', 'casa', '→ casa', 'x →', '<caso> → <salida>'])('asks for the case and its output in «%s»', (cell) => {
    expect(failuresOf(`| O1 | a → b | ${cell} |`)).toEqual(['fila 1 «Debe fallar»: falta «<caso> → <salida>»']);
  });

  it('accepts a case that names its own placeholders in backticks', () => {
    expect(failuresOf('| O1 | `x <caso>` → `y` | a → b |')).toEqual([]);
  });

  it.each(['sin medir', 'sin medir — no hace falta', 'sin medir — falta', 'sin medir — falta <qué>'])('asks what is missing in «%s»', (cell) => {
    expect(failuresOf(`| O1 | a → b | ${cell} |`)).toEqual(['fila 1 «Debe fallar»: di qué falta para ejecutarlo («sin medir — falta <qué>»)']);
  });

  it('accepts an unmeasured cell that says what is missing', () => {
    expect(failuresOf('| O1 | a → b | sin medir — falta el programa agy |')).toEqual([]);
  });

  it.each([
    'con el código, `node --test` → `sin medir`',
    'a → sin medir — falta <qué>',
    'a → b; en el asistente, `sin medir`',
  ])('asks what is missing also after a case, in «%s»', (cell) => {
    expect(failuresOf(`| O1 | a → b | ${cell} |`)).toEqual(['fila 1 «Debe fallar»: di qué falta para ejecutarlo («sin medir — falta <qué>»)']);
  });

  it('accepts an output that only names the words', () => {
    expect(failuresOf('| O1 | a → b | c → Lo nuevo: sin fallos (filas con sin medir: 1) |')).toEqual([]);
  });

  it('reads a cell wrapped whole in backticks like the help of the template writes it', () => {
    expect(failuresOf(`| ${TITLE} | \`con el código\` | \`sin medir — falta el programa agy\` |`)).toEqual([]);
    expect(failuresOf('| O1 | `7-11 → siempre «faltan datos»` | a → b |')).toEqual([]);
  });

  it('does not take code for a link', () => {
    expect(failuresOf('| O1 | `a[\\\\/](src)\\.js` → casa | `pwsh -c [int](5)` → 5 |')).toEqual([]);
  });

  it('checks the links to files, not the URLs', () => {
    expect(failuresOf('| O1 | a → b ([x](no.txt#l1)) | c → d ([y](https://a.b/c)) |')).toEqual(['fila 1: no existe no.txt']);
  });
});

describe('elementFailure', () => {
  const failuresIn = (lines: string[], rows: string[], approved: string[] | null = null) => {
    const elements = specElements(lines);
    const addedTitles = elements.filter(({ kind }) => kind === 'added').map(({ text }) => text);
    const contrast = { rows: rowsOf(...rows), addedTitles, approved: approved && approvedFrom(approved) };
    return elements.flatMap((element) => elementFailure(element, contrast) ?? []);
  };
  const LONG = ['#### ADDED — El aviso', '#### ADDED — El aviso sale en rojo'];
  const SPIKE = ['## Forma spike', '- **Objetivos**: O1 — x'];

  it('names what has no row', () => {
    expect(failuresIn([...SPIKE, '`git log x`'], [])).toEqual(['línea 2 «O1»: sin fila en «Lo nuevo, ejecutado»', 'línea 3 «git log x»: sin fila en «Lo nuevo, ejecutado»']);
  });

  it('accepts each kind with its row', () => {
    expect(failuresIn([...SPIKE, '`git log x`', LONG[0]!], ['| O1 | a → b | c → d |', '| `git log x` · El aviso | a → b | c → d |'])).toEqual([]);
  });

  it('does not take O10 for O1 nor a longer title for the short one', () => {
    expect(failuresIn(SPIKE, ['| O10 | a → b | c → d |'])).toHaveLength(1);
    expect(failuresIn(LONG, ['| El aviso sale en rojo | con el código | a → b |'])).toEqual(['línea 1 «El aviso»: sin fila en «Lo nuevo, ejecutado»']);
  });

  it('asks for a changed row when an ADDED changes, not when a command only moves', () => {
    const row = '| El aviso | con el código | a → b |';
    const approved = ['---', 'status: approved', '---', ...table(row, '| `git log x` | a → b | c → d |'), LONG[0]!, '- THEN x'];
    expect(failuresIn([LONG[0]!, '- THEN y'], [row], approved)).toEqual(['línea 1 «El aviso»: ha cambiado y su fila no']);
    expect(failuresIn(['`git log x`'], ['| `git log x` | a → b | c → d |'], approved)).toEqual([]);
  });
});

describe('approvedFrom', () => {
  it.each(['draft', 'in-review', 'draft   # abierto', '"draft"'])('takes %s as not approved', (status) => {
    expect(approvedFrom(['---', `status: ${status}`, '---'])).toBeNull();
  });

  it.each(['approved', 'implementing', 'done'])('reads a spec in %s', (status) => {
    expect(approvedFrom(['---', `status: ${status}`, '---', '#### ADDED — A'])?.elements).toHaveLength(1);
  });
});

describe('provenVerdict', () => {
  const verdictOf = (row: string) => provenVerdict([], 1, rowsOf(row)).lines;

  it('certifies a table with every output', () => {
    expect(verdictOf('| O1 | a → b | c → d |')).toEqual(['Lo nuevo: todo con su salida (elementos: 1)']);
  });

  it.each([
    '| O1 | 7 → mejora (supuesto; las diez llamadas están sin medir) | a → b |',
    '| O1 | a → b · sin medir | c → d |',
    '| O1 | a → b — sin medir | c → d |',
    '| O1 | a → **sin medir** | c → d |',
    '| O1 (la medida, sin medir — falta cronometrar) | a → b | c → d |',
  ])('counts as unmeasured %s', (row) => {
    expect(verdictOf(row)).toEqual(['Lo nuevo: sin fallos (elementos: 1, filas con sin medir: 1)']);
  });
});
