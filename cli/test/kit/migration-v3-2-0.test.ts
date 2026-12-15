import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { repoRoot, sddFolder, runSdd } from '../capability/helpers.ts';
import { header, separator, row } from '../roadmap/project.ts';

const migrations = join(repoRoot, 'skills/sdd-upgrade/references/migrations');
const migration = join(migrations, 'v3.2.0.md');

function roadmap(now: string[], next: string[]): string {
  return [
    '# Roadmap — salas', '', '## Now', '', 'Perfil de control: delegate', '',
    header, separator, ...now, '',
    '## Next', '', header, separator, ...next, '',
    '## Later', '', header, separator,
  ].join('\n') + '\n';
}

function projectWith(content: string): { root: string; sdd: string; file: string } {
  const sdd = sddFolder({});
  const root = dirname(dirname(sdd));
  const file = join(root, 'ROADMAP.md');
  writeFileSync(file, content);
  return { root, sdd, file };
}

describe('migración v3.2.0', () => {
  it('prescribe sdd roadmap sort ROADMAP.md, el marcador 3.2.0 y su verificación', () => {
    expect(existsSync(migration)).toBe(true);
    const text = readFileSync(migration, 'utf8');
    expect(text).toContain('roadmap sort ROADMAP.md');
    expect(text).toContain('"version": "3.2.0"');
    expect(text).toContain('Roadmap válido');
  });

  it('baja a Next, por delante de las suyas, la ⏳ que estaba en Now', async () => {
    const { root, sdd, file } = projectWith(roadmap([row({ id: '0104', state: '⏳' }), row({ id: '0105', state: '🔄' })], [row({ id: '0110', state: '⏳' })]));
    expect((await runSdd(['roadmap', 'sort', 'ROADMAP.md', '--project-root', root])).code).toBe(0);
    const check = await runSdd(['roadmap', 'check', '--path', sdd]);
    expect(check.lines).toContain('Roadmap válido');
    const next = readFileSync(file, 'utf8').split('## Next')[1]!;
    expect(next.indexOf('| 0104 |')).toBeGreaterThanOrEqual(0);
    expect(next.indexOf('| 0104 |')).toBeLessThan(next.indexOf('| 0110 |'));
  });

  it('si sort aborta por un estado no reconocido, no toca el fichero', async () => {
    const before = roadmap([row({ id: '0104', state: 'hecho' })], []);
    const { root, file } = projectWith(before);
    expect((await runSdd(['roadmap', 'sort', 'ROADMAP.md', '--project-root', root])).code).toBe(1);
    expect(readFileSync(file, 'utf8')).toBe(before);
  });
});

describe('migración v3.0.0', () => {
  it('ordena el roadmap antes de exigir Roadmap válido', () => {
    const text = readFileSync(join(migrations, 'v3.0.0.md'), 'utf8');
    expect(text).toContain('After `sdd roadmap sort ROADMAP.md`, `sdd roadmap check --path .docs/sdd` writes `Roadmap válido`.');
  });
});
