import { describe, it, expect } from 'vitest';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { cleanedUp, edit, git, mergeFixture, pushRemoteCommit, runMerge, saveAll, sha, sleepCommand, write, writePatchSpec } from './helpers.ts';

const fileAt = (repo: string, path: string) => git(repo, 'show', `develop:${path}`);

describe('el merge del cierre espera su turno', () => {
  it('el segundo proceso espera, dice quién tiene el cerrojo y fusiona sobre lo que dejó el primero', async () => {
    const fx = mergeFixture('turno');
    const first = runMerge(join(fx.wt, '0001'), ['--push', '--verify', sleepCommand(6)]);
    for (let waited = 0; !existsSync(fx.lock) && waited < 300; waited++) await new Promise((done) => setTimeout(done, 200));
    const second = runMerge(join(fx.wt, '0002'), ['--push']);
    const results = await Promise.all([first, second]);

    expect(results[0].code, results[0].text).toBe(0);
    expect(results[1].code, results[1].text).toBe(0);
    expect(results[1].text).toMatch(/Esperando el cerrojo de merge: lo tiene feature\/0001/);
    expect(results[1].text).toMatch(/desde \d{4}-\d{2}-\d{2} \d{2}:\d{2}/);
    expect(git(fx.repo, 'log', '--first-parent', '--format=%s', '-2', 'develop')).toBe('merge: feature/0002 en develop\nmerge: feature/0001 en develop');
    expect(sha(fx.repo, 'develop^1^2')).toBe(sha(fx.repo, 'feature/0001'));
    expect(sha(fx.remote, 'develop')).toBe(sha(fx.repo, 'develop'));
  }, 120_000);
});

describe('el merge del cierre parte de la rama destino publicada', () => {
  it('integra los commits del remoto antes de fusionar la feature', async () => {
    const fx = mergeFixture('base');
    const remoteSha = pushRemoteCommit(fx, 'otra-task.txt', 'otra\n');

    const result = await runMerge(join(fx.wt, '0001'), ['--push']);

    expect(result.code, result.text).toBe(0);
    expect(sha(fx.repo, 'develop^1')).toBe(remoteSha);
    expect(sha(fx.repo, 'develop^2')).toBe(sha(fx.repo, 'feature/0001'));
    expect(sha(fx.remote, 'develop')).toBe(sha(fx.repo, 'develop'));
  });

  it('une las filas y líneas que dos ramas añaden a los registros', async () => {
    const fx = mergeFixture('registros');
    for (const id of ['0001', '0002']) {
      const feature = join(fx.wt, id);
      edit(feature, '.docs/sdd/roadmap.md', '| 0100 | base |', `| 0100 | base |\n| ${id} | fila ${id} |`);
      edit(feature, '.docs/sdd/changelog.md', '- base', `- base\n- línea ${id}`);
      writePatchSpec(feature, id);
      saveAll(feature, `docs: cierre del patch ${id}`);
    }

    const first = await runMerge(join(fx.wt, '0001'), ['--push']);
    const second = await runMerge(join(fx.wt, '0002'), ['--push']);

    expect(first.code, first.text).toBe(0);
    expect(second.code, second.text).toBe(0);
    const roadmap = fileAt(fx.repo, '.docs/sdd/roadmap.md');
    expect(roadmap).toMatch(/\| 0100 \| base \|\n\| 0001 \| fila 0001 \|\n\| 0002 \| fila 0002 \|\n\n## Deuda/);
    const changelog = fileAt(fx.repo, '.docs/sdd/changelog.md');
    expect(changelog).toMatch(/- base\n- línea 0001\n- línea 0002\n\n## \[0\.1\.0\]/);
    const log = fileAt(fx.repo, '.docs/sdd/estimation-log.md');
    expect(log).toContain('patch-0001-fixture');
    expect(log).toContain('patch-0002-fixture');
    expect(`${roadmap}${changelog}${log}`).not.toMatch(/<<<<<<<|>>>>>>>/);
    expect(sha(fx.remote, 'develop')).toBe(sha(fx.repo, 'develop'));
  });

  it('con otro conflicto falla con la lista de ficheros y deja develop en la base integrada', async () => {
    const fx = mergeFixture('conflicto');
    const remoteSha = pushRemoteCommit(fx, 'README.md', 'remoto\n');
    const feature = join(fx.wt, '0001');
    write(feature, 'README.md', 'feature\n');
    saveAll(feature, 'feat: README de la feature');

    const result = await runMerge(feature, ['--push']);

    expect(result.code).not.toBe(0);
    expect(result.text).toContain('README.md');
    expect(sha(fx.repo, 'develop')).toBe(remoteSha);
    expect(sha(fx.remote, 'develop')).toBe(remoteSha);
    expect(cleanedUp(fx)).toBe(true);
  });
});
