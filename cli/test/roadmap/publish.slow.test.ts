import { describe, it, expect } from 'vitest';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { run } from '../../src/main.ts';
import { memoryIo } from '../../src/cli/io.ts';

const roadmap = '.docs/sdd/roadmap.md';
const message = 'docs(roadmap): reservar 0150 y 0151';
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

interface Repo {
  main: string;
  session: string;
  top: string;
}

function newRepo(withMergeInto = true, subdir = ''): Repo {
  const base = mkdtempSync(join(tmpdir(), 'sdd-publish-'));
  const top = join(base, 'salas');
  const main = join(top, subdir);
  mkdirSync(main, { recursive: true });
  git(top, 'init', '-q', '-b', 'develop');
  write(main, '.docs/sdd/sdd-kit.json', withMergeInto ? '{"merge":{"into":"develop"}}\n' : '{}\n');
  write(main, roadmap, '# Roadmap\n\n| id | Feature |\n| --- | --- |\n| 0149 | Salas |\n');
  git(top, 'add', '-A');
  git(top, 'commit', '-q', '-m', 'base');
  const sessionTop = join(base, 'f0150');
  git(top, 'worktree', 'add', '-q', '-b', 'feature/0150', sessionTop);
  const session = join(sessionTop, subdir);
  write(session, roadmap, '# Roadmap\n\n| id | Feature |\n| --- | --- |\n| 0149 | Salas |\n| 0150 | Filtro |\n| 0151 | Exportar |\n');
  return { main, session, top };
}

async function publish(cwd: string, ...extra: string[]) {
  const io = memoryIo();
  const code = await run(['roadmap', 'publish', '--project-root', cwd, ...extra], io);
  return { code, out: io.stdout.join('\n'), err: io.stderr.join('\n') };
}

function lastCommit(repo: string) {
  return {
    subject: git(repo, 'log', '-1', '--format=%s', 'develop'),
    files: git(repo, 'show', '--name-only', '--format=', 'develop').split('\n').filter(Boolean),
    roadmap: git(repo, 'show', `develop:${roadmap}`),
  };
}

describe('sdd roadmap publish', () => {
  it('refuses when develop changed the file since the base', async () => {
    const repo = newRepo();
    write(repo.main, roadmap, '# Roadmap\n\n| id | Feature |\n| --- | --- |\n| 0149 | Salas |\n| 0152 | Otra sesión |\n');
    git(repo.main, 'commit', '-q', '-am', 'otra reserva');
    const result = await publish(repo.session, '--message', message, roadmap);
    expect(result.code).toBe(1);
    expect(result.err).toContain('develop cambió .docs/sdd/roadmap.md desde tu base: integra develop antes de publicar');
    expect(lastCommit(repo.main).subject).toBe('otra reserva');
  });

  it('refuses a dirty target', async () => {
    const repo = newRepo();
    write(repo.main, roadmap, '# Roadmap a medio editar\n');
    const result = await publish(repo.session, '--message', message, roadmap);
    expect(result.code).toBe(1);
    expect(result.err).toContain(`destino con cambios: .docs/sdd/roadmap.md en ${repo.main}`);
    expect(lastCommit(repo.main).subject).toBe('base');
  });

  it('publishes from the checkout where develop is checked out, leaving other changes alone', async () => {
    const repo = newRepo();
    write(repo.main, roadmap, '# Roadmap\n\n| id | Feature |\n| --- | --- |\n| 0149 | Salas |\n| 0150 | Filtro |\n');
    write(repo.main, '.docs/sdd/sdd-kit.json', '{"merge":{"into":"develop"},"otra":1}\n');
    write(repo.main, '.docs/sdd/notas.md', 'staged\n');
    git(repo.main, 'add', '.docs/sdd/notas.md');
    const result = await publish(repo.main, '--message', message, roadmap);
    expect(result.code).toBe(0);
    const commit = lastCommit(repo.main);
    expect(commit.subject).toBe(message);
    expect(commit.files).toEqual([roadmap]);
    expect(commit.roadmap).toContain('| 0150 | Filtro |');
    expect(git(repo.main, 'status', '--porcelain').split('\n').map((line) => line.trim())).toEqual(['A  .docs/sdd/notas.md', 'M .docs/sdd/sdd-kit.json']);
  });
});
