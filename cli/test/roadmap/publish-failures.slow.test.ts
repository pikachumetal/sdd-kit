import { describe, it, expect } from 'vitest';
import { spawnSync } from 'node:child_process';
import { chmodSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { run } from '../../src/main.ts';
import { memoryIo } from '../../src/cli/io.ts';

const roadmap = '.docs/sdd/roadmap.md';
const message = 'docs(roadmap): reservar 0150 y 0151';
const baseRoadmap = '# Roadmap\n\n| id | Feature |\n| --- | --- |\n| 0149 | Salas |\n';
const cleanEnv = Object.fromEntries(Object.entries(process.env).filter(([key]) => !key.startsWith('GIT_')));

function git(cwd: string, ...args: string[]): string {
  const result = spawnSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@t', ...args], { cwd, env: cleanEnv, encoding: 'utf8' });
  if (result.status !== 0) throw new Error(`git ${args.join(' ')}: ${result.stderr}`);
  return result.stdout.trim();
}

function write(root: string, path: string, content: string): void {
  mkdirSync(dirname(join(root, path)), { recursive: true });
  writeFileSync(join(root, path), content);
}

// En Linux git ignora un hook sin bit de ejecución, y el commit no fallaría (patch 0245).
function failingPreCommit(root: string): void {
  write(root, '.git/hooks/pre-commit', '#!/bin/sh\nexit 1\n');
  chmodSync(join(root, '.git/hooks/pre-commit'), 0o755);
}

function newRepo() {
  const base = mkdtempSync(join(tmpdir(), 'sdd-publish-fail-'));
  const main = join(base, 'salas');
  mkdirSync(main);
  git(main, 'init', '-q', '-b', 'develop');
  write(main, '.docs/sdd/sdd-kit.json', '{"merge":{"into":"develop"}}\n');
  write(main, roadmap, baseRoadmap);
  git(main, 'add', '-A');
  git(main, 'commit', '-q', '-m', 'base');
  const session = join(base, 'f0150');
  git(main, 'worktree', 'add', '-q', '-b', 'feature/0150', session);
  write(session, roadmap, `${baseRoadmap}| 0150 | Filtro |\n`);
  return { main, session };
}

function roadmapOf(root: string): string {
  return readFileSync(join(root, roadmap), 'utf8').replaceAll('\r\n', '\n');
}

async function publish(cwd: string, ...extra: string[]) {
  const io = memoryIo();
  const code = await run(['roadmap', 'publish', '--project-root', cwd, '--message', message, ...extra], io);
  return { code, err: io.stderr.join('\n') };
}

describe('sdd roadmap publish failures', () => {
  it('rolls back the target when the commit fails', async () => {
    const repo = newRepo();
    failingPreCommit(repo.main);
    const result = await publish(repo.session, roadmap);
    expect(result.code).toBe(1);
    expect(git(repo.main, 'status', '--porcelain')).toBe('');
    expect(roadmapOf(repo.main)).toBe(baseRoadmap);
    expect(git(repo.main, 'log', '-1', '--format=%s', 'develop')).toBe('base');
  });

  it('keeps the edit when the commit fails in the checkout where develop is checked out', async () => {
    const repo = newRepo();
    const edited = `${baseRoadmap}| 0150 | Filtro |\n`;
    write(repo.main, roadmap, edited);
    failingPreCommit(repo.main);
    const result = await publish(repo.main, roadmap);
    expect(result.code).toBe(1);
    expect(result.err).toContain('git commit falló');
    expect(roadmapOf(repo.main)).toBe(edited);
    expect(git(repo.main, 'status', '--porcelain')).toBe(`M ${roadmap}`);
    expect(git(repo.main, 'log', '-1', '--format=%s', 'develop')).toBe('base');
  });
});
