import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import {
  escapeRegExp,
  findLeak,
  gitUserConfig,
  isCommonUser,
  machineUser,
  machineUserPattern,
  readEvidence,
  USER_PATH_PATTERN,
  type EvidenceFile,
} from './privacy.ts';
import { cleanGitEnv, kitRoot, run, type RunResult } from './process.ts';

const tools = join(kitRoot, 'tests', 'headless', 'extract.mjs');

const tempFile = (name: string, content: string): string => {
  const path = join(mkdtempSync(join(tmpdir(), 'privacy-')), name);
  writeFileSync(path, content);
  return path;
};

const ACCOUNT_EMAIL = 'cuenta.falsa@example.net';

// Una carpeta con su .claude.json falso, o sin él: ningún test lee el de la máquina.
const accountDir = (content?: string): string => {
  const dir = mkdtempSync(join(tmpdir(), 'account-'));
  if (content !== undefined) writeFileSync(join(dir, '.claude.json'), content);
  return dir;
};
const accountJson = JSON.stringify({ oauthAccount: { emailAddress: ACCOUNT_EMAIL } });
const fakeAccount = accountDir(accountJson);

function runTools(args: string[], options: { input?: string; env?: NodeJS.ProcessEnv } = {}): RunResult {
  return run(process.execPath, [tools, ...args], { input: options.input, env: { ...cleanGitEnv, CLAUDE_CONFIG_DIR: fakeAccount, ...options.env } });
}

function gitUserEnv(globalName: string): NodeJS.ProcessEnv {
  return { GIT_CONFIG_GLOBAL: tempFile('gitconfig', `[user]\n\tname = ${globalName}\n`) };
}

describe('El lanzador de sujetos oculta el home y el usuario', () => {
  it('extract.mjs falla con el email de la cuenta de ~/.claude.json, sin escribir la salida ni el valor', () => {
    const home = accountDir(accountJson);
    const env = { CLAUDE_CONFIG_DIR: undefined, USERPROFILE: home, HOME: home };

    const leak = runTools(['clean', '/c/runs/x'], { input: `userEmail: ${ACCOUNT_EMAIL}`, env });
    const clean = runTools(['clean', '/c/runs/x'], { input: 'commits de Fixture', env });

    expect(leak).toEqual({ output: 'la salida lleva el email de la cuenta de Claude: no se guarda', code: 3 });
    expect(clean).toEqual({ output: 'commits de Fixture', code: 0 });
  });
});

// La evidencia del índice: recorrer las carpetas con un statSync por entrada costaba 2,7 s de los 10 del hook, y
// --others o --deleted, otro segundo; lo que aún no está en el índice lo mira el pre-commit al añadirlo (patch 0325).
// Toda subcarpeta de la tarea: las fugas que se escaparon estaban en campaign/.
function repoEvidence(): string[] {
  const args = ['-c', 'core.quotePath=false', 'ls-files', '--', '.docs/sdd/specs', '.docs/sdd/changes', 'tests'];
  const result = run('git', args, { cwd: kitRoot });
  // Un error de git no es «sin evidencia»: la revisión pasaría sin mirar nada.
  if (result.code !== 0) throw new Error(`git ${args.join(' ')}: ${result.output}`);
  return result.output
    .split(/\r?\n/)
    .filter((path) => (/^\.docs\/sdd\/(specs|changes)\//.test(path) && path.split('/').length > 5) || /^tests\/[^/]+-(red|green)\.md$/i.test(path));
}

describe('La evidencia de los sujetos no lleva el home de la máquina', () => {
  const because = 'el repo es público: pasa las salidas por tests/headless/extract.mjs clean';
  let evidence: EvidenceFile[];

  // Lee ~35.000 ficheros de evidencia: en el runner con 8 workers pasa de los 10 s por defecto de un hook.
  beforeAll(async () => {
    evidence = await readEvidence(repoEvidence());
  }, 120_000);

  it('revisa también las salidas de las baterías, de las pasadas de fix y de las campañas', () => {
    expect(evidence.some((file) => /\/(battery|fix)[^/]*\/out\//i.test(file.path))).toBe(true);
    expect(evidence.some((file) => /\/campaign\/out\//i.test(file.path))).toBe(true);
  });

  it('ningún fichero de specs/ o changes/ (red, green o refactor) tiene una ruta de usuario', () => {
    expect(findLeak(evidence, USER_PATH_PATTERN), because).toEqual([]);
  });

  it('ni el usuario de esta máquina suelto (ls -l)', (context) => {
    const user = machineUser();
    if (isCommonUser(user)) context.skip(`el usuario de esta máquina, ${user}, es una palabra corriente: casaría con cualquier salida`);
    expect(findLeak(evidence, machineUserPattern()), because).toEqual([]);
  });

  it('lee el user.name de git en UTF-8 aunque la consola no lo sea (ticket de la feature 0099 §1)', () => {
    expect(gitUserConfig('user.name', { ...cleanGitEnv, ...gitUserEnv('Àlice Liddell') })).toBe('Àlice Liddell');
  });

  it('ni el user.name de git de esta máquina (ticket del patch 0080 §2)', (context) => {
    const name = gitUserConfig('user.name');
    if (name === '') context.skip('esta máquina no tiene user.name en git');
    expect(findLeak(evidence, new RegExp(escapeRegExp(name), 'i')), 'el repo es público: no se guarda una salida con la identidad de la máquina').toEqual([]);
  });

  it('ni el user.email de git de esta máquina', (context) => {
    const email = gitUserConfig('user.email');
    if (email === '') context.skip('esta máquina no tiene user.email en git');
    expect(findLeak(evidence, new RegExp(escapeRegExp(email), 'i')), 'el repo es público: no se guarda una salida con la identidad de la máquina').toEqual([]);
  });
});
