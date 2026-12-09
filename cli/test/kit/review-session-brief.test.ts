import { describe, expect, it } from 'vitest';
import { join } from 'node:path';
import { readText } from './kit-files.ts';

const skill = (path: string) => readText(join('skills', path));

describe('the literals sdd review session shares with the skills', () => {
  it('the success line is the one closing-the-review writes in tasks.md', () => {
    expect(skill('sdd-verify/references/closing-the-review.md')).toContain('write `Revisión final:');
  });

  it('steps 1 to 3 of sdd-validate are the gate, the script and the final review', () => {
    const text = skill('sdd-validate/SKILL.md');
    expect(text).toMatch(/^1\. \*\*The closing gate\*\*/m);
    expect(text).toMatch(/^2\. \*\*The script, walked by you\*\*/m);
    expect(text).toMatch(/^3\. \*\*The final review\*\*/m);
  });

  it('step 3 of sdd-archive merges the delta with sdd capability merge', () => {
    const step3 = /^3\. [\s\S]*?(?=^4\. )/m.exec(skill('sdd-archive/SKILL.md'))?.[0] ?? '';
    expect(step3).toContain('capability merge');
  });
});
