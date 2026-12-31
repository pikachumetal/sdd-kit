import { describe, it, expect } from 'vitest';
import { runSdd, sddFolder } from '../capability/helpers.ts';
import { readText } from './kit-files.ts';

const FENCED_MARKDOWN = /^( *)```markdown\r?\n([\s\S]*?)^\1```/m;
const SEPARATOR = /^\|( --- \|)+$/;

function shapeBlock(): string[] {
  const [, indent = '', body = ''] = FENCED_MARKDOWN.exec(readText('dist/skills/sdd-upgrade/references/migrations/v2.3.0.md')) ?? [];
  return body.trimEnd().split(/\r?\n/).map((line) => line.slice(indent.length));
}

function filled(lines: string[]): string[] {
  return lines.map((line) => line
    .replace('## Release <versión>', '## Release 1.3')
    .replace('### v<versión> — <AAAA-MM-DD>', '### v1.2.0 — 2026-09-20'));
}

function check(lines: string[]) {
  return runSdd(['roadmap', 'check', '--path', sddFolder({ 'roadmap.md': `${lines.join('\n')}\n` })]);
}

describe('migración v2.3.0: la forma del roadmap', () => {
  it('el paso 1 lleva las secciones y las cabeceras de la forma, en su orden', () => {
    const lines = shapeBlock();
    const outline = lines.filter((line, index) => line.startsWith('## ') || SEPARATOR.test(lines[index + 1] ?? ''));
    expect(outline).toEqual([
      '## Próximo', '| # | Ítem | Estado |',
      '## Release <versión>', '| id | Feature | Origen | Ficheros que toca | Estado |',
      '## Backlog', '| # | Ítem | Origen |',
      '## Deuda técnica', '| Ítem | Impacto | Destino |',
      '## Patches', '| Fecha | Id | Descripción |',
      '## Releases cerradas',
    ]);
  });

  it('la forma, con una versión y una fecha, pasa sdd roadmap check', async () => {
    const result = await check(filled(shapeBlock()));
    expect(result.lines).toEqual(['Roadmap válido']);
    expect(result.code).toBe(0);
  });

  it('la forma sin ninguna release cerrada también es válida', async () => {
    const result = await check(filled(shapeBlock()).filter((line) => !line.startsWith('### ')));
    expect(result.lines).toEqual(['Roadmap válido']);
    expect(result.code).toBe(0);
  });
});
