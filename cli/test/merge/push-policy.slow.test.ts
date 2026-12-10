import { describe, it, expect } from 'vitest';
import { join } from 'node:path';
import { git, mergeFixture, runMerge, saveAll, sha, write, type Fixture } from './helpers.ts';

const NOT_AUTHORIZED = 'push: no hecho: `merge.push` no lo autoriza';

function withPushKey(fx: Fixture, push: boolean | undefined): string {
  const feature = join(fx.wt, '0001');
  write(feature, '.docs/sdd/sdd-kit.json', JSON.stringify({ merge: { into: 'develop', noFf: true, removeWorktree: false, push } }));
  saveAll(feature, 'chore: merge.push');
  return sha(feature, 'HEAD');
}

const published = (fx: Fixture, commit: string): boolean => {
  const remoteDevelop = sha(fx.remote, 'develop');
  return remoteDevelop === sha(fx.repo, 'develop') && git(fx.repo, 'merge-base', '--is-ancestor', commit, remoteDevelop) === '';
};

describe('sdd merge sin --push sigue merge.push de sdd-kit.json', () => {
  it('con merge.push true fusiona y publica en el remoto', async () => {
    const fx = mergeFixture('push-true');
    const commit = withPushKey(fx, true);

    const result = await runMerge(join(fx.wt, '0001'));

    expect(result.code).toBe(0);
    expect(published(fx, commit)).toBe(true);
    expect(result.text).toContain('publicado en origin');
  });

  it('con merge.push true y --verify fusiona y publica en el remoto', async () => {
    const fx = mergeFixture('push-true-verify');
    const commit = withPushKey(fx, true);

    const result = await runMerge(join(fx.wt, '0001'), ['--verify', 'node -e "process.exit(0)"']);

    expect(result.code).toBe(0);
    expect(published(fx, commit)).toBe(true);
  });

  it.each([false, undefined])('con merge.push %s fusiona en local, no publica y lo dice', async (push) => {
    const fx = mergeFixture(`push-${push}`);
    const commit = withPushKey(fx, push);

    const result = await runMerge(join(fx.wt, '0001'));

    expect(result.code).toBe(0);
    expect(git(fx.repo, 'branch', '--contains', commit)).toContain('develop');
    expect(published(fx, commit)).toBe(false);
    expect(result.text).toContain(NOT_AUTHORIZED);
  });

  it('--no-push gana a merge.push true', async () => {
    const fx = mergeFixture('no-push');
    const commit = withPushKey(fx, true);

    const result = await runMerge(join(fx.wt, '0001'), ['--no-push']);

    expect(result.code).toBe(0);
    expect(git(fx.repo, 'branch', '--contains', commit)).toContain('develop');
    expect(published(fx, commit)).toBe(false);
    expect(result.text).not.toContain(NOT_AUTHORIZED);
  });
});
