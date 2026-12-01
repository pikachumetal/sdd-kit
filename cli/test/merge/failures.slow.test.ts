import { describe, it, expect } from 'vitest';
import { spawn } from 'node:child_process';
import { chmodSync, existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ADR_CLASH, cleanedUp, commitFiles, commitOnBranch, failGate, git, isWindows, mergeFixture, nodeGate, runMerge, sha, write } from './helpers.ts';

describe('un merge del cierre que falla deja la rama destino como estaba', () => {
  it('con la verificación en rojo no fusiona, no empuja y limpia', async () => {
    const fx = mergeFixture('verificacion');
    const before = sha(fx.repo, 'develop');

    const result = await runMerge(join(fx.wt, '0001'), ['--push', '--verify', failGate]);

    expect(result.code).not.toBe(0);
    expect(result.text).toMatch(/verificaci/);
    expect(sha(fx.repo, 'develop')).toBe(before);
    expect(sha(fx.remote, 'develop')).toBe(before);
    expect(cleanedUp(fx)).toBe(true);
  });

  // Fuera de Windows abrir un fichero no lo bloquea para otro proceso.
  it.runIf(isWindows)('con un fichero bloqueado por otro proceso falla con bloqueado: y el fichero, no con verificación:', async () => {
    const fx = mergeFixture('bloqueado');
    const before = sha(fx.repo, 'develop');
    const locked = join(fx.root, 'App.dll');
    const holder = spawn('pwsh', ['-NoProfile', '-Command', `$s = [IO.File]::Open('${locked}', 'Create', 'ReadWrite', 'None'); 'abierto'; Start-Sleep 120`]);
    await new Promise((done) => holder.stdout.once('data', done));
    try {
      const result = await runMerge(join(fx.wt, '0001'), ['--verify', nodeGate(fx.root, `import { writeFileSync } from 'node:fs';\nwriteFileSync(${JSON.stringify(locked)}, 'x');\n`)]);

      expect(result.code).not.toBe(0);
      expect(result.text).toMatch(/bloqueado: .*App\.dll/);
      expect(result.text).not.toMatch(/verificación: código de salida/);
      expect(sha(fx.repo, 'develop')).toBe(before);
      expect(cleanedUp(fx)).toBe(true);
    } finally {
      holder.kill();
    }
  });

  it('con el push rechazado devuelve develop a su commit y limpia', async () => {
    const fx = mergeFixture('rechazo');
    const before = sha(fx.repo, 'develop');
    const rejectHooks = join(fx.root, 'reject-hooks');
    write(rejectHooks, 'pre-receive', '#!/bin/sh\nexit 1\n');
    chmodSync(join(rejectHooks, 'pre-receive'), 0o755);
    git(fx.remote, 'config', 'core.hooksPath', rejectHooks);

    const result = await runMerge(join(fx.wt, '0001'), ['--push']);

    expect(result.code).not.toBe(0);
    expect(result.text).toContain('push');
    expect(sha(fx.repo, 'develop')).toBe(before);
    expect(sha(fx.remote, 'develop')).toBe(before);
    expect(cleanedUp(fx)).toBe(true);
  });
});

describe('rama destino sacada y política de merge', () => {
  it('con develop sacada y con cambios falla con la lista y no la toca', async () => {
    const fx = mergeFixture('sucia');
    const dev = join(fx.wt, 'dev');
    git(fx.repo, 'worktree', 'add', '-q', dev, 'develop');
    write(dev, 'README.md', 'cambio de otra sesión\n');
    const before = sha(fx.repo, 'develop');

    const result = await runMerge(join(fx.wt, '0001'));

    expect(result.code).not.toBe(0);
    expect(result.text).toContain('README.md');
    expect(readFileSync(join(dev, 'README.md'), 'utf8')).toBe('cambio de otra sesión\n');
    expect(sha(fx.repo, 'develop')).toBe(before);
    expect(existsSync(fx.lock)).toBe(false);
  });

  it('con una carpeta merge- con contenido falla con destino sacado: y no la toca', async () => {
    const fx = mergeFixture('ocupada');
    const leftover = join(fx.wt, 'merge-0001');
    write(leftover, 'ajeno.txt', 'de otra sesión\n');
    const before = sha(fx.repo, 'develop');

    const result = await runMerge(join(fx.wt, '0001'));

    expect(result.code).not.toBe(0);
    expect(result.text).toContain('destino sacado: ya existe');
    expect(existsSync(join(leftover, 'ajeno.txt'))).toBe(true);
    expect(sha(fx.repo, 'develop')).toBe(before);
  });
});

describe('el merge del cierre vuelve a comprobar la numeración dentro del cerrojo', () => {
  it('sin --verify, con una ADR cuyo número ya usa develop, no fusiona y deja develop como estaba', async () => {
    const fx = mergeFixture('cierre-numeracion');
    commitOnBranch(fx, 'develop', { '.docs/sdd/decisions/0004-a.md': 'a\n' });
    commitFiles(join(fx.wt, '0001'), { '.docs/sdd/decisions/0004-b.md': 'b\n' }, 'docs: adr 0004');
    const before = sha(fx.repo, 'develop');

    const result = await runMerge(join(fx.wt, '0001'));

    expect(result.code, result.text).toBe(1);
    expect(result.text).toContain(ADR_CLASH.replace('<ref>', 'develop'));
    expect(sha(fx.repo, 'develop')).toBe(before);
    expect(cleanedUp(fx)).toBe(true);
  });
});
