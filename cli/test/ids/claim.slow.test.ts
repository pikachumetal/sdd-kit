import { describe, it, expect, vi } from 'vitest';
import { git } from './helpers.ts';
import { BRANCH, ROADMAP, claimFixture, counter, publishFromOther, read, remoteRoadmap, runClaim, save, setDebtDestination, sha, write } from './claim-fixture.ts';
import { twoClones } from './two-clones.ts';

vi.setConfig({ testTimeout: 120_000 });

const OTHER_ROW = '| 0203 | La del otro clon | ⏳ |';
const RENAMED = 'feature/0205-single-id-sequence';
const NEXT_BRANCH = 'feature/0204-single-id-sequence';
const STARTED_ROADMAP = ['## Now', '', '| # | Ref | Ítem | Estado |', '| --- | --- | --- | --- |', '| 0203 | — | **Ids** | 🔄 |', ''].join('\n');

describe('sdd id claim publica la reserva', () => {
  it('refuses a dirty develop worktree', async () => {
    const fx = claimFixture();
    write(fx.repo, 'notas.txt', 'a medias');
    const before = sha(fx.repo, 'develop');

    const result = await runClaim(fx.wt);

    expect(result.code).toBe(1);
    expect(result.stderr).toContain(`destino con cambios: ${fx.repo}; límpialo y relanza sdd id claim`);
    expect(sha(fx.repo, 'develop')).toBe(before);
    expect(sha(fx.remote, 'develop')).not.toBe(before);
  });
});

describe('sdd id claim renumera si otro publicó el id', () => {
  function renumberFixture() {
    const fx = claimFixture({ rows: ['| 0203 | Ids | ⏳ |', '| 0204 | Otra, tras 0203 y `parent: 0203`; en la 0203 se vio | ⏳ |'] });
    setDebtDestination(fx.repo, '**Actuar → 0203**');
    git(fx.wt, ['merge', '-q', '--ff-only', 'develop']);
    publishFromOther(fx, OTHER_ROW);
    return fx;
  }

  it('renumbers when another clone published the id', async () => {
    const fx = renumberFixture();

    const result = await runClaim(fx.wt);

    expect(result.code, result.text + result.stderr).toBe(0);
    expect(result.text).toContain('id: la 0203 ya la tiene otro en origin/develop; la 0203 pasa a 0205');
    expect(result.text).toContain(`rama: ${BRANCH} → ${RENAMED}`);
    expect(result.text).toContain(`worktree: la carpeta sigue en ${fx.wt}`);
    expect(git(fx.repo, ['log', '--format=%s', 'develop'])).toContain('chore(roadmap): la 0203 pasa a 0205');
    const roadmap = remoteRoadmap(fx);
    expect(roadmap).toContain(OTHER_ROW);
    expect(roadmap).toContain('| 0205 | Ids | ⏳ |');
    expect(roadmap).toContain('| 0204 | Otra, tras 0205 y `parent: 0205`; en la 0203 se vio | ⏳ |');
    expect(roadmap).toContain('**Actuar → 0205**');
    expect(counter(fx)).toBe('0205');
    expect(git(fx.repo, ['branch', '--list', BRANCH])).toBe('');
    expect(git(fx.wt, ['branch', '--show-current'])).toBe(RENAMED);
  });

  it('does not fast-forward a dirty branch', async () => {
    const fx = claimFixture();
    publishFromOther(fx, OTHER_ROW);
    write(fx.wt, ROADMAP, `${read(fx.wt, ROADMAP)}\n`);

    const result = await runClaim(fx.wt);

    expect(result.text).toContain('rama: cambios sin commitear; no avanza a develop');
    expect(git(fx.wt, ['branch', '--show-current'])).toBe(NEXT_BRANCH);
  });
});

describe('sdd id claim con el push rechazado', () => {
  it('rolls back on a merge conflict', async () => {
    const fx = claimFixture();
    git(fx.other, ['pull', '-q', 'origin', 'develop']);
    write(fx.other, 'conflicto.txt', 'del otro');
    save(fx.other, 'feat: otro');
    git(fx.other, ['push', '-q', 'origin', 'develop']);
    write(fx.repo, 'conflicto.txt', 'mío');
    save(fx.repo, 'feat: mío');
    const before = sha(fx.repo, 'develop');

    const result = await runClaim(fx.wt);

    expect(result.code).toBe(1);
    expect(sha(fx.repo, 'develop')).toBe(before);
  });
});

describe('sdd id claim con la fila ya cogida', () => {
  it('stops the second clone and names who started it', async () => {
    const fx = claimFixture({ rows: [] });
    git(fx.other, ['config', 'user.name', 'Ana']);
    write(fx.other, 'ROADMAP.md', STARTED_ROADMAP);
    save(fx.other, 'docs(roadmap): la 0203 arranca');
    git(fx.other, ['push', '-q', 'origin', 'develop']);
    const before = sha(fx.repo, 'develop');

    const result = await runClaim(fx.wt);

    expect(result.code, result.text).toBe(1);
    expect(result.stderr).toMatch(/la 0203 ya está en curso: la arrancó Ana el \d{4}-\d{2}-\d{2} a las \d{2}:\d{2}$/);
    expect([sha(fx.repo, 'develop'), sha(fx.wt, 'HEAD')]).toEqual([before, before]);
  });
});

describe('sdd id claim con merge.push false', () => {
  it('publishes only the started row and stops the second clone', async () => {
    const clones = twoClones();
    write(clones.ana, 'local.txt', 'sin publicar');
    save(clones.ana, 'merge: feature/0900');
    git(clones.luis, ['checkout', '-q', '-b', BRANCH]);
    const before = sha(clones.remote, 'develop');

    const started = await runClaim(clones.anaBranch);
    const second = await runClaim(clones.luis);

    expect(started.code, started.stderr).toBe(0);
    expect(started.text).toContain('id: 0203 ya estaba en origin/develop\nroadmap: la 0203 pasa a 🔄 en Now; publicada en origin/develop');
    expect(git(clones.remote, ['rev-list', '--count', `${before}..develop`])).toBe('1');
    expect(git(clones.remote, ['diff', '--name-only', before, 'develop'])).toBe('ROADMAP.md');
    expect(git(clones.remote, ['log', '-1', '--format=%an|%s|%(trailers:key=Rama,valueonly,separator=)', 'develop'])).toBe(`Ana|docs(roadmap): la 0203 arranca|${BRANCH}`);
    expect(git(clones.ana, ['log', '--format=%s', 'origin/develop..develop'])).toContain('merge: feature/0900');
    expect(git(clones.ana, ['rev-list', '--count', 'develop..origin/develop'])).toBe('0');
    expect(second.code, second.text).toBe(1);
    expect(second.stderr).toMatch(/la 0203 ya está en curso: la arrancó Ana el \d{4}-\d{2}-\d{2} a las \d{2}:\d{2}$/);
  });
});
