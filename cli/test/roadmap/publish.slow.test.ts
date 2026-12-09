import { describe, it, expect } from 'vitest';
import { spawnSync } from 'node:child_process';
import { chmodSync, mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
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

function addOrigin(repo: Repo): string {
  const origin = join(dirname(repo.top), 'origin.git');
  git(dirname(repo.top), 'init', '-q', '--bare', '-b', 'develop', origin);
  git(repo.top, 'remote', 'add', 'origin', origin);
  git(repo.top, 'push', '-q', '-u', 'origin', 'develop');
  return origin;
}

function advanceOrigin(origin: string, branch = 'develop'): void {
  const other = join(dirname(origin), 'otro');
  git(dirname(origin), 'clone', '-q', '-b', 'develop', origin, other);
  write(other, 'otro.txt', 'x\n');
  git(other, 'add', '-A');
  git(other, 'commit', '-q', '-m', 'otro avanza');
  git(other, 'push', '-q', 'origin', `HEAD:refs/heads/${branch}`);
}

// Sin el bit de ejecución, git ignora el hook en Linux y macOS.
function preReceive(origin: string, script: string): void {
  write(origin, 'hooks/pre-receive', `#!/bin/sh\n${script}`);
  chmodSync(join(origin, 'hooks/pre-receive'), 0o755);
}

// El primer push encuentra el remoto movido: el hook avanza develop a la rama side y rechaza.
const MOVE_ONCE = 'if [ ! -f moved ]; then touch moved; unset GIT_QUARANTINE_PATH; git update-ref refs/heads/develop refs/heads/side; exit 1; fi\n';

describe('sdd roadmap publish with a remote', () => {
  it('commits on top of origin/develop and pushes it when the remote is ahead', async () => {
    const repo = newRepo();
    const origin = addOrigin(repo);
    advanceOrigin(origin);
    const result = await publish(repo.session, '--message', message, roadmap);
    expect(result.code).toBe(0);
    expect(result.out).toContain('publicado en origin');
    git(repo.top, 'fetch', '-q', 'origin');
    expect(git(repo.top, 'log', '-1', '--format=%s', 'origin/develop')).toBe(message);
    expect(git(repo.top, 'log', '--format=%s', 'origin/develop')).toContain('otro avanza');
    expect(spawnSync('git', ['merge-base', '--is-ancestor', 'origin/develop', 'develop'], { cwd: repo.top, env: cleanEnv }).status).toBe(0);
  });

  it('says the push was not done, exits 1 and undoes the commit when the remote rejects it', async () => {
    const repo = newRepo();
    const origin = addOrigin(repo);
    preReceive(origin, 'echo "rama protegida" >&2\nexit 1\n');
    const result = await publish(repo.session, '--message', message, roadmap);
    expect(result.code).toBe(1);
    expect(result.err).toContain('push: no hecho: ');
    expect(result.err).toContain('rama protegida');
    expect(lastCommit(repo.main).subject).toBe('base');
    expect(git(repo.main, 'status', '--porcelain')).toBe('');
  });

  it('integrates the remote and pushes again when it moved during the push', async () => {
    const repo = newRepo();
    const origin = addOrigin(repo);
    advanceOrigin(origin, 'side');
    preReceive(origin, MOVE_ONCE);
    const result = await publish(repo.session, '--message', message, roadmap);
    expect(result.code).toBe(0);
    expect(result.out).toContain("push: 'develop' avanzó en 'origin'; integro y reintento (2/3)");
    git(repo.top, 'fetch', '-q', 'origin');
    expect(git(repo.top, 'log', '--format=%s', 'origin/develop')).toContain('otro avanza');
    expect(git(repo.top, 'log', '--format=%s', 'origin/develop')).toContain(message);
  });

  it('undoes the commit and the retry merge when the remote moved and then rejects the push', async () => {
    const repo = newRepo();
    const origin = addOrigin(repo);
    advanceOrigin(origin, 'side');
    preReceive(origin, `${MOVE_ONCE}exit 1\n`);
    const result = await publish(repo.session, '--message', message, roadmap);
    expect(result.code).toBe(1);
    expect(result.err).toContain('push: no hecho: ');
    expect(lastCommit(repo.main).subject).toBe('base');
    expect(git(repo.main, 'status', '--porcelain')).toBe('');
  });

  it('keeps the edit uncommitted in the checkout where develop is checked out when the remote rejects the push', async () => {
    const repo = newRepo();
    const origin = addOrigin(repo);
    preReceive(origin, 'exit 1\n');
    write(repo.main, roadmap, '# Roadmap\n\n| id | Feature |\n| --- | --- |\n| 0149 | Salas |\n| 0150 | Filtro |\n');
    write(repo.main, '.docs/sdd/notas.md', 'staged\n');
    git(repo.main, 'add', '.docs/sdd/notas.md');
    const result = await publish(repo.main, '--message', message, roadmap);
    expect(result.code).toBe(1);
    expect(lastCommit(repo.main).subject).toBe('base');
    expect(git(repo.main, 'status', '--porcelain').split('\n').map((line) => line.trim())).toEqual(['A  .docs/sdd/notas.md', 'M .docs/sdd/roadmap.md']);
  });
});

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
    expect(result.out).toContain('push: no hecho: sin remoto');
    const commit = lastCommit(repo.main);
    expect(commit.subject).toBe(message);
    expect(commit.files).toEqual([roadmap]);
    expect(commit.roadmap).toContain('| 0150 | Filtro |');
    expect(git(repo.main, 'status', '--porcelain').split('\n').map((line) => line.trim())).toEqual(['A  .docs/sdd/notas.md', 'M .docs/sdd/sdd-kit.json']);
  });
});
