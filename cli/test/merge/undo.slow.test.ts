import { describe, it, expect } from 'vitest';
import { chmodSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { edit, git, mergeFixture, pushRemoteCommit, runMerge, saveAll, sha, write, type Fixture } from './helpers.ts';

const EDITED = 'edición de otra sesión\n';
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
});
