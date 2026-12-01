import { describe, it, expect } from 'vitest';
import { rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { commitAll, emptyRepo, git, write } from '../tasks/harness.ts';
import { runSdd, sddFolder } from '../capability/helpers.ts';

const words = (count: number): string => Array(count).fill('w').join(' ');

const TABLE = [
  '## Documentos de anclaje',
  '',
  'Desde `v1.3.0` hasta la 1.4.0.',
  '',
  '| Documento | Antes | Después | Diferencia |',
  '| --- | --- | --- | --- |',
  '| `.docs/sdd/capabilities/avisos.md` | 0 | 300 | +300 |',
  '| `.docs/sdd/capabilities/salas.md` | 1200 | 1470 | +270 |',
  '| `.docs/sdd/steering/debt.md` | 500 | 0 | -500 |',
  '| `PRODUCT.md` | 800 | 845 | +45 |',
  '| **Total** | 2500 | 2615 | +115 |',
];

const NO_PREVIOUS = [
  '## Documentos de anclaje',
  '',
  'Sin release anterior: ningún tag v* antes de la 1.4.0.',
  '',
  '| Documento | Antes | Después | Diferencia |',
  '| --- | --- | --- | --- |',
  '| `.docs/sdd/capabilities/salas.md` | — | 1770 | — |',
  '| `PRODUCT.md` | — | 845 | — |',
  '| **Total** | — | 2615 | — |',
];

function twoReleases(repo: string, project = repo, tagged: Record<string, string> = {}): void {
  Object.entries(tagged).forEach(([path, text]) => write(join(project, path), text));
  write(join(project, 'PRODUCT.md'), words(800));
  write(join(project, '.docs/sdd/capabilities/salas.md'), words(1200));
  write(join(project, '.docs/sdd/steering/debt.md'), words(500));
  commitAll(repo, 'release 1.3.0');
  git(repo, 'tag', 'v1.3.0');
  write(join(project, 'PRODUCT.md'), words(845));
  write(join(project, '.docs/sdd/capabilities/salas.md'), words(1470));
  write(join(project, '.docs/sdd/capabilities/avisos.md'), words(300));
  rmSync(join(project, '.docs/sdd/steering/debt.md'));
  write(join(project, '.docs/sdd/capabilities/old/x.md'), words(90));
}

function anchorWords(project: string, ...extra: string[]) {
  return runSdd(['anchor', 'words', '--path', join(project, '.docs/sdd'), '--version', '1.4.0', ...extra]);
}

describe('sdd anchor words', () => {
  it('compares the anchor documents with the previous release', async () => {
    const repo = emptyRepo();
    twoReleases(repo);
    const result = await anchorWords(repo);
    expect(result.code).toBe(0);
    expect(result.lines).toEqual(TABLE);
  });

  it('reads a project in a subfolder of the repo', async () => {
    const repo = emptyRepo();
    write(join(repo, 'README.md'), 'raíz');
    const project = join(repo, 'apps/salas');
    twoReleases(repo, project);
    const result = await anchorWords(project);
    expect(result.lines).toEqual(TABLE);
  });

  it('skips the release tag and rc tags', async () => {
    const repo = emptyRepo();
    twoReleases(repo);
    commitAll(repo, 'rc');
    git(repo, 'tag', 'v1.4.0-rc1');
    write(join(repo, 'ROADMAP.md'), '');
    commitAll(repo, 'release 1.4.0');
    git(repo, 'tag', 'v1.4.0');
    const result = await anchorWords(repo);
    expect(result.lines[2]).toBe('Desde `v1.3.0` hasta la 1.4.0.');
  });

  it('says there is no previous release', async () => {
    const repo = emptyRepo();
    write(join(repo, 'PRODUCT.md'), words(845));
    write(join(repo, '.docs/sdd/capabilities/salas.md'), words(1770));
    commitAll(repo, 'sin tag');
    expect((await anchorWords(repo)).lines).toEqual(NO_PREVIOUS);
  });

  it('says there is no previous release outside git', async () => {
    const outside = sddFolder({ 'capabilities/salas.md': words(1770) });
    writeFileSync(join(outside, '..', '..', 'PRODUCT.md'), words(845));
    const result = await runSdd(['anchor', 'words', '--path', outside, '--version', '1.4.0']);
    expect(result.code).toBe(0);
    expect(result.lines).toEqual(NO_PREVIOUS);
  });

  it('says there are no anchor documents', async () => {
    const result = await runSdd(['anchor', 'words', '--path', sddFolder({ 'otros/nota.md': 'x' }), '--version', '1.4.0']);
    expect(result.code).toBe(0);
    expect(result.lines).toEqual(['Sin documentos de anclaje']);
  });

  it('writes json', async () => {
    const repo = emptyRepo();
    twoReleases(repo);
    const result = await anchorWords(repo, '--json');
    const report = JSON.parse(result.lines.join('\n'));
    expect(report.from).toBe('v1.3.0');
    expect(report.documents[0]).toEqual({ path: '.docs/sdd/capabilities/avisos.md', before: 0, after: 300 });

    const untagged = emptyRepo();
    write(join(untagged, 'PRODUCT.md'), words(10));
    commitAll(untagged, 'sin tag');
    const bare = JSON.parse((await anchorWords(untagged, '--json')).lines.join('\n'));
    expect(bare.from).toBeNull();
    expect(bare.documents[0]).toEqual({ path: 'PRODUCT.md', before: null, after: 10 });
  });

  it('rejects a malformed version', async () => {
    const sdd = sddFolder({});
    for (const version of [[], ['--version', '1.x'], ['--version', 'v1.4.0']]) {
      const result = await runSdd(['anchor', 'words', '--path', sdd, ...version]);
      expect(result.code).toBe(2);
      expect(result.stderr.join('\n')).toContain('--version debe ser X.Y.Z');
    }
  });

  it('accepts --project-root', async () => {
    const repo = emptyRepo();
    twoReleases(repo);
    const byRoot = await runSdd(['anchor', 'words', '--project-root', repo, '--version', '1.4.0']);
    expect(byRoot.lines).toEqual(TABLE);
    const both = await runSdd(['anchor', 'words', '--project-root', repo, '--path', join(repo, '.docs/sdd'), '--version', '1.4.0']);
    expect(both.code).toBe(2);
    expect(both.stderr.join('\n')).toContain('--path y --project-root no van juntas');
  });

  it('orders by code units', async () => {
    const repo = emptyRepo();
    twoReleases(repo);
    const { lines } = await anchorWords(repo);
    expect(lines.findIndex((line) => line.startsWith('| `.docs/'))).toBeLessThan(lines.findIndex((line) => line.startsWith('| `PRODUCT.md`')));
  });

  it('keeps an empty anchor document', async () => {
    const repo = emptyRepo();
    twoReleases(repo, repo, { 'ROADMAP.md': '' });
    expect((await anchorWords(repo)).lines).toContain('| `ROADMAP.md` | 0 | 0 | 0 |');
  });

  it('counts only markdown capabilities', async () => {
    const repo = emptyRepo();
    twoReleases(repo);
    write(join(repo, '.docs/sdd/capabilities/notas.txt'), words(50));
    expect((await anchorWords(repo)).lines.some((line) => line.includes('notas.txt'))).toBe(false);
  });

  it('counts CRLF like LF', async () => {
    const repo = emptyRepo();
    twoReleases(repo);
    write(join(repo, 'PRODUCT.md'), Array(845).fill('w').join('\r\n'));
    expect((await anchorWords(repo)).lines).toContain('| `PRODUCT.md` | 800 | 845 | +45 |');
  });
});
