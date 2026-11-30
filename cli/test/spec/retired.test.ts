import { describe, it, expect } from 'vitest';
import { isNamed, retiredRows, retiredVerdict } from '../../src/spec/retired.ts';

const HEADING = '## Lo que se retira o cambia de forma';
const PLACEHOLDER = '| <qué se retira o cambia de forma> | <fichero:línea, por sitio> | <delta · Scope · decisión N, con su motivo> |';

function spec(...rows: string[]): string[] {
  return ['# Spec', '', HEADING, '', '| Qué | Dónde aparece | Destino |', '| --- | --- | --- |', ...rows, '', '## Approach', ''];
}

const row = (what: string, where = 'a.md:1') => `| ${what} | ${where} | Scope |`;

describe('retiredRows', () => {
  it('returns null without the section', () => {
    expect(retiredRows(['# Spec', '', '## Scope', '- Entra: x'])).toBeNull();
  });

  it('skips the template placeholder row but keeps its number', () => {
    expect(retiredRows(spec(PLACEHOLDER))).toEqual([]);
    const rows = retiredRows(spec(PLACEHOLDER, row('`- Real:`')));
    expect(rows?.map((r) => r.index)).toEqual([2]);
  });

  it('searches only the left side of an arrow outside quotes', () => {
    expect(retiredRows(spec(row('etiqueta `- Real:` → `- Esfuerzo real:`')))?.[0].literals).toEqual(['- Real:']);
  });

  it('keeps backticks inside guillemets as part of the literal', () => {
    const rows = retiredRows(spec(row('«the ticket offer of `sdd-archive` names it»')));
    expect(rows?.[0].literals).toEqual(['the ticket offer of `sdd-archive` names it']);
  });

  it('reads an escaped pipe inside backticks', () => {
    const rows = retiredRows(spec(row('`ab\\|cd`', 'x/a.md:1')));
    expect(rows?.[0].literals).toEqual(['ab|cd']);
    expect(rows?.[0].tokens).toEqual(['x/a.md']);
  });

  it('reads double backticks as one span', () => {
    expect(retiredRows(spec(row('``x``')))?.[0].shortLiterals).toEqual(['x']);
  });

  it('sets short and empty literals apart', () => {
    const rows = retiredRows(spec(row('`.`'), row('`  `'), row("`toBe('.')`")));
    expect(rows?.map((r) => [r.literals, r.shortLiterals])).toEqual([[[], ['.']], [[], []], [["toBe('.')"], []]]);
  });

  it('finds no literal in plain prose', () => {
    expect(retiredRows(spec(row('Lectores de la negrita')))?.[0].literals).toEqual([]);
  });

  it('keeps each literal of a cell apart', () => {
    expect(retiredRows(spec(row('`uno largo` y «dos largo»')))?.[0].literals).toEqual(['uno largo', 'dos largo']);
  });

  it('reads file tokens with line tails and prose', () => {
    const where = '`tests/upstream/check.ts:18,88,104`; `walkthrough-template.md:53` y `:77`; ver `run.sh` (cabecera)';
    expect(retiredRows(spec(row('`- Real:`', where)))?.[0].tokens).toEqual(['tests/upstream/check.ts', 'walkthrough-template.md', 'run.sh']);
  });

  it('reads file tokens outside backticks', () => {
    expect(retiredRows(spec(row('`- Real:`', 'a/battery.md:3; tests/upstream/x.ts:18,88 y una nota')))?.[0].tokens)
      .toEqual(['a/battery.md', 'tests/upstream/x.ts']);
  });

  it('reads a CRLF spec', () => {
    const lines = spec(row('`- Real:`')).join('\r\n').split('\n');
    expect(retiredRows(lines)).toEqual(retiredRows(spec(row('`- Real:`'))));
  });
});

describe('retiredVerdict', () => {
  const row = { index: 1, literals: ['CLAUDE.md'], shortLiterals: [], tokens: ['docs/f00.md'] };
  const hits = (count: number) => new Map(Array.from({ length: count }, (_, i) => [`docs/f${String(i).padStart(2, '0')}.md`, 1]));

  it('summarizes more than 20 unnamed files in one line', () => {
    const verdict = retiredVerdict([row], [{ row, literal: 'CLAUDE.md', hits: hits(22) }], new Set());
    expect(verdict).toEqual({ code: 1, lines: ['fila 1 «CLAUDE.md»: 21 ficheros sin nombrar (docs/f01.md, docs/f02.md, docs/f03.md…); si es contexto, quítale las comillas'] });
  });

  it('drops generated files before judging', () => {
    const verdict = retiredVerdict([row], [{ row, literal: 'CLAUDE.md', hits: hits(2) }], new Set(['docs/f01.md']));
    expect(verdict).toEqual({ code: 0, lines: ['Lo que se retira: nombrados todos los aciertos (literales: 1, filas: 1)'] });
  });
});

describe('isNamed', () => {
  const a = 'tests/batteries/a/battery.md';
  const b = 'tests/batteries/b/battery.md';

  it('accepts a suffix with a directory', () => {
    expect(isNamed(a, ['a/battery.md'], [a, b])).toBe(true);
  });

  it('accepts a glob with a fixed segment', () => {
    expect(isNamed(a, ['tests/batteries/*/battery.md'], [a, b])).toBe(true);
  });

  it('rejects a bare name shared by two hit files', () => {
    expect(isNamed(a, ['battery.md'], [a, b])).toBe(false);
  });

  it('accepts a bare name when one hit file carries it', () => {
    expect(isNamed(a, ['battery.md'], [a, a])).toBe(true);
  });

  it('rejects a partial name and a lone star', () => {
    expect(isNamed(a, ['tery.md'], [a])).toBe(false);
    expect(isNamed(a, ['*'], [a])).toBe(false);
  });

  it('matches a non-ASCII path', () => {
    expect(isNamed('docs/guía de uso.md', ['docs/guía de uso.md'], ['docs/guía de uso.md'])).toBe(true);
  });
});
