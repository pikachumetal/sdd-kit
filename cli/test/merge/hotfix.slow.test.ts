import { describe, it, expect } from 'vitest';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { edit, failsIfExists, git, mergeFixture, runMerge, saveAll, sha, write, type Fixture } from './helpers.ts';

const ORDER = 'fusiona el hotfix del login en main';

function hotfixFixture(name: string, branch = 'hotfix/0200-fix'): Fixture & { hotfix: string } {
  const fx = mergeFixture(name);
  git(fx.repo, 'branch', 'main', 'develop');
  git(fx.repo, 'push', '-q', 'origin', 'main');
  const hotfix = join(fx.wt, 'hotfix');
  git(fx.repo, 'worktree', 'add', '-q', '-b', branch, hotfix, 'main');
  write(hotfix, 'fix.txt', 'arreglo\n');
  saveAll(hotfix, 'fix: login');
  return { ...fx, hotfix };
}

const hotfixArgs = (...extra: string[]) => ['--into', 'main', '--order', ORDER, ...extra];

describe('a la rama estable solo llegan ramas hotfix y release', () => {
  it('a main solo llegan hotfix y release', async () => {
    const fx = hotfixFixture('patch-a-main', 'patch/0201-typo');
    const refs = git(fx.repo, 'for-each-ref');

    const result = await runMerge(fx.hotfix, ['--into', 'main', '--order', 'llévalo a main']);

    expect(result.code).toBe(1);
    expect(result.text).toContain("--into: a 'main' solo llegan ramas hotfix/ o release/ (git-flow); 'patch/0201-typo' no lo es");
    expect(git(fx.repo, 'for-each-ref')).toBe(refs);
    expect(existsSync(fx.lock)).toBe(false);
  });
});

describe('un hotfix cuya vuelta falla se deshace entero', () => {
  it('una vuelta con conflicto deshace main y la etiqueta', async () => {
    const fx = hotfixFixture('vuelta-conflicto');
    const develop = join(fx.wt, 'develop-sacada');
    git(fx.repo, 'worktree', 'add', '-q', develop, 'develop');
    edit(develop, 'README.md', 'base', 'develop');
    saveAll(develop, 'docs: readme en develop');
    edit(fx.hotfix, 'README.md', 'base', 'hotfix');
    saveAll(fx.hotfix, 'docs: readme en el hotfix');
    const refs = git(fx.repo, 'for-each-ref');

    const result = await runMerge(fx.hotfix, hotfixArgs('--tag', 'v3.0.1', '--push'));

    expect(result.code).toBe(1);
    expect(result.text).toContain("vuelta: conflicto en README.md; se deshacen el merge en 'main' y la etiqueta: porta el arreglo a 'develop' a mano");
    expect(git(fx.repo, 'for-each-ref')).toBe(refs);
    expect(sha(fx.remote, 'main')).toBe(sha(fx.repo, 'main'));
  });

  it('con la verificación de la vuelta en rojo deshace main y la etiqueta y dice la base', async () => {
    const fx = hotfixFixture('vuelta-roja');
    const develop = join(fx.wt, 'develop-sacada');
    git(fx.repo, 'worktree', 'add', '-q', develop, 'develop');
    write(develop, 'solo-develop.txt', 'develop\n');
    saveAll(develop, 'chore: algo solo en develop');
    const refs = git(fx.repo, 'for-each-ref', 'refs/heads', 'refs/tags');

    const result = await runMerge(fx.hotfix, hotfixArgs('--tag', 'v3.0.1', '--verify', failsIfExists('solo-develop.txt')));

    expect(result.code).toBe(1);
    expect(result.text).toContain('verificación: código de salida 1');
    expect(result.text).toContain('base: en rojo: el mismo comando también falla sin la rama');
    expect(git(fx.repo, 'for-each-ref', 'refs/heads', 'refs/tags')).toBe(refs);
  });
});

describe('el hotfix no publica por merge.push', () => {
  it('con merge.push true y sin --push, main y la etiqueta quedan en local', async () => {
    const fx = hotfixFixture('hotfix-merge-push');
    write(fx.hotfix, '.docs/sdd/sdd-kit.json', JSON.stringify({ merge: { into: 'develop', noFf: true, removeWorktree: false, push: true } }));
    saveAll(fx.hotfix, 'chore: merge.push');
    const remoteMain = sha(fx.remote, 'main');

    const result = await runMerge(fx.hotfix, hotfixArgs('--tag', 'v3.0.1'));

    expect(result.code).toBe(0);
    expect(sha(fx.remote, 'main')).toBe(remoteMain);
    expect(git(fx.remote, 'tag')).not.toContain('v3.0.1');
  });
});
