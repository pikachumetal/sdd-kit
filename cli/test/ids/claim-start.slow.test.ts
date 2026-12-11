import { describe, it, expect } from 'vitest';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { memoryIo } from '../../src/cli/io.ts';
import { run } from '../../src/main.ts';
import { header, separator, row } from '../roadmap/project.ts';
import { read, save, write } from './claim-fixture.ts';
import { git, tempDir } from './helpers.ts';

const BRANCH = 'feature/0427-now-started-next-pending';
const MARK = 'docs(roadmap): la 0427 arranca';
const PUBLISHED = 'roadmap: la 0427 pasa a 🔄 en Now; publicada en origin/develop';
const LOCAL = "roadmap: la 0427 pasa a 🔄 en Now de 'develop' local, sin publicar";
const OWN_WORK = 'roadmap: la rama tiene trabajo propio; la 0427 sigue ⏳ y la cierra el cierre';

interface StartFixture {
  root: string;
  remote: string;
  repo: string;
  other: string;
  wt: string;
}

interface Options {
  next?: string[];
  later?: string[];
  mode?: 'sequence' | 'tracker';
  push?: boolean;
  branch?: string;
  remote?: boolean;
}

function roadmapText(next: string[], later: string[]): string {
  return [
    '# Roadmap — salas', '', '## Now', '', 'Perfil de control: delegate', '',
    header, separator, row({ id: '0399', state: '🔄' }), '',
    '## Next', '', header, separator, ...next, '',
    '## Later', '', header, separator, ...later, '',
  ].join('\n');
}

function identity(dir: string): void {
  git(dir, ['config', 'user.email', 'fixture@local']);
  git(dir, ['config', 'user.name', 'Fixture']);
}

function startFixture(options: Options = {}): StartFixture {
  const root = tempDir();
  const remote = join(root, 'origin.git');
  const repo = join(root, 'repo');
  const other = join(root, 'other');
  const wt = join(root, 'wt');
  git(root, ['init', '-q', '-b', 'develop', repo]);
  identity(repo);
  const config = { ids: { mode: options.mode ?? 'sequence' }, merge: { into: 'develop', noFf: true, push: options.push ?? true } };
  write(repo, '.docs/sdd/sdd-kit.json', JSON.stringify(config));
  write(repo, 'ROADMAP.md', roadmapText(options.next ?? [row({ id: '0427', state: '⏳' })], options.later ?? []));
  save(repo, 'feat: base');
  if (options.remote !== false) {
    git(root, ['init', '-q', '--bare', '-b', 'develop', remote]);
    git(repo, ['remote', 'add', 'origin', remote]);
    git(repo, ['push', '-q', '-u', 'origin', 'develop']);
    git(root, ['clone', '-q', '-b', 'develop', remote, other]);
    identity(other);
  }
  git(repo, ['worktree', 'add', '-q', '-b', options.branch ?? BRANCH, wt, 'develop']);
  return { root, remote, repo, other, wt };
}

function advanceRemote(fx: StartFixture): void {
  write(fx.other, 'notas.md', 'otro clon\n');
  save(fx.other, 'docs: notas del otro clon');
  git(fx.other, ['push', '-q', 'origin', 'develop']);
}

function hook(fx: StartFixture, body: string): void {
  const path = join(fx.remote, 'hooks', 'pre-receive');
  writeFileSync(path, `#!/bin/sh\n${body}\n`, { mode: 0o755 });
}

const shPath = (path: string) => path.replace(/\\/g, '/');

// El hook del cliente mueve origin/develop desde el otro clon justo antes de cada push del claim.
function moveRemoteBeforePush(fx: StartFixture, times: 'once' | 'always'): void {
  const flag = shPath(join(fx.root, 'moved'));
  const guard = times === 'once' ? `[ -f "${flag}" ] && exit 0; touch "${flag}"` : ':';
  const body = [
    'unset GIT_DIR GIT_WORK_TREE GIT_INDEX_FILE GIT_COMMON_DIR GIT_OBJECT_DIRECTORY',
    guard,
    `cd "${shPath(fx.other)}" && git pull -q --ff-only origin develop && date +%N >> notas.md && git add notas.md && git commit -qm "docs: el otro clon avanza" && git push -q origin develop`,
    'exit 0',
  ].join('\n');
  writeFileSync(join(fx.repo, '.git', 'hooks', 'pre-push'), `#!/bin/sh\n${body}\n`, { mode: 0o755 });
}

const REJECT_DEVELOP ='while read old new ref; do [ "$ref" = refs/heads/develop ] && exit 1; done; exit 0';

async function claim(cwd: string, extra: string[] = []): Promise<{ code: number; lines: string[]; text: string }> {
  const io = memoryIo();
  const code = await run(['id', 'claim', '--project-root', cwd, ...extra], io);
  return { code, lines: io.stdout, text: [...io.stdout, ...io.stderr].join('\n') };
}

function remoteRoadmap(fx: StartFixture): string {
  return git(fx.repo, ['show', 'origin/develop:ROADMAP.md']);
}

function section(text: string, title: string): string {
  const start = text.indexOf(`\n## ${title}`);
  const end = text.indexOf('\n## ', start + 1);
  return text.slice(start, end < 0 ? undefined : end);
}

describe('sdd id claim marca la fila al arrancar', () => {
  it('marks and publishes the row', async () => {
    const fx = startFixture();
    advanceRemote(fx);

    const result = await claim(fx.wt);

    expect(result.code, result.text).toBe(0);
    expect(result.lines).toEqual(['id: 0427 ya estaba en origin/develop', PUBLISHED]);
    git(fx.repo, ['fetch', '-q', 'origin']);
    expect(git(fx.repo, ['log', '-1', '--format=%s', 'origin/develop'])).toBe(MARK);
    expect(git(fx.repo, ['log', '-1', '--format=%s', 'origin/develop~1'])).toBe('docs: notas del otro clon');
    const roadmap = remoteRoadmap(fx);
    expect(section(roadmap, 'Now')).toMatch(/\| 0399 [^\n]*\n\| 0427 [^\n]*\| 🔄 \|/);
    expect(section(roadmap, 'Next')).not.toContain('| 0427 |');
    expect(git(fx.wt, ['rev-parse', 'HEAD'])).toBe(git(fx.repo, ['rev-parse', 'origin/develop']));
    const check = memoryIo();
    expect(await run(['roadmap', 'check', '--path', join(fx.wt, '.docs/sdd')], check)).toBe(0);
  });

  it('keeps the owner', async () => {
    const fx = startFixture({ next: [row({ id: '0427', state: '⏳ Ana' })] });

    expect((await claim(fx.wt)).code).toBe(0);
    expect(remoteRoadmap(fx)).toMatch(/\| 0427 [^\n]*\| 🔄 Ana \|/);
  });

  it('relaunch does nothing new', async () => {
    const fx = startFixture();
    await claim(fx.wt);
    const head = git(fx.repo, ['rev-parse', 'origin/develop']);

    const again = await claim(fx.wt);

    expect(again.lines).toEqual(['id: 0427 ya estaba en origin/develop; nada que publicar']);
    git(fx.repo, ['fetch', '-q', 'origin']);
    expect(git(fx.repo, ['rev-parse', 'origin/develop'])).toBe(head);
  });

  it('relaunch after a local-only mark does nothing new', async () => {
    const fx = startFixture({ push: false });
    const first = await claim(fx.wt);
    expect(first.lines).toContain(LOCAL);
    const head = git(fx.repo, ['rev-parse', 'develop']);

    const again = await claim(fx.wt);

    expect(again.text).not.toContain('roadmap:');
    expect(git(fx.repo, ['rev-parse', 'develop'])).toBe(head);
  });

  it('refuses a row in Later', async () => {
    const fx = startFixture({ next: [], later: ['| 0427 | — | **Ideas**<br>*Sin decidir.* | ⏳ | — | — |'] });

    const result = await claim(fx.wt);

    expect(result.lines).toContain('roadmap: la 0427 está en Later; no se marca: súbela a Next con su brief');
    expect(git(fx.repo, ['log', '--format=%s', 'develop'])).not.toContain(MARK);
  });

  it('refuses two rows', async () => {
    const fx = startFixture({ next: [row({ id: '0427', state: '⏳' }), row({ id: '0427', state: '⏳' })] });

    const result = await claim(fx.wt);

    expect(result.lines).toContain('roadmap: la 0427 no es una sola fila de Next; no se marca');
    expect(git(fx.repo, ['log', '--format=%s', 'develop'])).not.toContain(MARK);
  });

  it('does not mark a branch with own work', async () => {
    const committed = startFixture();
    write(committed.wt, 'trabajo.md', 'propio\n');
    save(committed.wt, 'feat: trabajo propio');
    const withCommit = await claim(committed.wt);
    expect(withCommit.lines).toContain(OWN_WORK);
    expect(git(committed.repo, ['log', '--format=%s', 'develop'])).not.toContain(MARK);

    const edited = startFixture();
    write(edited.wt, 'ROADMAP.md', `${read(edited.wt, 'ROADMAP.md')}\n`);
    expect((await claim(edited.wt)).lines).toContain(OWN_WORK);

    const untracked = startFixture();
    write(untracked.wt, 'borrador.txt', 'sin seguimiento');
    const withUntracked = await claim(untracked.wt);
    expect(withUntracked.lines).toContain(PUBLISHED);
    expect(git(untracked.wt, ['log', '-1', '--format=%s'])).toBe(MARK);
  });

  it('renumbers then marks', async () => {
    const fx = startFixture({ next: [] });
    write(fx.repo, 'ROADMAP.md', roadmapText([row({ id: '0427', state: '⏳' })], []));
    save(fx.repo, 'docs(roadmap): reserva 0427');
    write(fx.other, 'ROADMAP.md', roadmapText([], [row({ id: '0427', state: '⏳ Bea' })]));
    save(fx.other, 'docs(roadmap): reserva 0427 del otro clon');
    git(fx.other, ['push', '-q', 'origin', 'develop']);

    const result = await claim(fx.wt);

    expect(result.code, result.text).toBe(0);
    const renamed = result.lines.findIndex((line) => line.startsWith('id: la 0427 ya la tiene otro'));
    const mark = result.lines.findIndex((line) => /^roadmap: la 04\d\d pasa a 🔄 en Now; publicada en origin\/develop$/.test(line));
    const branch = result.lines.findIndex((line) => line.startsWith('rama: '));
    expect(renamed).toBeGreaterThanOrEqual(0);
    expect(mark).toBeGreaterThan(renamed);
    expect(branch).toBeGreaterThan(mark);
    git(fx.repo, ['fetch', '-q', 'origin']);
    const subjects = git(fx.repo, ['log', '--format=%s', '--first-parent', 'origin/develop']).split('\n');
    const markAt = subjects.findIndex((subject) => /^docs\(roadmap\): la 04\d\d arranca$/.test(subject));
    const renumberAt = subjects.findIndex((subject) => /^chore\(roadmap\): la 0427 pasa a 04\d\d$/.test(subject));
    expect(markAt).toBe(0);
    expect(renumberAt).toBeGreaterThan(markAt);
  });

  it('keeps the mark local when develop is protected', async () => {
    const fx = startFixture({ next: [] });
    write(fx.repo, 'ROADMAP.md', roadmapText([row({ id: '0427', state: '⏳' })], []));
    save(fx.repo, 'docs(roadmap): reserva 0427');
    hook(fx, REJECT_DEVELOP);

    const result = await claim(fx.wt);

    expect(result.code, result.text).toBe(0);
    const tag = result.lines.findIndex((line) => line.includes('id fijado con la etiqueta sdd-id/0427'));
    expect(tag).toBeGreaterThanOrEqual(0);
    expect(result.lines[tag + 1]).toBe(LOCAL);
    expect(git(fx.repo, ['log', '-1', '--format=%s', 'develop'])).toBe(MARK);
    expect(git(fx.repo, ['rev-parse', 'sdd-id/0427^{commit}'])).toBe(git(fx.repo, ['rev-parse', 'develop']));
  });

  it('marks locally without remote', async () => {
    const fx = startFixture({ remote: false });

    const result = await claim(fx.wt);

    expect(result.lines).toEqual(['sin remoto: la 0427 vale (contador local)', LOCAL]);
    expect(git(fx.repo, ['log', '-1', '--format=%s', 'develop'])).toBe(MARK);
    expect(git(fx.wt, ['log', '-1', '--format=%s'])).toBe(MARK);
  });

  it('keeps the local counter without remote nor integration branch', async () => {
    const root = tempDir();
    const repo = join(root, 'repo');
    git(root, ['init', '-q', '-b', 'main', repo]);
    identity(repo);
    write(repo, '.docs/sdd/sdd-kit.json', JSON.stringify({ ids: { mode: 'sequence' } }));
    write(repo, 'ROADMAP.md', roadmapText([row({ id: '0427', state: '⏳' })], []));
    save(repo, 'feat: base');
    git(repo, ['checkout', '-q', '-b', BRANCH]);

    const result = await claim(repo);

    expect(result.code, result.text).toBe(0);
    expect(result.lines).toEqual(['sin remoto: la 0427 vale (contador local)']);
  });

  it('redoes the mark once when the remote moves', async () => {
    const fx = startFixture();
    moveRemoteBeforePush(fx, 'once');

    const result = await claim(fx.wt);

    expect(result.code, result.text).toBe(0);
    expect(result.lines).toContain(PUBLISHED);
    git(fx.repo, ['fetch', '-q', 'origin']);
    const subjects = git(fx.repo, ['log', '--format=%s', 'origin/develop']).split('\n');
    expect(subjects[0]).toBe(MARK);
    expect(subjects.filter((subject) => subject === MARK)).toHaveLength(1);
    expect(subjects).toContain('docs: el otro clon avanza');
  });

  it('gives up after 3 moved pushes and undoes the mark', async () => {
    const fx = startFixture();
    const before = git(fx.repo, ['rev-parse', 'develop']);
    moveRemoteBeforePush(fx, 'always');

    const result = await claim(fx.wt);

    expect(result.code).toBe(1);
    expect(result.text).toContain('sigue moviéndose');
    expect(result.text).not.toContain('roadmap:');
    expect(git(fx.repo, ['rev-parse', 'develop'])).toBe(before);
  });

  it('refuses a dirty develop worktree', async () => {
    const fx = startFixture({ remote: false });
    write(fx.repo, 'ROADMAP.md', `${read(fx.repo, 'ROADMAP.md')}\n`);

    const result = await claim(fx.wt);

    expect(result.code).toBe(1);
    expect(result.text).toContain('destino con cambios:');
  });

  it('tracker marks only', async () => {
    const fx = startFixture({ mode: 'tracker', branch: 'feature/4711-export', next: [row({ id: '4711', state: '⏳' })] });

    const result = await claim(fx.wt);

    expect(result.code, result.text).toBe(0);
    expect(result.lines).toEqual(['roadmap: la 4711 pasa a 🔄 en Now; publicada en origin/develop']);
    expect(git(fx.repo, ['tag', '--list'])).toBe('');
    expect(remoteRoadmap(fx)).toMatch(/\| 4711 [^\n]*\| 🔄 \|/);
  });

  it('tracker takes --id, needs an id and refuses 0000', async () => {
    const byOption = startFixture({ mode: 'tracker', branch: 'feature/export', next: [row({ id: '4711', state: '⏳' })] });
    expect((await claim(byOption.wt, ['--id', '4711'])).lines).toEqual(['roadmap: la 4711 pasa a 🔄 en Now; publicada en origin/develop']);

    const without = startFixture({ mode: 'tracker', branch: 'feature/export' });
    expect((await claim(without.wt)).code).not.toBe(0);

    const wildcard = startFixture({ mode: 'tracker', branch: 'feature/0000-x', next: [row({ id: '0000', state: '⏳' })] });
    expect((await claim(wildcard.wt)).lines).toEqual(['roadmap: la 0000 no es una sola fila de Next; no se marca']);
  });

  it('ignores a 2.x roadmap', async () => {
    const fx = startFixture();
    git(fx.repo, ['mv', 'ROADMAP.md', '.docs/sdd/roadmap.md']);
    save(fx.repo, 'docs: roadmap 2.x');

    expect((await claim(fx.wt)).text).not.toContain('roadmap:');
  });

  it('closes without two rows', async () => {
    const fx = startFixture();
    await claim(fx.wt);
    advanceRemote(fx);
    write(fx.wt, 'ROADMAP.md', read(fx.wt, 'ROADMAP.md').replace(/(\| 0427 [^\n]*\| )🔄( \|)/, '$1✅$2'));
    expect(await run(['roadmap', 'sort', 'ROADMAP.md', '--project-root', fx.wt], memoryIo())).toBe(0);
    save(fx.wt, 'docs(sdd): cierre de la 0427');

    const sync = memoryIo();
    expect(await run(['merge', '--sync', '--project-root', fx.wt], sync), sync.stdout.join('\n') + sync.stderr.join('\n')).toBe(0);
    const merge = memoryIo();
    expect(await run(['merge', '--project-root', fx.wt], merge), merge.stdout.join('\n') + merge.stderr.join('\n')).toBe(0);

    const rows = git(fx.repo, ['show', 'develop:ROADMAP.md']).split('\n').filter((line) => line.startsWith('| 0427 |'));
    expect(rows).toHaveLength(1);
    expect(rows[0]).toContain('| ✅ |');
    expect(section(git(fx.repo, ['show', 'develop:ROADMAP.md']), 'Now')).toContain('| 0427 |');
  });
});
