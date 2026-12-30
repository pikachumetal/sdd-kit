import { describe, it, expect } from 'vitest';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { LEGACY_HEADER } from '../../src/roadmap/columns.ts';
import { sortRoadmap } from '../../src/roadmap/sort.ts';
import { git } from '../ids/helpers.ts';
import { sddFolder, runSdd } from '../capability/helpers.ts';
import { header, separator, row } from './project.ts';

function roadmap(now: string[], next: string[], later: string[], eol = '\n'): string[] {
  return [
    '# Roadmap — salas', '', '## Now — 1.5.0 · en preparación', '', 'Perfil de control: delegate', '',
    header, separator, ...now, '',
    '## Next', '', header, separator, ...next, '',
    '## Later', '', header, separator, ...later,
  ].map((line) => (eol === '\r\n' ? `${line}\r` : line));
}

function idsIn(lines: string[], section: string): string[] {
  const start = lines.findIndex((line) => line.replace(/\r$/, '').startsWith(section));
  const after = lines.slice(start + 1);
  const end = after.findIndex((line) => line.replace(/\r$/, '').startsWith('## '));
  const body = end < 0 ? after : after.slice(0, end);
  return body.filter((line) => /^\| \d{4} /.test(line)).map((line) => line.split('|')[1]!.trim());
}

function rootWith(lines: string[], name = 'ROADMAP.md'): { root: string; file: string } {
  const sdd = sddFolder({});
  const root = dirname(dirname(sdd));
  const file = join(root, name);
  writeFileSync(file, lines.join('\n') + '\n');
  return { root, file };
}

describe('sortRoadmap', () => {
  it('recoloca una ✅ de Next a la cabeza de Now y baja la ⏳ de Now arriba de Next', () => {
    const lines = roadmap(
      [row({ id: '0301', state: '⏳' }), row({ id: '0302', state: '🔄', assignee: 'Ana' }), row({ id: '0303', state: '🔄', assignee: 'Ana' })],
      [row({ id: '0304', state: '✅' }), row({ id: '0305', state: '⏳' }), row({ id: '0306', state: '⏳' })],
      [row({ id: '0340', state: '⏳' })],
    );
    const sorted = sortRoadmap(lines);
    expect(idsIn(sorted, '## Now')).toEqual(['0304', '0302', '0303']);
    expect(idsIn(sorted, '## Next')).toEqual(['0301', '0305', '0306']);
    expect(sortRoadmap(sorted)).toEqual(sorted);
  });

  it('desempata: nativas antes que recolocadas', () => {
    const lines = roadmap(
      [row({ id: '0310', state: '✅' })],
      [row({ id: '0311', state: '✅' })],
      [],
    );
    expect(idsIn(sortRoadmap(lines), '## Now')).toEqual(['0310', '0311']);
  });

  it('agrupa personas con espacios de extremos recortados', () => {
    const lines = roadmap(
      [row({ id: '0320', state: '🔄', assignee: 'Ana' }), row({ id: '0321', state: '🔄', assignee: 'Bea' }), row({ id: '0322', state: '🔄', assignee: 'Ana ' })],
      [],
      [],
    );
    expect(idsIn(sortRoadmap(lines), '## Now')).toEqual(['0320', '0322', '0321']);
  });

  it('es idempotente', () => {
    const lines = roadmap(
      [row({ id: '0301', state: '⏳' }), row({ id: '0302', state: '🔄', assignee: 'Ana' })],
      [row({ id: '0304', state: '✅' })],
      [row({ id: '0340', state: '⏳' }), row({ id: '0341', state: '⏸️ aparcada: a la espera' })],
    );
    const once = sortRoadmap(lines);
    expect(sortRoadmap(once)).toEqual(once);
  });

  it('preserva CRLF y el resto del fichero', () => {
    const lines = roadmap(
      [row({ id: '0301', state: '⏳' }), row({ id: '0302', state: '🔄', assignee: 'Ana' })],
      [row({ id: '0304', state: '✅' })],
      [row({ id: '0340', state: '⏳' })],
      '\r\n',
    );
    const sorted = sortRoadmap(lines);
    expect(sorted[0]).toBe('# Roadmap — salas\r');
    expect(sorted).toContain('Perfil de control: delegate\r');
    expect(sorted.filter((line) => /^\| \d{4} /.test(line)).every((line) => line.endsWith('\r'))).toBe(true);
  });

  it('deja la tabla vaciada con cabecera y separador', () => {
    const lines = roadmap([], [row({ id: '0304', state: '✅' })], []);
    const sorted = sortRoadmap(lines);
    expect(idsIn(sorted, '## Next')).toEqual([]);
    const start = sorted.findIndex((line) => line.startsWith('## Next'));
    expect(sorted[start + 2]).toBe(header);
    expect(sorted[start + 3]).toBe(separator);
  });

  it('no pierde una fila movida a un Later vacío al final del fichero', () => {
    const lines = roadmap([row({ id: '0350', state: '⏸️ aparcada: luego' })], [], []);
    const sorted = sortRoadmap(lines);
    expect(idsIn(sorted, '## Later')).toEqual(['0350']);
    expect(idsIn(sorted, '## Now')).toEqual([]);
  });

  it('no agrupa por persona en Next ni ordena entre dos ⏳ de Later', () => {
    const lines = roadmap(
      [],
      [row({ id: '0330', state: '⏳', assignee: 'Ana' }), row({ id: '0331', state: '⏳' })],
      [row({ id: '0340', state: '⏳' }), row({ id: '0341', state: '⏳' })],
    );
    const sorted = sortRoadmap(lines);
    expect(idsIn(sorted, '## Next')).toEqual(['0330', '0331']);
    expect(idsIn(sorted, '## Later')).toEqual(['0340', '0341']);
  });
});

const legacySeparator = '| --- | --- | --- | --- | --- | --- |';
const legacyRow = (id: string, state: string) => `| ${id} | — | **Aviso ${id}**<br>*Avisa.*<details><summary>Brief</summary>nada</details> | ${state} | — | M |`;

function legacyRoadmap(now: string[], next: string[], later: string[] = []): string[] {
  return ['# Roadmap — salas', '', ...[now, next, later].flatMap((rows, index) => [['## Now', '## Next', '## Later'][index]!, '', LEGACY_HEADER, legacySeparator, ...rows, ''])];
}

const sortIn = (root: string) => runSdd(['roadmap', 'sort', 'ROADMAP.md', '--project-root', root]);

function signedBy(root: string, name: string): void {
  git(root, ['init', '-q', '-b', 'main']);
  git(root, ['-c', 'user.email=ana@salas.test', '-c', `user.name=${name}`, 'commit', '-q', '--allow-empty', '-m', 'x']);
}

describe('sortRoadmap y la prioridad', () => {
  const pending = (id: string, priority = '—') => row({ id, state: '⏳', priority });

  it('orders Next by priority and keeps the position within a level', () => {
    expect(idsIn(sortRoadmap(roadmap([], [pending('0950'), pending('0951', 'Minor'), pending('0952', 'Critical')], [])), '## Next')).toEqual(['0952', '0950', '0951']);
    const all = [pending('0961', 'Trivial'), pending('0962'), pending('0963', 'Major'), pending('0964', 'Blocker'), pending('0965', ''), pending('0966', 'Minor'), pending('0967', 'Critical')];
    expect(idsIn(sortRoadmap(roadmap([], all, [])), '## Next')).toEqual(['0964', '0967', '0962', '0963', '0965', '0966', '0961']);
  });

  it('leaves Next alone without priorities, and Now and Later always', () => {
    const lines = roadmap(
      [row({ id: '0970', state: '🔄', priority: 'Trivial' }), row({ id: '0971', state: '🔄', priority: 'Blocker' })],
      [pending('0972'), pending('0950')],
      [pending('0973', 'Trivial'), pending('0974', 'Blocker')],
    );
    expect(sortRoadmap(lines)).toEqual(lines);
  });

  it('orders a relocated row by its level', () => {
    const lines = roadmap([pending('0950', 'Minor'), pending('0952', 'Critical')], [pending('0951', 'Major')], []);
    expect(idsIn(sortRoadmap(lines), '## Next')).toEqual(['0952', '0951', '0950']);
  });

  it('refuses an unknown level without rewriting', async () => {
    const lines = roadmap([], [pending('0950', 'Alta')], []);
    const { root, file } = rootWith(lines);
    const before = readFileSync(file, 'utf8');
    const result = await runSdd(['roadmap', 'sort', 'ROADMAP.md', '--project-root', root]);
    expect([...result.lines, ...result.stderr].join('\n')).toContain(`sdd roadmap sort: prioridad no reconocida en la línea ${lines.indexOf(pending('0950', 'Alta')) + 1}: corre sdd roadmap check`);
    expect(result.code).toBe(1);
    expect(readFileSync(file, 'utf8')).toBe(before);
  });
});

describe('sortRoadmap y la cabecera de seis columnas', () => {
  const lines = legacyRoadmap([legacyRow('0301', '🔄 Ana'), legacyRow('0302', '🔄 Bea'), legacyRow('0303', '🔄 Ana')], []);

  it('rejects it unless it is the expected one', () => {
    expect(() => sortRoadmap(lines)).toThrow('la cabecera de «Now» no es la esperada');
    expect(idsIn(sortRoadmap(lines, LEGACY_HEADER), '## Now')).toEqual(['0301', '0303', '0302']);
  });
});

describe('sdd roadmap sort completa las columnas', () => {
  const now = [legacyRow('0944', '🔄 Luis'), legacyRow('0946', '🔄 en curso'), legacyRow('0945', '✅ → 0950'), legacyRow('0947', '🧪 validación diferida a la 1.6')];
  const next = [legacyRow('0942', '⏳'), legacyRow('0943', '⏳ Ana'), legacyRow('0950', '⏳')];
  const later = [legacyRow('0948', '⏸️ aparcada: espera al cliente')];

  it('converts, says who has pending rows and leaves a valid roadmap', async () => {
    const { root, file } = rootWith(legacyRoadmap(now, next, later));
    signedBy(root, 'Luis');
    const said = ['Ana: 1 ⏳ asignada (0943); nadie firma commits como «Ana»', 'Roadmap ordenado'];

    expect((await sortIn(root)).lines).toEqual(said);
    const converted = readFileSync(file, 'utf8');
    expect((await runSdd(['roadmap', 'check', '--path', join(root, '.docs/sdd')])).lines).toEqual(['Roadmap válido']);
    expect((await sortIn(root)).lines).toEqual(said);
    expect(readFileSync(file, 'utf8')).toBe(converted);
  });

  it('names every pending row of a person', async () => {
    const { root } = rootWith(legacyRoadmap([], [legacyRow('0943', '⏳ Ana'), legacyRow('0950', '⏳ Ana')]));
    signedBy(root, 'Ana');
    expect((await sortIn(root)).lines).toEqual(['Ana: 2 ⏳ asignadas (0943, 0950)', 'Roadmap ordenado']);
  });

  it('does not flag a name that .mailmap gives to a signer', async () => {
    const { root } = rootWith(legacyRoadmap([], [legacyRow('0943', '⏳ Ana')]));
    writeFileSync(join(root, '.mailmap'), 'Ana <ana@salas.test> Ana Ruiz <ana@salas.test>\n');
    signedBy(root, 'Ana Ruiz');
    expect((await sortIn(root)).lines).toEqual(['Ana: 1 ⏳ asignada (0943)', 'Roadmap ordenado']);
  });

  it('does not flag names without history', async () => {
    const { root } = rootWith(legacyRoadmap([], [legacyRow('0943', '⏳ Ana')]));
    expect((await sortIn(root)).lines).toEqual(['Ana: 1 ⏳ asignada (0943)', 'Roadmap ordenado']);
  });

  it.each([
    ['nine', (line: string) => line],
    ['eight', (line: string) => (line.startsWith('|') ? line.replace(/ [^|]+ \|$/, '') : line)],
  ])('refuses a name in the state of a roadmap with %s columns', async (_name, columns) => {
    const lines = roadmap([], [row({ id: '0943', state: '⏳ Ana', assignee: 'Bea' })], []).map(columns);
    const { root, file } = rootWith(lines);
    const before = readFileSync(file, 'utf8');
    const result = await sortIn(root);
    expect(result.code).toBe(1);
    expect(result.stderr.join('\n')).toContain('corre sdd roadmap check');
    expect(readFileSync(file, 'utf8')).toBe(before);
  });
});

describe('sdd roadmap sort (verbo)', () => {
  it('aborta con un estado no reconocido sin reescribir', async () => {
    const lines = roadmap([row({ id: '0301', state: 'hecho' })], [], []);
    const { root, file } = rootWith(lines);
    const before = readFileSync(file, 'utf8');
    const result = await runSdd(['roadmap', 'sort', 'ROADMAP.md', '--project-root', root]);
    expect(result.code).not.toBe(0);
    const line = lines.findIndex((l) => l.includes('hecho')) + 1;
    expect(result.stderr.join('\n')).toContain(`sdd roadmap sort: estado no reconocido en la línea ${line}: corre sdd roadmap check`);
    expect(readFileSync(file, 'utf8')).toBe(before);
  });

  it('rechaza un basename que no es ROADMAP.md', async () => {
    const lines = roadmap([row({ id: '0301', state: '⏳' })], [], []);
    const { root } = rootWith(lines, 'otro.md');
    const result = await runSdd(['roadmap', 'sort', 'otro.md', '--project-root', root]);
    expect(result.code).not.toBe(0);
    expect(result.stderr.join('\n')).toContain('ROADMAP.md');
  });

  it('aborta con una sección ausente, remitiendo a check', async () => {
    const lines = roadmap([row({ id: '0301', state: '⏳' })], [], []);
    const noLater = lines.slice(0, lines.findIndex((l) => l.startsWith('## Later')));
    const { root } = rootWith(noLater);
    const result = await runSdd(['roadmap', 'sort', 'ROADMAP.md', '--project-root', root]);
    expect(result.code).not.toBe(0);
    expect(result.stderr.join('\n')).toContain('sdd roadmap check');
  });

  it('aborta con una fila con un número de celdas malo', async () => {
    const lines = roadmap([row({ id: '0301', state: '⏳' }).replace('| M |', '| M | X |')], [], []);
    const { root } = rootWith(lines);
    const result = await runSdd(['roadmap', 'sort', 'ROADMAP.md', '--project-root', root]);
    expect(result.code).not.toBe(0);
    expect(result.stderr.join('\n')).toContain('sdd roadmap check');
  });

  it('ordena ROADMAP.md en sitio y deja check válido', async () => {
    const lines = roadmap(
      [row({ id: '0301', state: '⏳' }), row({ id: '0302', state: '🔄', assignee: 'Ana' })],
      [row({ id: '0304', state: '✅' })],
      [],
    );
    const { root, file } = rootWith(lines);
    const result = await runSdd(['roadmap', 'sort', 'ROADMAP.md', '--project-root', root]);
    expect(result.code).toBe(0);
    const written = readFileSync(file, 'utf8').split('\n');
    expect(idsIn(written, '## Now')).toEqual(['0304', '0302']);
    expect(idsIn(written, '## Next')).toEqual(['0301']);
  });
});
