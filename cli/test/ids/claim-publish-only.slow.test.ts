import { describe, it, expect, vi } from 'vitest';
import { git } from './helpers.ts';
import { read, runClaim, save, sha, write } from './claim-fixture.ts';
import { installHook, publishedRow, startable, twoClones } from './two-clones.ts';

vi.setConfig({ testTimeout: 120_000 });

describe('sdd id claim con trabajo propio en la rama', () => {
  it('publishes the row when the branch has its own work', async () => {
    const clones = twoClones();
    write(clones.anaBranch, 'propio.txt', 'hecho');
    const own = save(clones.anaBranch, 'feat: propio');

    const result = await runClaim(clones.anaBranch);

    expect(result.code, result.stderr).toBe(0);
    expect(publishedRow(clones, '0203')).toBe(startable('0203', '🔄', 'Ana'));
    expect(git(clones.anaBranch, ['rev-parse', '--short', 'HEAD'])).toBe(own);
  });

  it('takes over a confirmed row when the branch has its own work', async () => {
    const clones = twoClones({ rows: [startable('0203', '⏳', 'Luis')] });
    write(clones.anaBranch, 'propio.txt', 'hecho');
    save(clones.anaBranch, 'feat: propio');

    const asked = await runClaim(clones.anaBranch);
    const confirmed = await runClaim(clones.anaBranch, ['--reassign', 'Luis']);

    expect(asked.stderr).toContain('la 0203 está asignada a Luis');
    expect(confirmed.code, confirmed.stderr).toBe(0);
    expect(publishedRow(clones, '0203')).toBe(startable('0203', '🔄', 'Ana'));
  });
});

describe('sdd id claim publica solo la fila', () => {
  it('restores develop when it cannot integrate the published row', async () => {
    const clones = twoClones();
    write(clones.ana, 'local.txt', 'sin publicar');
    save(clones.ana, 'merge: feature/0900');
    installHook(clones.ana, 'pre-merge-commit', ['echo "no pasa" >&2', 'exit 1']);
    const before = [sha(clones.ana, 'develop'), sha(clones.anaBranch, 'HEAD')];

    const result = await runClaim(clones.anaBranch);

    expect(result.code, result.stderr).toBe(0);
    expect(result.text).toContain('develop: no integra la fila publicada; hazlo con sdd merge o a mano: ');
    expect([sha(clones.ana, 'develop'), sha(clones.anaBranch, 'HEAD')]).toEqual(before);
    expect(git(clones.ana, ['status', '--porcelain'])).toBe('');
    expect(publishedRow(clones, '0203')).toBe(startable('0203', '🔄', 'Ana'));
  });

  it('retries on top of a row started meanwhile', async () => {
    const clones = twoClones();
    write(clones.luis, 'ROADMAP.md', read(clones.luis, 'ROADMAP.md').replace(startable('0204'), startable('0204', '🔄', 'Luis')));
    save(clones.luis, 'docs(roadmap): la 0204 arranca');
    const luis = clones.luis.replaceAll('\\', '/');
    installHook(clones.ana, 'pre-push', [`[ -f "${luis}/.git/pushed" ] && exit 0`, `touch "${luis}/.git/pushed"`, `env -u GIT_DIR -u GIT_WORK_TREE git -C "${luis}" push -q origin develop`]);

    const result = await runClaim(clones.anaBranch);

    expect(result.code, result.stderr).toBe(0);
    expect([publishedRow(clones, '0203'), publishedRow(clones, '0204')]).toEqual([startable('0203', '🔄', 'Ana'), startable('0204', '🔄', 'Luis')]);
  });

  it('keeps the line endings of the published roadmap', async () => {
    const clones = twoClones({ eol: '\r\n', now: [startable('0202', '🔄')] });

    const result = await runClaim(clones.anaBranch);

    expect(result.code, result.stderr).toBe(0);
    expect(git(clones.remote, ['diff', '--numstat', 'develop~1', 'develop'])).toBe('1\t1\tROADMAP.md');
  });
});
