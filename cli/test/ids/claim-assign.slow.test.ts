import { afterEach, describe, it, expect, vi } from 'vitest';
import { chmodSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { memoryIo } from '../../src/cli/io.ts';
import { LEGACY_HEADER } from '../../src/roadmap/columns.ts';
import { run } from '../../src/main.ts';
import { header, row, separator } from '../roadmap/project.ts';
import { read, save, sha, write } from './claim-fixture.ts';
import { git, tempDir } from './helpers.ts';

vi.setConfig({ testTimeout: 120_000 });
afterEach(() => vi.unstubAllEnvs());

const LEGACY_SEPARATOR = '| --- | --- | --- | --- | --- | --- |';
const STOP = 'la 0943 está asignada a Ana; con el «sí» del usuario, relanza con --reassign "Ana"';
const MARKED = 'roadmap: la 0943 pasa a 🔄 en Now; publicada en origin/develop';

interface Options {
  assignee?: string;
  push?: boolean;
  user?: string;
  mailmap?: string;
  roadmap?: string;
}

function roadmapWith(next: string, columns = header, rule = separator): string {
  return ['# Roadmap — salas', '', ...['## Now', '## Next', '## Later'].flatMap((title) => [title, '', columns, rule, ...(title === '## Next' ? [next] : []), ''])].join('\n');
}

function claimRepo({ assignee = 'Ana', push = true, user = 'Luis', mailmap, roadmap }: Options = {}) {
  const root = tempDir();
  const remote = join(root, 'origin.git');
  const repo = join(root, 'repo');
  git(root, ['init', '-q', '--bare', '-b', 'develop', remote]);
  git(root, ['init', '-q', '-b', 'develop', repo]);
  git(repo, ['config', 'user.email', 'luis@salas.test']);
  git(repo, ['config', 'user.name', user]);
  write(repo, '.docs/sdd/sdd-kit.json', JSON.stringify({ ids: { mode: 'sequence' }, merge: { into: 'develop', noFf: true, ...(push ? { push: true } : {}) } }));
  write(repo, 'ROADMAP.md', roadmap ?? roadmapWith(row({ id: '0943', assignee, reporter: 'Bea' })));
  if (mailmap) write(repo, '.mailmap', mailmap);
  save(repo, 'feat: base');
  git(repo, ['remote', 'add', 'origin', remote]);
  git(repo, ['push', '-q', '-u', 'origin', 'develop']);
  const wt = join(root, 'wt');
  git(repo, ['worktree', 'add', '-q', '-b', 'feature/0943-export-pdf', wt, 'develop']);
  return { remote, repo, wt, state: () => [sha(remote, 'develop'), sha(repo, 'develop'), sha(wt, 'HEAD')] };
}

async function claim(wt: string, ...args: string[]) {
  const io = memoryIo();
  const code = await run(['id', 'claim', '--project-root', wt, ...args], io);
  return { code, lines: io.stdout, stderr: io.stderr.join('\n') };
}

const published = (repo: string) => git(repo, ['show', 'origin/develop:ROADMAP.md']).split('\n').find((line) => line.startsWith('| 0943 '));

function protect(remote: string): void {
  const hook = join(remote, 'hooks', 'pre-receive');
  writeFileSync(hook, '#!/bin/sh\nwhile read old new ref; do case "$ref" in refs/heads/*) exit 1;; esac; done\n');
  chmodSync(hook, 0o755);
}

describe('sdd id claim ante una fila de otro', () => {
  it.each([
    ['clean', {}, () => {}],
    ['with own work', {}, (fx: ReturnType<typeof claimRepo>) => { write(fx.wt, 'a.txt', 'a'); save(fx.wt, 'feat: a'); }],
    ['without merge.push', { push: false }, () => {}],
    ['with a protected integration', {}, (fx: ReturnType<typeof claimRepo>) => protect(fx.remote)],
  ] as const)('stops and changes nothing, %s', async (_name, options, prepare) => {
    const fx = claimRepo(options);
    prepare(fx);
    const before = fx.state();
    const result = await claim(fx.wt);
    expect([result.code, result.stderr]).toEqual([1, expect.stringContaining(STOP)]);
    expect(fx.state()).toEqual(before);
  });

  it('with the confirmed name publishes the row of who starts it', async () => {
    const fx = claimRepo();
    const result = await claim(fx.wt, '--reassign', 'Ana');
    expect([result.code, result.lines]).toEqual([0, expect.arrayContaining([MARKED])]);
    expect(published(fx.repo)).toBe(row({ id: '0943', state: '🔄', assignee: 'Luis', reporter: 'Bea' }));
    const io = memoryIo();
    await run(['roadmap', 'check', '--path', join(fx.wt, '.docs/sdd')], io);
    expect(io.stdout).toEqual(['Roadmap válido']);
  });

  it('with own work says where to write the name and publishes nothing', async () => {
    const fx = claimRepo();
    write(fx.wt, 'a.txt', 'a');
    save(fx.wt, 'feat: a');
    const before = fx.state();
    const result = await claim(fx.wt, '--reassign', 'Ana');
    expect(result.code).toBe(0);
    expect(result.lines).toContain('roadmap: la rama tiene trabajo propio; la 0943 sigue ⏳ y la cierra el cierre; pon «Asignada a» Luis en esta rama');
    expect(fx.state()).toEqual(before);
  });
});

describe('sdd id claim y quién arranca', () => {
  it('with own work and a free row, --reassign adds nothing', async () => {
    const fx = claimRepo({ assignee: '—' });
    write(fx.wt, 'a.txt', 'a');
    save(fx.wt, 'feat: a');
    expect((await claim(fx.wt, '--reassign', 'Ana')).lines).toContain('roadmap: la rama tiene trabajo propio; la 0943 sigue ⏳ y la cierra el cierre');
  });

  it('assigns a free row', async () => {
    const fx = claimRepo({ assignee: '—' });
    expect((await claim(fx.wt)).code).toBe(0);
    expect(published(fx.repo)).toContain('| 🔄 |  | M | Luis | Bea |');
  });

  it.each([['Luis Gil', 'Luis Gil Mora'], ['Luis Gil Mora', 'Luis Gil']])('row of %s, started by %s, with .mailmap', async (assignee, user) => {
    const fx = claimRepo({ assignee, user, mailmap: 'Luis Gil <luis@salas.test> Luis Gil Mora <luis@salas.test>\n' });
    git(fx.wt, ['-c', 'user.name=Luis Gil Mora', 'commit', '-q', '--allow-empty', '-m', 'x']);
    git(fx.repo, ['merge', '-q', '--ff-only', 'feature/0943-export-pdf']);
    git(fx.repo, ['push', '-q', 'origin', 'develop']);
    const result = await claim(fx.wt);
    expect(result.code, result.stderr).toBe(0);
    expect(published(fx.repo)).toContain('| M | Luis Gil | Bea |');
  });

  it('without .mailmap, two names are two people', async () => {
    const fx = claimRepo({ assignee: 'Luis Gil', user: 'Luis Gil Mora' });
    expect((await claim(fx.wt)).stderr).toContain('la 0943 está asignada a Luis Gil;');
  });

  it('without user.name stops and touches nothing', async () => {
    const fx = claimRepo({ assignee: '—' });
    git(fx.repo, ['config', '--unset', 'user.name']);
    const empty = join(tempDir(), 'gitconfig');
    writeFileSync(empty, '');
    vi.stubEnv('GIT_CONFIG_GLOBAL', empty);
    vi.stubEnv('GIT_CONFIG_SYSTEM', empty);
    const before = fx.state();
    const result = await claim(fx.wt);
    expect([result.code, result.stderr]).toEqual([1, expect.stringContaining('sin user.name: git config user.name "<tu nombre>"')]);
    expect(fx.state()).toEqual(before);
  });

  it('starts a six-column row as before, without stopping', async () => {
    const fx = claimRepo({ roadmap: roadmapWith('| 0943 | — | **Aviso** | ⏳ Ana | — | M |', LEGACY_HEADER, LEGACY_SEPARATOR) });
    const result = await claim(fx.wt);
    expect([result.code, result.lines]).toEqual([0, expect.arrayContaining([MARKED])]);
    expect(read(fx.wt, 'ROADMAP.md')).toContain('| 0943 | — | **Aviso** | 🔄 Ana | — | M |');
  });
});
