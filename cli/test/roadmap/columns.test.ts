import { describe, it, expect } from 'vitest';
import { HEADER, LEGACY_HEADER, assigneeOf, completeRoadmap, withCells } from '../../src/roadmap/columns.ts';
import { cells } from '../../src/roadmap/parse.ts';

const LEGACY_SEPARATOR = '| --- | --- | --- | --- | --- | --- |';
const legacyRow = (id: string, state: string, task = `**Aviso ${id}**`) => `| ${id} | — | ${task} | ${state} | — | M |`;

function legacyRoadmap(next: string[], header = LEGACY_HEADER): string[] {
  return ['# Roadmap — salas', '', ...['## Now', '## Next', '## Later'].flatMap((title) => [title, '', header, LEGACY_SEPARATOR, ...(title === '## Next' ? next : []), ''])];
}

function rowOf(lines: string[], id: string): string[] {
  return cells(lines.find((line) => line.startsWith(`| ${id} `))!);
}

describe('completeRoadmap', () => {
  it.each([
    ['0942', '⏳', '⏳', '—'],
    ['0943', '⏳ Ana', '⏳', 'Ana'],
    ['0944', '🔄 Luis', '🔄', 'Luis'],
    ['0945', '✅ → 0950', '✅ → 0950', '—'],
    ['0946', '🔄 en curso', '🔄', '—'],
    ['0947', '🧪 validación diferida a la 1.6', '🧪 validación diferida a la 1.6', '—'],
    ['0948', '⏸️ aparcada: espera al cliente', '⏸️ aparcada: espera al cliente', '—'],
  ])('completes %s «%s»', (id, before, state, assignee) => {
    const row = rowOf(completeRoadmap(legacyRoadmap([legacyRow(id, before)])), id);
    expect([row[3], row[6], row[7]]).toEqual([state, assignee, '—']);
  });

  it('completes the three headers and is idempotent', () => {
    const once = completeRoadmap(legacyRoadmap([legacyRow('0943', '⏳ Ana')]));
    expect(once.filter((line) => line === HEADER)).toHaveLength(3);
    expect(once.filter((line) => /^\|( --- \|){8}$/.test(line))).toHaveLength(3);
    expect(completeRoadmap(once)).toEqual(once);
  });

  it('completes a six-cell row under an eight-cell header', () => {
    const row = rowOf(completeRoadmap(legacyRoadmap([legacyRow('0943', '⏳ Ana')], HEADER)), '0943');
    expect(row).toHaveLength(8);
    expect(row[6]).toBe('Ana');
  });

  it('completes a row whose task has an escaped pipe', () => {
    const task = '**Aviso**<details>por correo \\| Slack | nada</details>'.replace(' | nada', '');
    const row = rowOf(completeRoadmap(legacyRoadmap([legacyRow('0943', '⏳ Ana', task)])), '0943');
    expect(row).toEqual(['0943', '—', task, '⏳', '—', 'M', 'Ana', '—']);
  });

  it('keeps CRLF when completing', () => {
    const completed = completeRoadmap(legacyRoadmap([legacyRow('0943', '⏳ Ana')]).map((line) => `${line}\r`));
    expect(completed.every((line) => line.endsWith('\r'))).toBe(true);
    expect(completed).toContain(`${HEADER}\r`);
  });

  it('leaves a row with another cell count and a foreign table alone', () => {
    const odd = '| 0943 | — | **Aviso** | ⏳ | — | M | X |';
    const lines = [...legacyRoadmap([odd]), '| Ítem | Nota |', '| --- | --- |', '| a | b |'];
    expect(completeRoadmap(lines)).toEqual(expect.arrayContaining([odd, '| Ítem | Nota |', '| a | b |']));
  });
});

describe('assigneeOf y withCells', () => {
  it('reads the column with eight cells and the state with six', () => {
    expect(assigneeOf(['0943', '—', 't', '⏳', '—', 'M', 'Ana', 'Luis'])).toBe('Ana');
    expect(assigneeOf(['0943', '—', 't', '⏳', '—', 'M', '—', 'Luis'])).toBe('');
    expect(assigneeOf(['0943', '—', 't', '🔄 Ana María', '—', 'M'])).toBe('Ana María');
    expect(assigneeOf(['0943', '—', 't', '✅ → 0950', '—', 'M'])).toBe('');
  });

  it('changes only the named cells', () => {
    const line = '| 0943 | — | **A** \\| b | ⏳ | — | M | Ana | Bea |\r';
    expect(withCells(line, { 3: '🔄', 6: 'Luis' })).toBe('| 0943 | — | **A** \\| b | 🔄 | — | M | Luis | Bea |\r');
  });
});
