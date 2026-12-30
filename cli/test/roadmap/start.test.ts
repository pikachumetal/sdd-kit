import { describe, it, expect } from 'vitest';
import { LEGACY_HEADER, PEOPLE_HEADER, assigneeOf } from '../../src/roadmap/columns.ts';
import { cells } from '../../src/roadmap/parse.ts';
import { isOwnStart, markStarted, whoStarted } from '../../src/roadmap/start.ts';
import type { Starting } from '../../src/roadmap/start.ts';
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

function by(name: string, aliases = [name], reassign: string | null = null): Starting {
  return { person: { name, aliases }, reassign };
}

function columnsOf(lines: string[], id: string): string[] {
  return lines.find((line) => line.startsWith(`| ${id} `))!.split('|').slice(7, 9).map((cell) => cell.trim());
}

function marked(lines: string[], id: string, starting = by('Luis')): string[] {
  const outcome = markStarted(lines, id, starting);
  if (outcome.kind !== 'marked') throw new Error(`esperaba marked, salió ${outcome.kind}`);
  return outcome.lines;
}

describe('markStarted', () => {
  it('moves the pending row of Next to Now as 🔄', () => {
    const lines = roadmap([row({ id: '0399', state: '🔄', assignee: 'Luis' })], [row({ id: '0427', state: '⏳' }), row({ id: '0428', state: '⏳' })]);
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
    const result = marked(lines, '0427', by('Ana María'));
    expect(idsIn(result, '## Now')).toEqual(['0401', '0402', '0427', '0403']);
    expect(stateOf(result, '0427')).toBe('🔄');
  });

  it('goes after the last ✅/🧪/🔄 without owner rows', () => {
    const lines = roadmap([row({ id: '0401', state: '✅' }), row({ id: '0402', state: '🔄', assignee: 'Bea' })], [row({ id: '0427', state: '⏳', assignee: 'Ana' })]);
    expect(idsIn(marked(lines, '0427', by('Ana')), '## Now')).toEqual(['0401', '0402', '0427']);
  });

  it('goes before the 🔄 rows without owner when its owner has none', () => {
    const alone = roadmap([row({ id: '0399', state: '🔄' })], [row({ id: '0427', state: '⏳', assignee: 'Ana' })]);
    expect(idsIn(marked(alone, '0427', by('Ana')), '## Now')).toEqual(['0427', '0399']);
    const mixed = roadmap([row({ id: '0401', state: '✅' }), row({ id: '0402', state: '🔄', assignee: 'Bea' }), row({ id: '0399', state: '🔄' })], [row({ id: '0427', state: '⏳', assignee: 'Ana' })]);
    expect(idsIn(marked(mixed, '0427', by('Ana')), '## Now')).toEqual(['0401', '0402', '0427', '0399']);
  });

  it('fills an empty Now', () => {
    const lines = roadmap([], [row({ id: '0427', state: '⏳' })]);
    const result = marked(lines, '0427');
    expect(idsIn(result, '## Now')).toEqual(['0427']);
    expect(result[result.indexOf(separator) + 1]).toContain('| 0427 |');
  });

  it('marks a pending row already in Now and leaves the others in place', () => {
    const lines = roadmap([row({ id: '0410', state: '⏳' }), row({ id: '0427', state: '⏳' }), row({ id: '0399', state: '🔄', assignee: 'Luis' })], []);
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
      expect(markStarted(roadmap([row({ id: '0427', state })], []), '0427', by('Luis'))).toEqual({ kind: 'taken' });
    }
  });

  it('ignores a parked row and a missing id', () => {
    expect(markStarted(roadmap([], [], [row({ id: '0427', state: '⏸️ aparcada: espera' })]), '0427', by('Luis'))).toEqual({ kind: 'none' });
    expect(markStarted(roadmap([], [row({ id: '0428', state: '⏳' })]), '0427', by('Luis'))).toEqual({ kind: 'none' });
  });

  it('refuses a pending row in Later', () => {
    expect(markStarted(roadmap([], [], [row({ id: '0427', state: '⏳' })]), '0427', by('Luis'))).toEqual({ kind: 'later' });
  });

  it('refuses more than one row and the 0000 wildcard', () => {
    const twice = roadmap([], [row({ id: '0427', state: '⏳' }), row({ id: '0427', state: '⏳' })]);
    expect(markStarted(twice, '0427', by('Luis'))).toEqual({ kind: 'ambiguous' });
    expect(markStarted(roadmap([], [row({ id: '0000', state: '⏳' })]), '0000', by('Luis'))).toEqual({ kind: 'ambiguous' });
  });

  it('keeps CRLF', () => {
    const lines = roadmap([], [row({ id: '0427', state: '⏳' })]).map((line) => `${line}\r`);
    const result = marked(lines, '0427');
    expect(result.every((line) => line.endsWith('\r'))).toBe(true);
    expect(idsIn(result, '## Now')).toEqual(['0427']);
  });
});

describe('markStarted y la prioridad de la fila', () => {
  const pending = row({ id: '0950', state: '⏳', priority: 'Critical' });

  it('keeps the priority when starting a row', () => {
    const result = marked(roadmap([], [pending]), '0950');
    expect(idsIn(result, '## Now')).toEqual(['0950']);
    expect(cells(result.find((line) => line.startsWith('| 0950 '))!).slice(6)).toEqual(['Luis', '—', 'Critical']);
  });

  it('starts a row of an eight-column roadmap without converting it', () => {
    const eight = roadmap([], [pending]).map((line) => (line === header ? PEOPLE_HEADER : line.replace(/ (---|Critical) \|$/, '')));
    const result = marked(eight, '0950');
    expect(result.filter((line) => line === PEOPLE_HEADER)).toHaveLength(3);
    expect(cells(result.find((line) => line.startsWith('| 0950 '))!).slice(6)).toEqual(['Luis', '—']);
  });
});

describe('markStarted y la persona de la fila', () => {
  const luis = by('Luis', ['Luis', 'Luis Mora']);
  const anas = row({ id: '0943', assignee: 'Ana', reporter: 'Bea' });

  it.each(['—', 'Luis', 'Luis Mora'])('assigns a row of «%s» to who starts it', (assignee) => {
    const now = [row({ id: '0940', state: '🔄', assignee: 'Luis' }), row({ id: '0941', state: '🔄', assignee: 'Bea' })];
    const result = marked(roadmap(now, [row({ id: '0943', assignee, reporter: 'Bea' })]), '0943', luis);
    expect(idsIn(result, '## Now')).toEqual(['0940', '0943', '0941']);
    expect([stateOf(result, '0943'), ...columnsOf(result, '0943')]).toEqual(['🔄', 'Luis', 'Bea']);
  });

  it('stops at a row of someone else in Next, in Later and parked', () => {
    const parked = row({ id: '0943', state: '⏸️ aparcada: espera', assignee: 'Ana' });
    for (const lines of [roadmap([], [anas]), roadmap([], [], [anas]), roadmap([], [], [parked])]) {
      expect(markStarted(lines, '0943', luis)).toEqual({ kind: 'assigned', to: 'Ana' });
    }
  });

  it('with the confirmed name goes on as with a free row', () => {
    const confirmed = by('Luis', ['Luis'], 'Ana');
    const parked = row({ id: '0943', state: '⏸️ aparcada: espera', assignee: 'Ana' });
    expect(columnsOf(marked(roadmap([], [anas]), '0943', confirmed), '0943')).toEqual(['Luis', 'Bea']);
    expect(markStarted(roadmap([], [], [anas]), '0943', confirmed)).toEqual({ kind: 'later' });
    expect(markStarted(roadmap([], [], [parked]), '0943', confirmed)).toEqual({ kind: 'none' });
  });

  it('stops when the confirmed name differs', () => {
    expect(markStarted(roadmap([], [anas]), '0943', by('Luis', ['Luis'], 'ana'))).toEqual({ kind: 'assigned', to: 'Ana' });
    expect(markStarted(roadmap([], [row({ id: '0943', assignee: 'Bea' })]), '0943', by('Luis', ['Luis'], 'Ana'))).toEqual({ kind: 'assigned', to: 'Bea' });
  });

  it('does not reopen a started row', () => {
    expect(markStarted(roadmap([row({ id: '0943', state: '🔄', assignee: 'Ana' })], []), '0943', by('Luis', ['Luis'], 'Ana'))).toEqual({ kind: 'taken' });
  });

  it('without a person, names the owner first', () => {
    expect(markStarted(roadmap([], [anas]), '0943', { person: null, reassign: null })).toEqual({ kind: 'assigned', to: 'Ana' });
  });

  it('asks for a name before assigning', () => {
    expect(markStarted(roadmap([], [row({ id: '0943' })]), '0943', { person: null, reassign: null })).toEqual({ kind: 'anonymous' });
  });

  it('keeps the person in the state of a six-column roadmap', () => {
    const legacy = roadmap([], ['| 0943 | — | **Aviso** | ⏳ Ana | — | M |']).map((line) => (line === header ? LEGACY_HEADER : line === separator ? '| --- | --- | --- | --- | --- | --- |' : line));
    for (const person of [null, luis.person]) {
      expect(stateOf(marked(legacy, '0943', { person, reassign: null }), '0943')).toBe('🔄 Ana');
    }
  });

  it('escapes a pipe in the name of who starts it, and recognises it later', () => {
    const person = { name: 'Luis | Salas', aliases: ['Luis | Salas'] };
    const result = marked(roadmap([], [row({ id: '0943' })]), '0943', { person, reassign: null });
    const started = result.find((line) => line.startsWith('| 0943 '))!;
    expect(started).toBe(row({ id: '0943', state: '🔄', assignee: 'Luis \\| Salas' }));
    expect(assigneeOf(cells(started))).toBe('Luis | Salas');
  });

  it('starts a row whose task has an escaped pipe', () => {
    const task = '**Aviso**<details>a \\| b</details>';
    const result = marked(roadmap([], [row({ id: '0943', task })]), '0943', luis);
    expect(result.find((line) => line.startsWith('| 0943 '))).toBe(row({ id: '0943', task, state: '🔄', assignee: 'Luis' }));
  });
});

describe('whoStarted', () => {
  const commit = (name: string, when: string, ...changes: string[]) => [`\0${name}\t${when}\ta1\tfeature/0427-x`, 'diff --git a/ROADMAP.md b/ROADMAP.md', '--- a/ROADMAP.md', '+++ b/ROADMAP.md', ...changes];
  const added = (state: string, id = '0427') => `+${row({ id, state })}`;
  const removed = (state: string, id = '0427') => `-${row({ id, state })}`;

  it('takes the commit that put the 🔄, not the later ones that edit the row', () => {
    const log = [
      ...commit('Bea', '2026-12-29 a las 12:00', removed('🔄'), added('✅')),
      ...commit('Bea', '2026-12-29 a las 11:00', removed('🔄 Ana'), added('🔄')),
      ...commit('Ana', '2026-12-29 a las 10:15', removed('⏳'), added('🔄 Ana')),
      ...commit('Luis', '2026-12-28 a las 09:00', added('⏳')),
    ];
    expect(whoStarted(log, '0427')).toEqual({ name: 'Ana', when: '2026-12-29 a las 10:15', sha: 'a1', branch: 'feature/0427-x' });
  });

  it('takes the last start of a row that was released and started again', () => {
    const log = [...commit('Bea', 'c', removed('⏳'), added('🔄')), ...commit('Ana', 'b', removed('🔄'), added('⏳')), ...commit('Ana', 'a', removed('⏳'), added('🔄'))];
    expect(whoStarted(log, '0427')).toMatchObject({ name: 'Bea', when: 'c' });
  });

  it('does not take the 🔄 of another row of the same commit', () => {
    const log = [...commit('Bea', 'b', removed('✅'), added('🧪'), added('🔄', '0428')), ...commit('Ana', 'a', removed('⏳'), added('🔄'))];
    expect(whoStarted(log, '0427')).toEqual({ name: 'Ana', when: 'a', sha: 'a1', branch: 'feature/0427-x' });
  });

  it('without a 🔄, takes the commit that finished the row', () => {
    const log = [...commit('Bea', 'b', removed('✅'), added('🧪')), ...commit('Ana', 'a', removed('⏳'), added('✅'))];
    expect(whoStarted(log, '0427')).toEqual({ name: 'Ana', when: 'a', sha: 'a1', branch: 'feature/0427-x' });
  });

  it('gives null when no commit shows it', () => {
    expect(whoStarted([], '0427')).toBeNull();
  });
});

describe('isOwnStart', () => {
  const luis = { name: 'Luis Gil', aliases: ['Luis Gil', 'Luis Gil Mora'] };
  const starter = { name: 'Luis Gil Mora', when: 'a', sha: 'a1', branch: 'feature/0427-x' };
  const inNow = (state: string, assignee: string) => roadmap([row({ id: '0427', state, assignee })], []);
  const mine = { starter, person: luis, branch: 'feature/0427-x' };

  it('is own with the same person and branch, assigned to them or to nobody', () => {
    expect(['Luis Gil', 'Luis Gil Mora', '—'].map((assignee) => isOwnStart(inNow('🔄', assignee), '0427', mine))).toEqual([true, true, true]);
  });

  it('is not own from another branch, by another person or without a recorded branch', () => {
    const others = [{ ...mine, branch: 'feature/0427-y' }, { ...mine, person: { name: 'Bea', aliases: ['Bea'] } }, { starter: { ...starter, branch: '' }, person: luis, branch: '' }, { ...mine, starter: null }, { ...mine, person: null }];
    expect(others.map((start) => isOwnStart(inNow('🔄', '—'), '0427', start))).toEqual([false, false, false, false, false]);
  });

  it('is own from the same branch with another id: renumbering renames it', () => {
    expect(isOwnStart(inNow('🔄', '—'), '0427', { ...mine, starter: { ...starter, branch: 'feature/0425-x' } })).toBe(true);
  });

  it('is not own once it is assigned to another person or finished', () => {
    expect([isOwnStart(inNow('🔄', 'Bea'), '0427', mine), isOwnStart(inNow('✅', 'Luis Gil'), '0427', mine), isOwnStart(inNow('🧪', 'Luis Gil'), '0427', mine)]).toEqual([false, false, false]);
  });
});
