import { describe, it, expect } from 'vitest';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { loadTemplates, TEMPLATE_FILES } from '../../src/review/briefs.ts';
import { AXES, HOLES, RE_REVIEW_HOLES, REVIEWER_TEXT } from '../../src/review/holes.ts';
import { repoRoot } from './kit-files.ts';

const SKILLS = join(repoRoot, 'skills');

describe('sdd review brief contra las plantillas', () => {
  it('every <…> of each template is a known hole or reviewer text', () => {
    const known = new Set([...Object.keys(HOLES), ...REVIEWER_TEXT]);
    const templates = loadTemplates(SKILLS);
    for (const [name, block] of Object.entries(templates)) {
      const unknown = (block.match(/<[^<>\n]+>/g) ?? []).filter((hole) => !known.has(hole));
      expect(unknown, name).toEqual([]);
    }
  });

  it('every [PLACEHOLDER] of the re-review block is filled', () => {
    const placeholders = loadTemplates(SKILLS)['re-review'].match(/\[[A-Z_]+\]/g) ?? [];
    expect(placeholders.filter((name) => !RE_REVIEW_HOLES.includes(name))).toEqual([]);
  });

  it('axis models match the table of The axes', () => {
    const skill = readFileSync(join(SKILLS, 'sdd-verify', 'SKILL.md'), 'utf8');
    const rows = { spec: 'Spec', code: 'Code', architecture: 'Architecture' } as const;
    for (const [axis, label] of Object.entries(rows)) {
      const row = skill.split('\n').find((line) => line.startsWith(`| ${label} |`)) ?? '';
      const [, type, model] = /`(sdd-kit:effort-\w+)` \+ `(\w+)`/.exec(row) ?? [];
      expect(`${type} + ${model}`, axis).toBe(AXES[axis as keyof typeof rows]);
    }
  });

  it('refuses a missing template before touching anything', () => {
    const empty = mkdtempSync(join(tmpdir(), 'sdd-skills-'));
    expect(() => loadTemplates(empty)).toThrow(`no encuentro la plantilla ${join(empty, TEMPLATE_FILES.spec)}`);
  });
});
