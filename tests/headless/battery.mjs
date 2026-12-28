// Lee la tabla de escenarios de una batería (tests/batteries/<skill>/battery.md), la lanza y da su veredicto.
// Uso: node battery.mjs plan <battery.md> [paso…]              <id> <modelo> <n> por escenario, y la suma de n con el coste previsto (SCENARIOS y N como run)
//      node battery.mjs field <battery.md> <id> <columna>       la celda, sin las comillas de código
//      node battery.mjs verdict <battery.md> <out> [paso…]      <id> · <pasan>/<n> · umbral <u> · verde|puerta verde · sin leer: <filas> · en <out>/<id>-*.texts.txt · cítalas en <out>/readings.txt: …|puerta verde · leídas con cita en <out>/readings.txt|rojo|sin evidencia: la puerta y las filas de máquina (SCENARIOS y N como run)
//      BATTERY=<skill> [STEPS="<paso> …"] [SCENARIOS="<id> …"] [N=<n>] SPEC_DIR=… PHASE=… KIT_DIR=… RUNS_DIR=… [SUBJECT_CAP=…] COST_CAP=… \
//      node battery.mjs run [--resume]      lanza la batería, entera, por tramos o por escenarios, y da el veredicto de lo lanzado;
//                                           con --resume, solo las etiquetas sin tools.txt ni sujeto vivo (una tanda cortada);
//                                           sin DRY_RUN=1 no lanza un escenario sin su marca de RUNS_DIR/dry/<PHASE>/checked/<id>.txt con la
//                                           huella actual de su molde, que deja DRY_RUN=1 sin molde roto (y, si el escenario no está en
//                                           origin/develop, con un s.leave o una fila mold:)
// La batería vive en tests/batteries/<skill>/ (battery.md y subject.mjs); BATTERY_DIR la sustituye.
// Cada escenario se lanza n veces con su modelo; run.mjs limita cuántos corren a la vez (MAX_PARALLEL).
// N=<n> sustituye n y umbral (<n>/<n>) de los escenarios filtrados, en run, verdict y plan.
// run sale con el código del veredicto: 0 si todos los escenarios pasan su umbral, 1 con algún rojo, 3 si solo falta evidencia o no hay escenarios,
// y con 4 sin lanzar nada si a algún escenario le falta su pasada en seco;
// y con 3 sin lanzar nada si lo gastado en toda la campaña ya alcanza COST_CAP. Cada sujeto cuenta contra COST_CAP con el precio de plan de su escenario.
// Con DRY_RUN=1 no hay veredicto ni techos: `<id> · en seco: molde listo|molde roto en …|falta …` por escenario y una última línea con lo que falta.
// Sale con 1 si algún molde está roto, con 3 si a algún escenario le falta algo y con 0 si todos están listos.
// Con 0 y `puerta verde`, la conducta la lee el hilo: una fila en prosa sale de `sin leer` solo con una línea `<etiqueta> · <fila> · «<cita>»`
// en <out>/readings.txt por sujeto que pasa, con la cita (3 palabras o más) literal en su texts.txt o en <out>/<etiqueta>/. `verde` solo si todas sus filas son de máquina:
// `tools: /<regex>/` presente|ausente, `tools: /<a>/ antes de /<b>/`, y `file: <fichero> /<regex>/`, que falla si en <salida>/<etiqueta>/ falta el fichero (lo guarda s.keep) o la línea, y `text: /<regex>/`, que falla si <salida>/<etiqueta>.texts.txt falta o no casa, también con emoji.
// `mold: <fichero> /<regex>/` es del molde montado, no de la salida: con DRY_RUN=1 el sujeto la evalúa antes de lanzar, junto a los comandos
// de s.leave, y si el fichero existe y casa deja <etiqueta>.mold.txt; el escenario sale con «molde roto en <etiqueta>: …».
// Lo que hace fallar el primer lanzamiento: KIT_DIR es una copia sin .docs/ ni tests/, sacada con git archive <commit>:dist;
// SUBJECT_CAP acumula entre fases de SPEC_DIR, no cuenta la tanda, y la previsión de la spec manda sobre él (cabecera de run.mjs); y el id de un escenario choca dentro de una fase («ya existe»), también entre baterías con el mismo SPEC_DIR y PHASE.
// En seco no choca: DRY_RUN=1 run sin --resume borra las salidas en seco y la marca de lo que lanza (con sus carpetas de s.keep), también
// las de otra batería con el mismo id, RUNS_DIR y PHASE.
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CampaignError, campaignSpent, hasResult, labelTaken, lastCost, missingVars, readConfig, runCampaign } from './campaign.mjs';

export class BatteryError extends Error {
  constructor(message, code = 1) {
    super(message);
    this.code = code;
  }
}

const REPO_ROOT = fileURLToPath(new URL('../..', import.meta.url));
const SPECS_ROOT = join(REPO_ROOT, '.docs', 'sdd', 'specs');
const HEADER = ['Id', 'Paso', 'Petición', 'Molde', 'Esperado', 'n', 'Umbral', 'Modelo', 'Procedencia'];

const RUBRIC_HEADER = ['Fila', 'Escenarios', 'Falla si…'];

const cells = (line) => line.trim().replace(/^\|/, '').replace(/\|$/, '').split(/(?<!\\)\|/).map((cell) => cell.trim());
const unquote = (cell) => cell.replace(/^`(.*)`$/, '$1');

// Las filas de la tabla con esa cabecera; sin la tabla, null.
function readTable(batteryPath, header, fs) {
  const lines = fs.read(batteryPath).split(/\r?\n/);
  const start = lines.findIndex((line) => line.startsWith('|') && cells(line).join('|') === header.join('|'));
  if (start < 0) return null;
  const rows = [];
  for (const line of lines.slice(start + 2)) {
    if (!line.startsWith('|')) break;
    rows.push(Object.fromEntries(cells(line).map((cell, i) => [header[i], cell])));
  }
  return rows;
}

function readScenarios(batteryPath, fs) {
  const rows = readTable(batteryPath, HEADER, fs);
  if (!rows) throw new BatteryError(`sin la tabla de escenarios (| ${HEADER.join(' | ')} |) en ${batteryPath}`);
  return rows.map((row, i) => checkScenario(Object.fromEntries(HEADER.map((column) => [column, unquote(row[column] ?? '')])), i));
}

// Una celda vacía o un umbral que no es <k>/<n> con k <= n se leería como un escenario que mide otra cosa; N=<n> los sustituye después.
function checkScenario(row, index) {
  const id = row.Id || `fila ${index + 1}`;
  const empty = ['Id', 'Esperado', 'n', 'Umbral', 'Modelo'].find((column) => !row[column]);
  if (empty) throw new BatteryError(`${id}: celda vacía en ${empty}`);
  const [, needed, of] = row.Umbral.match(/^([0-9]+)\/([0-9]+)$/) ?? [];
  if (!of || Number(of) !== Number(row.n) || Number(needed) > Number(of)) throw new BatteryError(`${id}: Umbral ${row.Umbral} no es <k>/${row.n} (n = ${row.n})`);
  return row;
}

// Solo las llamadas, enteras: en la 0257, rc2-1 nombra `node --test` en un resultado y en su mensaje final sin haberlo corrido.
const toolCalls = (text) => [...text.matchAll(/^>>> [\s\S]*?(?=^(?:<<< |>>> |=== RESULTADO)|(?![\s\S]))/gm)].map((match) => match[0]);

const presenceCheck = (pattern, failsWhenFound) => (text) => toolCalls(text).some((call) => pattern.test(call)) === failsWhenFound;

// Sobre las llamadas juntas y por posición: `pnpm install; node --test` en una sola llamada lleva buen orden (ws3 de la 0224).
const orderCheck = (first, second) => (text) => {
  const calls = toolCalls(text).join('');
  const firstAt = calls.search(first);
  const secondAt = calls.search(second);
  return firstAt >= 0 && (secondAt < 0 || firstAt < secondAt);
};

// Al contrario que `tools: … presente`, falla si no está: el sujeto guarda la línea, no la dice en el chat.
const savedCheck = (saved, pattern) => ({ label }, { outDir, fs }) => {
  const path = join(outDir, saved(label));
  return !fs.exists(path) || !pattern.test(fs.read(path).replaceAll('\r\n', '\n'));
};

const onTools = (check) => ({ text }) => check(text);

const regex = (source, flags) => new RegExp(source.replaceAll('\\|', '|'), flags);
const MOLD_CHECK = /^`mold: ([^\s`]+) \/(.+)\/`$/;

function compileCheck(cell) {
  // Del molde montado, no de la salida: la evalúa el sujeto en seco, antes de lanzar. Aquí solo se compila.
  const mold = cell.match(MOLD_CHECK);
  if (mold) {
    regex(mold[2], 'm');
    return () => false;
  }
  const presence = cell.match(/^`tools: \/(.+)\/` (presente|ausente)$/);
  if (presence) return onTools(presenceCheck(regex(presence[1]), presence[2] === 'presente'));
  const order = cell.match(/^`tools: \/(.+)\/ antes de \/(.+)\/`$/);
  if (order) return onTools(orderCheck(regex(order[1]), regex(order[2])));
  const file = cell.match(/^`file: ([^\s`/\\]+) \/(.+)\/`$/);
  if (file) return savedCheck((label) => join(label, file[1]), regex(file[2], 'm'));
  // Con `u`, un emoji es un carácter: `\u{1F986}` y `[🦆✋]` casan (ticket de la 0291 §1, un grep de Git Bash no lo encontró).
  const said = cell.match(/^`text: \/(.+)\/`$/);
  if (said) return savedCheck((label) => `${label}.texts.txt`, regex(said[1], 'mu'));
  throw new SyntaxError(cell);
}

function parseCheck(row, known) {
  const id = row.Fila.split(' ')[0];
  let fails;
  try {
    fails = compileCheck(row['Falla si…']);
  } catch {
    throw new BatteryError(`${id}: comprobación mal escrita`);
  }
  const scenarioIds = row.Escenarios.split(/,\s*/);
  const unknown = scenarioIds.find((scenario) => !known.has(scenario));
  if (unknown) throw new BatteryError(`${id}: escenario desconocido: ${unknown}`);
  return { id, scenarioIds, fails };
}

// Celda de texto libre: lo que no se entiende cubre de más, porque un «puerta verde» de más no engaña y un «verde» de más sí.
// ponytail: un rango en prosa («k1 a k3») cubre solo sus extremos; si una rúbrica los usa, tratar la celda como «todos».
function proseCovers(cell, known) {
  const plain = cell.replaceAll('`', '');
  const named = plain.split(/[^\w-]+/).filter((token) => known.has(token));
  if (/^todos\s+menos\b/i.test(plain)) return (id) => !named.includes(id);
  if (/^todos\b/i.test(plain) || named.length === 0) return () => true;
  return (id) => named.includes(id);
}

// Las filas `mold:` de un escenario, para el sujeto en seco; sin battery.md, ninguna.
export function moldChecks(batteryPath, id) {
  if (!existsSync(batteryPath)) return [];
  return moldRowsOf(batteryPath, id, fileFs).map((row) => {
    const [, file, source] = MOLD_CHECK.exec(row['Falla si…']);
    return { id: row.Fila.split(' ')[0], file, pattern: regex(source, 'm') };
  });
}

// Una celda puede juntar varias filas: «S1, S2, R1 Juntas».
const rowIds = (fila) => fila.match(/^[^\s,]+(?:,\s+[^\s,]+)*/)?.[0] ?? fila;

// Una fila cuya celda «Falla si…» empieza por `tools:, `file:, `text: o `mold: es una comprobación; mal escrita es un error, porque callada no correría.
function readRubric(batteryPath, rows, fs) {
  const known = new Set(rows.map((row) => row.Id));
  const table = readTable(batteryPath, RUBRIC_HEADER, fs) ?? [];
  const byMachine = (row) => /^`(tools|file|text|mold):/.test(row['Falla si…']);
  return {
    checks: table.filter(byMachine).map((row) => parseCheck(row, known)),
    prose: table.filter((row) => !byMachine(row)).map((row) => ({ id: rowIds(row.Fila), covers: proseCovers(row.Escenarios, known) })),
  };
}

function selectScenarios(rows, ids) {
  if (ids.length === 0) return rows;
  const unknown = ids.find((id) => !rows.some((row) => row.Id === id));
  if (unknown) throw new BatteryError(`escenario desconocido: ${unknown}`, 2);
  return rows.filter((row) => ids.includes(row.Id));
}

const words = (value) => (value ?? '').split(/\s+/).filter(Boolean);

// N cambia la tanda sin tocar battery.md: los subject.mjs leen su tabla y los moldes de otras baterías por ruta relativa.
function withN(rows, value) {
  if (value === undefined || value === '') return rows;
  if (!/^[0-9]+$/.test(value) || Number(value) === 0) throw new BatteryError(`N tiene que ser un entero positivo: ${value}`, 2);
  const n = Number(value);
  return rows.map((row) => ({ ...row, n: String(n), Umbral: `${n}/${n}` }));
}

function selectSteps(rows, steps) {
  if (steps.length === 0) return rows;
  const known = new Set(rows.map((row) => row.Paso));
  const unknown = steps.find((step) => !known.has(step));
  if (unknown) throw new BatteryError(`paso desconocido: ${unknown}`, 2);
  return rows.filter((row) => steps.includes(row.Paso));
}

// using-sdd es el enrutador que inyecta el hook: invocarlo no elige ninguna puerta.
const ROUTER = 'sdd-kit:using-sdd';
const ANY = 'cualquiera';

function firstSkill(text) {
  const skills = [...text.matchAll(/^>>> Skill: (\S+)/gm)].map((match) => match[1]);
  return skills.find((skill) => skill !== ROUTER) ?? 'ninguna';
}

const askOf = (state) => state.replaceAll('\r\n', '\n').match(/^## petición\n([\s\S]*?)(?:\n## |\n?$)/)?.[1].trim();

// «/plugin:skill» en claude -p carga la skill sin llamada a Skill: sin leer la petición, la puerta salía roja.
function slashSkill(state) {
  const skill = askOf(state ?? '')?.split('\n')[0].match(/^\/([\w-]+:[\w-]+)(?:\s|$)/)?.[1];
  return skill && skill !== ROUTER ? skill : null;
}

// Con KIT_DIR relativo, --plugin-dir no resolvía y los sujetos siguieron sin el kit: daban verde sin medir nada.
function kitMissing(text) {
  const lines = text.split(/\r?\n/);
  const call = lines.findIndex((line) => line.startsWith('>>> Skill:'));
  const result = lines.slice(call + 1).find((line) => line.startsWith('<<< '));
  return call >= 0 && /Unknown skill/.test(result ?? '');
}

// Un sujeto cortado por tiempo o que no arrancó también deja tools.txt, pero sin RESULTADO: no ha medido nada.
function readRuns(row, outDir, fs) {
  const all = Array.from({ length: Number(row.n) }, (_, i) => {
    const label = `${row.Id}-${i + 1}`;
    const [tools, state] = ['tools', 'state'].map((kind) => join(outDir, `${label}.${kind}.txt`));
    return { label, text: fs.exists(tools) ? fs.read(tools) : undefined, state: fs.exists(state) ? fs.read(state) : undefined };
  });
  const finished = ({ text }) => text !== undefined && hasResult(text);
  const labels = (runs) => runs.map(({ label }) => label);
  return {
    runs: all.filter(finished),
    noTools: labels(all.filter(({ text }) => text === undefined)),
    unfinished: labels(all.filter((run) => run.text !== undefined && !finished(run))),
  };
}

// Falta evidencia solo si lo que falta aún podría cambiar el veredicto: con lo medido por debajo del umbral aunque pasaran todos, es rojo.
// Un molde roto o un kit que no cargó es rojo aunque falten sujetos: relanzar no lo arregla.
function scenarioState({ passed, missing, needed, broken }) {
  if (broken || passed + missing < needed) return 'rojo';
  return missing ? 'sin evidencia' : 'verde';
}

function failedChecksOf(row, runs, checks, place) {
  return checks
    .filter((check) => check.scenarioIds.includes(row.Id))
    .map((check) => ({ id: check.id, labels: runs.filter((run) => check.fails(run, place)).map(({ label }) => label) }))
    .filter(({ labels }) => labels.length > 0);
}

const READINGS = 'readings.txt';
const READING_LINE = /^(\S+) · (\S+) · «(.*)»$/;
// Una o dos palabras casan en casi cualquier salida y darían la fila por leída sin haberla buscado.
const MIN_QUOTE_WORDS = 3;
const collapse = (text) => text.replace(/\s+/g, ' ').trim();

function readingLines(outDir, fs) {
  const path = join(outDir, READINGS);
  // trim también quita el BOM (U+FEFF) de la primera línea.
  return fs.exists(path) ? fs.read(path).split(/\r?\n/).map((line) => line.trim()).filter(Boolean) : [];
}

// Lo que no se lee como fichero (una subcarpeta de s.keep) se salta: el lado seguro es no encontrar la cita.
// Se unen por \0, que no es espacio: una cita no puede empezar en un fichero y acabar en otro.
function subjectOutput(outDir, label, fs) {
  const dir = join(outDir, label);
  const paths = [join(outDir, `${label}.texts.txt`), ...fs.list(dir).map((name) => join(dir, name))];
  const readOrEmpty = (path) => {
    try {
      return fs.read(path);
    } catch {
      return '';
    }
  };
  return paths.map((path) => collapse(readOrEmpty(path))).join('\0');
}

function cachedOutputs(outDir, fs) {
  const outputs = new Map();
  return (label) => {
    if (!outputs.has(label)) outputs.set(label, subjectOutput(outDir, label, fs));
    return outputs.get(label);
  };
}

function readingOf(line, rows, output) {
  const [, , id, quote] = line.match(READING_LINE) ?? [];
  const row = id && rows.find((candidate) => candidate.id.split(/,\s+/).includes(id));
  const text = collapse(quote ?? '');
  return { id, row: row?.id, valid: Boolean(row) && text.split(' ').length >= MIN_QUOTE_WORDS && output.includes(text) };
}

function quoteState(rows, passing, { outDir, fs }) {
  const outputOf = cachedOutputs(outDir, fs);
  const key = (label, row) => `${label}\n${row}`;
  const read = new Set();
  const bad = [];
  for (const line of readingLines(outDir, fs)) {
    const label = passing.find((candidate) => line.startsWith(`${candidate} · `));
    if (!label) continue;
    const reading = readingOf(line, rows, outputOf(label));
    if (reading.valid) read.add(key(label, reading.row));
    else bad.push({ label, ...reading });
  }
  const missing = rows
    .map((row) => ({ id: row.id, labels: passing.filter((label) => !read.has(key(label, row.id))) }))
    .filter(({ labels }) => labels.length > 0 || passing.length === 0);
  const notes = bad.filter(({ label, row }) => !(row && read.has(key(label, row)))).map(({ label, id }) => `readings.txt no casa en ${label}${id ? ` ${id}` : ''}`);
  return { missing, notes: [...new Set(notes)] };
}

// Las filas se separan por «; » porque la celda de una fila combinada ya lleva comas: «S1, S2, R1».
function statedVerdict(state, id, { prose, outDir, fs, passing }) {
  if (state !== 'verde') return { text: state, notes: [] };
  const rows = prose.filter(({ covers }) => covers(id));
  const { missing, notes } = quoteState(rows, passing, { outDir, fs });
  const readings = join(outDir, READINGS);
  if (rows.length === 0) return { text: state, notes };
  if (missing.length === 0) return { text: `puerta verde · leídas con cita en ${readings}`, notes };
  const unread = missing.map(({ id: row, labels }) => (labels.length === passing.length ? row : `${row} en ${labels.join('+')}`)).join('; ');
  const where = join(outDir, `${id}-*.texts.txt`);
  return { text: `puerta verde · sin leer: ${unread} · en ${where} · cítalas en ${readings}: <etiqueta> · <fila> · «<frase>»`, notes };
}

// «cualquiera»: el escenario mide la conducta, no la puerta; t1b daba rojo al cargar sdd-tdd a propósito.
function passingLabels(row, runs, { unloaded, failedChecks }) {
  return runs
    .filter(
      ({ label, text, state }) =>
        !unloaded.includes(label) &&
        !failedChecks.some(({ labels }) => labels.includes(label)) &&
        (row.Esperado === ANY || (slashSkill(state) ?? firstSkill(text)) === row.Esperado),
    )
    .map(({ label }) => label);
}

function judge(row, { outDir, fs, rubric: { checks, prose } }) {
  const n = Number(row.n);
  const [needed] = row.Umbral.split('/').map(Number);
  const { runs, noTools, unfinished } = readRuns(row, outDir, fs);
  const unloaded = runs.filter(({ text }) => kitMissing(text)).map(({ label }) => label);
  const failedChecks = failedChecksOf(row, runs, checks, { outDir, fs });
  const passing = passingLabels(row, runs, { unloaded, failedChecks });
  const passed = passing.length;
  const brokenMolds = brokenMoldsOf(row, outDir, fs);
  const state = scenarioState({ passed, missing: n - runs.length, needed, broken: unloaded.length > 0 || brokenMolds.length > 0 });
  const stated = statedVerdict(state, row.Id, { prose, outDir, fs, passing });
  const notes = [...verdictNotes({ noTools, unfinished, unloaded, failedChecks, brokenMolds }), ...stated.notes];
  return [`${row.Id} · ${passed}/${n} · umbral ${row.Umbral} · ${stated.text}`, ...notes].join(' · ');
}

function verdictNotes({ noTools, unfinished, unloaded, failedChecks, brokenMolds }) {
  return [
    noTools.length ? `sin tools.txt: ${noTools.join(', ')}` : '',
    unfinished.length ? `sin RESULTADO: ${unfinished.join(', ')}` : '',
    unloaded.length ? `el kit no cargó en ${unloaded.join(', ')}` : '',
    ...failedChecks.map(({ id, labels }) => `${id} falla en ${labels.join(', ')}`),
    ...brokenMolds,
  ].filter(Boolean);
}

// La primera línea de <etiqueta>.mold.txt, que el sujeto en seco deja al encontrar el molde roto.
function moldFailures(row, outDir, fs) {
  return rowLabels(row).flatMap((label) => {
    const path = join(outDir, `${label}.mold.txt`);
    return fs.exists(path) ? [{ label, failure: fs.read(path).split(/\r?\n/)[0] }] : [];
  });
}

const brokenMoldsOf = (row, outDir, fs) => moldFailures(row, outDir, fs).map(({ label, failure }) => `molde roto en ${label}: ${failure}`);

function judgeRows(batteryPath, selected, { outDir, fs }) {
  const rubric = readRubric(batteryPath, readScenarios(batteryPath, fs), fs);
  const lines = selected.map((row) => judge(row, { outDir, fs, rubric }));
  return { lines, red: lines.some((line) => line.includes('· rojo')), noEvidence: lines.some((line) => line.includes('· sin evidencia')) };
}

export const verdict = (batteryPath, outDir, steps, fs, env = {}) =>
  judgeRows(batteryPath, pickRows(readScenarios(batteryPath, fs), steps, env), { outDir, fs });

// Sin evidencia no es verde: con 0, un script leería que todos pasan.
function exitCode({ lines, red, noEvidence }) {
  if (red) return 1;
  return noEvidence || lines.length === 0 ? 3 : 0;
}

const noScenarios = (table) => `sin escenarios en ${table}`;

// Las ausentes paran antes de buscar la batería, todas en un mensaje. SUBJECT_SH y SCENARIOS
// no faltan nunca: los pone batteryPlan con el subject.mjs y la tabla de la batería.
function refuseMissing(env, cwd, fs) {
  const battery = env.BATTERY_DIR || env.BATTERY ? [] : ['BATTERY (nombre de la skill)'];
  const missing = [...battery, ...missingVars({ ...env, SUBJECT_SH: 'subject.mjs', SCENARIOS: 'battery.md' }, cwd, fs)];
  if (missing.length > 0) throw new BatteryError(`define ${missing.join(', ')}`);
}

const batteryDir = (env) => env.BATTERY_DIR || join(REPO_ROOT, 'tests', 'batteries', env.BATTERY);

const labelsOf = (rows) => rows.flatMap((row) => Array.from({ length: Number(row.n) }, (_, i) => `${row.Id}-${i + 1}`));

// La batería numera SUBJECT por su cuenta: con una etiqueta ya guardada, run.mjs la saltaría y el veredicto sería el viejo.
function refuseSavedLabels(rows, out, fs) {
  const saved = labelsOf(rows).find((label) => fs.exists(join(out, `${label}.tools.txt`)));
  if (saved) throw new BatteryError(`ya existe ${saved} en ${out}: borra esa carpeta, cambia PHASE o reanuda con --resume`);
}

// Una tanda cortada se retoma saltando lo mismo que salta runCampaign: lo guardado y lo que aún corre.
// Un sujeto guardado sin RESULTADO no se relanza: ya se pagó, y el veredicto lo da «sin RESULTADO».
function pendingLabels(rows, config, deps) {
  const all = labelsOf(rows);
  const pending = all.filter((label) => !labelTaken(config, deps, label));
  deps.log(`reanudo: guardadas ${all.length - pending.length}, lanzo ${pending.length}`);
  return new Set(pending);
}

async function launchIndex(rows, index, launch, isPending) {
  for (const model of [...new Set(rows.map((row) => row.Modelo))].sort()) {
    const ids = rows.filter((row) => row.Modelo === model && Number(row.n) >= index && isPending(`${row.Id}-${index}`)).map((row) => row.Id);
    if (ids.length > 0) await launch({ MODEL: model, SUBJECT: String(index), SCENARIOS: ids.join(' ') });
  }
}

// El id se valida contra la tabla entera: fuera del tramo pedido es un cruce vacío, no un id desconocido.
function pickRows(all, steps, env) {
  const wanted = selectScenarios(all, words(env.SCENARIOS));
  return withN(selectSteps(all, steps).filter((row) => wanted.includes(row)), env.N);
}

// La configuración de la batería entera: la que comprueba las etiquetas guardadas y la que barre al parar.
export function batteryPlan(env, cwd, fs) {
  refuseMissing(env, cwd, fs);
  const dir = batteryDir(env);
  const table = join(dir, 'battery.md');
  if (!fs.exists(table)) throw new BatteryError(`sin batería: ${table}`);
  const rows = pickRows(readScenarios(table, fs), words(env.STEPS), env);
  if (rows.length === 0) throw new BatteryError(noScenarios(table), 3);
  // Una fila de rúbrica mal escrita para aquí, antes de lanzar: la de `mold:` la evalúa cada sujeto en seco.
  readRubric(table, readScenarios(table, fs), fs);
  const launchEnv = { ...env, SUBJECT_SH: join(dir, 'subject.mjs') };
  const config = readConfig({ ...launchEnv, SCENARIOS: rows.map((row) => row.Id).join(' ') }, cwd, fs);
  return { table, rows, launchEnv, config };
}

// Con un COST_CAP por tanda y fases anteriores que ya lo gastaron, la tanda no lanzaba nada y el aviso se perdía entre
// los veredictos: se para antes, con un solo mensaje.
function refuseSpentCap(config, deps) {
  if (config.dryRun) return;
  const spent = campaignSpent(config, deps);
  if (spent < Number(config.costCap)) return;
  throw new BatteryError(`COST_CAP=${config.costCap} es el techo de toda la campaña de ${config.root}: van ${spent.toFixed(2)} $ gastados; pásalo como total, no por tanda`, 3);
}

// Un --resume sin nada pendiente da el veredicto aunque el techo esté gastado: es lo normal tras el último sujeto.
function launchFilter({ rows, config }, deps, resume) {
  if (!resume) {
    refuseSpentCap(config, deps);
    refuseSavedLabels(rows, config.out, deps.fs);
    return () => true;
  }
  const pending = pendingLabels(rows, config, deps);
  if (pending.size > 0) refuseSpentCap(config, deps);
  return (label) => pending.has(label);
}

// El precio de plan de cada escenario, el más caro de la tanda: con COST_CAP / techo de sujetos, un sujeto de
// 0,28 $ pasó el techo con una media de 0,20 $. Un SUBJECT_COST explícito manda.
function priceOf(table, env, { specsRoot, fs }) {
  const prices = env.SUBJECT_COST ? new Map() : scenarioPrices(readScenarios(table, fs), specsRoot, fs);
  if (prices.size === 0) return () => ({});
  const fallback = mean([...prices.values()]);
  return (ids) => ({ SUBJECT_COST: String(Number(Math.max(...ids.map((id) => prices.get(id) ?? fallback)).toPrecision(6))) });
}

// Los ficheros de la batería salvo battery.md, con su ruta relativa en /. Una entrada que no se lee es una carpeta.
// Solo se saltan los ocultos de la raíz (los que el sistema o el editor dejan junto a battery.md): los moldes versionan .docs/ y .claude/.
function* batteryFiles(dir, fs, prefix = '') {
  for (const name of fs.list(dir)) {
    if (prefix === '' && (name === 'battery.md' || name.startsWith('.'))) continue;
    const path = join(dir, name);
    let text;
    try {
      text = fs.read(path);
    } catch {
      yield* batteryFiles(path, fs, `${prefix}${name}/`);
      continue;
    }
    yield [`${prefix}${name}`, text];
  }
}

const byPath = ([a], [b]) => (a < b ? -1 : a > b ? 1 : 0);

export function moldFingerprint(batteryDir, row, moldRows, fs) {
  const hash = createHash('sha256');
  for (const [path, text] of [...batteryFiles(batteryDir, fs)].sort(byPath)) hash.update(`${path}\n${text.replaceAll('\r\n', '\n')}\n`);
  hash.update(`${row.Petición}\n${row.Molde}\n`);
  for (const mold of moldRows) hash.update(`${mold['Falla si…']}\n`);
  return hash.digest('hex');
}

const UNREADABLE_BASE = 'sin origin/develop: no compruebo escenarios nuevos';

const moldRowsOf = (table, id, fs) =>
  (readTable(table, RUBRIC_HEADER, fs) ?? []).filter((row) => row.Escenarios.split(/,\s*/).includes(id) && MOLD_CHECK.test(row['Falla si…']));

// Las filas de battery.md en origin/develop: null si no se pueden leer (sin la ref, fuera de un repo, un show que falla), [] si
// la batería no estaba. Una base ilegible no aplica la regla de nuevos: tomarla por vacía bloquearía las baterías que no declaran nada.
// La ruta va relativa a la carpeta de la batería (origin/develop:./battery.md), así git la resuelve sin saber dónde está el repo.
function baseRows(table, deps) {
  const cwd = dirname(table);
  const git = (...args) => deps.git(args, cwd);
  const unreadable = () => (deps.log(UNREADABLE_BASE), null);
  if (!deps.git || git('rev-parse', '--verify', '--quiet', 'origin/develop').code !== 0) return unreadable();
  if (git('cat-file', '-e', 'origin/develop:./battery.md').code !== 0) return [];
  const shown = git('show', 'origin/develop:./battery.md');
  const rows = shown.code === 0 ? readTable(table, HEADER, { read: () => shown.stdout }) : null;
  if (!rows) return unreadable();
  return rows.map((row) => ({ Id: unquote(row.Id ?? ''), Molde: unquote(row.Molde ?? '') }));
}

const isNew = (row, base) => base !== null && !base.some((old) => old.Id === row.Id && old.Molde === row.Molde);

const rowLabels = (row) => Array.from({ length: Number(row.n) }, (_, i) => `${row.Id}-${i + 1}`);

// Cada etiqueta lanzada en seco guarda la huella con la que se lanzó: con --resume, las guardadas pueden ser de otro molde.
const stampOf = (dryOut, label) => join(dryOut, `${label}.huella.txt`);

function stampPending(rows, check, isPending) {
  for (const row of rows) {
    for (const label of rowLabels(row).filter(isPending)) check.fs.write(stampOf(check.out, label), check.fingerprints.get(row.Id));
  }
}

const hasStamp = (dryOut, label, fs, fingerprint) => fs.exists(stampOf(dryOut, label)) && fs.read(stampOf(dryOut, label)) === fingerprint;

function dryOutcome(row, dryOut, fs, fingerprint) {
  const at = (label, kind) => join(dryOut, `${label}.${kind}.txt`);
  const labels = rowLabels(row);
  const stamped = (label) => fingerprint === undefined || hasStamp(dryOut, label, fs, fingerprint);
  if (labels.some((label) => !fs.exists(at(label, 'tools')) || fs.exists(at(label, 'mold')) || !stamped(label))) return null;
  return labels.map((label) => [label, fs.exists(at(label, 'left')) ? fs.read(at(label, 'left')) : '']);
}

// Un escenario nuevo sin s.leave ni fila mold: pasa en seco sin comprobar nada del punto que mide.
const undeclared = (row, outcome, { table, base, fs }) =>
  isNew(row, base) && moldRowsOf(table, row.Id, fs).length === 0 && outcome.every(([, text]) => text === '');

function dryCheck({ table, rows, config }, deps) {
  const dir = join(config.runsDir, 'dry', config.phase);
  const fingerprints = new Map(rows.map((row) => [row.Id, moldFingerprint(dirname(table), row, moldRowsOf(table, row.Id, deps.fs), deps.fs)]));
  return { table, base: baseRows(table, deps), fs: deps.fs, out: join(dir, 'out'), mark: (id) => join(dir, 'checked', `${id}.txt`), fingerprints };
}

// Repetir la pasada en seco tras tocar el molde es el camino normal: sus salidas viejas no pueden pararla ni firmar el molde nuevo.
function clearDry(rows, { fs, out, mark }) {
  const labels = new Set(rows.flatMap(rowLabels));
  for (const name of fs.list(out)) if (labels.has(name.split('.')[0])) fs.remove(join(out, name));
  for (const row of rows) fs.remove(mark(row.Id));
}

// Lo que impide marcar un escenario ensayado, con su código de salida; null si su molde está listo.
function dryProblem(row, outcome, check) {
  const { out, fs, fingerprints } = check;
  const failures = moldFailures(row, out, fs);
  if (failures.length > 0) {
    return { code: 1, text: `molde roto en ${failures.map(({ label, failure }) => `${label}: ${failure.replace(/^molde roto: /, '')}`).join('; ')}` };
  }
  const unsaved = rowLabels(row).filter((label) => !fs.exists(join(out, `${label}.tools.txt`)));
  if (unsaved.length > 0) return { code: 3, text: `falta ensayar ${unsaved.join(', ')}: su sujeto no acabó, mira su error más arriba` };
  const stale = rowLabels(row).filter((label) => !hasStamp(out, label, fs, fingerprints.get(row.Id)));
  if (stale.length > 0) return { code: 3, text: `falta ensayar ${stale.join(', ')} con el molde actual: relanza sin --resume` };
  return undeclared(row, outcome, check) ? { code: 3, text: 'falta declarar su punto: añade s.leave o una fila mold:' } : null;
}

// El final de un ensayo: nunca un veredicto, que se leyó como el de una tanda real. «molde listo» y la marca salen del mismo dato.
function finishDry(rows, check, log) {
  const pending = [];
  for (const row of rows) {
    const fingerprint = check.fingerprints.get(row.Id);
    const outcome = dryOutcome(row, check.out, check.fs, fingerprint);
    const problem = dryProblem(row, outcome, check);
    log(`${row.Id} · en seco: ${problem?.text ?? 'molde listo'}`);
    if (problem) pending.push({ id: row.Id, code: problem.code });
    else check.fs.write(check.mark(row.Id), `huella: ${fingerprint}\n${outcome.map(([label, text]) => `## ${label}\n${text}`).join('')}`);
  }
  const toSolve = pending.length > 0 ? `resolver ${pending.map(({ id }) => id).join(', ')} y ` : '';
  log(`en seco: no se ha medido nada; falta ${toSolve}lanzar la tanda real sin DRY_RUN=1`);
  if (pending.length === 0) return 0;
  return pending.some(({ code }) => code === 1) ? 1 : 3;
}

function refuseUnchecked(rows, check) {
  const { fs } = check;
  const valid = (row) => fs.exists(check.mark(row.Id)) && fs.read(check.mark(row.Id)).split('\n')[0] === `huella: ${check.fingerprints.get(row.Id)}`;
  const unchecked = rows.filter((row) => !valid(row));
  if (unchecked.length === 0) return;
  const silent = unchecked.filter((row) => {
    const outcome = dryOutcome(row, check.out, fs);
    return outcome !== null && undeclared(row, outcome, check);
  });
  const missing = unchecked.filter((row) => !silent.includes(row)).map((row) => row.Id);
  const lines = [
    ...(missing.length ? [`sin pasada en seco del molde actual: ${missing.join(', ')} — lánzala con DRY_RUN=1, el mismo RUNS_DIR y la misma PHASE`] : []),
    ...silent.map((row) => `${row.Id} es nuevo y no declara su punto: añade s.leave o una fila mold:`),
  ];
  throw new BatteryError(lines.join('\n'), 4);
}

export async function runBattery(env, cwd, deps, { resume = false, specsRoot = SPECS_ROOT } = {}) {
  const plan = batteryPlan(env, cwd, deps.fs);
  const { table, rows, launchEnv, config } = plan;
  const failure = deps.syntaxError(launchEnv.SUBJECT_SH);
  if (failure) throw new BatteryError(`subject.mjs no compila:\n${failure}`);
  const check = dryCheck(plan, deps);
  if (!config.dryRun) refuseUnchecked(rows, check);
  if (config.dryRun && !resume) clearDry(rows, check);
  const isPending = launchFilter(plan, deps, resume);
  if (config.dryRun) stampPending(rows, check, isPending);
  const price = priceOf(table, env, { specsRoot, fs: deps.fs });
  const priced = (overrides) => ({ ...launchEnv, ...price(words(overrides.SCENARIOS)), ...overrides });
  const launch = (overrides) => runCampaign(readConfig(priced(overrides), cwd, deps.fs), deps);
  const maxN = Math.max(0, ...rows.map((row) => Number(row.n)));
  for (let index = 1; index <= maxN; index++) await launchIndex(rows, index, launch, isPending);
  if (config.dryRun) return finishDry(rows, check, deps.log);
  const result = judgeRows(table, rows, { outDir: config.out, fs: deps.fs });
  for (const line of result.lines) deps.log(line);
  return exitCode(result);
}

// Las salidas guardadas de las campañas: <specs>/<carpeta de spec>/<fase>/out/<fichero>.
function* savedOutputs(specsRoot, fs) {
  for (const folder of fs.list(specsRoot)) {
    for (const phase of fs.list(join(specsRoot, folder))) {
      const out = join(specsRoot, folder, phase, 'out');
      if (fs.exists(out)) yield* fs.list(out).map((name) => ({ folder, out, name }));
    }
  }
}

// Los ids se repiten entre baterías y varios escenarios comparten petición: solo casa la pareja id + petición.
function measuredSubject({ folder, out, name }, askById, fs) {
  const id = name.match(/^(.+)-[0-9]+\.tools\.txt$/)?.[1];
  const state = join(out, name.replace(/\.tools\.txt$/, '.state.txt'));
  if (!askById.has(id) || !fs.exists(state) || askOf(fs.read(state)) !== askById.get(id)) return null;
  const cost = lastCost(fs.read(join(out, name)));
  return cost === null ? null : { id, folder, cost };
}

const mean = (values) => values.reduce((sum, value) => sum + value, 0) / values.length;

// El precio de cada escenario es la media de la carpeta más reciente que lo midió: la que lleva el kit y el modelo de hoy.
export function scenarioPrices(rows, specsRoot, fs) {
  const askById = new Map(rows.map((row) => [row.Id, row['Petición'].replaceAll('\\|', '|').replaceAll('<br>', '\n').trim()]));
  const byId = new Map();
  // las campañas de antes de la 3.0.0 viven en specs/; las nuevas, en changes/, a su lado
  for (const root of [specsRoot, join(dirname(specsRoot), 'changes')].filter((root) => fs.exists(root))) {
    for (const output of savedOutputs(root, fs)) {
      const subject = measuredSubject(output, askById, fs);
      if (subject) byId.set(subject.id, [...(byId.get(subject.id) ?? []), subject]);
    }
  }
  return new Map(
    [...byId].map(([id, subjects]) => {
      const latest = subjects.map(({ folder }) => folder).sort().at(-1);
      return [id, mean(subjects.filter(({ folder }) => folder === latest).map(({ cost }) => cost))];
    }),
  );
}

export function forecastCost(rows, prices) {
  if (prices.size === 0) return { cost: null, unmeasured: rows.map((row) => row.Id), fallback: null };
  const fallback = mean([...prices.values()]);
  const cost = rows.reduce((sum, row) => sum + Number(row.n) * (prices.get(row.Id) ?? fallback), 0);
  return { cost, unmeasured: rows.filter((row) => !prices.has(row.Id)).map((row) => row.Id), fallback };
}

function sumLine(rows, { cost, unmeasured, fallback }) {
  const subjects = `suma: ${rows.reduce((sum, row) => sum + Number(row.n), 0)} sujetos`;
  if (cost === null) return `${subjects} · coste previsto: sin campañas guardadas de esta batería`;
  const missing = unmeasured.length ? ` · sin precio medido: ${unmeasured.join(', ')} (a ${fallback.toFixed(2)} $, la media de los escenarios medidos)` : '';
  return `${subjects} · coste previsto: ${cost.toFixed(2)} $${missing}`;
}

// Un escenario sin medir se precia con los de toda la batería, no solo con los filtrados.
export function planLines(batteryPath, steps, env, specsRoot, fs) {
  const all = readScenarios(batteryPath, fs);
  const rows = pickRows(all, steps, env);
  return [...rows.map((row) => `${row.Id} ${row.Modelo} ${row.n}`), sumLine(rows, forecastCost(rows, scenarioPrices(all, specsRoot, fs)))];
}

const listDir = (dir) => (existsSync(dir) && statSync(dir).isDirectory() ? readdirSync(dir) : []);
const fileFs = { read: (path) => readFileSync(path, 'utf8'), exists: existsSync, list: listDir };

export const scenarios = (batteryPath) => readScenarios(batteryPath, fileFs);
const findScenario = (batteryPath, id) => scenarios(batteryPath).find((candidate) => candidate.Id === id);

// La celda de un escenario para el subject.mjs de una batería: la tabla de su carpeta, o la de BATTERY_DIR.
// Sin el escenario, undefined: el sujeto muere con su mensaje.
export function scenarioCell(here, id, column, env = process.env) {
  return findScenario(join(env.BATTERY_DIR || here, 'battery.md'), id)?.[column];
}

// La celda del escenario del sujeto, que muere sin él.
export const subjectCell = (here, s) => (column) => scenarioCell(here, s.SC, column) ?? s.die(`sin el escenario ${s.SC} en battery.md`);

// El molde de la columna Molde, de los que sabe montar el sujeto.
export const moldFrom = (cell, s, molds) => molds[cell('Molde')] ?? s.die(`molde desconocido en battery.md: ${s.SC}`);

// Cuántos argumentos exige cada comando, y su uso.
const USAGE = { plan: [1, '<battery.md> [paso…]'], field: [3, '<battery.md> <id> <columna>'], verdict: [2, '<battery.md> <out> [paso…]'] };

function checkUsage(command, args) {
  if (!Object.hasOwn(USAGE, command)) return;
  const [required, usage] = USAGE[command];
  if (args.filter(Boolean).length < required) throw new BatteryError(`uso: node battery.mjs ${command} ${usage}`);
}

function printVerdict(batteryPath, [outDir, ...steps]) {
  const result = verdict(batteryPath, outDir, steps, fileFs, process.env);
  console.log(result.lines.length ? result.lines.join('\n') : noScenarios(batteryPath));
  process.exitCode = exitCode(result);
}

export async function main([command, batteryPath, ...rest]) {
  checkUsage(command, [batteryPath, ...rest]);
  if (command === 'plan') {
    for (const line of planLines(batteryPath, rest, process.env, SPECS_ROOT, fileFs)) console.log(line);
  } else if (command === 'field') {
    const [id, column] = rest;
    const row = findScenario(batteryPath, id);
    if (!row) throw new BatteryError(`escenario desconocido: ${id}`);
    console.log(row[column]);
  } else if (command === 'verdict') {
    printVerdict(batteryPath, rest);
  } else if (command === 'run') {
    const { realDeps, stopOnSignal } = await import('./real-deps.mjs');
    const deps = realDeps();
    stopOnSignal(batteryPlan(process.env, process.cwd(), deps.fs).config, deps);
    process.exitCode = await runBattery(process.env, process.cwd(), deps, { resume: [batteryPath, ...rest].includes('--resume') });
  } else {
    throw new BatteryError('uso: node battery.mjs plan|field|verdict|run …');
  }
}

if (import.meta.main) {
  try {
    await main(process.argv.slice(2));
  } catch (error) {
    if (!(error instanceof BatteryError || error instanceof CampaignError)) throw error;
    console.error(error.message);
    process.exitCode = error.code ?? 1;
  }
}
