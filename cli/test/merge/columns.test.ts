import { describe, it, expect } from 'vitest';
import { mergeCompleted, mixesColumns } from '../../src/merge/columns.ts';
import { LEGACY_HEADER, completeRoadmap } from '../../src/roadmap/columns.ts';
import { row } from '../roadmap/project.ts';

const legacyRow = (id: string, state: string) => row({ id, state }).replace(/ \| — \| — \|$/, ' |');
const six = (...rows: string[]) => ['## Now', '', LEGACY_HEADER, '| --- | --- | --- | --- | --- | --- |', ...rows, ''].join('\n');
const eight = (...rows: string[]) => completeRoadmap(six(...rows).split('\n')).join('\n');

const base = six(legacyRow('0901', '🔄 Ana'), legacyRow('0902', '🔄 Bea'));
const closed = eight(legacyRow('0901', '✅ Ana'), legacyRow('0902', '🔄 Bea'));
const migrated = eight(legacyRow('0901', '🔄 Ana'), legacyRow('0902', '🔄 Bea'));

describe('mixesColumns', () => {
  it.each([
    ['one side with eight', { ours: closed, base, theirs: base }, true],
    ['both sides with eight over a base of six', { ours: closed, base, theirs: migrated }, true],
    ['the three with eight', { ours: closed, base: migrated, theirs: migrated }, false],
    ['the three with six', { ours: base, base, theirs: base }, false],
  ])('%s', (_name, versions, expected) => {
    expect(mixesColumns(versions)).toBe(expected);
  });
});

describe('mergeCompleted', () => {
  it('joins the closing of a branch that sort already converted', async () => {
    expect(await mergeCompleted({ ours: closed, base, theirs: migrated })).toBe(closed);
  });
});
