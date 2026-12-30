import { describe, it, expect } from 'vitest';
import { headerOf, mergeCompleted, mixesColumns } from '../../src/merge/columns.ts';
import { HEADER, LEGACY_HEADER, PEOPLE_HEADER, completeRoadmap } from '../../src/roadmap/columns.ts';
import { row } from '../roadmap/project.ts';

const legacyRow = (id: string, state: string) => row({ id, state }).replace(/ \| — \| — \| — \|$/, ' |');
const six = (...rows: string[]) => ['## Now', '', LEGACY_HEADER, '| --- | --- | --- | --- | --- | --- |', ...rows, ''].join('\n');
const eight = (...rows: string[]) => ['## Now', '', PEOPLE_HEADER, '| --- | --- | --- | --- | --- | --- | --- | --- |', ...rows, ''].join('\n');
const nine = (...rows: string[]) => completeRoadmap(six(...rows).split('\n')).join('\n');

const base = six(legacyRow('0901', '🔄 Ana'), legacyRow('0902', '🔄 Bea'));
const closed = nine(legacyRow('0901', '✅ Ana'), legacyRow('0902', '🔄 Bea'));
const migrated = nine(legacyRow('0901', '🔄 Ana'), legacyRow('0902', '🔄 Bea'));

const peopleRow = (id: string, assignee: string) => row({ id, state: '🔄', assignee }).replace(/ — \|$/, '');
const people = eight(peopleRow('0901', 'Ana'), peopleRow('0902', 'Bea'));

describe('headerOf', () => {
  it.each([[base, LEGACY_HEADER], [people, PEOPLE_HEADER], [closed, HEADER], ['# Roadmap', LEGACY_HEADER]])('names the header of the text', (text, header) => {
    expect(headerOf(text)).toBe(header);
  });
});

describe('mixesColumns', () => {
  it.each([
    ['one side with nine', { ours: closed, base, theirs: base }, true],
    ['both sides with nine over a base of six', { ours: closed, base, theirs: migrated }, true],
    ['one side with nine over eight', { ours: closed, base: people, theirs: people }, true],
    ['one side with eight over six', { ours: people, base, theirs: base }, true],
    ['the three with nine', { ours: closed, base: migrated, theirs: migrated }, false],
    ['the three with eight', { ours: people, base: people, theirs: people }, false],
    ['the three with six', { ours: base, base, theirs: base }, false],
  ])('%s', (_name, versions, expected) => {
    expect(mixesColumns(versions)).toBe(expected);
  });
});

describe('mergeCompleted', () => {
  it('joins the closing of a branch that sort already converted', async () => {
    expect(await mergeCompleted({ ours: closed, base, theirs: migrated })).toBe(closed);
  });

  it('joins it with a base of eight that gains a row', async () => {
    const added = eight(peopleRow('0901', 'Ana'), peopleRow('0902', 'Bea'), '', peopleRow('0953', '—'));
    const joined = await mergeCompleted({ ours: closed, base: people, theirs: added });
    expect(joined).toContain(closed.split('\n').slice(0, 6).join('\n'));
    expect(joined).toContain('| 0953 |');
    expect(joined).not.toContain('<<<<<<<');
  });
});
