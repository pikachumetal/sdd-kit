import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { edit, git, mergeFixture, nodeGate, publishScript, runMerge, sha, type Fixture } from './helpers.ts';

interface Pass {
  lock: boolean;
  cwd: string;
  head: string;
}

const passesFile = (fx: Fixture) => join(fx.root, 'pasadas.jsonl');

function passes(fx: Fixture): Pass[] {
  if (!existsSync(passesFile(fx))) return [];
  return readFileSync(passesFile(fx), 'utf8').split('\n').filter(Boolean).map((line) => JSON.parse(line) as Pass);
}

// Anota cada pasada (cerrojo de merge, cwd y HEAD), corre `extra` y sale con `exitCode`, o con 1 si el cerrojo estaba cogido.
function recordingGate(fx: Fixture, { exitCode = 0, extra = '' }: { exitCode?: number; extra?: string } = {}): string {
  const [log, lock] = [passesFile(fx), fx.lock].map((path) => JSON.stringify(path));
  return nodeGate(fx.root, `import { appendFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const lock = existsSync(${lock});
const head = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
appendFileSync(${log}, JSON.stringify({ lock, cwd: process.cwd(), head }) + '\\n');
${extra}
process.exit(lock ? 1 : ${exitCode});
`);
}

const publishing = (fx: Fixture, file: string, once: boolean) => `await import(${JSON.stringify(`file:///${writePublisher(fx, file, once).replaceAll('\\', '/')}`)});`;

let publishers = 0;

function writePublisher(fx: Fixture, file: string, once: boolean): string {
  const path = join(fx.root, `publica-${++publishers}.mjs`);
  writeFileSync(path, publishScript(fx, file, once));
  return path;
}

const waitUntil = async (done: () => boolean, label: string) => {
  for (let tries = 0; !done(); tries++) {
    if (tries === 600) throw new Error(`no llegó: ${label}`);
    await new Promise((resolveWait) => setTimeout(resolveWait, 100));
  }
};

describe('la verificación del merge corre fuera del cerrojo de merge', () => {
  it('tras tres intentos con develop cambiando falla y deja las dos ramas como estaban', async () => {
    const fx = mergeFixture('cambia-siempre');
    const branch = sha(fx.repo, 'feature/0001');

    const result = await runMerge(join(fx.wt, '0001'), ['--push', '--verify', recordingGate(fx, { extra: publishing(fx, 'b.ts', false) })]);

    expect(result.code).toBe(1);
    expect(result.text).toContain("merge: 'develop' sigue cambiando tras 3 intentos; relanza el merge en un rato");
    expect(sha(fx.repo, 'feature/0001')).toBe(branch);
    for (const repo of [fx.repo, fx.remote]) expect(git(repo, 'branch', '--contains', branch)).not.toContain('develop');
  });

  it('con cambios sin commitear en la rama sale con 1 sin tocar nada', async () => {
    const fx = mergeFixture('rama-sucia');
    const develop = sha(fx.repo, 'develop');
    edit(join(fx.wt, '0001'), 'feature-0001.txt', '0001', 'sucio');

    const result = await runMerge(join(fx.wt, '0001'), ['--verify', recordingGate(fx)]);

    expect(result.code).toBe(1);
    expect(result.text).toContain("base: 'feature/0001' tiene cambios sin commitear; commitéalos antes de integrar la base");
    expect(existsSync(fx.lock)).toBe(false);
    expect(passes(fx)).toEqual([]);
    expect(sha(fx.repo, 'develop')).toBe(develop);
  });
});

describe('dos cierres a la vez no se esperan con un cerrojo cogido', () => {
  it('el segundo fusiona mientras el primero verifica, y el primero verifica de nuevo lo que se cruza', async () => {
    const fx = mergeFixture('a-la-vez');
    const go = join(fx.root, 'adelante').replaceAll('\\', '/');
    const waiting = `while (!existsSync(${JSON.stringify(go)})) await new Promise((done) => setTimeout(done, 100));`;
    let firstDone = false;

    const first = runMerge(join(fx.wt, '0001'), ['--push', '--verify', recordingGate(fx, { extra: waiting })]).finally(() => (firstDone = true));
    await waitUntil(() => passes(fx).length > 0, 'la primera verificación');
    const second = await runMerge(join(fx.wt, '0002'), ['--push']);
    const secondFinishedFirst = !firstDone;
    writeFileSync(go, '');
    const firstResult = await first;

    expect(second.code, second.text).toBe(0);
    expect(secondFinishedFirst).toBe(true);
    expect(firstResult.code, firstResult.text).toBe(0);
    expect(firstResult.text).toContain("merge: 'develop' cambió durante la verificación; integro y verifico lo que se cruza (2/3)");
    expect(passes(fx).map((pass) => pass.lock)).toEqual([false, false]);
    ['feature/0001', 'feature/0002'].forEach((branch) => git(fx.repo, 'merge-base', '--is-ancestor', branch, 'develop'));
  });
});

