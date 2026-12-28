import { describe, it, expect } from 'vitest';
import { chmodSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { edit, git, mergeFixture, nodeGate, pushRemoteCommit, runMerge, saveAll, sha, write, type Fixture } from './helpers.ts';

const EDITED = 'edición de otra sesión\n';
const KEPT = 'base: el merge no se pudo deshacer sin perder cambios; la rama estaba en ';
const slashes = (path: string) => path.replaceAll('\\', '/');

function hook(fx: Fixture, name: string, body: string): void {
  write(join(fx.root, 'no-hooks'), name, `#!/bin/sh\n${body}\n`);
  chmodSync(join(fx.root, 'no-hooks', name), 0o755);
}

const editFile = (dir: string, file: string) => `echo '${EDITED.trim()}' > '${slashes(join(dir, file))}'`;
const editDuringFetch = (fx: Fixture, dir: string, file: string) =>
  hook(fx, 'reference-transaction', `if [ "$1" = committed ] && grep -q refs/remotes/origin/develop; then ${editFile(dir, file)}; fi`);
const content = (dir: string, file: string) => readFileSync(join(dir, file), 'utf8');

function withDevelopCheckedOut(name: string): Fixture & { dev: string; feature: string } {
  const fx = mergeFixture(name);
  const dev = join(fx.wt, 'dev');
  git(fx.repo, 'worktree', 'add', '-q', dev, 'develop');
  const feature = join(fx.wt, '0001');
  edit(feature, 'README.md', 'base', 'feature');
  saveAll(feature, 'docs: readme');
  return { ...fx, dev, feature };
}

function hotfixOf(fx: Fixture): string {
  git(fx.repo, 'branch', 'main', 'develop');
  git(fx.repo, 'push', '-q', 'origin', 'main');
  const hotfix = join(fx.wt, 'hotfix');
  git(fx.repo, 'worktree', 'add', '-q', '-b', 'hotfix/0200-fix', hotfix, 'main');
  edit(hotfix, 'README.md', 'base', 'hotfix');
  saveAll(hotfix, 'fix: readme');
  return hotfix;
}

const hotfixArgs = ['--into', 'main', '--order', 'fusiona el hotfix', '--tag', 'v3.0.1'];

describe('deshacer un merge fallido conserva lo que alguien edita en el checkout de la rama destino', () => {
  it('editado durante el fetch un fichero que la rama cambia, sale con 1 y la edición sigue ahí', async () => {
    const fx = withDevelopCheckedOut('fetch');
    const remoteSha = pushRemoteCommit(fx, 'otra.txt', 'otra\n');
    editDuringFetch(fx, fx.dev, 'README.md');

    const result = await runMerge(fx.feature);

    expect(result.code, result.text).toBe(1);
    expect(result.text).toContain('would be overwritten by merge');
    expect(content(fx.dev, 'README.md')).toBe(EDITED);
    expect(sha(fx.repo, 'develop')).toBe(remoteSha);
  });

  it('en la vuelta de un hotfix, la edición sigue ahí y main y la etiqueta se deshacen', async () => {
    const fx = withDevelopCheckedOut('hotfix-fetch');
    const hotfix = hotfixOf(fx);
    const main = sha(fx.repo, 'main');
    pushRemoteCommit(fx, 'otra.txt', 'otra\n');
    editDuringFetch(fx, fx.dev, 'README.md');

    const result = await runMerge(hotfix, hotfixArgs);

    expect(result.code, result.text).toBe(1);
    expect(content(fx.dev, 'README.md')).toBe(EDITED);
    expect(sha(fx.repo, 'main')).toBe(main);
    expect(git(fx.repo, 'tag')).toBe('');
  });

  it.each([['sin añadir', ''], ['en el índice', ' && git add solo.txt']])('con el push rechazado, develop vuelve atrás y un fichero ajeno editado %s sigue ahí', async (_, stage) => {
    const fx = withDevelopCheckedOut('push-ajeno');
    write(fx.dev, 'solo.txt', 'base\n');
    saveAll(fx.dev, 'chore: solo');
    const before = sha(fx.repo, 'develop');
    hook(fx, 'pre-push', `unset GIT_DIR GIT_WORK_TREE GIT_INDEX_FILE; cd '${slashes(fx.dev)}'; ${editFile(fx.dev, 'solo.txt')}${stage}; exit 1`);

    const result = await runMerge(fx.feature, ['--push']);

    expect(result.code, result.text).toBe(1);
    expect(content(fx.dev, 'solo.txt')).toBe(EDITED);
    expect(content(fx.dev, 'README.md')).toBe('base\n');
    expect(sha(fx.repo, 'develop')).toBe(before);
  });

  it.each([['sin --verify', []], ['con --verify', ['--verify', 'node -e 0']]])('%s, con el push rechazado y editado un fichero que el merge cambió, no lo fuerza y lo dice una vez', async (_, verify) => {
    const fx = withDevelopCheckedOut('push-choca');
    const before = git(fx.repo, 'rev-parse', '--short', 'develop');
    hook(fx, 'pre-push', `${editFile(fx.dev, 'README.md')}; exit 1`);

    const result = await runMerge(fx.feature, ['--push', ...verify]);

    expect(result.code, result.text).toBe(1);
    expect(content(fx.dev, 'README.md')).toBe(EDITED);
    expect(result.text.split(KEPT + before)).toHaveLength(2);
  });

  it('en un worktree temporal, lo que escribe la verificación no impide deshacer', async () => {
    const fx = mergeFixture('temporal');
    const hotfix = hotfixOf(fx);
    const refs = git(fx.repo, 'for-each-ref', 'refs/heads', 'refs/tags');
    const gate = nodeGate(fx.root, `import { writeFileSync } from 'node:fs';\nwriteFileSync('README.md', 'generado');\nprocess.exit(1);\n`);

    const result = await runMerge(hotfix, [...hotfixArgs, '--verify', gate]);

    expect(result.code, result.text).toBe(1);
    expect(git(fx.repo, 'for-each-ref', 'refs/heads', 'refs/tags')).toBe(refs);
  });

  it('editado un fichero que el merge cambia mientras corre un hook que lo rechaza, la edición sigue ahí', async () => {
    const fx = withDevelopCheckedOut('hook-rechaza');
    const before = git(fx.repo, 'rev-parse', '--short', 'develop');
    hook(fx, 'pre-merge-commit', `${editFile(fx.dev, 'README.md')}; exit 1`);

    const result = await runMerge(fx.feature);

    expect(result.code, result.text).toBe(1);
    expect(result.text).toContain('el hook rechazó el merge');
    expect(content(fx.dev, 'README.md')).toBe(EDITED);
    expect(result.text.split(KEPT + before)).toHaveLength(2);
  });

  it('--sync rechazado por el hook vuelve atrás y conserva un fichero ajeno modificado', async () => {
    const fx = mergeFixture('sync-hook');
    const feature = join(fx.wt, '0001');
    pushRemoteCommit(fx, 'otra.txt', 'otra\n');
    write(feature, 'README.md', EDITED);
    const before = sha(feature, 'HEAD');
    hook(fx, 'pre-merge-commit', 'exit 1');

    const result = await runMerge(feature, ['--sync']);

    expect(result.code, result.text).toBe(1);
    expect(sha(feature, 'HEAD')).toBe(before);
    expect(git(feature, 'status', '--porcelain')).toBe('M README.md');
    expect(content(feature, 'README.md')).toBe(EDITED);
  });

  it('--sync cuya limpieza de filas no se commitea vuelve atrás y conserva un fichero ajeno modificado', async () => {
    const fx = mergeFixture('sync-limpieza');
    const feature = join(fx.wt, '0001');
    const roadmap = '.docs/sdd/roadmap.md';
    const rows = ['0100', '0110', '0120', '0130'].map((id) => `| ${id} | base |`);
    const table = (lines: string[]) => ['# Roadmap', '', '## Próximo', '', '| Id | Fix |', '| --- | --- |', ...lines, ''].join('\n');
    pushRemoteCommit(fx, roadmap, table(rows));
    git(feature, 'fetch', '-q', 'origin');
    git(feature, 'merge', '-q', 'origin/develop');
    write(feature, roadmap, table([rows[0], '| 0210 | x |', ...rows.slice(1)]));
    saveAll(feature, 'docs: fila');
    pushRemoteCommit(fx, roadmap, table([...rows, '| 0210 | x |']));
    write(feature, 'README.md', EDITED);
    const before = sha(feature, 'HEAD');
    hook(fx, 'pre-commit', 'exit 1');

    const result = await runMerge(feature, ['--sync']);

    expect(result.code, result.text).toBe(1);
    expect(result.text).toContain('registros: no se pudo commitear');
    expect(result.text).not.toContain(KEPT);
    expect(sha(feature, 'HEAD')).toBe(before);
    expect(git(feature, 'status', '--porcelain')).toBe('M README.md');
    expect(content(feature, 'README.md')).toBe(EDITED);
  });

  it.each([['ajeno', 'solo.txt'], ['que el merge cambia', 'README.md']])('añadido al índice un fichero %s mientras corre un hook que rechaza el merge, la edición sigue ahí', async (_, file) => {
    const fx = withDevelopCheckedOut('hook-indice');
    write(fx.dev, 'solo.txt', 'base\n');
    saveAll(fx.dev, 'chore: solo');
    const before = sha(fx.repo, 'develop');
    hook(fx, 'pre-merge-commit', `${editFile(fx.dev, file)} && git add ${file}; exit 1`);

    const result = await runMerge(fx.feature);

    expect(result.code, result.text).toBe(1);
    expect(content(fx.dev, file)).toBe(EDITED);
    expect(git(fx.dev, 'status', '--porcelain')).toBe(`M ${file}`);
    expect(sha(fx.repo, 'develop')).toBe(before);
  });

  it('un hotfix que no se puede deshacer en ninguna de las dos ramas lo dice por cada una', async () => {
    const fx = withDevelopCheckedOut('hotfix-dos');
    const hotfix = hotfixOf(fx);
    const main = join(fx.wt, 'main');
    git(fx.repo, 'worktree', 'add', '-q', main, 'main');
    hook(fx, 'pre-push', `${editFile(fx.dev, 'README.md')}; ${editFile(main, 'README.md')}; exit 1`);

    const result = await runMerge(hotfix, [...hotfixArgs, '--push']);

    expect(result.code, result.text).toBe(1);
    expect(content(fx.dev, 'README.md')).toBe(EDITED);
    expect(content(main, 'README.md')).toBe(EDITED);
    expect(result.text.split(KEPT)).toHaveLength(3);
  });

  it('con develop movida en el remoto y sin poder deshacer, no reintenta y lo dice', async () => {
    const fx = withDevelopCheckedOut('movida');
    const before = git(fx.repo, 'rev-parse', '--short', 'develop');
    write(fx.seed, 'otra.txt', 'otra\n');
    saveAll(fx.seed, 'chore: otra');
    hook(fx, 'pre-push', `${editFile(fx.dev, 'README.md')}; unset GIT_DIR GIT_WORK_TREE; git -C '${slashes(fx.seed)}' push -q --no-verify '${slashes(fx.remote)}' develop`);

    const result = await runMerge(fx.feature, ['--push', '--verify', 'node -e 0']);

    expect(result.code, result.text).toBe(1);
    expect(result.text).toContain(KEPT + before);
    expect(result.text).not.toContain('integro y reintento');
    expect(content(fx.dev, 'README.md')).toBe(EDITED);
  });
});
