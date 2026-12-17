import { describe, it, expect } from 'vitest';
import { sectionsOf } from '../../src/tasks/package.ts';

const RANGE = 'a1b2c3d..e4f5a6b';

describe('the sections of a review package', () => {
  it('keeps the three sections of sdd review package without options', () => {
    expect(sectionsOf({ cwd: '.', range: RANGE, paths: [], deleted: false })).toEqual([
      ['Commits', ['log', '--format=medium', RANGE]],
      ['Files changed', ['diff', '--stat', RANGE]],
      ['Diff', ['diff', '-U10', RANGE]],
    ]);
  });

  it('lists deleted files by name and leaves their body out of the diff', () => {
    const sections = sectionsOf({ cwd: '.', range: RANGE, paths: [], deleted: true });
    expect(sections.map(([title]) => title)).toEqual(['Commits', 'Files changed', 'Ficheros borrados', 'Diff']);
    expect(sections[2][1]).toEqual(['diff', '--name-only', '--diff-filter=D', RANGE]);
    expect(sections[3][1]).toEqual(['diff', '-U10', '--diff-filter=d', RANGE]);
  });

  it('applies the pathspecs to the stat, the deleted files and the diff, not to the commits', () => {
    const paths = ['.', ':(exclude,glob).docs/sdd/changes/**/red/**', ':(exclude,attr:linguist-generated)'];
    const sections = sectionsOf({ cwd: '.', range: RANGE, paths, deleted: true });
    expect(sections[0][1]).toEqual(['log', '--format=medium', RANGE]);
    for (const [, args] of sections.slice(1)) expect(args.slice(-4)).toEqual(['--', ...paths]);
  });
});
