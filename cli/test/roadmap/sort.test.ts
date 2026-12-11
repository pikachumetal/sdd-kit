import { describe, it, expect } from 'vitest';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { sortRoadmap } from '../../src/roadmap/sort.ts';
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
      [row({ id: '0301', state: '⏳' }), row({ id: '0302', state: '🔄 Ana' }), row({ id: '0303', state: '🔄 Ana' })],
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
      [row({ id: '0320', state: '🔄 Ana' }), row({ id: '0321', state: '🔄 Bea' }), row({ id: '0322', state: '🔄 Ana ' })],
      [],
      [],
    );
    expect(idsIn(sortRoadmap(lines), '## Now')).toEqual(['0320', '0322', '0321']);
  });

  it('es idempotente', () => {
    const lines = roadmap(
      [row({ id: '0301', state: '⏳' }), row({ id: '0302', state: '🔄 Ana' })],
      [row({ id: '0304', state: '✅' })],
      [row({ id: '0340', state: '⏳' }), row({ id: '0341', state: '⏸️ aparcada: a la espera' })],
    );
    const once = sortRoadmap(lines);
    expect(sortRoadmap(once)).toEqual(once);
  });

  it('preserva CRLF y el resto del fichero', () => {
    const lines = roadmap(
      [row({ id: '0301', state: '⏳' }), row({ id: '0302', state: '🔄 Ana' })],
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
      [row({ id: '0330', state: '⏳ Ana' }), row({ id: '0331', state: '⏳' })],
      [row({ id: '0340', state: '⏳' }), row({ id: '0341', state: '⏳' })],
    );
    const sorted = sortRoadmap(lines);
    expect(idsIn(sorted, '## Next')).toEqual(['0330', '0331']);
    expect(idsIn(sorted, '## Later')).toEqual(['0340', '0341']);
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
      [row({ id: '0301', state: '⏳' }), row({ id: '0302', state: '🔄 Ana' })],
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
