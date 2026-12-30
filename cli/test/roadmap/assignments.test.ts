import { describe, it, expect } from 'vitest';
import { assignmentLines } from '../../src/roadmap/assignments.ts';
import { header, row, separator } from './project.ts';

const lines = ['## Next', '', header, separator, row({ id: '0943', assignee: 'Ana' }), row({ id: '0950', assignee: 'Ana' }), row({ id: '0951', assignee: 'Luis' }), row({ id: '0952' }), row({ id: '0953', state: '🔄', assignee: 'Luis' })];

describe('assignmentLines', () => {
  it('counts the pending rows of each person and flags who signs no commit', () => {
    expect(assignmentLines(lines, new Set(['Luis']))).toEqual(['Ana: 2 ⏳ asignadas (0943, 0950); nadie firma commits como «Ana»', 'Luis: 1 ⏳ asignada (0951)']);
  });

  it('does not flag names without history', () => {
    expect(assignmentLines(lines, new Set())).toEqual(['Ana: 2 ⏳ asignadas (0943, 0950)', 'Luis: 1 ⏳ asignada (0951)']);
  });
});
