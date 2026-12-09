import { describe, it, expect } from 'vitest';
import { spawnSync } from 'node:child_process';
import { chmodSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { run } from '../../src/main.ts';
import { memoryIo } from '../../src/cli/io.ts';
import { header, laterRow, row, separator } from './project.ts';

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

function advanceOrigin(origin: string): void {
  const other = join(dirname(origin), 'otro');
  git(dirname(origin), 'clone', '-q', '-b', 'develop', origin, other);
  write(other, 'otro.txt', 'x\n');
  git(other, 'add', '-A');
  git(other, 'commit', '-q', '-m', 'otro avanza');
  git(other, 'push', '-q', 'origin', 'develop');
}

// Sin el bit de ejecución, git ignora el hook en Linux y macOS.
function preReceive(origin: string, script: string): void {
  write(origin, 'hooks/pre-receive', `#!/bin/sh\n${script}`);
  chmodSync(join(origin, 'hooks/pre-receive'), 0o755);
}

function roadmap30({ now, next, later }: { now: string[]; next: string[]; later: string[] }): string {
  return [
    '# Roadmap — salas', '', '## Now', '', 'Perfil de control: delegate', '',
    header, separator, ...now, '',
    '## Next', '', header, separator, ...next, '',
    '## Later', '', header, separator, ...later,
  ].join('\n') + '\n';
}

function new30Repo(sessionRoadmap: string): Repo {
  const base = mkdtempSync(join(tmpdir(), 'sdd-publish30-'));
  const top = join(base, 'salas');
  mkdirSync(top, { recursive: true });
  git(top, 'init', '-q', '-b', 'develop');
  write(top, '.docs/sdd/sdd-kit.json', '{"merge":{"into":"develop"}}\n');
  write(top, 'ROADMAP.md', roadmap30({ now: [row({ id: '0150', state: '⏳' })], next: [], later: [laterRow] }));
  git(top, 'add', '-A');
  git(top, 'commit', '-q', '-m', 'base');
  const sessionTop = join(base, 'f0150');
  git(top, 'worktree', 'add', '-q', '-b', 'feature/0150', sessionTop);
  write(sessionTop, 'ROADMAP.md', sessionRoadmap);
  return { main: top, session: sessionTop, top };
}

describe('sdd roadmap publish ordena ROADMAP.md', () => {
  it('ordena ROADMAP.md antes de commitear, dejando commit y árbol iguales', async () => {
    const repo = new30Repo(roadmap30({ now: [row({ id: '0150', state: '⏳' })], next: [row({ id: '0152', state: '✅' })], later: [laterRow] }));
    const result = await publish(repo.session, '--message', message, 'ROADMAP.md');
    expect(result.code).toBe(0);
    const working = readFileSync(join(repo.session, 'ROADMAP.md'), 'utf8');
    expect(git(repo.main, 'show', 'develop:ROADMAP.md')).toBe(working.replace(/\n$/, ''));
    const nowStart = working.indexOf('## Now');
    const nextStart = working.indexOf('## Next');
    const i152 = working.indexOf('| 0152 ');
    const i150 = working.indexOf('| 0150 ');
    expect(i152).toBeGreaterThan(nowStart);
    expect(i152).toBeLessThan(nextStart);
    expect(i152).toBeLessThan(i150);
    const io = memoryIo();
    expect(await run(['roadmap', 'check', '--path', join(repo.session, '.docs/sdd')], io)).toBe(0);
    expect(io.stdout).toContain('Roadmap válido');
  });

  it('no ordena nada cuando los ficheros publicados no incluyen ROADMAP.md', async () => {
    const unsorted = roadmap30({ now: [row({ id: '0150', state: '⏳' })], next: [row({ id: '0152', state: '✅' })], later: [laterRow] });
    const repo = new30Repo(unsorted);
    write(repo.session, '.docs/sdd/notas.md', 'x\n');
    const result = await publish(repo.session, '--message', message, '.docs/sdd/notas.md');
    expect(result.code).toBe(0);
    expect(readFileSync(join(repo.session, 'ROADMAP.md'), 'utf8')).toBe(unsorted);
  });

  it('falla sin commitear si sort aborta por un estado no reconocido', async () => {
    const repo = new30Repo(roadmap30({ now: [row({ id: '0150', state: 'hecho' })], next: [], later: [laterRow] }));
    const result = await publish(repo.session, '--message', message, 'ROADMAP.md');
    expect(result.code).toBe(1);
    expect(result.err).toContain('sdd roadmap sort: estado no reconocido');
    expect(result.err).toContain('corre sdd roadmap check');
    expect(git(repo.main, 'log', '-1', '--format=%s', 'develop')).toBe('base');
  });
});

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

  it('keeps the edit uncommitted in the checkout where develop is checked out when the remote rejects the push', async () => {
    const repo = newRepo();
    const origin = addOrigin(repo);
    preReceive(origin, 'exit 1\n');
    write(repo.main, roadmap, '# Roadmap\n\n| id | Feature |\n| --- | --- |\n| 0149 | Salas |\n| 0150 | Filtro |\n');
    write(repo.main, '.docs/sdd/notas.md', 'staged\n');
    git(repo.main, 'add', '.docs/sdd/notas.md');
    const result = await publish(repo.main, '--message', message, roadmap);
    expect(result.code).toBe(1);
    expect(result.err).toContain('push: no hecho: ');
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
