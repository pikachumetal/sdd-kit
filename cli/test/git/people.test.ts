import { afterEach, describe, it, expect, vi } from 'vitest';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { currentPerson, signerNames } from '../../src/git/people.ts';
import { git, tempDir } from '../ids/helpers.ts';

function repoSignedBy(names: string[], mailmap?: string): string {
  const root = tempDir();
  git(root, ['init', '-q', '-b', 'main']);
  git(root, ['config', 'user.email', 'luis@salas.test']);
  if (mailmap) writeFileSync(join(root, '.mailmap'), mailmap);
  for (const name of names) git(root, ['-c', `user.name=${name}`, 'commit', '-q', '--allow-empty', '-m', 'x']);
  return root;
}

function withoutGlobalConfig(): void {
  const empty = join(tempDir(), 'gitconfig');
  writeFileSync(empty, '');
  vi.stubEnv('GIT_CONFIG_GLOBAL', empty);
  vi.stubEnv('GIT_CONFIG_SYSTEM', empty);
}

afterEach(() => vi.unstubAllEnvs());

describe('currentPerson', () => {
  it.each(['Luis Gil', 'Luis Gil Mora'])('resolves %s with .mailmap and collects its other names', async (name) => {
    const root = repoSignedBy(['Luis Gil', 'Luis Gil Mora', 'Ana'], 'Luis Gil <luis@salas.test> Luis Gil Mora <luis@salas.test>\n');
    git(root, ['config', 'user.name', name]);
    const person = await currentPerson(root);
    expect(person?.name).toBe('Luis Gil');
    expect(person?.aliases.toSorted()).toEqual(['Luis Gil', 'Luis Gil Mora']);
  });

  it('without .mailmap, two names are two people', async () => {
    const root = repoSignedBy(['Luis Gil', 'Luis Gil Mora']);
    git(root, ['config', 'user.name', 'Luis Gil']);
    expect(await currentPerson(root)).toEqual({ name: 'Luis Gil', aliases: ['Luis Gil'] });
  });

  it('gives null without user.name', async () => {
    withoutGlobalConfig();
    expect(await currentPerson(repoSignedBy(['Ana']))).toBeNull();
  });
});

describe('signerNames', () => {
  it('has the written and the unified names', async () => {
    const root = repoSignedBy(['Ana Ruiz'], 'Ana <luis@salas.test> Ana Ruiz <luis@salas.test>\n');
    expect(await signerNames(root)).toEqual(new Set(['Ana', 'Ana Ruiz']));
  });

  it('is empty without a repository or without commits', async () => {
    expect(await signerNames(tempDir())).toEqual(new Set());
    expect(await signerNames(repoSignedBy([]))).toEqual(new Set());
  });
});
