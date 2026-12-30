import { describe, it, expect } from 'vitest';
import { markStarted, whoStarted } from '../../src/roadmap/start.ts';
import { header, separator, row } from './project.ts';

function roadmap(now: string[], next: string[], later: string[] = []): string[] {
  return [
    '# Roadmap — salas', '', '## Now', '', 'Perfil de control: delegate', '',
    header, separator, ...now, '',
    '## Next', '', header, separator, ...next, '',
    '## Later', '', header, separator, ...later,
  ];
}

function idsIn(lines: string[], section: string): string[] {
  const start = lines.findIndex((line) => line.replace(/\r$/, '') === section);
  const after = lines.slice(start + 1);
  const end = after.findIndex((line) => line.startsWith('## '));
  return (end < 0 ? after : after.slice(0, end))
    .filter((line) => /^\| \d{4} /.test(line))
    .map((line) => line.split('|')[1]!.trim());
}

function stateOf(lines: string[], id: string): string {
  return lines.find((line) => line.startsWith(`| ${id} `))!.split('|')[4]!.trim();
}

function marked(lines: string[], id: string): string[] {
  const outcome = markStarted(lines, id);
  if (outcome.kind !== 'marked') throw new Error(`esperaba marked, salió ${outcome.kind}`);
  return outcome.lines;
}

describe('markStarted', () => {
  it('moves the pending row of Next to Now as 🔄', () => {
    const lines = roadmap([row({ id: '0399', state: '🔄' })], [row({ id: '0427', state: '⏳' }), row({ id: '0428', state: '⏳' })]);
    const result = marked(lines, '0427');
    expect(idsIn(result, '## Now')).toEqual(['0399', '0427']);
    expect(idsIn(result, '## Next')).toEqual(['0428']);
    expect(stateOf(result, '0427')).toBe('🔄');
    expect(result.filter((line) => !line.startsWith('| 04'))).toEqual(lines.filter((line) => !line.startsWith('| 04')));
  });

  it('keeps the owner and groups it', () => {
    const lines = roadmap(
      [row({ id: '0401', state: '🔄', assignee: 'Ana María' }), row({ id: '0402', state: '🔄', assignee: 'Ana María' }), row({ id: '0403', state: '🔄', assignee: 'Bea' })],
      [row({ id: '0427', state: '⏳', assignee: 'Ana María' })],
    );
    const result = marked(lines, '0427');
    expect(idsIn(result, '## Now')).toEqual(['0401', '0402', '0427', '0403']);
    expect(stateOf(result, '0427')).toBe('🔄');
  });

  it('goes after the last ✅/🧪/🔄 without owner rows', () => {
    const lines = roadmap([row({ id: '0401', state: '✅' }), row({ id: '0402', state: '🔄', assignee: 'Bea' })], [row({ id: '0427', state: '⏳', assignee: 'Ana' })]);
    expect(idsIn(marked(lines, '0427'), '## Now')).toEqual(['0401', '0402', '0427']);
  });

  it('goes before the 🔄 rows without owner when its owner has none', () => {
    const alone = roadmap([row({ id: '0399', state: '🔄' })], [row({ id: '0427', state: '⏳', assignee: 'Ana' })]);
    expect(idsIn(marked(alone, '0427'), '## Now')).toEqual(['0427', '0399']);
    const mixed = roadmap([row({ id: '0401', state: '✅' }), row({ id: '0402', state: '🔄', assignee: 'Bea' }), row({ id: '0399', state: '🔄' })], [row({ id: '0427', state: '⏳', assignee: 'Ana' })]);
    expect(idsIn(marked(mixed, '0427'), '## Now')).toEqual(['0401', '0402', '0427', '0399']);
  });

  it('fills an empty Now', () => {
    const lines = roadmap([], [row({ id: '0427', state: '⏳' })]);
    const result = marked(lines, '0427');
    expect(idsIn(result, '## Now')).toEqual(['0427']);
    expect(result[result.indexOf(separator) + 1]).toContain('| 0427 |');
  });

  it('marks a pending row already in Now and leaves the others in place', () => {
    const lines = roadmap([row({ id: '0410', state: '⏳' }), row({ id: '0427', state: '⏳' }), row({ id: '0399', state: '🔄' })], []);
    const result = marked(lines, '0427');
    expect(idsIn(result, '## Now')).toEqual(['0410', '0399', '0427']);
    expect(stateOf(result, '0427')).toBe('🔄');
  });

  it('does not touch other rows, even one with an unknown state', () => {
    const odd = row({ id: '0450', state: 'raro' });
    const lines = roadmap([], [row({ id: '0427', state: '⏳' })], [odd]);
    expect(marked(lines, '0427')).toContain(odd);
  });

  it('says a started or finished row is taken', () => {
    for (const state of ['🔄', '🔄 Ana', '✅', '🧪 validación diferida a 2.0']) {
      expect(markStarted(roadmap([row({ id: '0427', state })], []), '0427')).toEqual({ kind: 'taken' });
    }
  });

  it('ignores a parked row and a missing id', () => {
    expect(markStarted(roadmap([], [], [row({ id: '0427', state: '⏸️ aparcada: espera' })]), '0427')).toEqual({ kind: 'none' });
    expect(markStarted(roadmap([], [row({ id: '0428', state: '⏳' })]), '0427')).toEqual({ kind: 'none' });
  });

  it('refuses a pending row in Later', () => {
    expect(markStarted(roadmap([], [], [row({ id: '0427', state: '⏳' })]), '0427')).toEqual({ kind: 'later' });
  });

  it('refuses more than one row and the 0000 wildcard', () => {
    const twice = roadmap([], [row({ id: '0427', state: '⏳' }), row({ id: '0427', state: '⏳' })]);
    expect(markStarted(twice, '0427')).toEqual({ kind: 'ambiguous' });
    expect(markStarted(roadmap([], [row({ id: '0000', state: '⏳' })]), '0000')).toEqual({ kind: 'ambiguous' });
  });

  it('keeps CRLF', () => {
    const lines = roadmap([], [row({ id: '0427', state: '⏳' })]).map((line) => `${line}\r`);
    const result = marked(lines, '0427');
    expect(result.every((line) => line.endsWith('\r'))).toBe(true);
    expect(idsIn(result, '## Now')).toEqual(['0427']);
  });
});

describe('whoStarted', () => {
  const commit = (name: string, when: string, ...changes: string[]) => [`\0${name}\t${when}`, 'diff --git a/ROADMAP.md b/ROADMAP.md', '--- a/ROADMAP.md', '+++ b/ROADMAP.md', ...changes];
  const added = (state: string, id = '0427') => `+${row({ id, state })}`;
  const removed = (state: string, id = '0427') => `-${row({ id, state })}`;

  it('takes the commit that put the 🔄, not the later ones that edit the row', () => {
    const log = [
      ...commit('Bea', '2026-12-29 a las 12:00', removed('🔄'), added('✅')),
      ...commit('Bea', '2026-12-29 a las 11:00', removed('🔄 Ana'), added('🔄')),
      ...commit('Ana', '2026-12-29 a las 10:15', removed('⏳'), added('🔄 Ana')),
      ...commit('Luis', '2026-12-28 a las 09:00', added('⏳')),
    ];
    expect(whoStarted(log, '0427')).toEqual({ name: 'Ana', when: '2026-12-29 a las 10:15' });
  });

  it('does not take the 🔄 of another row of the same commit', () => {
    const log = [...commit('Bea', 'b', removed('✅'), added('🧪'), added('🔄', '0428')), ...commit('Ana', 'a', removed('⏳'), added('🔄'))];
    expect(whoStarted(log, '0427')).toEqual({ name: 'Ana', when: 'a' });
  });

  it('without a 🔄, takes the commit that finished the row', () => {
    const log = [...commit('Bea', 'b', removed('✅'), added('🧪')), ...commit('Ana', 'a', removed('⏳'), added('✅'))];
    expect(whoStarted(log, '0427')).toEqual({ name: 'Ana', when: 'a' });
  });

  it('gives null when no commit shows it', () => {
    expect(whoStarted([], '0427')).toBeNull();
  });
});
