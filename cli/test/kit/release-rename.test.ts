import { existsSync, readFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { describe, expect, it } from 'vitest';
import { filesUnder, frontmatter, isMigration, readText, repoRoot } from './kit-files.ts';

// Patch 0439: el nombre viejo solo sobrevive en la historia y en las migraciones que lo sustituyen en los proyectos.
// La evidencia de tests/*.md es historia y conserva su nombre de fichero (tests/sdd-end-release-red.md): por eso el lookahead.
const OLD = 'sdd-end-release';
const OLD_NAME = /sdd-end-release(?![-\w])/;
const LIVE_DIRS = ['skills', 'includes', 'cli/src', 'tests/batteries', '.claude-plugin', '.docs/sdd/capabilities', '.docs/sdd/steering', '.docs/workflow'];
const LIVE_FILES = ['README.md', 'PRODUCT.md', 'upstream.json', 'CLAUDE.md'];

const toRepo = (path: string) => relative(repoRoot, path).split(sep).join('/');

function liveMentions(): string[] {
  const files = LIVE_DIRS.flatMap((dir) => filesUnder(join(repoRoot, dir), (path) => !isMigration(path)))
    .concat(LIVE_FILES.map((file) => join(repoRoot, file)));
  return files.filter((path) => OLD_NAME.test(readFileSync(path, 'utf8'))).map(toRepo);
}

describe('sdd-end-release pasa a sdd-release (patch 0439)', () => {
  it('la skill vive en skills/sdd-release con su name, y la vieja no existe', () => {
    expect(existsSync(join(repoRoot, 'skills', OLD))).toBe(false);
    expect(frontmatter(readText('skills/sdd-release/SKILL.md')).name).toBe('sdd-release');
  });

  it('ningún fichero vivo del kit nombra la skill vieja', () => {
    expect(liveMentions()).toEqual([]);
  });

  it('la migración v3.3.0 sustituye el nombre viejo en los docs vivos del proyecto', () => {
    const text = readText('skills/sdd-upgrade/references/migrations/v3.3.0.md');
    expect(text).toContain(`\`${OLD}\``);
    expect(text).toContain('`sdd-release`');
    expect(text).toContain('"version": "3.3.0"');
  });
});
