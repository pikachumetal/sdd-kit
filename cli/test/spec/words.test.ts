import { describe, it, expect } from 'vitest';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { run } from '../../src/main.ts';
import { memoryIo } from '../../src/cli/io.ts';
import { budgetRows, rowVerdict, summaryLine, wordNumber, type BudgetRow } from '../../src/spec/words.ts';

async function specWords(...args: string[]) {
  const io = memoryIo();
  const code = await run(['spec', 'words', ...args], io);
  return { code, out: io.stdout, err: io.stderr };
}

describe('sdd spec words, sin git', () => {
  it('asks for a base without merge.into', async () => {
    const root = mkdtempSync(join(tmpdir(), 'spec-words-nobase-'));
    mkdirSync(join(root, '.docs/sdd'), { recursive: true });
    writeFileSync(join(root, '.docs/sdd/sdd-kit.json'), '{}');
    writeFileSync(join(root, 'spec.md'), '# Spec\n');
    const result = await specWords('--artifact', join(root, 'spec.md'), '--project-root', root);
    expect(result.err[0]).toBe('spec words: sin merge.into en sdd-kit.json; pasa --base <ref>');
    expect(result.err[1]).toContain('uso: sdd spec words');
    expect(result.code).toBe(2);
    rmSync(root, { recursive: true, force: true });
  });

  it('rejects a missing artifact option or file', async () => {
    expect((await specWords()).code).toBe(2);
    const missing = await specWords('--artifact', join(tmpdir(), 'no-existe-spec.md'));
    expect(missing.out).toEqual([`no existe el artefacto: ${join(tmpdir(), 'no-existe-spec.md')}`]);
    expect(missing.code).toBe(1);
  });
});

const HEADER = ['| Fichero | Medido / tope | Margen | Tope propuesto |', '| --- | --- | --- | --- |'];
const NEXT_SECTION = ['', '## Previsión de coste', '', '| Tanda | Sujetos (batería) | $ |', '| --- | --- | --- |', '| `GREEN` | 2 / 3 | sin cambio |'];

function spec(...rows: string[]): string[] {
  return ['# Spec', '', '## Topes de palabras', '', ...HEADER, ...rows, ...NEXT_SECTION];
}

const OPERATIONS = '| `.docs/sdd/steering/operations.md` | 20907 / 20927 | 20 | sin cambio · saldo ≤ 0 |';
const capRow = (measured: string, proposed: string) => `| \`a.md\` | ${measured} | 1 | ${proposed} |`;
const firstRow = (...rows: string[]): BudgetRow | undefined => budgetRows(spec(...rows))?.[0];

describe('budgetRows', () => {
  it('reads path, cap and balance promise', () => {
    expect(firstRow(OPERATIONS)).toEqual({
      index: 1, cell: '`.docs/sdd/steering/operations.md`', path: '.docs/sdd/steering/operations.md', cap: 20927, promisesBalance: true, unmeasured: false,
    });
  });

  it('takes the leading number of Tope propuesto', () => {
    expect(firstRow(capRow('20907 / 20927', '20915 (`sdd spec words … → 20920`)'))?.cap).toBe(20915);
    expect(firstRow(capRow('20907 / 20927', '20.915 (`a \\| b`) · saldo ≤ 0'))).toMatchObject({ cap: 20915, promisesBalance: true });
  });

  it('reads thousands dots and Sin cambio', () => {
    expect(firstRow(capRow('2.800 / 3.630', 'Sin cambio'))?.cap).toBe(3630);
  });

  it('reads a comma after the leading number', () => {
    expect(firstRow(capRow('52 / 60', '114, `saldo ≤ 0` si no crece'))).toMatchObject({ cap: 114, promisesBalance: true });
  });

  it('rejects a measured cap without a measured number', () => {
    expect(firstRow(capRow('sin medir / 60', 'sin cambio'))).toMatchObject({ cap: null, unmeasured: true });
  });

  it('rejects unreadable caps', () => {
    const unreadable = [
      capRow('20907 / 20927', 'saldo ≤ 0'),
      capRow('4.182 / 3.920 (límite 4.900)', 'sin cambio'),
      capRow('4245 / 4900 · 8981 / 10000', 'sin cambio'),
      capRow('1734 / 1735', '1734 + 95 − 18 + 36 = 1847'),
      capRow('15 752 / 19 650', 'sin cambio'),
    ];
    expect(budgetRows(spec(...unreadable))?.map((row) => row.cap)).toEqual([null, null, null, null, null]);
  });

  it('marks a row unmeasured in either cell', () => {
    expect(firstRow(capRow('52 / sin medir', 'sin medir, y al ✋'))).toMatchObject({ cap: null, unmeasured: true });
    expect(firstRow(capRow('52 / 60', 'sin cambio, sin medir, y al ✋'))).toMatchObject({ cap: 60, unmeasured: true });
    expect(firstRow(capRow('52 / 60', 'sin cambio'))?.unmeasured).toBe(false);
  });

  it('ignores balance lookalikes', () => {
    const rows = budgetRows(spec(capRow('1 / 2', 'sin cambio · saldo 0'), capRow('1 / 2', 'sin cambio · saldo ≈ 0')));
    expect(rows?.map((row) => row.promisesBalance)).toEqual([false, false]);
  });

  it('takes no path from prose', () => {
    const rows = budgetRows(spec('| `sdd-archive` `SKILL.md` y total | 2672 / 2729 | 57 | sin cambio |', '| Kit entero | 1 / 2 | 1 | sin cambio |'));
    expect(rows?.map((row) => row.path)).toEqual(['sdd-archive', null]);
  });

  it('skips the template placeholder row', () => {
    const placeholder = '| <`ruta` con tope> | <palabras / tope> | <tope − medido> | <tope (`<comando> → <n>` \\| sin medir, y al ✋) · sin cambio>, `saldo ≤ 0` si no crece |';
    expect(budgetRows(spec(placeholder))).toEqual([]);
    expect(budgetRows(['# Spec', '', '## Scope', '- Entra: x'])).toBeNull();
  });

  it('stops the table at the next section', () => {
    expect(budgetRows(spec(OPERATIONS))?.map((row) => row.path)).toEqual(['.docs/sdd/steering/operations.md']);
  });

  it('reads the table of a CRLF spec', () => {
    expect(budgetRows(spec(OPERATIONS).join('\r\n').split('\n'))).toEqual(budgetRows(spec(OPERATIONS)));
  });

  it('reads the heading with the template help suffix', () => {
    const lines = ['## Topes de palabras *(solo si el proyecto pone topes a lo que la spec edita)*', '', ...HEADER, OPERATIONS];
    expect(budgetRows(lines)?.[0]?.cap).toBe(20927);
  });
});

describe('wordNumber', () => {
  it('reads plain numbers and thousands dots only', () => {
    expect([wordNumber('20927'), wordNumber('17.999'), wordNumber('15 720'), wordNumber('x')]).toEqual([20927, 17999, null, null]);
  });
});

describe('rowVerdict', () => {
  const operations = firstRow(OPERATIONS) as BudgetRow;
  const roadmap = firstRow('| `dist/skills/sdd-roadmap/` | 2800 / 3630 | 830 | sin cambio · saldo ≤ 0 |') as BudgetRow;

  it('renders a balance failure with both figures', () => {
    expect(rowVerdict({ row: operations, base: 20907, now: 20920 }, 'origin/develop').lines).toEqual([
      '.docs/sdd/steering/operations.md: saldo +13 (origin/develop 20907 → 20920) y la spec promete saldo ≤ 0',
    ]);
  });

  it('renders a passing row with its signed balance and cap', () => {
    expect(rowVerdict({ row: roadmap, base: 2800, now: 2790 }, 'origin/develop').lines).toEqual(['dist/skills/sdd-roadmap/: 2800 → 2790 (-10), tope 3630']);
    expect(rowVerdict({ row: roadmap, base: 2800, now: 2800 }, 'origin/develop').lines).toEqual(['dist/skills/sdd-roadmap/: 2800 → 2800 (0), tope 3630']);
  });

  it('renders cap and balance failures as two lines', () => {
    const row = firstRow('| `.docs/sdd/steering/operations.md` | 20907 / 20927 | 20 | 20.915 (`a \\| b`) · saldo ≤ 0 |') as BudgetRow;
    expect(rowVerdict({ row, base: 20907, now: 20920 }, 'origin/develop').lines).toEqual([
      '.docs/sdd/steering/operations.md: 20920 palabras pasan del tope 20915 que promete la spec',
      '.docs/sdd/steering/operations.md: saldo +13 (origin/develop 20907 → 20920) y la spec promete saldo ≤ 0',
    ]);
  });

  it('fails a row without a path that exists', () => {
    const row = firstRow('| `sdd-archive` `SKILL.md` y total | 2672 / 2729 | 57 | sin cambio |') as BudgetRow;
    expect(rowVerdict({ row, base: null, now: null }, 'origin/develop').lines).toEqual(['fila 1 «`sdd-archive` `SKILL.md` y total»: sin ruta que exista entre comillas invertidas']);
  });

  it('fails a row without a readable cap', () => {
    const row = firstRow(capRow('20907 / 20927', 'saldo ≤ 0')) as BudgetRow;
    expect(rowVerdict({ row, base: 1, now: 1 }, 'origin/develop').lines).toEqual(['fila 1 «a.md»: sin tope en «Medido / tope» ni en «Tope propuesto»']);
  });

  it('warns on an unmeasured row the branch does not change', () => {
    const row = firstRow(capRow('52 / sin medir', 'sin medir, y al ✋')) as BudgetRow;
    expect(rowVerdict({ row, base: 52, now: 52 }, 'origin/develop')).toEqual({ lines: ['a.md: tope sin medir, 52 → 52 (0)'], failed: false });
  });

  it('fails an unmeasured row the branch changes', () => {
    const row = firstRow(capRow('52 / sin medir', 'sin medir, y al ✋')) as BudgetRow;
    expect(rowVerdict({ row, base: 52, now: 55 }, 'origin/develop')).toEqual({
      lines: ['a.md: tope sin medir y la rama lo cambia (52 → 55); mide el tope y escríbelo en la spec: es un desvío'],
      failed: true,
    });
  });

  it('reports every failure of an unmeasured row once', () => {
    const row = firstRow(capRow('52 / 54', 'sin cambio, sin medir · saldo ≤ 0')) as BudgetRow;
    expect(rowVerdict({ row, base: 52, now: 55 }, 'origin/develop')).toEqual({
      lines: [
        'a.md: 55 palabras pasan del tope 54 que promete la spec',
        'a.md: saldo +3 (origin/develop 52 → 55) y la spec promete saldo ≤ 0',
        'a.md: tope sin medir y la rama lo cambia (52 → 55); mide el tope y escríbelo en la spec: es un desvío',
      ],
      failed: true,
    });
  });

  it('keeps the missing path failure for an unmeasured row', () => {
    const row = firstRow(capRow('52 / sin medir', 'sin medir, y al ✋')) as BudgetRow;
    expect(rowVerdict({ row, base: null, now: null }, 'origin/develop').lines).toEqual(['fila 1 «`a.md`»: sin ruta que exista entre comillas invertidas']);
  });

  it('counts a missing side as 0', () => {
    expect(rowVerdict({ row: roadmap, base: null, now: 40 }, 'origin/develop').lines).toEqual([
      'dist/skills/sdd-roadmap/: saldo +40 (origin/develop 0 → 40) y la spec promete saldo ≤ 0',
    ]);
  });
});

describe('summaryLine', () => {
  it('says how many rows fail', () => {
    expect(summaryLine(1, 2)).toBe('Topes de palabras: 1 de 2 filas no cumplen');
    expect(summaryLine(0, 2)).toBe('Topes de palabras: 2 filas, todas cumplen');
  });
});
