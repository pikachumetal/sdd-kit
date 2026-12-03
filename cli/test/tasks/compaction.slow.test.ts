import { describe, it, expect } from 'vitest';
import { existsSync, mkdirSync, readFileSync, utimesSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { commitAll, emptyRepo, sddWithEnv, write } from './harness.ts';

const SESSION = '44444444-4444-4444-8444-444444444444';
const FIXTURE = readFileSync(new URL('../fixtures/compaction/compacted.jsonl', import.meta.url), 'utf8').split(/\r?\n/).filter(Boolean);
const PLAN = '# Plan\n\n## Task 1: uno\n\nhacer\n\n## Task 2: dos\n\nhacer\n\n## Task 3: tres\n\nhacer\n';

function compactedRepo(options: { tasksMd?: boolean } = {}) {
  const repo = emptyRepo();
  write(join(repo, 'plan.md'), PLAN);
  if (options.tasksMd ?? true) write(join(repo, 'tasks.md'), '# Tasks\n');
  const base = commitAll(repo, 'apertura');
  const home = join(dirname(repo), 'home');
  const config = join(dirname(repo), 'config');
  const env = { CLAUDE_CODE_SESSION_ID: SESSION, CLAUDE_CONFIG_DIR: config, HOME: home, USERPROFILE: home };
  const workspace = sddWithEnv(repo, env, ['workspace', 'plan.md']).out.trim();
  const past = Date.now() / 1000 - 3600;
  utimesSync(join(workspace, 'plan-path'), past, past);
  writeFileSync(join(workspace, 'progress.md'), '# SDD ledger — plan: plan.md\nTask 1: complete (x)\n');
  const boundary = { ...JSON.parse(FIXTURE[1]), timestamp: new Date().toISOString() };
  mkdirSync(join(config, 'projects', 'proj'), { recursive: true });
  writeFileSync(join(config, 'projects', 'proj', `${SESSION}.jsonl`), `${JSON.stringify(boundary)}\n`);
  return { repo, env, workspace, base };
}

describe('sdd task start y task done tras una compactación', () => {
  it('task start exits 3 without writing the brief', () => {
    const { repo, env, workspace } = compactedRepo();
    const result = sddWithEnv(repo, env, ['task', 'start', 'plan.md', '2']);
    expect(result.code).toBe(3);
    expect(result.err).toContain('compactación: la sesión se compactó y quedan 2 tasks');
    expect(existsSync(join(workspace, 'task-2-brief.md'))).toBe(false);
  });

  it('task done exits 3 without running the command', () => {
    const { repo, env, base } = compactedRepo();
    const result = sddWithEnv(repo, env, ['task', 'done', 'plan.md', '2', base, '--', process.execPath, '-e', "require('fs').writeFileSync('ran','')"]);
    expect(result.code).toBe(3);
    expect(result.err).toContain('Antes, vuelve a lanzar este sdd task done para cerrar la Task 2.');
    expect(existsSync(join(repo, 'ran'))).toBe(false);
  });

  it('task start exits 3 before the tasks.md check', () => {
    const { repo, env } = compactedRepo({ tasksMd: false });
    const result = sddWithEnv(repo, env, ['task', 'start', 'plan.md', '2']);
    expect(result.code).toBe(3);
    expect(result.err).not.toContain('no tasks.md');
  });
});
