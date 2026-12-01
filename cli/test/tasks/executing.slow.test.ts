import { describe, it, expect } from 'vitest';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { commitAll, emptyRepo, sdd, sddWithEnv, write } from './harness.ts';

const plan = 'plan.md';
const twoTasks = '# Plan\n\n## Task 1: First thing\n\nDo the first thing.\n\n## Task 2: Second thing\n\nDo the second thing.\n';

function repoWithPlan(): { repo: string; base: string; ledger: string } {
  const repo = emptyRepo();
  write(join(repo, plan), twoTasks);
  write(join(repo, 'tasks.md'), '# Tasks\n');
  const base = commitAll(repo, 'fixture');
  write(join(repo, 'task.txt'), 'x\n');
  commitAll(repo, 'task');
  return { repo, base, ledger: join(repo, '.temp', 'sdd', 'plan', 'progress.md') };
}

describe('sdd task start / done (test-executing-plans-scripts.sh)', () => {
  it.runIf(process.platform === 'win32')('task done runs a .cmd file with an argument that has spaces', () => {
    const { repo, base, ledger } = repoWithPlan();
    const script = join(repo, 'echo arg.cmd');
    writeFileSync(script, '@echo off\r\necho got:%~1\r\n');
    const result = sdd(repo, 'task', 'done', plan, '1', base, '--', script, 'a b');
    expect(result.code).toBe(0);
    expect(result.out).toContain('got:a b');
    expect(readFileSync(ledger, 'utf8')).toMatch(/^Task 1: complete \(.*, tests: .*echo arg\.cmd'? 'a b' → got:a b\)$/m);
  });
});

describe('sdd task done command resolution and arguments', () => {
  function pathWith(dir: string): NodeJS.ProcessEnv {
    return { ...process.env, PATH: `${dir}${process.platform === 'win32' ? ';' : ':'}${process.env.PATH}` };
  }

  it.runIf(process.platform === 'win32')('prefers tool.cmd over an extensionless shim next to it', () => {
    const { repo, base, ledger } = repoWithPlan();
    const bin = join(repo, 'bin');
    write(join(bin, 'tool'), '#!/bin/sh\necho shim\n');
    write(join(bin, 'tool.cmd'), '@echo off\r\necho cmd:%~1\r\n');
    const result = sddWithEnv(repo, pathWith(bin), ['task', 'done', plan, '1', base, '--', 'tool', 'x']);
    expect(result.code).toBe(0);
    expect(readFileSync(ledger, 'utf8')).toContain('→ cmd:x)');
  });

  it.runIf(process.platform === 'win32')('runs a relative path with backslashes', () => {
    const { repo, base, ledger } = repoWithPlan();
    write(join(repo, 'sub', 'tool.cmd'), '@echo off\r\necho rel:%~1\r\n');
    const result = sdd(repo, 'task', 'done', plan, '1', base, '--', '.\\sub\\tool.cmd', 'x');
    expect(result.code).toBe(0);
    expect(readFileSync(ledger, 'utf8')).toContain('→ rel:x)');
  });
});
