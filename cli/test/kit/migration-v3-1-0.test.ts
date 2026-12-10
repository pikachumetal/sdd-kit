import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { repoRoot, sddFolder, runSdd } from '../capability/helpers.ts';
import { header, separator, row } from '../roadmap/project.ts';

const migration = join(repoRoot, 'skills/sdd-upgrade/references/migrations/v3.1.0.md');

function roadmap(now: string[], next: string[], later: string[]): string {
  return [
    '# Roadmap — salas', '', '## Now', '', 'Perfil de control: delegate', '',
    header, separator, ...now, '',
    '## Next', '', header, separator, ...next, '',
    '## Later', '', header, separator, ...later,
  ].join('\n') + '\n';
}

function projectWith(content: string): { root: string; sdd: string; file: string } {
  const sdd = sddFolder({});
  const root = dirname(dirname(sdd));
  const file = join(root, 'ROADMAP.md');
  writeFileSync(file, content);
  return { root, sdd, file };
}

describe('migración v3.1.0', () => {
  it('prescribe sdd roadmap sort ROADMAP.md antes del check', () => {
    expect(existsSync(migration)).toBe(true);
    const text = readFileSync(migration, 'utf8');
    expect(text).toContain('roadmap sort ROADMAP.md');
    expect(text).toContain('roadmap check');
  });

  it('deja válido un ROADMAP.md con una fila fuera de su sección', async () => {
    const { root, sdd } = projectWith(
      roadmap([row({ id: '0301', state: '⏳' })], [row({ id: '0302', state: '✅' })], [row({ id: '0340', state: '⏳' })]),
    );
    const sort = await runSdd(['roadmap', 'sort', 'ROADMAP.md', '--project-root', root]);
    expect(sort.code).toBe(0);
    const check = await runSdd(['roadmap', 'check', '--path', sdd]);
    expect(check.code).toBe(0);
    expect(check.lines).toContain('Roadmap válido');
  });

  it('si sort aborta por un estado no reconocido, no toca el fichero', async () => {
    const before = roadmap([row({ id: '0301', state: 'hecho' })], [], [row({ id: '0340', state: '⏳' })]);
    const { root, file } = projectWith(before);
    const sort = await runSdd(['roadmap', 'sort', 'ROADMAP.md', '--project-root', root]);
    expect(sort.code).toBe(1);
    expect(readFileSync(file, 'utf8')).toBe(before);
  });
});
