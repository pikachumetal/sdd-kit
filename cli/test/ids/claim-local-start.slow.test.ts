import { describe, it, expect, vi } from 'vitest';
import { git } from './helpers.ts';
import { BRANCH, read, runClaim, sha, write } from './claim-fixture.ts';
import { MINE, TAKEN, installHook, publishedRow, signAs, startable, twoClones } from './two-clones.ts';
import type { TwoClones } from './two-clones.ts';

vi.setConfig({ testTimeout: 120_000 });

function startLocally(clones: TwoClones, message: string[]): void {
  write(clones.ana, 'ROADMAP.md', read(clones.ana, 'ROADMAP.md').replace(startable('0203'), startable('0203', '🔄', 'Ana')));
  git(clones.ana, ['commit', '-qam', 'docs(roadmap): la 0203 arranca', ...message.flatMap((paragraph) => ['-m', paragraph])]);
}

describe('sdd id claim con el arranque solo en local', () => {
  it('publishes a local start left by the previous version', async () => {
    const clones = twoClones();
    startLocally(clones, []);

    const result = await runClaim(clones.anaBranch);

    expect(result.code, result.stderr).toBe(0);
    expect(result.text).toContain('roadmap: la 0203 pasa a 🔄 en Now; publicada en origin/develop');
    expect(publishedRow(clones, '0203')).toBe(startable('0203', '🔄', 'Ana'));
    expect(git(clones.remote, ['log', '-1', '--format=%(trailers:key=Rama,valueonly,separator=)', 'develop'])).toBe(BRANCH);
  });

  it('stops when the local start belongs to another branch', async () => {
    const clones = twoClones();
    startLocally(clones, ['Rama: feature/0203-other']);
    const before = sha(clones.remote, 'develop');

    const result = await runClaim(clones.anaBranch);

    expect([result.code, TAKEN.test(result.stderr)]).toEqual([1, true]);
    expect(sha(clones.remote, 'develop')).toBe(before);
  });

  it('does not publish a start made by another person', async () => {
    const clones = twoClones();
    startLocally(clones, [`Rama: ${BRANCH}`]);
    signAs(clones.ana, 'Luis');
    const before = sha(clones.remote, 'develop');

    const result = await runClaim(clones.anaBranch);

    expect([result.code, TAKEN.test(result.stderr)]).toEqual([1, true]);
    expect(sha(clones.remote, 'develop')).toBe(before);
  });

  it('keeps the start local when the remote rejects the push', async () => {
    const clones = twoClones();
    installHook(clones.remote, 'pre-receive', ['exit 1']);

    const started = await runClaim(clones.anaBranch);
    const resumed = await runClaim(clones.anaBranch);

    expect([started.code, started.text.split('\n').at(-1)]).toEqual([0, "roadmap: la 0203 pasa a 🔄 en Now de 'develop' local, sin publicar"]);
    expect([resumed.code, resumed.text.split('\n').at(-1)]).toEqual([0, MINE]);
    expect(publishedRow(clones, '0203')).toBe(startable('0203'));
  });
});
