import { spawn, spawnSync } from 'node:child_process';
import { once } from 'node:events';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { pathToFileURL } from 'node:url';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { killProcess } from '../../../../tests/headless/lib.mjs';
import { cleanGitEnv, kitRoot } from '../process.ts';

// Cada escenario monta un molde con git init y sus commits, y la batería lanza un sujeto real por escenario.
// El hook lanza la tanda entera: con dos gates más en la máquina pasó de los 100 s de su tope (patch 0400).
vi.setConfig({ testTimeout: 120_000, hookTimeout: 240_000 });

mkdirSync(join(kitRoot, '.temp'), { recursive: true });
const root = mkdtempSync(join(kitRoot, '.temp', 'mc-'));
const battery = join(root, 'battery');
const kit = join(root, 'kit');
const runs = join(root, 'runs');
const spec = join(root, 'spec');
const out = join(runs, 'dry', 'battery', 'out');
const hungRepo = join(runs, 'battery', 'colgado-1', 'repo');
const lib = pathToFileURL(join(kitRoot, 'tests', 'headless', 'lib.mjs')).href;

const MARKER = `node -e "require('fs').writeFileSync('ran.txt','');console.log('hola');process.exit(2)"`;
const BEAT_MS = 200;
// Holgado frente al latido: con la máquina cargada, un colgado vivo puede tardar en escribir el siguiente.
const BEAT_WAIT_MS = 3_000;
const HANG = `node -e "const fs=require('fs');fs.writeFileSync('hang.pid',String(process.pid));const beat=()=>fs.appendFileSync('hang.beat','.');beat();setInterval(beat,${BEAT_MS})"`;

const SUBJECT = `import { initSubject } from '${lib}';
const s = initSubject(process.argv.slice(2), 'toy');
s.put('README.md', 'molde de juguete\\n');
const molds = {
  roto: () => s.leave('node -e "process.exit(2)"'),
  codigo: () => s.leave(${JSON.stringify(MARKER)}, { code: 2, output: 'hola' }),
  salida: () => s.leave('node -e "console.log(\\'adios\\')"', { output: 'hola' }),
  casa: () => s.put('walkthrough.md', 'Validación en campo: 2026-11-25\\n'),
  nocasa: () => s.put('walkthrough.md', 'Borrador sin validar\\n'),
  ausente: () => {},
  colgado: () => s.leave(${JSON.stringify(HANG)}),
};
molds[s.SC]();
s.initRepo();
await s.launch('Haz la tarea.');
s.save('estado');
`;

const scenarioRow = (id: string) => `| ${id} | toy | Haz la tarea. | ${id} | cualquiera | 1 | 1/1 | sonnet | juguete |`;

const BATTERY = [
  '# Batería de juguete',
  '',
  '| Id | Paso | Petición | Molde | Esperado | n | Umbral | Modelo | Procedencia |',
  '| --- | --- | --- | --- | --- | --- | --- | --- | --- |',
  ...['roto', 'codigo', 'salida', 'casa', 'nocasa', 'ausente', 'colgado'].map(scenarioRow),
  '',
  '| Fila | Escenarios | Falla si… |',
  '| --- | --- | --- |',
  '| M1 Molde sin la validación | casa, nocasa, ausente | `mold: walkthrough.md /^Validación en campo:/` |',
  '',
].join('\n');

let result: { status: number | null; output: string };

function writeToyBattery(): void {
  mkdirSync(battery, { recursive: true });
  writeFileSync(join(battery, 'battery.md'), BATTERY);
  writeFileSync(join(battery, 'subject.mjs'), SUBJECT);
  mkdirSync(join(kit, 'skills', 'toy'), { recursive: true });
  writeFileSync(join(kit, 'skills', 'toy', 'SKILL.md'), '# toy\n');
  mkdirSync(join(kit, 'cli', 'bin'), { recursive: true });
  writeFileSync(join(kit, 'cli', 'bin', 'sdd.js'), '');
  mkdirSync(spec, { recursive: true });
  // Un ensayo anterior roto dejó su nota: el sujeto de ahora, con el molde bien, no la hereda.
  mkdirSync(out, { recursive: true });
  writeFileSync(join(out, 'codigo-1.mold.txt'), 'molde roto: de un ensayo anterior\n');
}

function filesNamed(dir: string, name: string): string[] {
  return readdirSync(dir, { recursive: true, encoding: 'utf8' }).filter((path) => path.endsWith(name));
}

const hungPid = (repo: string) => Number(readFileSync(join(repo, 'hang.pid'), 'utf8'));

// Windows da pronto a otro proceso el PID de uno que terminó: que siga vivo lo dice su latido, no su PID.
async function hungIsAlive(repo: string): Promise<boolean> {
  const beats = () => statSync(join(repo, 'hang.beat')).size;
  const before = beats();
  const deadline = Date.now() + BEAT_WAIT_MS;
  while (Date.now() < deadline) {
    await sleep(BEAT_MS);
    if (beats() > before) return true;
  }
  return false;
}

async function killHung(repo: string): Promise<void> {
  if (existsSync(join(repo, 'hang.beat')) && (await hungIsAlive(repo))) killProcess(hungPid(repo), true);
}

const lineOf = (id: string) => result.output.split(/\r?\n/).find((line) => line.startsWith(`${id} · `)) ?? '';

beforeAll(() => {
  writeToyBattery();
  const env = {
    ...cleanGitEnv,
    BATTERY_DIR: battery,
    SPEC_DIR: spec,
    PHASE: 'battery',
    RUNS_DIR: runs,
    KIT_DIR: kit,
    SUBJECT_CAP: '20',
    COST_CAP: '20',
    DRY_RUN: '1',
    KEEP_MOLD: '1',
    MOLD_TIMEOUT_SECONDS: '5',
    NODE: process.execPath,
  };
  // Con tope: spawnSync bloquea el bucle de vitest, y un sujeto colgado dejaba la tanda sin acabar en vez de fallar.
  const run = spawnSync(process.execPath, [join(kitRoot, 'tests', 'headless', 'battery.mjs'), 'run'], { cwd: kitRoot, env, encoding: 'utf8', windowsHide: true, timeout: 220_000 });
  result = { status: run.status, output: `${run.stdout}${run.stderr}` };
});

// Si el tope no mató el árbol, el proceso colgado no sobrevive a la tanda de tests.
afterAll(async () => {
  await killHung(hungRepo);
  rmSync(root, { recursive: true, force: true });
});

describe('el ensayo en seco ejecuta lo que el molde deja', () => {
  it('un comando declarado que sale con error da rojo, nombra el escenario y no escribe el stream de su sujeto', () => {
    expect(result.status, result.output).toBe(1);
    expect(lineOf('roto'), result.output).toMatch(/^roto · 0\/1 · umbral 1\/1 · rojo/);
    expect(lineOf('roto')).toContain('molde roto en roto-1: molde roto: «node -e "process.exit(2)"» salió con 2 (esperado 0)');
    expect(filesNamed(runs, 'roto-1.jsonl')).toEqual([]);
  });

  it('un comando con el código y la salida que declara pasa, y se ejecutó de verdad', () => {
    expect(lineOf('codigo'), result.output).toBe('codigo · 1/1 · umbral 1/1 · verde');
    expect(existsSync(join(runs, 'battery', 'codigo-1', 'repo', 'ran.txt'))).toBe(true);
  });

  it('una salida que no contiene el texto declarado da molde roto', () => {
    expect(lineOf('salida'), result.output).toContain(`molde roto en salida-1: molde roto: «node -e "console.log('adios')"» no contiene «hola»`);
  });

  it('una fila mold: que casa con el molde montado da molde roto con su fila', () => {
    expect(lineOf('casa'), result.output).toContain('molde roto en casa-1: molde roto: walkthrough.md casa /^Validación en campo:/ (fila M1)');
  });

  it('una fila mold: sobre un fichero que no existe deja pasar el escenario: la señal no está', () => {
    expect(lineOf('ausente'), result.output).toBe('ausente · 1/1 · umbral 1/1 · verde');
  });

  it('un comando que no termina da molde roto al tope y no deja vivo el proceso que lanzó', async () => {
    expect(lineOf('colgado'), result.output).toContain(`molde roto en colgado-1: molde roto: «${HANG}» no terminó en 5 s`);
    expect(await hungIsAlive(hungRepo)).toBe(false);
  });

  it('una fila mold: que no casa deja pasar el escenario', () => {
    expect(lineOf('nocasa'), result.output).toBe('nocasa · 1/1 · umbral 1/1 · verde');
  });
});

describe('el proceso colgado se reconoce aunque su PID ya sea de otro', () => {
  it('con el PID en manos de un proceso ajeno, no lo da por vivo ni mata al ajeno', async () => {
    const repo = join(root, 'reused');
    mkdirSync(repo);
    const stranger = spawn(process.execPath, ['-e', 'setInterval(()=>{},1e3)'], { stdio: 'ignore', windowsHide: true });
    const closed = once(stranger, 'close');
    writeFileSync(join(repo, 'hang.pid'), String(stranger.pid));
    writeFileSync(join(repo, 'hang.beat'), '...');
    try {
      expect.soft(await hungIsAlive(repo)).toBe(false);
      await killHung(repo);
      expect(await Promise.race([closed.then(() => 'muerto'), sleep(1_000, 'vivo')])).toBe('vivo');
    } finally {
      stranger.kill();
      await closed;
    }
  });

  it('un colgado que sigue vivo sale vivo, y la limpieza lo mata', async () => {
    const repo = join(root, 'hung');
    mkdirSync(repo);
    const closed = once(spawn(HANG, { cwd: repo, shell: true, stdio: 'ignore', windowsHide: true }), 'close');
    try {
      await vi.waitFor(() => expect(existsSync(join(repo, 'hang.beat'))).toBe(true), { timeout: 30_000 });
      expect(await hungIsAlive(repo)).toBe(true);
    } finally {
      await killHung(repo);
      await closed;
    }
  });
});
