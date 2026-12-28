import { beforeEach, describe, expect, it } from 'vitest';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { gitSync } from '../../src/git/git.ts';
import { commitsOf } from '../../src/session/branches.ts';
import { measure, newWorktree, type Worktree } from './helpers.ts';

const branch = 'feature/0001';
const beforeMerges = { time: '2020-01-01T10:00:00.000Z', tokens: 100 };
const afterMerges = { time: '2099-01-01T10:00:00.000Z', tokens: 1000 };

let worktree: Worktree;

function git(...args: string[]): void {
  const identity = ['-c', 'user.name=Fixture', '-c', 'user.email=fixture@example.com', '-c', 'commit.gpgsign=false'];
  if (gitSync(worktree.path, [...identity, ...args]) === null) throw new Error(`git ${args.join(' ')}`);
}

const commit = (subject: string): void => git('commit', '-q', '--allow-empty', '-m', subject);

function mergeIntoDevelop(): void {
  git('checkout', '-q', 'develop');
  git('merge', '-q', '--no-ff', '--no-edit', branch);
  git('checkout', '-q', branch);
}

function writeReplies(): void {
  const replies = [beforeMerges, afterMerges].map(({ time, tokens }, index) => {
    const usage = { input_tokens: 0, cache_read_input_tokens: tokens, output_tokens: 0 };
    const message = { model: 'claude-sonnet-5', id: `m${index}`, role: 'assistant', content: [{ type: 'text', text: 'ok' }], usage };
    return JSON.stringify({ type: 'assistant', uuid: `r${index}`, timestamp: time, gitBranch: branch, message });
  });
  writeFileSync(join(worktree.folder, 's1.jsonl'), replies.join('\n'));
}

async function threadTokens(): Promise<number> {
  const { output } = await measure(worktree, ['--branch', branch, '--json']);
  return JSON.parse(output).thread.tokens;
}

beforeEach(() => {
  worktree = newWorktree([], null);
  mkdirSync(join(worktree.path, '.docs/sdd'), { recursive: true });
  writeFileSync(join(worktree.path, '.docs/sdd/sdd-kit.json'), JSON.stringify({ merge: { into: 'develop', noFf: true } }));
  writeReplies();
  git('init', '-q', '-b', 'develop');
  commit('base');
  git('checkout', '-q', '-b', branch);
  commit('reserva del id');
  mergeIntoDevelop();
  commit('trabajo');
});

describe('final de una rama cuya reserva del id entró con un merge', () => {
  it('con commits posteriores sin fusionar, mide hasta la última respuesta', async () => {
    expect(await threadTokens()).toBe(beforeMerges.tokens + afterMerges.tokens);
  });

  it('con commits posteriores sin fusionar, ningún commit es el de cierre', () => {
    expect(commitsOf(worktree.path, branch, 'develop').map(({ closing }) => closing)).toEqual([false]);
  });

  it('con el trabajo posterior traído de una subrama con un merge, mide hasta la última respuesta', async () => {
    git('checkout', '-q', '-b', 'subrama');
    commit('trabajo de la subrama');
    git('checkout', '-q', branch);
    git('reset', '-q', '--hard', 'HEAD~1');
    git('merge', '-q', '--no-ff', '--no-edit', 'subrama');
    expect(await threadTokens()).toBe(beforeMerges.tokens + afterMerges.tokens);
  });

  it('ya fusionada, mide hasta esa fusión', async () => {
    mergeIntoDevelop();
    expect(await threadTokens()).toBe(beforeMerges.tokens);
  });

  it('un merge de sincronización posterior a la fusión no la reabre', async () => {
    mergeIntoDevelop();
    git('merge', '-q', '--no-ff', '--no-edit', 'develop');
    expect(await threadTokens()).toBe(beforeMerges.tokens);
  });
});
