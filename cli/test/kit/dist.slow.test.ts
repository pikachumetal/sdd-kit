import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { buildInto } from '../../../build/dist.ts';
import { run } from './process.ts';
import { tempDirs, writeTree } from './temp-tree.ts';

const tempDir = tempDirs();

function git(cwd: string, args: string[]): void {
  const result = run('git', ['-C', cwd, '-c', 'user.name=test', '-c', 'user.email=test@example.com', ...args]);
  if (result.code !== 0) throw new Error(`git ${args.join(' ')}: ${result.output}`);
}

function toyRepo(): string {
  const root = tempDir('dist-repo-');
  git(root, ['init', '-q', '-b', 'main']);
  writeTree(root, { '.gitignore': 'node_modules/\n', 'skills/a/SKILL.md': '# a\n', 'tests/t.md': '# t\n' });
  git(root, ['add', '-A']);
  git(root, ['commit', '-q', '-m', 'base']);
  writeTree(root, { 'skills/a/new.md': '# nuevo\n', 'skills/a/node_modules/x.js': 'x\n' });
  return root;
}

describe('build de dist/ con git', () => {
  it('leaves dist untouched when the build fails', async () => {
    const root = toyRepo();
    writeTree(root, { 'skills/a/SKILL.md': 'x <!-- kit: a -->\n', 'dist/skills/a/SKILL.md': 'previo\n' });
    await expect(buildInto(root, join(root, 'dist'))).rejects.toThrow('skills/a/SKILL.md:1: marca mal puesta');
    expect(readFileSync(join(root, 'dist/skills/a/SKILL.md'), 'utf8')).toBe('previo\n');
  });
});
