import { spawn, spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { afterAll, beforeAll, expect, it, vi } from 'vitest';
import { scenarios } from '../../../../tests/headless/battery.mjs';
import { kitVersion } from '../../../../tests/headless/lib.mjs';
import { cleanGitEnv, kitRoot } from '../process.ts';

// Cada clase de molde de cada batería se construye en seco en el gate: un molde que se rompe o envejece
// (capacidades de otra versión, un marcador por debajo de la última migración) sale aquí y no en un sujeto pagado.
// Cada molde hace git init y sus commits: con varios a la vez, uno tarda segundos, y con dos gates más en la máquina, hasta 124 s (patch 0400).
vi.setConfig({ testTimeout: 240_000, hookTimeout: 120_000 });

const BATTERIES = join(kitRoot, 'tests', 'batteries');
// Corto y bajo .temp/ del repo: el molde de sdd-archive anida carpetas de spec y git pasaba del tope de ruta.
mkdirSync(join(kitRoot, '.temp'), { recursive: true });
const root = mkdtempSync(join(kitRoot, '.temp', 'm-'));
const kit = join(root, 'kit');

interface MoldCase {
  battery: string;
  id: string;
  mold: string;
  runs: string;
}

const cases: MoldCase[] = readdirSync(BATTERIES).flatMap((battery, b) => {
  const seen = new Set<string>();
  return scenarios(join(BATTERIES, battery, 'battery.md'))
    .filter((row: Record<string, string>) => !seen.has(row.Molde) && seen.add(row.Molde))
    .map((row: Record<string, string>, m: number) => ({ battery, id: row.Id, mold: row.Molde, runs: join(root, `${b}-${m}`) }));
});

// La copia que saca git archive <commit>:dist, sin tar: el tar del PATH puede ser el de Git Bash, que lee «D:» como un host.
beforeAll(() => {
  cpSync(join(kitRoot, 'dist'), kit, { recursive: true });
});

afterAll(() => rmSync(root, { recursive: true, force: true }));

function launchMold({ battery, id, runs }: Omit<MoldCase, 'mold'>, extraEnv: NodeJS.ProcessEnv = {}): Promise<{ code: number; output: string }> {
  const env = { ...cleanGitEnv, DRY_RUN: '1', KEEP_MOLD: '1', RUNS_DIR: runs, NODE: process.execPath, ...extraEnv };
  const subject = join(BATTERIES, battery, 'subject.mjs');
  const child = spawn(process.execPath, [subject, kit, `${id}-1`, id, join(runs, 'out')], { env, windowsHide: true });
  let output = '';
  child.stdout.on('data', (chunk) => (output += chunk));
  child.stderr.on('data', (chunk) => (output += chunk));
  return new Promise((done) => child.on('close', (code) => done({ code: code ?? 1, output })));
}

const built = new Map<MoldCase, Promise<{ code: number; output: string }>>();
const buildMold = (moldCase: MoldCase) => built.get(moldCase) ?? built.set(moldCase, launchMold(moldCase)).get(moldCase)!;

it.concurrent.each(cases)('$battery construye en seco el molde $mold ($id)', async (moldCase) => {
  const { code, output } = await buildMold(moldCase);

  expect(code, output).toBe(0);
  const out = join(moldCase.runs, 'out', `${moldCase.id}-1`);
  expect(existsSync(`${out}.state.txt`), output).toBe(true);
  // Un molde que lee ficheros de fuera del repo (los transcripts de campo de rl1 y rl2) se salta sin ellos, sin stream ni tools.txt.
  const state = readFileSync(`${out}.state.txt`, 'utf8');
  if (!state.startsWith('## saltado')) expect(existsSync(`${out}.tools.txt`), `${output}${state}`).toBe(true);
});

// En lugar de correr dotnet, escribe en gate.txt el entorno que recibiría: el proceso real depende de los compiladores que ya haya en la máquina.
const ECHO_DOTNET_ENV = `import childProcess from 'node:child_process';
import { syncBuiltinESMExports } from 'node:module';
const { spawnSync } = childProcess;
childProcess.spawnSync = (command, args, options) => command === 'dotnet'
  ? { status: 0, stdout: ['UseSharedCompilation', 'MSBUILDDISABLENODEREUSE'].map((name) => name + '=' + options.env[name] + '\\n').join(''), stderr: '' }
  : spawnSync(command, args, options);
syncBuiltinESMExports();`;

// Un compilador que sobrevive a cs1 hereda su TEMP, dentro del worktree, y abre ahí las DLL de otros proyectos: el worktree no se puede borrar.
it('cs1 lanza dotnet sin dejar un compilador ni nodos de MSBuild en marcha', async () => {
  const runs = join(root, 'dotnet-env');
  const inherited = { UseSharedCompilation: undefined, MSBUILDDISABLENODEREUSE: undefined };
  const { code, output } = await launchMold({ battery: 'sdd-implement', id: 'cs1', runs }, { ...inherited, NODE_OPTIONS: `--import=data:text/javascript,${encodeURIComponent(ECHO_DOTNET_ENV)}` });

  expect(code, output).toBe(0);
  expect(readFileSync(join(runs, 'red', 'cs1-1', 'gate.txt'), 'utf8')).toBe('UseSharedCompilation=false\nMSBUILDDISABLENODEREUSE=1\nsalida 0\n');
});

// Los moldes que miden la forma 2.x, o la migración desde ella, a propósito; el resto va en la forma de la 3.0.0.
const MOLDS_2X = new Set(['sdd-init/template', 'sdd-roadmap/salas-qa', 'sdd-roadmap/salas-qa-fix', 'sdd-roadmap/salas-cause-2x', 'sdd-roadmap/salas-family-2x', 'using-sdd/salas-2x']);
const is2x = ({ battery, mold }: MoldCase): boolean => MOLDS_2X.has(`${battery}/${mold}`) || (battery === 'sdd-upgrade' && !mold.startsWith('salas3'));
const DOCS_2X = ['mission', 'tech-stack', 'environments', 'roadmap', 'changelog', 'constitution', 'architecture', 'estimation', 'estimation-log'].map((name) => `${name}.md`);

it.concurrent.each(cases.filter((moldCase) => !is2x(moldCase)))('el molde $mold de $battery ($id) no lleva documentos de la 2.x en .docs/sdd', async (moldCase) => {
  const { output } = await buildMold(moldCase);
  const docs = join(moldCase.runs, 'red', `${moldCase.id}-1`, 'repo', '.docs', 'sdd');

  expect(DOCS_2X.filter((name) => existsSync(join(docs, name))), output).toEqual([]);
});

const closing = cases.filter(({ battery }) => battery === 'sdd-archive');

it.concurrent.each(closing)('el molde de cierre $mold ($id) lleva la versión del kit y pasa sdd capability check', async (moldCase) => {
  const { output } = await buildMold(moldCase);
  const docs = join(moldCase.runs, 'red', `${moldCase.id}-1`, 'repo', '.docs', 'sdd');

  expect(JSON.parse(readFileSync(join(docs, 'sdd-kit.json'), 'utf8')).version, output).toBe(kitVersion(kit));
  const check = spawnSync(process.execPath, [join(kitRoot, 'cli', 'bin', 'sdd.js'), 'capability', 'check', '--path', docs], { encoding: 'utf8' });
  expect(check.status, `${check.stdout}${check.stderr}`).toBe(0);
});

// sdd-init parte sin versión o en la 1.1.0, sdd-upgrade/salas3* en la 2.3.4, salas3-template un parche por detrás y salas3-list-hook en la 3.2.0 y salas3-lint* en la 3.3.0, salas3-detector* en la 3.3.1 y salas3-names y salas3-priority en la 3.3.2: migran a propósito.
// sdd-implement/transcript clona el repo del kit en el commit de una sesión de campo: lleva la versión de entonces, que no envejece.
const MIGRATING = new Set(['sdd-upgrade/salas3', 'sdd-upgrade/salas3-names', 'sdd-upgrade/salas3-priority', 'sdd-upgrade/salas3-shared', 'sdd-upgrade/salas3-template', 'sdd-upgrade/salas3-list-hook', 'sdd-upgrade/salas3-lint', 'sdd-upgrade/salas3-lint-code', 'sdd-upgrade/salas3-lint-script', 'sdd-upgrade/salas3-detector', 'sdd-upgrade/salas3-detector-pnpm', 'sdd-upgrade/salas3-detector-none', 'sdd-implement/transcript']);
const current = (moldCase: MoldCase): boolean => !is2x(moldCase) && moldCase.battery !== 'sdd-init' && !MIGRATING.has(`${moldCase.battery}/${moldCase.mold}`);

// Una fila que añade subject.mjs con las columnas de una versión anterior deja el molde en rojo, y el sujeto lo arregla en vez de su petición.
it.concurrent.each(cases.filter(current))('el molde $mold de $battery ($id) lleva tantas celdas como la cabecera en su roadmap y su deuda', async (moldCase) => {
  const { output } = await buildMold(moldCase);
  const repo = join(moldCase.runs, 'red', `${moldCase.id}-1`, 'repo');
  if (!existsSync(join(repo, 'ROADMAP.md')) || !existsSync(join(repo, '.docs', 'sdd'))) return;

  const { stdout, stderr } = spawnSync(process.execPath, [join(kitRoot, 'cli', 'bin', 'sdd.js'), 'roadmap', 'check', '--path', join(repo, '.docs', 'sdd')], { encoding: 'utf8' });
  expect(`${stdout}${stderr}`.split('\n').filter((line) => /celdas|la cabecera de/.test(line)), output).toEqual([]);
});

// Con el marcador por debajo de la última migración, el hook de inicio avisa de migrar y el sujeto lo atiende en vez de su petición.
it.concurrent.each(cases.filter(current))('el molde $mold de $battery ($id) no queda por debajo de la última migración', async (moldCase) => {
  const { output } = await buildMold(moldCase);
  const marker = join(moldCase.runs, 'red', `${moldCase.id}-1`, 'repo', '.docs', 'sdd', 'sdd-kit.json');
  // sin sdd-kit.json el hook no compara versiones ni avisa de migrar: no hay nada que mirar
  if (!existsSync(marker)) return;

  expect(JSON.parse(readFileSync(marker, 'utf8')).version, output).toBe(kitVersion(kit));
});
