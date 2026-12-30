import { describe, it, expect, vi } from 'vitest';
import { git } from './helpers.ts';
import { BRANCH, runClaim, save, sha, write } from './claim-fixture.ts';
import { MINE, TAKEN, onBranch, signAs, twoClones } from './two-clones.ts';

vi.setConfig({ testTimeout: 120_000 });

describe('sdd id claim retoma', () => {
  it('resumes after a start with an unpublished merge', async () => {
    const clones = twoClones();
    git(clones.ana, ['config', 'log.diffMerges', 'on']);
    write(clones.ana, 'local.txt', 'sin publicar');
    save(clones.ana, 'merge: feature/0900');
    await runClaim(clones.anaBranch);
    const published = sha(clones.remote, 'develop');

    const result = await runClaim(clones.anaBranch);

    expect(result.code, result.stderr).toBe(0);
    expect(result.text).toBe(`id: 0203 ya estaba en origin/develop; nada que publicar\n${MINE}`);
    expect(sha(clones.remote, 'develop')).toBe(published);
  });

  it('stops the same person from another branch', async () => {
    const clones = twoClones();
    await runClaim(clones.anaBranch);
    git(clones.anaBranch, ['checkout', '-q', '-b', 'feature/0203-other']);

    const result = await runClaim(clones.anaBranch);

    expect(result.code, result.text).toBe(1);
    expect(result.stderr).toMatch(TAKEN);
  });

  it('resumes from another clone and moves the branch forward', async () => {
    const clones = twoClones();
    onBranch(clones.luis, BRANCH);
    signAs(clones.luis, 'Ana');
    await runClaim(clones.anaBranch);

    const result = await runClaim(clones.luis);

    expect(result.code, result.stderr).toBe(0);
    expect(result.text).toBe(`id: 0203 ya estaba en origin/develop; nada que publicar\n${MINE}`);
    expect(sha(clones.luis, 'HEAD')).toBe(sha(clones.remote, 'develop'));
  });

  it('resumes in tracker mode', async () => {
    const clones = twoClones({ config: { ids: { mode: 'tracker' }, merge: { into: 'develop' } } });

    const started = await runClaim(clones.anaBranch);
    const result = await runClaim(clones.anaBranch);

    expect(started.text).toBe('roadmap: la 0203 pasa a 🔄 en Now; publicada en origin/develop');
    expect([result.code, result.text]).toEqual([0, MINE]);
  });
});
