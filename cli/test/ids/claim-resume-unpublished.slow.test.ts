import { describe, it, expect, vi } from 'vitest';
import { git } from './helpers.ts';
import { read, runClaim, save, write } from './claim-fixture.ts';
import { MINE, TAKEN, publishedRow, startable, twoClones } from './two-clones.ts';

vi.setConfig({ testTimeout: 120_000 });

describe('sdd id claim retoma lo que no está publicado', () => {
  it('resumes an unpublished row', async () => {
    const clones = twoClones({ rows: [startable('0204')] });
    write(clones.ana, 'ROADMAP.md', read(clones.ana, 'ROADMAP.md').replace(startable('0204'), `${startable('0204')}\n${startable('0203')}`));
    save(clones.ana, 'docs(roadmap): reserva 0203');

    const started = await runClaim(clones.anaBranch);
    const resumed = await runClaim(clones.anaBranch);
    git(clones.anaBranch, ['checkout', '-q', '-b', 'feature/0203-other']);
    const other = await runClaim(clones.anaBranch);

    expect(started.text).toContain("roadmap: la 0203 pasa a 🔄 en Now de 'develop' local, sin publicar");
    expect(publishedRow(clones, '0203')).toBe('');
    expect([resumed.code, resumed.text.split('\n').at(-1)]).toEqual([0, MINE]);
    expect([other.code, TAKEN.test(other.stderr)]).toEqual([1, true]);
  });

  it('resumes without a remote', async () => {
    const clones = twoClones();
    git(clones.ana, ['remote', 'remove', 'origin']);

    await runClaim(clones.anaBranch);
    const resumed = await runClaim(clones.anaBranch);
    git(clones.anaBranch, ['checkout', '-q', '-b', 'feature/0203-other']);
    const other = await runClaim(clones.anaBranch);

    expect([resumed.code, resumed.text]).toEqual([0, `sin remoto: la 0203 vale (contador local)\n${MINE}`]);
    expect([other.code, TAKEN.test(other.stderr)]).toEqual([1, true]);
  });

  it('marks an unpublished row in tracker mode', async () => {
    const clones = twoClones({ rows: [startable('0204')], config: { ids: { mode: 'tracker' }, merge: { into: 'develop' } } });
    write(clones.ana, 'ROADMAP.md', read(clones.ana, 'ROADMAP.md').replace(startable('0204'), `${startable('0204')}\n${startable('0203')}`));
    save(clones.ana, 'docs(roadmap): fila 0203');

    const result = await runClaim(clones.anaBranch);

    expect([result.code, result.text]).toEqual([0, "roadmap: la 0203 pasa a 🔄 en Now de 'develop' local, sin publicar"]);
    expect(git(clones.remote, ['tag'])).toBe('');
  });
});
