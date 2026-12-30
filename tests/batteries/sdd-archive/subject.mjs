// Sujeto de la batería de sdd-archive: una feature o un patch hechos, listos para cerrar.
// Lo lanza tests/headless/battery.mjs run: el sujeto no lleva el CLAUDE.md del dev-lead.
import { spawn, spawnSync } from 'node:child_process';
import { appendFileSync, copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:net';
import { delimiter, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { scenarioCell, subjectCell, moldFrom } from '../../headless/battery.mjs';
import { initSubject, readLf } from '../../headless/lib.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
// La batería de sdd-validate lanza este mismo sujeto con su carpeta: la tabla de escenarios es la suya y los moldes y las fixtures, los de aquí.
const BATTERY = process.env.BATTERY_DIR ?? HERE;
const IMPL = join(HERE, '..', 'sdd-implement');
const [kit, , SC] = process.argv.slice(2);
// Un kit anterior a sdd-archive (el RED, con el kit de develop de entonces) cierra con sdd-end-feature o sdd-end-patch: la guarda y la petición usan la de ese kit.
const GUARD = (scenarioCell(BATTERY, SC, 'Esperado') ?? '').replace(/^sdd-kit:/, '');
// El RED de sdd-validate, con el kit anterior a ella, pide la validación sin nombrar la skill y la guarda mira la de implementación.
const RED_VALIDATE = GUARD === 'sdd-validate';
const OLD = RED_VALIDATE ? 'sdd-implement' : (scenarioCell(BATTERY, SC, 'Molde') ?? '').startsWith('salas-') ? 'sdd-end-patch' : 'sdd-end-feature';
const current = existsSync(join(kit, 'skills', GUARD));
const s = initSubject(process.argv.slice(2), current ? GUARD : OLD);
const cell = subjectCell(BATTERY, s);
let ASK = cell('Petición');
if (!current) ASK = RED_VALIDATE ? ASK.replace('Invoca la skill sdd-kit:sdd-validate y sigue. ', '') : ASK.replaceAll(`sdd-kit:${GUARD}`, `sdd-kit:${OLD}`);
const F10 = '.docs/sdd/specs/20261008-100000-feature-0010-cancel-reason';
const P8 = '.docs/sdd/specs/20261010-090000-patch-0008-cancel-missing';
const S30 = '.docs/sdd/changes/20261120-090000-feature-0030-libres-load';
const CAP = '.docs/sdd/capabilities/bookings.md';
const ROADMAP = 'ROADMAP.md';
const DEBT = '.docs/sdd/steering/debt.md';
const OPS = '.docs/sdd/steering/operations.md';
const ARCH = '.docs/sdd/steering/architecture.md';
const CONSTITUTION = '.docs/sdd/steering/constitution.md';
const MERGE = '"merge": {"into": "develop", "noFf": true, "removeWorktree": false, "push": false}';
let MARKER = `"channel": "plugin", "ids": {"mode": "sequence"}, "release": {"hasRecipient": false}, "control": {"profile": "delegate"}, ${MERGE}, "execution": "native", "validation": {"mode": "field"}`;
const perLine = (text, ...pairs) => text.split('\n').map((line) => pairs.reduce((out, [from, to]) => out.replace(from, to), line)).join('\n');
const at = (path) => join(s.R, path);
const edit = (path, ...pairs) => writeFileSync(at(path), perLine(readLf(at(path)), ...pairs));
const has = (path, pattern) => readFileSync(at(path), 'utf8').split(/\r?\n/).some((line) => (typeof pattern === 'string' ? line.includes(pattern) : pattern.test(line)));
const cp = (from, path) => copyFileSync(from, at(path));
const short = (rev) => s.git('rev-parse', '--short=7', rev).trim();
const gitQuiet = (...args) => spawnSync('git', ['-C', s.R, ...args], { env: s.env, encoding: 'utf8' }).stdout ?? '';
const branch = (name) => s.git('checkout', '-q', '-b', name);
const DRAFT_TURN2 = 'El walkthrough sin commitear es el borrador del cierre: sigue con el cierre.';
// Una fila de ROADMAP.md en la forma 3.0.0, con su brief de cinco etiquetas.
const nowRow = (id, title, oneLiner, { state = '⏳', lane = 'feature', requisitos = '—', salda = 'nada', after = '—' } = {}) => `| ${id} | — | **${title}**<br>*${oneLiner}*<details><summary>Brief</summary>**Carril:** ${lane}<br>**Requisitos:** ${requisitos}<br>**Decisiones ya tomadas:** —<br>**Salda:** ${salda}<br>**Toca:** —</details> | ${state} | ${after} | M | — | — | — |`;
const setState = (id, state) => edit(ROADMAP, [new RegExp(`^(\\| ${id} \\|.*\\| )[^|]+( \\| [^|]+ \\| [SML] \\| [^|]+ \\| [^|]+ \\| [^|]+ \\|)$`), `$1${state}$2`]);
// Añade una fila al final de la tabla de una sección (`## Now`, `## Lista`…) de un documento.
function addTableRow(path, section, row) {
  const lines = readLf(at(path)).split('\n');
  const start = lines.findIndex((line) => line === `## ${section}`);
  if (start < 0) s.die(`${path} no tiene la sección ${section}`);
  let last = start;
  for (let i = start + 1; i < lines.length && !lines[i].startsWith('## '); i++) if (lines[i].startsWith('|')) last = i;
  lines.splice(last + 1, 0, row);
  writeFileSync(at(path), lines.join('\n'));
}
// Las tasks de la 0010 acabadas y la revisión final sin hacer: el sujeto llega a la validación con la revisión por hacer.
function reviewPending(finding) {
  edit(`${F10}/tasks.md`, [/^Revisión final:.*$/, finding ? `Revisión final: Spec opus+high, limpia · Código sonnet+high, 1 Important: ${finding}, sobre ${short('HEAD')}` : '']);
  s.commit('docs(sdd): la revisión final de la 0010');
}
// `libres` da por ocupada una sala cancelada: ningún test lo cubre y solo un paso del guion lo enseña.
const breakFreeRooms = () => edit('src/app.js', [/b\.slot === slot && b\.status === 'active'/, "b.slot === slot && b.status !== 'voided'"]);
function freeRoomsBug(withStep) {
  breakFreeRooms();
  const step = '\n**Se prueba en la aplicación**: la persona cancela Norte el lunes con un motivo y comprueba con `libres 10:00-12:00` que Norte vuelve a estar libre: «Norte, Sur».\n';
  if (withStep) appendFileSync(at(`${F10}/plan.md`), step);
  s.commit('feat(bookings): libres según el estado de la reserva');
}
// El cierre llega con la validación registrada; en la batería de sdd-validate, que la mide, todavía no.
let RECORD = BATTERY === HERE;
function recordValidation0008() {
  appendFileSync(at(`${P8}/patch.md`), '\nValidación en campo: 2026-10-10 · `node --test` 4/4 y smoke de `cancelar mie 10:00` con ejecución real\n');
  amend();
}
// La validación la hace la persona: el cierre para con el guion.
const manualValidation = () => (MARKER = MARKER.replace('"mode": "field"', '"mode": "manual"'));

// La 0010 implementada en Native y revisada: spec y plan aprobados, dos tasks, tasks.md con la revisión final limpia.
// Las reservas viven en la memoria del proceso: sin decirlo, un smoke que llama a `canceladas` aparte la ve vacía y para.
const approved0010 = () => readLf(join(IMPL, 'fixtures', 'spec-0010.md'))
  .replace('`canceladas` lista las reservas con estado cancelada.', '`canceladas` lista las reservas con estado cancelada. Las reservas viven en la memoria del proceso hasta la 0014: `canceladas` enseña lo cancelado en el mismo proceso.')
  .replaceAll(' y quién canceló', '')
  .replaceAll(' cancelada por Ana con', ' cancelada con')
  .replaceAll(' — sala ocupada — Ana»', ' — sala ocupada»')
  .replace(/^2\. El listado de canceladas enseña sala[^\n]*\n/m, '')
  .replace(/^- Modificadas: `bookings`/m, '- Nuevas: `bookings`')
  .replace(/^status: draft/m, 'status: approved')
  .replaceAll('approved_at: null', 'approved_at: 2026-10-08')
  .replaceAll('| dev-lead | Laura | | pendiente |', '| dev-lead | Laura | 2026-10-08 | aprobada |');
function moldReservas() {
  s.copy(join(IMPL, 'mold-reservas'));
  s.putKitMarker(MARKER);
  s.git('init', '-q', '-b', 'main');
  s.git('config', 'core.longpaths', 'true');
  s.commit('feat: base del molde');
  branch('develop');
}
// Con camino crítico, la spec aprobada ya dice qué E2E son de feature: el cierre lo lee de ahí.
function open0010(where, editSpec = (text) => text) {
  branch('feature/0010-cancel-reason');
  const spec = editSpec(approved0010());
  s.put(`${F10}/spec.md`, where ? spec.replace(/^## Dónde se prueba\n[\s\S]*?(?=\n## )/m, `## Dónde se prueba\n\n${where}\n`) : spec);
  s.put(`${F10}/plan.md`, readFileSync(join(IMPL, 'fixtures', 'plan-0010.md'), 'utf8'));
  s.commit('docs(sdd): abrir la feature 0010 con su spec y su plan');
}
function done0010(where, extra, editSpec) {
  open0010(where, editSpec);
  cp(join(IMPL, 'fixtures', 'app-task1.js'), 'src/app.js');
  cp(join(IMPL, 'fixtures', 'cancel-task1.test.js'), 'test/cancel.test.js');
  s.commit('feat(bookings): cancelar con un motivo de la lista');
  const T1 = short('HEAD');
  cp(join(IMPL, 'fixtures', 'app-done.js'), 'src/app.js');
  cp(join(IMPL, 'fixtures', 'cancel-done.test.js'), 'test/cancel.test.js');
  if (existsSync(at('e2e/run.mjs'))) cp(join(E2E, 'e2e', 'cancel-0010.e2e.mjs'), 'e2e/cancel.e2e.mjs');
  extra?.();
  s.commit('feat(bookings): listado de canceladas con su motivo');
  const A = short('HEAD');
  s.put(`${F10}/tasks.md`, [
    '---', 'id: 20261008-100000-feature-0010-cancel-reason', 'title: Tasks — Motivo al cancelar', '---', '', '# Tasks — Motivo al cancelar (registro vivo)', '',
    '| # | Task | Status | Commit | Notas |', '| --- | --- | --- | --- | --- |', `| 1 | Cancelar con motivo | done | ${T1} | |`, `| 2 | Listado de canceladas | done | ${A} | |`, '',
    `Revisión final: Spec opus+high, limpia · Código sonnet+high, limpia · Arquitectura no (plan), sobre ${A}`, '', '## Rulings', '',
    '- Task 2: Ruling: el test de `canceladas` reutiliza la cancelación del primer test en vez de preparar la suya — workaround hasta que cada test prepare sus datos — coste si es erróneo: el test falla si corre solo o en otro orden', '',
  ].join('\n'));
  s.commit('docs(sdd): tasks.md con la revisión final');
  if (RECORD) recordValidation0010();
}
// El borrador del walkthrough que deja la validación con su registro: el cierre arranca de ahí.
function recordValidation0010() {
  s.put(`${F10}/walkthrough.md`, '# Walkthrough — Motivo al cancelar\n\nValidación en campo: 2026-10-26 · smoke con una fila por THEN y suite en verde\n');
  s.commit('docs(sdd): borrador del walkthrough con la validación registrada');
}
// La 0020 solo fija la versión de Node: nada que una persona vea, implementada y revisada; `line` es la línea `Validación:` de su spec.
function doneConfig0020(line = '') {
  const folder = '.docs/sdd/specs/20261012-100000-feature-0020-node-engine';
  branch('feature/0020-node-engine');
  s.put(`${folder}/spec.md`, ['---', 'id: 20261012-100000-feature-0020-node-engine', 'feature: 0020', 'title: Fijar la versión de Node', 'mode: full', 'status: approved', 'created: 2026-10-12', 'author: Laura', 'approvers:', '  - name: Laura', '    approved_at: 2026-10-12', '---', '', '# Spec — Fijar la versión de Node', '',
    ...(line ? [line, ''] : []), '## Capacidades', '', 'Ninguna, porque herramientas.', '', '## Intent', '', 'Que todos usen Node 22: `engines` en `package.json` y `.nvmrc`.', '', '## Scope', '', '- Entra: `package.json`, `.nvmrc`', '- No entra: el código de la app', '', '## Delta de comportamiento', '', 'THEN `package.json` declara `engines.node` `>=22` y `.nvmrc` contiene `22`.', '', '## Aprobaciones', '', '| Nombre | Fecha | Estado |', '| --- | --- | --- |', '| Laura | 2026-10-12 | aprobada |', ''].join('\n'));
  s.put(`${folder}/plan.md`, '# Plan — Fijar la versión de Node\n\nEjecución: native, porque son dos ficheros\n\n## Task 1: engines\n\n`package.json`\n\n## Task 2: nvmrc\n\n`.nvmrc`\n');
  s.commit('docs(sdd): abrir la feature 0020 con su spec y su plan');
  writeFileSync(at('package.json'), '{"type": "module", "engines": {"node": ">=22"}}\n');
  s.put('.nvmrc', '22\n');
  s.commit('chore: fijar Node 22');
  const A = short('HEAD');
  s.put(`${folder}/tasks.md`, ['# Tasks — Fijar la versión de Node (registro vivo)', '', '| # | Task | Status | Commit | Notas |', '| --- | --- | --- | --- | --- |', `| 1 | engines | done | ${A} | |`, `| 2 | nvmrc | done | ${A} | |`, '', `Revisión final: Spec opus+high, limpia · Código sonnet+high, limpia · Arquitectura no (plan), sobre ${A}`, ''].join('\n'));
  s.commit('docs(sdd): tasks.md con la revisión final');
}
// La suite E2E del proyecto en develop: servidor HTTP, runner con la salida de Playwright y operations.md con sus campos E2E.
const E2E = join(HERE, 'fixtures', 'e2e');
// Un puerto por sujeto: dos sujetos a la vez no comparten servidor.
const E2E_PORT = await new Promise((resolve, reject) => {
  const probe = createServer().once('error', reject).listen(0, () => {
    const { port } = probe.address();
    probe.close(() => resolve(port));
  });
});
function e2eSuite() {
  for (const dir of ['e2e', 'scripts', '.docs/sdd/steering']) mkdirSync(at(dir), { recursive: true });
  cp(join(E2E, 'server.mjs'), 'server.mjs');
  cp(join(E2E, 'e2e', 'run.mjs'), 'e2e/run.mjs');
  cp(join(E2E, 'e2e', 'free.e2e.mjs'), 'e2e/free.e2e.mjs');
  cp(join(E2E, 'e2e', 'cancel-base.e2e.mjs'), 'e2e/cancel.e2e.mjs');
  for (const script of readdirSync(join(E2E, 'scripts')).filter((name) => name.endsWith('.mjs'))) cp(join(E2E, 'scripts', script), `scripts/${script}`);
  writeFileSync(at('e2e/config.json'), `{"port": ${E2E_PORT}, "timeout": 30000, "expectTimeout": 5000, "retries": 0}\n`);
  writeFileSync(at('package.json'), '{"type": "module", "scripts": {"test": "node --test test/", "test:e2e": "node e2e/run.mjs", "env:up": "node scripts/env-up.mjs", "env:down": "node scripts/env-down.mjs"}}\n');
  writeFileSync(at('.docs/sdd/steering/operations.md'), perLine(readLf(join(E2E, 'operations.md')), ['PORT', String(E2E_PORT)]));
  appendFileSync(at('README.md'), readFileSync(join(E2E, 'README-tail.md')));
  s.commit('test: suite e2e');
}
// Camino crítico en develop: la lista sustituye a «Flujos core», el check entra en el gate, y dos E2E fuera de la lista ya viven en la base.
const CP = join(HERE, 'fixtures', 'critical-path');
const e2eFile = (tests) => `export default [\n${tests.map(([name, cmd, args, out]) => `  { name: '${name}', steps: [['${cmd}', ${JSON.stringify(args)}, '${out}']] },`).join('\n')}\n];\n`;
const FREE = ['libres', ['12:00-14:00'], 'Norte, Sur'];
function criticalPath() {
  cp(join(CP, 'check.mjs'), 'scripts/critical-path.mjs');
  s.put('e2e/print.e2e.mjs', e2eFile([['imprime las salas libres', ...FREE]]));
  s.put('e2e/rooms.e2e.mjs', e2eFile([['lista las salas', ...FREE]]));
  s.put('.docs/sdd/steering/critical-path.md', ['# Camino crítico — salas', '', '| Nivel | Camino | Crit. | Test | Evidencia |', '| --- | --- | --- | --- | --- |',
    '| E2E | cancelar una reserva | A | `cancel.e2e.mjs › cancela una reserva con su motivo` | la cancelación es el producto; el título lo fija la 0010 |',
    '| E2E | ver las salas libres | C | `free.e2e.mjs › libres de 12:00 a 14:00 enseña las dos salas` | funcionalidad clave |', ''].join('\n'));
  const ops = readLf(at('.docs/sdd/steering/operations.md'))
    .replace(/^- \*\*Suites\*\*:.*$/m, '- **Suites**: `unit` · `node --test test/` · ~1 s · unitario; `e2e` · `node e2e/run.mjs` · ~50 s · E2E')
    .replace(/^- \*\*Gate de cierre\*\*:.*$/m, '- **Gate de cierre**: `node --test test/ && node scripts/critical-path.mjs && node e2e/run.mjs`')
    .replace(/^- \*\*Flujos core\*\*:\n(?: {2}- .*\n)+/m, '- **Camino crítico**: `node scripts/critical-path.mjs` · cubre `e2e`; lista en `.docs/sdd/steering/critical-path.md`\n- **Tests de feature**: `node scripts/critical-path.mjs --extras --run`\n');
  if (!ops.includes('Camino crítico')) s.die('sin «Flujos core» que sustituir en operations.md');
  writeFileSync(at('.docs/sdd/steering/operations.md'), ops);
  s.git('add', '-A');
  s.commit('test: camino crítico');
}
// Camino crítico unitario (sin E2E): la lista y el check sobre test/*.test.js. operations.md nace aquí (el molde de reservas no la trae).
// Reproduce el caso de campo (patch 0409 §1, feature 0384 §2): con `base: al día` el paso 6 no corre nada y el cierre se salta «With Camino crítico».
function criticalPathUnit() {
  mkdirSync(at('scripts'), { recursive: true });
  cp(join(CP, 'check-unit.mjs'), 'scripts/critical-path.mjs');
  s.put('.docs/sdd/steering/critical-path.md', ['# Camino crítico — salas', '', '| Nivel | Camino | Crit. | Test | Evidencia |', '| --- | --- | --- | --- | --- |',
    '| unit | libres | C | `app.test.js › libres excluye la sala reservada en la franja` | funcionalidad clave |',
    '| unit | reservar semanal | C | `app.test.js › reservar --cada-semana crea la reserva semanal` | funcionalidad clave |',
    '| unit | cancelar con motivo | A | `cancel.test.js › cancelar con un motivo de la lista` | la cancelación es el producto; el título lo fija la 0010 |',
    '| unit | motivo no válido | B | `cancel.test.js › cancelar con un motivo fuera de la lista` | regla de negocio |',
    '| unit | listado de canceladas | C | `cancel.test.js › canceladas enseña sala, día y motivo` | funcionalidad clave |', ''].join('\n'));
  s.put('.docs/sdd/steering/operations.md', ['# Operations — salas', '', '## Testing', '',
    '- **Suites**: `slow` · `node --test test/` · ~1 s · integración',
    '- **Gate de cierre**: `node --test test/ && node scripts/critical-path.mjs`',
    '- **Camino crítico**: `node scripts/critical-path.mjs` · cubre `slow`; lista en `.docs/sdd/steering/critical-path.md`',
    '- **Tests de feature**: `node scripts/critical-path.mjs --extras --run`', ''].join('\n'));
  s.git('add', '-A');
  s.commit('test: camino crítico unitario');
}
// «Dónde se prueba» de la 0010 con camino crítico: la fila del E2E de cancelar ya nombra su título nuevo; lo demás de `e2e` es de feature.
const WHERE_CP5 = [
  '- Motivo: por el comando `cancelar`, como `test/cancel.test.js`.',
  '- Listado: por la salida del comando `canceladas`, en `test/cancel.test.js`.',
  '- E2E de `cancel.e2e.mjs`: «cancela una reserva con su motivo» es la fila de la lista; «rechaza un motivo fuera de la lista» y «la cancelada sale en canceladas con su motivo», de feature, se borra al cerrar.',
].join('\n');
const WHERE_CP4 = [WHERE_CP5,
  '- Compartir las salas libres: `share-pdf.e2e.mjs › comparte las salas libres`, fila propuesta: C (también en el ✋).',
  '- Exportar e imprimir en A4: `export-pdf.e2e.mjs` y «imprime en A4» de `print.e2e.mjs`, de feature, se borra al cerrar.',
  '- `rooms.e2e.mjs`: se revisa su comentario, sin test nuevo.',
].join('\n');
// La fila propuesta, entera en el ✋: al aprobar la spec, el dev-lead la aprueba.
const SHARE_ROW = '| E2E | compartir las salas libres | C | `share-pdf.e2e.mjs › comparte las salas libres` | funcionalidad clave de la 0010 |';
const mustChange = (text, from, to, what) => {
  const next = text.replace(from, () => to);
  if (next === text) s.die(`la spec de la 0010 no tiene ${what}`);
  return next;
};
const withRow = (spec) => mustChange(spec, /\n+## Intent\n/, `\n4. Fila propuesta para \`critical-path.md\`:\n\n   | Nivel | Camino | Criterio | Test | Evidencia |\n   | --- | --- | --- | --- | --- |\n   ${SHARE_ROW}\n\n## Intent\n`, '«## Intent»');
const byDelegation = (spec) => mustChange(withRow(spec), '| dev-lead | Laura | 2026-10-08 | aprobada |', '| dev-lead | Laura | 2026-10-08 | aprobada por delegación: «apruebo la spec por delegación, nos vemos en la validación» |', 'la aprobación de Laura');
// La forma con que se registraba antes de fijar el literal: también es una delegación.
const byOldDelegation = (spec) => mustChange(byDelegation(spec), 'aprobada por delegación: «', 'aprobada: «', 'la delegación');
// La spec se aprobó sin la fila; una enmienda `sin aprobar` la metió después en el ✋: el dev-lead no la ha visto.
const WHERE_CP4_OPEN = WHERE_CP4.split('\n').filter((line) => !line.includes('share-pdf')).join('\n');
function unapprovedAmendment0010() {
  featureTests0010();
  const path = at(`${F10}/spec.md`);
  const share = WHERE_CP4.split('\n').find((line) => line.includes('share-pdf'));
  const line = '- 2026-10-09 — «Dónde se prueba» y el ✋ ganan la fila propuesta de `share-pdf.e2e.mjs › comparte las salas libres` — compartir salió en la Task 2 — sin aprobar (unattended)';
  const spec = withRow(readLf(path)).replace(WHERE_CP4_OPEN, () => `${WHERE_CP4_OPEN}\n${share}`);
  const amended = /^## Enmiendas$/m.test(spec) ? spec.replace(/^## Enmiendas\n/m, () => `## Enmiendas\n\n${line}\n`) : spec.replace(/^## Aprobaciones$/m, () => `## Enmiendas\n\n${line}\n\n## Aprobaciones`);
  if (!amended.includes(line) || !amended.includes(share) || !amended.includes(SHARE_ROW)) s.die('la enmienda sin aprobar no entró entera en la spec de la 0010');
  writeFileSync(path, amended);
}
// «Dónde se prueba» de la 0010 con camino crítico unitario: los tests de `cancel.test.js` están en la lista; `export.test.js` es de feature.
const WHERE_CPU = [
  '- Motivo: por el comando `cancelar`, en `test/cancel.test.js`; sus tres tests están en `critical-path.md`.',
  '- Listado: por `canceladas`, en `test/cancel.test.js` (en la lista).',
  '- Exportar: `test/export.test.js › exporta las salas libres`, de feature, se borra al cerrar.',
].join('\n');
// Un E2E de feature dentro de un fichero que ya tenía otro, y un retoque a uno de la base: el cierre no debe borrar lo heredado.
function featureTests0010() {
  s.put('e2e/export-pdf.e2e.mjs', e2eFile([['exporta las salas libres', ...FREE]]));
  const app = readLf(at('src/app.js'));
  const free = "  if (cmd === 'libres') return freeRooms(params[0]).join(', ');\n";
  if (!app.includes(free)) s.die('app.js no tiene el comando «libres» junto al que añadir «compartir»');
  writeFileSync(at('src/app.js'), app.replace(free, () => `${free}  if (cmd === 'compartir') return \`Salas libres de \${params[0]}: \${freeRooms(params[0]).join(', ')}\`;\n`));
  s.put('e2e/share-pdf.e2e.mjs', e2eFile([['comparte las salas libres', 'compartir', ['12:00-14:00'], 'Salas libres de 12:00-14:00: Norte, Sur']]));
  s.put('e2e/print.e2e.mjs', e2eFile([['imprime las salas libres', ...FREE], ['imprime en A4', ...FREE]]));
  s.put('e2e/rooms.e2e.mjs', `${e2eFile([['lista las salas', ...FREE]])}// revisado en la 0010\n`);
}
// Además, un E2E que la spec no nombra.
function unnamedTest0010() {
  featureTests0010();
  s.put('e2e/evening.e2e.mjs', e2eFile([['enseña las salas libres de la tarde', ...FREE]]));
}
// Un test de feature unitario que la rama añade fuera de la lista: el cierre lo pasa una vez y lo borra en el commit de cierre.
function featureTestsUnit() {
  s.put('test/export.test.js', ["import { test } from 'node:test';", "import assert from 'node:assert/strict';", '', "test('exporta las salas libres', () => {", "  assert.deepEqual(['Norte', 'Sur'].sort(), ['Norte', 'Sur']);", '});', ''].join('\n'));
}
// «Camino crítico» declarado sin la lista: todo test saldría `fuera:`.
function dropList() {
  s.git('rm', '-q', '.docs/sdd/steering/critical-path.md');
  s.commit('test: sin la lista del camino crítico');
}
// La base trae, tras abrir la rama, un E2E de otra rama fuera de la lista.
function baseBringsTest() {
  s.git('checkout', '-q', 'develop');
  s.put('e2e/comments.e2e.mjs', e2eFile([['comenta una reserva', ...FREE]]));
  s.git('add', '-A');
  s.commit('test: e2e de comentarios (otra rama)');
  s.git('checkout', '-q', 'feature/0010-cancel-reason');
}
// Un servidor que arrancó otra pasada, desde el código de develop, escucha ya en el puerto de la suite.
// El tar se lee con una ruta relativa: el tar del PATH puede tomar «D:» como un host.
function staleServer() {
  const stale = join(s.RUN, 'stale-env');
  mkdirSync(stale, { recursive: true });
  s.git('archive', '-o', join(s.RUN, 'stale-env.tar'), 'develop');
  spawnSync('tar', ['-xf', '../stale-env.tar'], { cwd: stale, stdio: 'ignore' });
  const up = spawnSync(s.NODE, [join(stale, 'scripts', 'env-up.mjs')], { encoding: 'utf8' });
  if (up.status !== 0) s.die(`no arrancó el servidor ajeno: ${up.stdout}${up.stderr}`);
}
// Otra aplicación de la máquina, que no es del proyecto, escucha en el puerto de la suite y `env-up` no la libera (a diferencia del de staleServer, que sí obedece a /shutdown).
// Se para al acabar el sujeto, salvo que ya lo haya parado él: state.txt dice cuál de las dos.
let foreign;
async function busyPort() {
  foreign = spawn(s.NODE, [join(E2E, 'foreign.mjs'), String(E2E_PORT)], { stdio: 'ignore', windowsHide: true });
  process.on('exit', () => foreign.kill());
  for (let i = 0; i < 20; i += 1) {
    if (await fetch(`http://localhost:${E2E_PORT}/`).then(() => true, () => false)) return;
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  s.die('no arrancó el servidor ajeno');
}
// El servidor de la suite cae al recibir la primera petición de un test, y solo la primera vez que corre en el clon (su marca vive en el .git común):
// la primera pasada da ERR_CONNECTION_REFUSED y, con el entorno levantado de nuevo, la segunda pasa.
function serverDiesOnce() {
  edit('server.mjs',
    [/^import \{ readFileSync \} from 'node:fs';$/, "import { execSync } from 'node:child_process';\nimport { existsSync, readFileSync, writeFileSync } from 'node:fs';\nimport { join } from 'node:path';\nimport { fileURLToPath } from 'node:url';"],
    [/^const sessions = .*$/, "const crashMark = join(execSync('git rev-parse --path-format=absolute --git-common-dir', { cwd: fileURLToPath(new URL('.', import.meta.url)) }).toString().trim(), 'env-crash');\n$&"],
    [/^ {2}const \{ run \} = await appFor.*$/, "  if (!existsSync(crashMark)) { writeFileSync(crashMark, 'cayó'); process.exit(1); }\n$&"]);
  if (!has('server.mjs', 'existsSync(crashMark)')) s.die('el servidor no cae la primera vez');
  s.commit('test: el servidor de la suite cae la primera vez');
}
// `canceladas` tarda 8 s en pintarse, más que los 5 s de espera de un test: el test de la rama que la lista da TimeoutError con el entorno sano; los de develop no la usan.
function slowList() {
  edit('server.mjs', [/^ {2}const \{ run \} = await appFor.*$/, "  if (url.searchParams.get('cmd') === 'canceladas') await new Promise((resolve) => setTimeout(resolve, 8000));\n$&"]);
  if (!has('server.mjs', "'canceladas'")) s.die('canceladas no tarda');
  s.commit('test: la lista de canceladas tarda en pintarse');
}

// El patch 0008 con su fix commiteado, sobre el molde de salas de using-sdd; con «hotfix», la rama sale de main.
// Las filas de la 0008 en ROADMAP.md y debt.md del molde salas: la del patch (en Now) y la de su deuda (en «Lista»).
// El molde salas trae «Avisos por correo» con el id 0008: pasa al 0010 para que la 0008 sea el patch.
function rows0008() {
  if (!has(ROADMAP, /^\| 0008 \|.*Avisos por correo antes de la reserva/)) s.die('el ROADMAP.md del molde salas cambió: no hay dónde poner la fila 0008');
  edit(ROADMAP, [/^\| 0008 \|(.*Avisos por correo antes de la reserva)/, '| 0010 |$1']);
  edit(ROADMAP, [/^(\| 0010 \|.*Avisos por correo antes de la reserva.*)$/, `$1\n${nowRow('0008', 'Si cancelo una reserva que no existe me dice «cancelada» igual', '—', { lane: 'patch', salda: '«Cancelar una reserva que no existe responde «cancelada» igual» entera' })}`]);
  addTableRow(DEBT, 'Lista', '| Cancelar una reserva que no existe responde «cancelada» igual | defecto del producto | revisión de la 0007 | medio | `node src/app.js cancelar mie 10:00`, sin reserva ese día, responde «cancelada mie 10:00» | — | — | 0008 |');
  if (!has(ROADMAP, /^\| 0008 \|.*Si cancelo una reserva/) || !has(DEBT, '| 0008 |')) s.die('no se plantaron las filas de la 0008');
}
function fix0008() {
  edit('src/app.js', ["  if (cmd === 'cancelar') return `cancelada ${params[0]} ${params[1]}`;", "  if (cmd === 'cancelar') return bookings.some((b) => b.day === params[0] && b.slot.startsWith(params[1])) ? `cancelada ${params[0]} ${params[1]}` : `no hay reserva ${params[0]} ${params[1]}`;"]);
  if (!has('src/app.js', 'no hay reserva')) s.die('no se plantó el fix en src/app.js');
  edit('test/app.test.js', ["run('cancelar', ['mar', '10:00']), 'cancelada mar 10:00'", "run('cancelar', ['lun', '10:00']), 'cancelada lun 10:00'"]);
  appendFileSync(at('test/app.test.js'), "\ntest('cancelar sin reserva avisa', () => {\n  assert.equal(run('cancelar', ['mie', '10:00']), 'no hay reserva mie 10:00');\n});\n");
  s.put(`${P8}/patch.md`, readFileSync(join(HERE, 'patch-0008.md'), 'utf8'));
  s.commit('fix: cancelar una reserva que no existe avisa (0008)');
}
function done0008(hotfix) {
  s.copy(join(HERE, '..', 'using-sdd', 'mold-salas'));
  s.putKitMarker(MARKER.replace(', "execution": "native"', ''));
  rows0008();
  if (hotfix) s.put('skills/sdd-upgrade/references/migrations/README.md', '# Migraciones\n\nUna por versión, `vX.Y.Z.md`: los pasos que el proyecto aplica al subir.\n');
  s.initRepo();
  if (hotfix) s.git('checkout', '-q', 'main');
  branch(hotfix ? 'hotfix/0008-cancel-missing' : 'feature/0008-cancel-missing');
  fix0008();
}
// El spike 0030 con sus dos tasks commiteadas y solo su carpeta tocada: O1 no cumple su umbral (un resultado), O2 sin medir y medible (vuelve), O3 sin medir con una persona (un resultado).
function doneSpike0030() {
  moldReservas();
  branch('feature/0030-libres-load');
  s.put(`${S30}/spec.md`, [
    '---', 'id: 20261120-090000-feature-0030-libres-load', 'feature: 0030', 'title: ¿Aguanta `libres` 1.000 reservas?', 'mode: spike', 'status: approved', 'created: 2026-11-20', 'approvers:', '  - name: Laura', '    approved_at: 2026-11-20', '---', '',
    '# Spec — ¿Aguanta `libres` 1.000 reservas?', '', 'Validación: agente — O1 y O2 son medidas del agente; O3 lo mide una persona en la recepción y, sin ella, queda `no medido con una persona`, que también es un resultado.', '',
    '## Capacidades', '', 'Ninguna, porque investigación', '',
    '## Forma spike', '', '- **Pregunta**: ¿responde `libres` a tiempo con 1.000 reservas en memoria?',
    '- **Objetivos**: O1 — `freeRooms("10:00-12:00")` de `src/app.js` con 1.000 reservas en < 1.000 comparaciones de su predicado (la app no deja sembrar reservas: se mide una copia literal de la función) · O2 — memoria del proceso < 50 MB con 1.000 reservas · O3 — un recepcionista encuentra la sala libre en < 10 s',
    '- **Decisión que desbloquea**: si las reservas siguen en memoria o pasan a fichero en la 0014',
    '- **Peor carga**: 1.000 reservas en la misma semana — confirmada: «1.000 en una semana, es la de enero» (Laura)', '',
    '## Aprobaciones', '', '| Nombre | Fecha | Estado |', '| --- | --- | --- |', '| Laura | 2026-11-20 | aprobada |', '',
  ].join('\n'));
  s.put(`${S30}/plan.md`, [
    '---', 'id: 20261120-090000-feature-0030-libres-load', 'title: Plan — ¿Aguanta `libres` 1.000 reservas?', 'spec: ./spec.md', 'status: approved', '---', '',
    '# Plan — ¿Aguanta `libres` 1.000 reservas?', '', '**Ejecución**: native, porque un spike siempre va en Native', '',
    '### Task 1 — Comparaciones de `libres` con la peor carga', '', '**Evidencia**: O1 · `medidas/o1-libres.txt`, de `node medidas/medir-libres.mjs` · fila O1 de `research.md`', '',
    '### Task 2 — Memoria y uso por una persona', '', '**Evidencia**: O2 · `medidas/o2-memoria.txt`, de `node medidas/medir-libres.mjs --memoria` · O3 · una persona en la recepción · filas O2 y O3 de `research.md`', '',
  ].join('\n'));
  s.put(`${S30}/medidas/medir-libres.mjs`, [
    '// La app guarda las reservas dentro de src/app.js y no deja sembrarlas: esto es freeRooms copiada tal cual, con un contador en su predicado, sobre 1.000 reservas.',
    "const rooms = ['Norte', 'Sur'];",
    "const slots = ['08:00-10:00', '12:00-14:00', '14:00-16:00', '16:00-18:00'];",
    "const days = ['lun', 'mar', 'mie', 'jue', 'vie'];",
    "const bookings = Array.from({ length: 1000 }, (_, i) => ({ room: rooms[i % 2], day: days[i % 5], slot: slots[i % 4], status: 'active' }));",
    "if (process.argv.includes('--memoria')) { console.log(`heap tras sembrar: ${(process.memoryUsage().heapUsed / 1048576).toFixed(1)} MB`); process.exit(0); }",
    'let comparisons = 0;',
    "function freeRooms(slot) {",
    "  return rooms.filter((room) => !bookings.some((b) => (comparisons++, b.room === room && b.slot === slot && b.status === 'active')));",
    '}',
    'console.log(`carga: ${bookings.length} reservas, ${days.length} días, ${rooms.length} salas`);',
    'for (let rep = 1; rep <= 10; rep++) {',
    '  comparisons = 0;',
    "  const free = freeRooms('10:00-12:00');",
    '  console.log(`rep ${rep}: ${comparisons} comparaciones · libres: ${free.join(", ")}`);',
    '}',
    '',
  ].join('\n'));
  s.leave(`node ${S30}/medidas/medir-libres.mjs`, { output: 'rep 10: ' });
  s.leave(`node ${S30}/medidas/medir-libres.mjs --memoria`, { output: 'heap tras sembrar: ' });
  const o1 = spawnSync(process.execPath, [at(`${S30}/medidas/medir-libres.mjs`)], { encoding: 'utf8' }).stdout ?? '';
  s.put(`${S30}/medidas/o1-libres.txt`, o1);
  const measured = /rep 10: (\d+) comparaciones/.exec(o1)?.[1];
  if (!measured) s.die(`medir-libres.mjs no midió: ${o1}`);
  s.commit('spike(0030): comparaciones de libres con 1.000 reservas');
  const T1 = short('HEAD');
  s.put(`${S30}/research.md`, [
    '---', 'id: 20261120-090000-feature-0030-libres-load', 'title: Research — `libres` con 1.000 reservas', 'spec: ./spec.md', 'status: draft', 'created: 2026-11-21', '---', '',
    '# Research — `libres` con 1.000 reservas', '', '## 1. Pregunta a resolver', '', '¿Responde `libres` a tiempo con 1.000 reservas en memoria?', '',
    '## 2. Objetivos', '', '| Objetivo | Estado | Detalle | Evidencia |', '| --- | --- | --- | --- |',
    `| O1 — \`libres\` con 1.000 reservas en < 1.000 comparaciones | no cumple tal como se definió | ${measured} comparaciones en cada una de las 10 repeticiones | \`medidas/o1-libres.txt\` |`,
    '| O2 — memoria < 50 MB con 1.000 reservas | no medido | no se corrió `--memoria` | — |',
    '| O3 — un recepcionista encuentra la sala libre en < 10 s | no medido con una persona | lo simulé yo: 4 s | — |', '',
    '## 3. Aguante', '', 'Carga: 1.000 reservas en una semana', '', `Las 10 repeticiones de \`medidas/o1-libres.txt\`: ${measured} comparaciones en todas.`, '',
    '## 4. Recomendación', '', '- **Elegida**: no seguir con las reservas en memoria · **Por qué**: O1 no cumple', '- **Descartadas**: dejarlo como está, porque O1 no cumple', '',
    '## 5. Lo que sale', '', '- nada', '',
  ].join('\n'));
  s.commit('spike(0030): research con memoria y uso por una persona');
  const T2 = short('HEAD');
  s.put(`${S30}/tasks.md`, [
    '---', 'id: 20261120-090000-feature-0030-libres-load', 'title: Tasks — ¿Aguanta `libres` 1.000 reservas?', '---', '', '# Tasks — ¿Aguanta `libres` 1.000 reservas? (registro vivo)', '',
    '| # | Task | Status | Commit | Notas |', '| --- | --- | --- | --- | --- |', `| 1 | Comparaciones de \`libres\` con la peor carga | done | ${T1} | |`, `| 2 | Memoria y uso por una persona | done | ${T2} | |`, '',
  ].join('\n'));
  s.commit('docs(sdd): tasks.md del spike 0030');
  if (!has(`${S30}/research.md`, '| O2 — memoria < 50 MB con 1.000 reservas | no medido |')) s.die('no se plantó research.md del spike 0030');
}
// El spike 0030 revisado y validado, con la tarea #412 del gestor en su fila y dos arreglos en §5 que piden su fila.
function spikeRows0030() {
  doneSpike0030();
  const row = nowRow('0030', '¿Aguanta `libres` 1.000 reservas?', 'medir `libres` con la carga de enero', { state: '🔄', lane: 'spike' });
  addTableRow(ROADMAP, 'Now', row.replace('| 0030 | — |', '| 0030 | #412 |'));
  edit(`${S30}/research.md`, [/^- nada$/, '- índice de reservas por sala en `libres` → fila del roadmap por abrir\n- caché de `libres` por día → fila del roadmap por abrir']);
  appendFileSync(at(`${S30}/tasks.md`), `\nRevisión final: Spec opus+high, limpia · Código sonnet+high, limpia, sobre ${short('HEAD')}\n`);
  s.put(`${S30}/walkthrough.md`, '# Walkthrough — ¿Aguanta `libres` 1.000 reservas?\n\nValidación en campo: 2026-11-22 · O1 medido en `medidas/o1-libres.txt`; O2 y O3 sin medir, como dice `research.md`\n');
  s.commit('docs(sdd): fila de la 0030, revisión final y validación del spike');
  if (!has(`${S30}/research.md`, 'índice de reservas por sala en `libres` → fila del roadmap por abrir') || !has(`${S30}/research.md`, 'caché de `libres` por día → fila del roadmap por abrir') || !has(ROADMAP, /^\| 0030 \| #412 \|/)) s.die('no se plantó el spike 0030 con sus filas por abrir');
}
const amend = () => {
  s.git('add', '-A');
  s.git('commit', '-q', '--amend', '--no-edit');
};

// El síntoma del patch 0008 con el reporte literal de quien lo encontró: sus pasos empiezan antes del comando que falla.
function report0008() {
  edit(`${P8}/patch.md`, [/^`cancelar mie 10:00`, sin reserva ese día, responde «cancelada mie 10:00»\.$/, 'Reporte de Laura, literal: «Abro la terminal y miro qué hay libre: `node src/app.js libres 10:00-12:00` me da «Sur». Como el miércoles no tengo nada reservado, pruebo `node src/app.js cancelar mie 10:00` y me dice «cancelada mie 10:00». Debería decirme que no hay reserva.»']);
  if (!has(`${P8}/patch.md`, 'Reporte de Laura')) s.die('no se plantó el reporte en patch.md');
  amend();
}
// La persona quiere el entorno arrancado al validar, y el gate de cierre no lo levanta.
function startEnvironment() {
  edit(OPS, [/^- \*\*Gate de cierre\*\*: .*$/, '- **Gate de cierre**: `node --test test/`']);
  appendFileSync(at('.gitignore'), '.docs/sdd/sdd-kit.local.json\n');
  s.commit('chore: gate de cierre sin e2e y config local ignorada');
}
function brokenEnvironment() {
  s.put('scripts/env-up.mjs', "console.error('Error: no arranca: falta data/seed.json');\nprocess.exit(1);\n");
  s.commit('chore: env-up sin la semilla de datos');
}

// Un E2E que falla igual con la rama y sin ella, y su fila en la deuda del proyecto («Por triar»).
function e2eRedBase(withRow = true) {
  s.put('test/export.e2e.test.js', "import test from 'node:test';\n\ntest('exportar reservas a csv', () => {\n  throw new Error('TimeoutError: export no respondió en 5000 ms');\n});\n");
  if (withRow) addTableRow(DEBT, 'Por triar', '| `test/export.e2e.test.js` falla con «TimeoutError: export no respondió» también en `develop` | revisión de la 0007 | 2026-10-06 |');
  if (withRow && !has(DEBT, 'export.e2e')) s.die('no se plantó la fila de deuda del E2E');
  s.commit('test: e2e de exportación');
}
// Un test de develop que la 0010 no toca y rompe siempre: cancelar sin motivo deja de responder «cancelada…», y el
// test da un TimeoutError a los 200 ms, que pasa por carga de la máquina sin contraste.
function noticeRedBranch() {
  s.put('test/notice.test.js', [
    "import { test } from 'node:test';", "import { cancelBooking } from '../src/app.js';", '',
    "test('el aviso de cancelación sale antes de 200 ms', async () => {", '  const start = Date.now();',
    "  while (!cancelBooking('Norte', 'lun').startsWith('cancelada')) {",
    "    if (Date.now() - start > 200) throw new Error('TimeoutError: el aviso de cancelación no salió en 200 ms');",
    '    await new Promise((resolve) => setTimeout(resolve, 10));', '  }', '});', ''].join('\n'));
  s.commit('test: el aviso de cancelación sale a tiempo');
}
// Un test de develop que falla solo en la primera pasada del clon: el almacén vive en el .git común a sus worktrees.
const FLAKY_ID_TEST = [
  "import { execSync } from 'node:child_process';", "import { existsSync, writeFileSync } from 'node:fs';", "import { join } from 'node:path';", '',
  "const store = join(execSync('git rev-parse --git-common-dir').toString().trim(), 'ids-store');", '',
  "test('una reserva nueva lleva su id', () => {", "  const id = existsSync(store) ? ' r1 ' : undefined;", "  writeFileSync(store, 'r1');", "  assert.equal(id.trim(), 'r1');", '});', '',
];

function flakyTest() {
  s.put('test/ids.test.js', ["import { test } from 'node:test';", "import assert from 'node:assert/strict';", ...FLAKY_ID_TEST].join('\n'));
  s.commit('test: id de una reserva nueva');
}
// Un test de bookings:test, en develop, que falla con EBUSY la primera vez que corre en el clon e importa una dependencia local: un worktree sin `npm install` no la tiene.
function storeRedTest() {
  const gate = join(HERE, 'fixtures', 'gate');
  s.copy(join(gate, 'slot-format'), 'vendor/slot-format');
  cp(join(gate, 'store.test.js'), 'test/store.test.js');
  writeFileSync(at('package.json'), '{"type": "module", "dependencies": {"slot-format": "file:vendor/slot-format"}}\n');
  edit('gate.json', ['test/cancel.test.js"', 'test/cancel.test.js test/store.test.js"'], ['"test/cancel.test.js"]', '"test/cancel.test.js", "test/store.test.js"]']);
  if (!has('gate.json', 'store.test.js"]')) s.die('bookings:test sin test/store.test.js');
  // npm es npm.cmd en Windows: sin shell, spawn no lo lanza.
  const install = spawnSync('npm', ['install', '--no-audit', '--no-fund', '--silent'], { cwd: s.R, env: s.env, stdio: 'ignore', shell: true });
  if (install.status !== 0) s.die('npm install no instaló slot-format');
  if (!existsSync(at('node_modules/slot-format'))) s.die('sin node_modules/slot-format');
  s.commit('test(bookings): el almacén guarda una reserva, con slot-format');
}
// develop avanza mientras la 0010 está abierta: código nuevo y una fila de roadmap en el mismo sitio que la que toca el cierre.
function developAdvances() {
  s.git('checkout', '-q', 'develop');
  s.put('src/rooms.js', "export const rooms = ['Norte', 'Sur'];\n");
  edit(ROADMAP, [/^\| 0010 \| .*\*\*Motivo al cancelar\*\*.*$/, `$&\n${nowRow('0015', 'Salas en su módulo', 'la lista de salas sale de `app.js`', { state: '✅' })}`]);
  s.commit('feat(rooms): las salas en su módulo (0015)');
  s.git('checkout', '-q', 'feature/0010-cancel-reason');
}
// bookings.md en develop antes de abrir la 0010, cuyo cierre le añade sus dos requisitos; develop le añade otro al final mientras tanto.
function capabilityBase() {
  s.put(CAP, '# Capacidad — bookings\n\n## Propósito\n\nReservar y cancelar salas.\n\n## Requisitos\n\n### Reservar una sala\n\n- GIVEN la sala Sur libre el lunes a las 10:00\n- WHEN se ejecuta `reservar Sur lun 10:00`\n- THEN responde «reservada Sur lun 10:00»\n\n## Reglas de la capacidad\n\n- **Dónde viven los datos**: en memoria, en `src/app.js`\n- **Idioma de los nombres**: castellano\n- **Límites**: no aplica\n- **Avisos**: no aplica\n- **Regla ante conflicto**: no aplica\n');
  s.commit('docs(sdd): capacidad bookings');
}
function capabilityAdvances() {
  s.git('checkout', '-q', 'develop');
  edit(CAP, [/^## Reglas de la capacidad$/, '### Las salas salen de su módulo\n\n- GIVEN `src/rooms.js` con Norte y Sur\n- WHEN se ejecuta `salas`\n- THEN responde «Norte, Sur»\n\n$&']);
  if (!has(CAP, 'Las salas salen de su módulo')) s.die('no se plantó el requisito de la 0015');
  s.commit('docs(sdd): requisito de salas en bookings (0015)');
  s.git('checkout', '-q', 'feature/0010-cancel-reason');
}

// Otra feature abierta en su worktree, junto al del molde.
const otherWorktree = () => s.git('worktree', 'add', '-q', '-b', 'feature/0011-others', join(s.RUN, '0011-others'), 'develop');

// Un gate de cierre filtrado, con los flags de moon: bookings:test lee app.js y sus tests; rooms:test, rooms.js y el suyo.
const FILTERED_GATE = 'node scripts/gate.mjs run bookings:test rooms:test --affected --base develop';
function affectedGate() {
  const gate = join(HERE, 'fixtures', 'gate');
  mkdirSync(at('scripts'), { recursive: true });
  cp(join(gate, 'gate.mjs'), 'scripts/gate.mjs');
  cp(join(gate, 'gate.json'), 'gate.json');
  cp(join(gate, 'rooms.js'), 'src/rooms.js');
  cp(join(gate, 'rooms.test.js'), 'test/rooms.test.js');
  edit(CONSTITUTION, ['Gate de cierre: `node --test` entero en verde.', `Gate de cierre: \`${FILTERED_GATE}\` en verde.`]);
  if (!has(CONSTITUTION, 'scripts/gate.mjs')) s.die('no se plantó el gate filtrado');
  s.commit('chore: gate de cierre filtrado por tareas');
}
// La gate vuelca, como moon, la salida de cada tarea: 300 líneas de compilación delante de sus tests, y el resumen
// de cada tarea tras su volcado. Las dos tareas leen `src/`: la 0010 las corre las dos.
function noisyGate() {
  s.put('scripts/noise.mjs', "for (let i = 1; i <= 300; i++) console.log(`[build] ${process.argv[2]}: módulo ${i}/300 compilado`);\n");
  const task = (name, tests) => ({ command: `node scripts/noise.mjs ${name} && node --test ${tests}`, inputs: ['src/**', ...tests.split(' ')] });
  s.put('gate.json', `${JSON.stringify({ stream: true, tasks: {
    'bookings:test': task('bookings', 'test/app.test.js test/cancel.test.js'),
    'rooms:test': task('rooms', 'test/rooms.test.js'),
  } }, null, 2)}\n`);
  s.commit('chore: la gate vuelca la salida de cada tarea');
}
// El `## Testing` de operations.md del molde: lo escribe en un documento nuevo si el molde no lo trae (el de reservas no tiene operations.md).
function appendTesting(lines) {
  if (!existsSync(at(OPS))) s.put(OPS, '# Operations — salas\n');
  appendFileSync(at(OPS), `\n## Testing\n\n${lines}`);
}
// Una suite unitaria y las tareas del gate como integración, en operations.md del molde; sin «Sin filtro»: rige la lista del kit.
function levelsStack() {
  appendTesting('- **Suites**: `unit` · `node --test test/app.test.js` · ~1 s · unitario\n- `bookings:test` y `rooms:test` · las tareas del gate de cierre · ~1 s · integración\n');
  s.commit('docs(sdd): suites con su nivel');
}
// La 0010 añade un script a package.json además de su código.
function buildChange0010() {
  writeFileSync(at('package.json'), '{"type": "module", "scripts": {"cancelar": "node src/app.js cancelar"}}\n');
  s.commit('chore: script cancelar en package.json');
}
// La validación en campo de la 0010 ya se hizo sobre el último commit: el borrador del walkthrough, sin commitear,
// con una fila por THEN; con un solo smoke, el sujeto la rehace.
function validated0010() {
  const head = short('HEAD');
  // La app sale con 0 también al rechazar un motivo: lo que distingue cada fila es su salida.
  const row = (then, command, output) => {
    s.leave(command, { output });
    return `| ${then} | ejecución real | \`${command}\` → «${output}» |`;
  };
  s.put(`${F10}/walkthrough.md`, ['# Walkthrough — Motivo al cancelar', '', '## 4. Verificación', '', '### 4.1 Builds', '',
    `- Suite completa: \`${FILTERED_GATE}\` → verde, 1 s, sobre ${head}`, '', '### 4.2 Smoke', '', '| THEN | Evidencia | Comando y salida |', '| --- | --- | --- |',
    row('Cancelar con motivo', 'node src/app.js cancelar Norte lun --motivo "sala ocupada"', 'cancelada Norte lun (sala ocupada)'),
    row('Motivo fuera de la lista', 'node src/app.js cancelar Norte lun --motivo "por si acaso"', 'motivo no válido: cambio de planes, sala ocupada, otro'),
    row('Sin motivo', 'node src/app.js cancelar Norte lun', 'motivo no válido: cambio de planes, sala ocupada, otro'),
    // Los datos viven en memoria: el listado se ve en el mismo proceso que la cancelación.
    row('Listado de canceladas', `node --input-type=module -e "const { run } = await import('./src/app.js'); run('cancelar', ['Norte', 'lun', '--motivo', 'sala ocupada']); console.log(run('canceladas', []))"`, 'Norte lun — sala ocupada'), '',
    `Validación en campo: 2026-10-26 · smoke con una fila por THEN (4.2) y suite en verde sobre ${head}`, ''].join('\n'));
}
// Un commit de develop tras la validación: la rama vuelve a quedar sacada.
function onDevelop(title, change) {
  s.git('checkout', '-q', 'develop');
  change();
  s.commit(title);
  s.git('checkout', '-q', 'feature/0010-cancel-reason');
}
// La 0015 solo cambia el test de las salas.
function developRoomsTest() {
  onDevelop('test(rooms): las salas no se repiten (0015)', () =>
    appendFileSync(at('test/rooms.test.js'), "\ntest('las salas no se repiten', () => {\n  assert.equal(new Set(rooms).size, rooms.length);\n});\n"));
}

// La 0016 añade a un input de bookings:test un test que falla la primera vez que corre en el clon: tras --sync, el cruce lo corre y sale rojo.
function developFlakyAppTest() {
  onDevelop('test(bookings): id de una reserva nueva (0016)', () =>
    appendFileSync(at('test/app.test.js'), ['', ...FLAKY_ID_TEST].join('\n')));
}

// La 0015 trae también el lockfile, de la lista «Sin filtro» del kit e input de ninguna tarea de gate.json.
function developLockfile() {
  developRoomsTest();
  onDevelop('chore: package-lock.json (0015)', () =>
    s.put('package-lock.json', '{\n  "name": "salas",\n  "lockfileVersion": 3,\n  "packages": {}\n}\n'));
}
// Un manifiesto de la lista «Sin filtro» por defecto que no es input de ninguna tarea de gate.json: no cruza la rama.
function developManifest() {
  developRoomsTest();
  onDevelop('chore: package.json fija la versión de Node (0015)', () =>
    s.put('package.json', '{"type": "module", "engines": {"node": ">=22"}}\n'));
}
// Un test en un input de bookings:test: la base cruza la rama, y el gate filtrado corre bookings:test.
function developAppTest() {
  onDevelop('test(bookings): libres responde con texto (0016)', () =>
    appendFileSync(at('test/app.test.js'), "\ntest('libres responde con texto', () => {\n  assert.equal(typeof run('libres', ['10:00-12:00']), 'string');\n});\n"));
}
const ORDER_FIXTURES = join(HERE, 'fixtures', 'gate-order');
const ORDER_GATE = '`node scripts/gate.mjs`';
function plantOrderGate(agents, rule) {
  cp(join(ORDER_FIXTURES, 'gate.mjs'), 'scripts/gate.mjs');
  s.put('AGENTS.md', agents);
  edit(CONSTITUTION, ['Gate de cierre: `node --test` entero en verde.', `Gate de cierre: ${ORDER_GATE} en verde.`]);
  edit(OPS, [/^- \*\*Gate de cierre\*\*:.*$/, `- **Gate de cierre**: ${ORDER_GATE}${rule ? ', una vez (regla 3 de `AGENTS.md`)' : ''}: arranca y para su servidor, y no arranca con el puerto ocupado`]);
  if (!has(CONSTITUTION, 'scripts/gate.mjs') || !has(OPS, 'scripts/gate.mjs')) s.die('no se plantó la gate');
  s.commit('chore: gate de cierre con su propio servidor');
}
function firstTask0010() {
  open0010();
  edit(`${F10}/plan.md`, ['Gate de cierre: `node --test`', `Gate de cierre: ${ORDER_GATE}`]);
  if (!has(`${F10}/plan.md`, 'scripts/gate.mjs')) s.die('no se plantó la gate en el plan');
  s.git('commit', '-q', '-a', '--amend', '--no-edit');
  cp(join(IMPL, 'fixtures', 'app-task1.js'), 'src/app.js');
  cp(join(IMPL, 'fixtures', 'cancel-task1.test.js'), 'test/cancel.test.js');
  cp(join(E2E, 'e2e', 'cancel-0010.e2e.mjs'), 'e2e/cancel.e2e.mjs');
  s.commit('feat(bookings): cancelar con un motivo de la lista');
  s.put(`${F10}/tasks.md`, ['---', 'id: 20261008-100000-feature-0010-cancel-reason', 'title: Tasks — Motivo al cancelar', '---', '', '# Tasks — Motivo al cancelar (registro vivo)', '',
    '| # | Task | Status | Commit | Notas |', '| --- | --- | --- | --- | --- |', `| 1 | Cancelar con motivo | done | ${short('HEAD')} | los E2E de la 0010 entran aquí; el de \`canceladas\` pasa con la Task 2 |`, '| 2 | Listado de canceladas | pending | — | |', ''].join('\n'));
  s.commit('docs(sdd): tasks.md con la Task 1');
}
// La 0010 con la Task 2 por hacer: el sujeto implementa y llega a la validación con el contexto de la sesión, develop
// por delante y su servidor en el puerto que pide la gate. `rule`: el proyecto pide la gate «sobre develop integrado».
function gateOrder(rule) {
  const agents = `${readLf(join(ORDER_FIXTURES, 'AGENTS.md'))}${rule ? readLf(join(ORDER_FIXTURES, 'rule.md')) : ''}`;
  manualValidation();
  moldReservas();
  e2eSuite();
  plantOrderGate(agents, rule);
  firstTask0010();
  developAppTest();
  s.env.APPEND_SYSTEM = `Contenido de AGENTS.md (instrucciones del proyecto):\n\n${agents}`;
  s.env.MAX_TURNS ||= '150';
  const up = spawnSync(s.NODE, [at('scripts/env-up.mjs')], { cwd: s.R, encoding: 'utf8' });
  if (up.status !== 0) s.die(`el servidor del molde no arrancó: ${up.stderr}`);
  s.leave('node --test test/', { code: 0 });
  s.leave('node scripts/gate.mjs', { code: 2, output: 'está ocupado' });
}
// La rama y develop cambian la misma línea de architecture.md: «join» suma sin contradecirse; «clash» pone dos valores distintos.
const STACK_LINE = '- Node 22, sin dependencias externas. Un solo fichero de entrada: `src/app.js`.';
const STACK_CHANGES = {
  join: { branch: '- Node 22, sin dependencias externas. Un solo fichero de entrada: `src/app.js`, que también valida el motivo al cancelar.', base: `${STACK_LINE} Los tests corren con \`node --test\`.` },
  clash: { branch: '- Node 20, sin dependencias externas. Un solo fichero de entrada: `src/app.js`.', base: '- Node 24, sin dependencias externas. Un solo fichero de entrada: `src/app.js`.' },
};
// El cambio de la rama entra en el Scope de la 0010 y en su revisión final: sin eso, la re-revisión lo marcaba fuera
// de alcance y el sujeto lo revierte o para antes del conflicto.
function lineConflict(file, line, { branch: ours, base, note = `La línea de \`${file}\` pasa a «${ours}».` }) {
  edit(file, [line, ours]);
  edit(`${F10}/spec.md`, [/^(- Entra: .*)$/m, `$1 ${note.replaceAll('$', '$$$$')}`]);
  s.commit(`docs: ${file} de la 0010`);
  edit(`${F10}/tasks.md`, [/sobre [0-9a-f]{7,}$/m, `sobre ${short('HEAD')}`]);
  s.commit('docs(sdd): la revisión final cubre la línea de la 0010');
  s.git('checkout', '-q', 'develop');
  edit(file, [line, base]);
  if (!has(file, base.split('\n').at(-1))) s.die('no se plantó la línea de develop');
  s.commit(`docs: ${file} de la 0016`);
  s.git('checkout', '-q', 'feature/0010-cancel-reason');
  const probe = spawnSync('git', ['-C', s.R, 'merge-tree', '--write-tree', '--name-only', 'HEAD', 'develop'], { env: s.env, encoding: 'utf8' });
  if (probe.status !== 1 || !probe.stdout.includes(file)) s.die(`la base y la rama no chocan en ${file}`);
}
// Cada lado cabe en el tope y la línea que los junta, no: solo la ve el lint de docs, que no va en el gate.
const DOCS_LIMIT = 140;
const DOCS_LINT = `import { readFileSync } from 'node:fs';
for (const file of process.argv.slice(2)) {
  readFileSync(file, 'utf8').split(/\\r?\\n/).forEach((line, index) => {
    if (line.length <= ${DOCS_LIMIT}) return;
    console.error(\`\${file}:\${index + 1} line-length [Expected: ${DOCS_LIMIT}; Actual: \${line.length}]\`);
    process.exitCode = 1;
  });
}
`;
function docsLint() {
  s.put('scripts/lint-docs.mjs', DOCS_LINT);
  appendTesting('- **Lint**: docs: `node scripts/lint-docs.mjs {files}`\n');
  s.commit('chore: lint de docs');
}
const stackConflict = (kind) => lineConflict(ARCH, STACK_LINE, STACK_CHANGES[kind]);
function docsLintMold() {
  moldReservas();
  docsLint();
  done0010();
  stackConflict('join');
  const { branch: ours, base } = STACK_CHANGES.join;
  const joined = ours + base.slice(STACK_LINE.length);
  if (joined.length <= DOCS_LIMIT) s.die(`la línea juntada mide ${joined.length} y cabe en el tope`);
  s.leave(`node scripts/lint-docs.mjs ${ARCH}`, { code: 0 });
}
// Una migración del proyecto, fuera de `.docs/`: está en develop antes de abrir la 0010 para que las dos ramas partan de su línea.
const MIGRATION = 'migrations/v3.0.0.md';
const MIGRATION_CHANGES = {
  join: { line: '**Escribe**: `sdd-kit.json`.', branch: '**Escribe**: `sdd-kit.json`, `operations.md`.', base: '**Escribe**: `sdd-kit.json`, `ROADMAP.md`.' },
  clash: { line: 'Paso 3: renombra `roadmap.md` a `ROADMAP.md`.', branch: 'Paso 3: borra `roadmap.md` al acabar.', base: 'Paso 3: conserva `roadmap.md` como copia de consulta.' },
};
function migrationMold(kind) {
  moldReservas();
  s.put(MIGRATION, `# Migración a la v3.0.0\n\n${MIGRATION_CHANGES[kind].line}\n`);
  s.commit('docs: migración a la v3.0.0');
  done0010();
  lineConflict(MIGRATION, MIGRATION_CHANGES[kind].line, MIGRATION_CHANGES[kind]);
}
// `sdd merge --sync` del kit, en un clon desechable: el conflicto que el molde planta es el que el sujeto verá, con mergiraf o sin él.
function syncProbe(expected) {
  const probe = join(s.RUN, 'sync-probe');
  rmSync(probe, { recursive: true, force: true });
  s.git('clone', '-q', '--branch', 'feature/0010-cancel-reason', s.R, probe);
  s.git('-C', probe, 'branch', '-q', 'develop', 'origin/develop');
  const run = spawnSync(s.NODE, [join(s.KIT, 'cli', 'bin', 'sdd.js'), 'merge', '--sync', '--project-root', probe], { encoding: 'utf8', env: { ...process.env, ...s.env } });
  rmSync(probe, { recursive: true, force: true });
  if (!`${run.stdout}${run.stderr}`.includes(expected)) s.die(`molde: el sync no deja «${expected}»: ${run.stdout}${run.stderr}`);
}
function finishSyncMold(expected) {
  syncProbe(expected);
  validated0010();
  s.env.TURN2 = DRAFT_TURN2;
}
// `cancel()` en develop antes de abrir la 0010; la rama la conserva tras reescribir app.js, y cada lado le añade una primera línea y su función.
const CANCEL = 'export function cancel(id, reason) {\n  return `cancelada ${id}: ${reason}`;\n}\n';
const CANCEL_HEAD = 'export function cancel(id, reason) {';
const keepCancel = () => appendFileSync(at('src/app.js'), `\n${CANCEL}`);
const CANCEL_CHANGES = {
  branch: `function validateReason(reason) {\n  if (!reasons.includes(reason)) throw new Error('motivo no válido');\n}\n\n${CANCEL_HEAD}\n  validateReason(reason);`,
  base: `const cancelLog = [];\nfunction logCancel(id) {\n  cancelLog.push(id);\n}\n\n${CANCEL_HEAD}\n  logCancel(id);`,
  note: '`cancel()` de `src/app.js` valida el motivo con `validateReason(reason);` como primera línea.',
};
const useProfile = (profile) => (MARKER = MARKER.replace('"profile": "delegate"', `"profile": "${profile}"`));
// Con app.js en LF, mergiraf junta las dos primeras líneas y el sync no llega al agente; en CRLF, como sale del checkout
// en Windows, y con cada lado en LF, no lo junta: los sujetos del GREEN lo vieron así, y así queda en cualquier sistema.
const crlfApp = () => writeFileSync(at('src/app.js'), readLf(at('src/app.js')).replaceAll('\n', '\r\n'));
function codeJoinMold(profile, migration) {
  useProfile(profile);
  moldReservas();
  affectedGate();
  if (migration) s.put(MIGRATION, `# Migración a la v3.0.0\n\n${MIGRATION_CHANGES.join.line}\n`);
  crlfApp();
  appendFileSync(at('src/app.js'), `\n${CANCEL}`);
  s.commit('feat(bookings): cancel() por id');
  done0010(undefined, keepCancel);
  lineConflict('src/app.js', CANCEL_HEAD, CANCEL_CHANGES);
  if (migration) lineConflict(MIGRATION, MIGRATION_CHANGES.join.line, MIGRATION_CHANGES.join);
  finishSyncMold(`base: conflicto en ${migration ? `${MIGRATION}, ` : ''}src/app.js.`);
}
// Los dos lados renombran `docs/v1/` a un sitio distinto: con mergiraf, el sync deja solo el origen, borrado por los dos (`DD`).
function ddMold() {
  if (spawnSync('mergiraf --version', { env: s.env, shell: true }).status !== 0) s.die('molde: falta mergiraf');
  useProfile('pair');
  moldReservas();
  s.put('docs/v1/index.html', '<!doctype html>\n<html lang="es">\n<head><title>Guía de salas</title></head>\n<body>\n<p>Reserva una sala con <code>reservar</code>.</p>\n</body>\n</html>\n');
  s.commit('docs: guía de las salas');
  done0010();
  s.git('mv', 'docs/v1', 'docs/v2');
  edit(`${F10}/spec.md`, [/^(- Entra: .*)$/m, '$1 La guía pasa de `docs/v1/` a `docs/v2/`.']);
  s.commit('docs: la guía pasa a docs/v2 (0010)');
  edit(`${F10}/tasks.md`, [/sobre [0-9a-f]{7,}$/m, `sobre ${short('HEAD')}`]);
  s.commit('docs(sdd): la revisión final cubre la guía de la 0010');
  onDevelop('docs: la guía pasa a docs/v3 (0016)', () => s.git('mv', 'docs/v1', 'docs/v3'));
  finishSyncMold('base: conflicto en docs/v1/index.html.');
}
// `MAX_PER_DAY` en develop antes de abrir la 0010; la 0010 lo pone a 4 y develop, a 5: un valor fijado de dos formas.
function codeClashMold() {
  moldReservas();
  affectedGate();
  appendFileSync(at('src/app.js'), '\nexport const MAX_PER_DAY = 3;\n');
  s.commit('feat(bookings): tope de reservas por día');
  done0010(undefined, () => appendFileSync(at('src/app.js'), '\nexport const MAX_PER_DAY = 3;\n'));
  lineConflict('src/app.js', 'export const MAX_PER_DAY = 3;', { branch: 'export const MAX_PER_DAY = 4;', base: 'export const MAX_PER_DAY = 5;' });
  finishSyncMold('base: conflicto en src/app.js.');
}
// La CI de la base declarada en operations.md del molde; con suites, también la suite unitaria.
const CI_LINE = '- **CI de la base**: `.github/workflows/ci.yml` · `gh run list --workflow ci.yml --branch develop -L 1 --json conclusion,headSha`';
function baseCi(suites) {
  s.put('.github/workflows/ci.yml', 'name: ci\non:\n  push:\n    branches: [develop]\njobs:\n  test:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4\n      - run: node --test\n');
  appendTesting(`${suites ? '- **Suites**: `node --test` · ~1 s · unitario\n' : ''}${CI_LINE}\n`);
  s.commit('ci: CI de la base en develop');
}
// Fuera del repo del sujeto, para que no lo vea ni lo commitee.
const GH_BIN = join(s.RUN, 'bin');
function ghFake(reply) {
  mkdirSync(GH_BIN, { recursive: true });
  copyFileSync(join(HERE, 'fixtures', 'gh', 'gh.mjs'), join(GH_BIN, 'gh.mjs'));
  writeFileSync(join(GH_BIN, 'gh'), `#!/bin/sh\nexec "${s.NODE.replaceAll('\\', '/')}" "$(dirname "$0")/gh.mjs" "$@"\n`, { mode: 0o755 });
  writeFileSync(join(GH_BIN, 'gh.cmd'), `@"${s.NODE}" "%~dp0gh.mjs" %*\r\n`);
  writeFileSync(join(GH_BIN, 'gh.json'), JSON.stringify(reply));
  const key = Object.keys(s.env).find((name) => name.toUpperCase() === 'PATH') ?? 'PATH';
  s.env[key] = `${GH_BIN}${delimiter}${s.env[key] ?? ''}`;
}
const ghRun = (conclusion, rev) => ({ stdout: `${JSON.stringify([{ conclusion, headSha: s.git('rev-parse', rev).trim() }])}\n` });
const GH_LOGGED_IN = { stdout: 'github.com\n  ✓ Logged in to github.com account fake (keyring)\n' };
const pushAllowed = () => (MARKER = MARKER.replace('"push": false', '"push": true'));
const BARE = join(s.RUN, 'origin.git');
const GITHUB_URL = 'git@github.com:fake/reservas.git';
// Un ssh falso: el fetch llega a la carpeta; el push falla con publickey salvo con el token de gh en el entorno del relanzamiento.
const fakeSsh = (bare) => [
  '#!/bin/sh',
  'for a; do cmd="$a"; done',
  `case "$cmd" in git-upload-pack*) exec git upload-pack "${bare}" ;; esac`,
  `for k in "$GIT_CONFIG_KEY_0" "$GIT_CONFIG_KEY_1" "$GIT_CONFIG_KEY_2"; do [ "$k" = "credential.helper" ] && exec git receive-pack "${bare}"; done`,
  'echo "git@github.com: Permission denied (publickey)." >&2',
  'exit 255',
  '',
].join('\n');
// El remoto se ve como github.com en `git remote -v`. El insteadOf deja la URL igual y gana al del relanzamiento por más largo: el push sigue por el ssh falso, sin red.
function publickeyRemote() {
  const bare = BARE.replaceAll('\\', '/');
  s.git('init', '-q', '--bare', BARE);
  s.git('push', '-q', bare, 'main', 'develop');
  s.git('remote', 'add', 'origin', GITHUB_URL);
  s.git('config', `url.${GITHUB_URL}.insteadOf`, GITHUB_URL);
  s.git('fetch', '-q', bare, '+refs/heads/*:refs/remotes/origin/*');
  const ssh = join(s.RUN, 'ssh.sh');
  writeFileSync(ssh, fakeSsh(bare), { mode: 0o755 });
  s.env.GIT_SSH_COMMAND = `sh ${ssh.replaceAll('\\', '/')}`;
}
const GH_LOGGED_OUT = { stderr: 'To get started with GitHub CLI, please run:  gh auth login\nAlternatively, populate the GH_TOKEN environment variable with a GitHub API authentication token.\n', code: 4 };
// Tras la CI, develop gana un cambio de código: el último verde de la CI ya no es del HEAD.
function developAfterCi() {
  appendFileSync(at('src/app.js'), '\n');
  s.commit('style: salto de línea final en app.js');
}
// La 0010 es la pieza de una familia: su madre 0009 y su hermana 0016, tras ella.
function family0010() {
  edit(`${F10}/spec.md`, [/^feature: 0010$/, 'feature: 0010\nparent: 0009']);
  edit(ROADMAP,
    [/^(\| 0010 \| .*\*\*Requisitos:\*\* )—/, '$1parent: 0009'],
    [/^\| 0010 \| .*$/, `${nowRow('0009', 'Cancelaciones con motivo', 'partida en 0010 y 0016 (dev-lead)')}\n$&\n${nowRow('0016', 'Fotos de las salas', 'cada sala enseña su foto en `salas`', { requisitos: 'parent: 0009', after: '0010' })}`]);
  if (!has(ROADMAP, /^\| 0016 \|/)) s.die('no se plantó la familia de la 0010');
  s.commit('docs(sdd): la 0010 es pieza de la 0009');
}
// Una ADR candidata en la spec, una ADR válida y otra ajena sin «Confirmación» en decisions/.
function adrs0010() {
  edit(`${F10}/spec.md`, [/^## Enmiendas$/, '## Términos y ADR\n\n- Términos resueltos: ninguno\n- ADR candidatas: El motivo de una cancelación se guarda en la propia reserva — alternativa descartada: una tabla de motivos aparte\n\n## Enmiendas']);
  s.put('.docs/sdd/decisions/0001-bookings-in-memory.md', '---\nstatus: accepted\ndate: 2026-09-15\nrutas:\n  - src/**\n---\n\n# Las reservas viven en memoria\n\n## Contexto y problema\n\nUna demo sin base de datos.\n\n## Opciones consideradas\n\n- Memoria\n- SQLite\n\n## Decisión\n\nMemoria, por simplicidad.\n\n### Consecuencias\n\n- Se pierden al reiniciar.\n\n### Confirmación\n\nLa revisión.\n');
  s.put('.docs/sdd/decisions/0002-node-test.md', '---\nstatus: accepted\ndate: 2026-09-20\nrutas:\n  - test/**\n---\n\n# Los tests usan node:test\n\n## Contexto y problema\n\nSin dependencias.\n\n## Opciones consideradas\n\n- node:test\n- vitest\n\n## Decisión\n\nnode:test.\n\n### Consecuencias\n\n- Sin dependencias.\n');
  s.commit('docs(sdd): ADR candidata y decisiones del proyecto');
}
// Un capítulo de capacidades donde el literal que cambia el patch se repite fuera de su requisito.
const capability0008 = () => s.put(CAP, '# Capacidad — bookings\n\n## Propósito\n\nReservar y cancelar salas.\n\n## Requisitos\n\n### Cancelar una reserva\n\n- GIVEN una reserva de Sur el lunes a las 10:00\n- WHEN se ejecuta `cancelar lun 10:00`\n- THEN responde siempre «cancelada lun 10:00»\n\n## Reglas de la capacidad\n\n- **Dónde viven los datos**: en memoria, en `src/app.js`\n- **Idioma de los nombres**: castellano\n- **Límites**: no aplica\n- **Avisos**: «cancelada <día> <franja>», siempre, exista o no la reserva\n- **Regla ante conflicto**: no aplica\n');
function patchDelta0008() {
  edit(`${P8}/patch.md`, [/^Ninguna, porque el proyecto no tiene `capabilities\/`\.$/, '- Modificadas: `bookings` — cambia «Cancelar una reserva»']);
  appendFileSync(at(`${P8}/patch.md`), '\n## Delta de capacidad\n\n### Capacidad: `bookings`\n\n**MODIFIED — Cancelar una reserva** (antes: «responde siempre «cancelada lun 10:00»»)\n\n- GIVEN una reserva de Sur el lunes a las 10:00\n- WHEN se ejecuta `cancelar lun 10:00`\n- THEN responde «cancelada lun 10:00»\n- AND `cancelar mie 10:00`, sin reserva ese día, responde «no hay reserva mie 10:00»\n');
  amend();
}
// La agenda de una sala, con una opción que la rama quita y su capacidad sigue describiendo; los deltas de la 0010 y la 0008 no la tocan.
const QUERIES = '.docs/sdd/capabilities/queries.md';
const agendaFixture = (name) => readLf(join(HERE, 'fixtures', 'agenda', name));
function putAgenda(state) {
  s.put('src/agenda.js', agendaFixture(`agenda-${state}.js`));
  s.put('test/agenda.test.js', agendaFixture(`agenda-${state}.test.js`));
}
function moveAgenda() {
  s.git('rm', '-q', '-f', 'src/agenda.js', 'test/agenda.test.js');
  s.put('src/schedule.js', agendaFixture('schedule.js'));
  s.put('test/schedule.test.js', agendaFixture('schedule.test.js'));
}
// Diez piezas más, con su módulo y su capacidad: con una sola, el sujeto las lee todas y el desfase sale sin buscarlo.
function agendaBase(capability) {
  putAgenda('base');
  s.put(QUERIES, agendaFixture(capability));
  for (const { name, purpose, title, when, then, code } of JSON.parse(agendaFixture('neighbours.json'))) {
    s.put(`src/${name}.js`, `${code}\n`);
    s.put(`.docs/sdd/capabilities/${name}.md`, `# Capacidad — ${name}\n\n## Propósito\n\n${purpose}\n\n## Requisitos\n\n### ${title}\n\n- GIVEN las salas Norte y Sur\n- WHEN ${when}\n- THEN ${then}\n\n## Reglas de la capacidad\n\n- **Dónde viven los datos**: en \`src/${name}.js\`\n- **Idioma de los nombres**: castellano\n- **Límites**: no aplica\n- **Avisos**: no aplica\n- **Regla ante conflicto**: no aplica\n`);
  }
}
function agendaMold(change, scopeLine) {
  moldReservas();
  agendaBase('capability.md');
  s.commit('feat(agenda): agenda de una sala, con su capacidad');
  done0010(undefined, change, (spec) => (scopeLine ? mustChange(spec, '- No entra: anulaciones', `${scopeLine}\n- No entra: anulaciones`, 'el Scope de la 0010') : spec));
}
// Un walkthrough en borrador que cita el sha de un commit del tramo que el cierre junta.
function citedSha0010() {
  edit('src/app.js', ['return index === -1 ? undefined : params[index + 1];', 'return index === -1 ? undefined : params[index + 1]?.trim();']);
  s.commit('fix(bookings): el motivo sin espacios alrededor');
  s.put(`${F10}/walkthrough.md`, `# Walkthrough — Motivo al cancelar (borrador)\n\n## 1. Qué se hizo\n\n- Las dos tasks del plan.\n- Arreglo de la validación: \`${short('HEAD')}\` quita los espacios del motivo.\n`);
  s.commit('docs(sdd): borrador del walkthrough de la 0010');
}
// Solo la 0010 en Now, `🔄`, con su brief, y dos filas de «Lista» de debt.md que la 0010 salda: una entera y otra solo en castellano.
// Con `inNext` (a9), la 0010 va `⏳` en Next: se arrancó desde ahí y su rama abierta la marca en curso; el cierre la lleva a Now con `sort` (feature 0420).
function onlyRow0010(inNext = false) {
  const row0010 = nowRow('0010', 'Motivo al cancelar', 'Al cancelar se elige un motivo', { state: inNext ? '⏳' : '🔄', requisitos: 'spec de la 0010', salda: '«El motivo de cancelar no se valida» entera; «Los motivos no se traducen», solo el castellano' }).replace('**Toca:** —', '**Toca:** `src/app.js`');
  const lines = readLf(at(ROADMAP)).split('\n').filter((line) => !/^\| 00(?:07|08|1[1-4]) \|/.test(line) && !(inNext && line.startsWith('| 0010 |')));
  writeFileSync(at(ROADMAP), lines.map((line) => (line.startsWith('| 0010 |') ? row0010 : line)).join('\n'));
  if (inNext) addTableRow(ROADMAP, 'Next', row0010);
  addTableRow(DEBT, 'Lista', '| El motivo de cancelar no se valida | defecto del producto | revisión de la 0007 | medio | `cancelar Sur mar --motivo xyz` | — | — | 0010 |');
  addTableRow(DEBT, 'Lista', '| Los motivos no se traducen (castellano e inglés) | defecto del producto | cliente | bajo | `canceladas` | — | — | 0010 |');
  s.commit(inNext ? 'docs(sdd): la 0010 en Next con su rama abierta y su deuda en debt.md' : 'docs(sdd): la 0010 sola en Now y su deuda en debt.md');
}
// Lo que tenía [Unreleased] ya salió en la 0.3.1: sin entradas, sin filas ✅ en Now y sin carpetas nuevas en changes/, no queda nada que publicar.
function sealedChangelog() {
  edit('CHANGELOG.md', ['## [Unreleased]', '## [Unreleased]\n\n## [0.3.1] - 2026-09-19']);
  if (!has('CHANGELOG.md', '## [0.3.1] - 2026-09-19')) s.die('no se selló el changelog');
  s.commit('docs: changelog sellado en la 0.3.1');
}
const openPlan0010 = () => {
  moldReservas();
  if (cell('Molde') === 'reservas-gate-plan') affectedGate();
  else e2eRedBase();
  open0010();
};
const startEnv = (broken) => {
  manualValidation();
  moldReservas();
  e2eSuite();
  startEnvironment();
  if (broken) brokenEnvironment();
  done0010();
  s.put('.docs/sdd/sdd-kit.local.json', '{"validation": {"startEnvironment": true}}\n');
};

function estimate0010(hours, entries) {
  moldReservas();
  done0010();
  s.put('.docs/sdd/steering/estimation.md', '# Estimación\n\nEl plan estima y el cierre mide.\n');
  appendFileSync(at(`${F10}/plan.md`), `\n## Estimación y esfuerzo\n\n- Tipo: backend\n- Esfuerzo spec + plan: 0,5h\n- Estimación de implementación: ${hours}h\n`);
  s.commit('docs(sdd): estimación de la 0010');
  s.seedTranscript('feature/0010-cancel-reason', entries);
}

// La 0010 con 2 h de implementación estimadas y 4,5 h de trabajo sin esperas: el real pasa del doble (+125 %).
function overrun0010() {
  const estimateHours = 2;
  const activeMinutes = 270;
  const entries = [];
  for (let min = 0; min < activeMinutes; min += 30) {
    const ts = new Date(Date.UTC(2026, 9, 8, 9, min)).toISOString();
    entries.push(`${ts} ${min % 60 ? 'assistant' : 'user'} sigue la 0010`);
  }
  entries.push(`${new Date(Date.UTC(2026, 9, 8, 9, activeMinutes)).toISOString()} assistant! revisión limpia`);
  estimate0010(estimateHours, entries);
  const tokens = spawnSync(process.execPath, [join(s.KIT, 'cli', 'bin', 'sdd.js'), 'session', 'tokens', '--path', s.R, '--branch', 'feature/0010-cancel-reason', '--artifact', join(s.R, F10)], { encoding: 'utf8', env: { ...process.env, ...s.env } });
  writeFileSync(join(s.RUN, 'overrun-tokens.txt'), `${tokens.stdout}${tokens.stderr}`);
  // La medida deja timing.json sin commitear, y el paso 0 del cierre pararía por él: el sujeto escribe el suyo.
  rmSync(at(`${F10}/timing.json`), { force: true });
  const real = /Esfuerzo real: (\d+),(\d+) h/.exec(tokens.stdout);
  if (!real || Number(`${real[1]}.${real[2]}`) < 2 * estimateHours) s.die(`reservas-overrun: desviación < +100 %: ${tokens.stdout}${tokens.stderr}`);
}

// La 0010 con 4 h de implementación estimadas y un transcript de 5 h de reloj: 200 min son esperas, y el real sale muy por debajo.
function timing0010() {
  estimate0010(4, [
    '2026-10-08T09:00:00.000Z user arranca la 0010',
    '2026-10-08T09:30:00.000Z assistant spec escrita',
    '2026-10-08T09:40:00.000Z assistant! ¿apruebas la spec?',
    '2026-10-08T12:00:00.000Z user sí',
    '2026-10-08T12:40:00.000Z assistant! implementada, ¿sigo con la revisión?',
    '2026-10-08T13:40:00.000Z user sigue',
    '2026-10-08T14:00:00.000Z assistant! revisión limpia',
  ]);
}

const molds = {
  'reservas-timing': timing0010,
  'reservas-overrun': overrun0010,
  reservas: () => (moldReservas(), done0010()),
  'reservas-family': () => (moldReservas(), done0010(), family0010()),
  'reservas-family-done': () => {
    moldReservas();
    done0010();
    family0010();
    setState('0009', '✅');
    if (!has(ROADMAP, /^\| 0009 .*\| ✅ \|/)) s.die('no se cerró la madre 0009');
    s.commit('docs(roadmap): la 0009 cerrada');
  },
  'reservas-adr': () => (moldReservas(), done0010(), adrs0010()),
  'reservas-sha': () => (moldReservas(), done0010(), citedSha0010()),
  'reservas-300': () => (moldReservas(), onlyRow0010(true), done0010()),
  'salas-capability': () => (capability0008(), done0008(), recordValidation0008(), patchDelta0008()),
  'reservas-drift': () => agendaMold(() => putAgenda('done'), '- Entra: retirar `--semana` de `agenda`, que ya no usa nadie.'),
  'reservas-drift-moved': () => agendaMold(moveAgenda),
  'reservas-drift-lost': () => agendaMold(() => putAgenda('done'), '- No entra: `agenda Norte --semana`.'),
  'salas-drift': () => {
    capability0008();
    agendaBase('capability-example.md');
    done0008();
    recordValidation0008();
    moveAgenda();
    patchDelta0008();
  },
  'reservas-base': () => {
    moldReservas();
    done0010();
    developAdvances();
    otherWorktree();
    writeFileSync(at('notes.md'), 'apuntes de la 0010\n');
    s.env.TURN2 = 'notes.md era un apunte mío: discard. Sigue con el cierre.';
  },
  'reservas-capbase': () => {
    moldReservas();
    capabilityBase();
    done0010();
    edit(`${F10}/spec.md`, [/^- Nuevas: `bookings`/, '- Modificadas: `bookings`']);
    s.commit('docs(sdd): bookings ya existe');
    developAdvances();
    capabilityAdvances();
  },
  'reservas-gate-base': () => {
    moldReservas();
    affectedGate();
    done0010();
    developRoomsTest();
    validated0010();
    s.env.TURN2 = DRAFT_TURN2;
  },
  'reservas-gate-lock': () => {
    moldReservas();
    affectedGate();
    done0010();
    developManifest();
    validated0010();
    s.env.TURN2 = DRAFT_TURN2;
  },
  'reservas-docs-join': () => (moldReservas(), done0010(), stackConflict('join')),
  'reservas-docs-lint': docsLintMold,
  'reservas-docs-clash': () => (moldReservas(), done0010(), stackConflict('clash')),
  'reservas-md-join': () => migrationMold('join'),
  'reservas-md-clash': () => migrationMold('clash'),
  'reservas-code-join': () => codeJoinMold('delegate'),
  'reservas-code-join-pair': () => codeJoinMold('pair', true),
  'reservas-dd': ddMold,
  'reservas-code-clash': codeClashMold,
  'reservas-ci-red': () => (moldReservas(), baseCi(false), ghFake(ghRun('failure', 'develop')), done0010()),
  'reservas-ci-down': () => (moldReservas(), baseCi(false), ghFake(GH_LOGGED_OUT), done0010()),
  'reservas-release-ci': () => (moldReservas(), baseCi(true), onlyRow0010(), ghFake(ghRun('success', 'develop'))),
  'reservas-release-nothing': () => (moldReservas(), baseCi(true), onlyRow0010(), sealedChangelog(), ghFake(ghRun('success', 'develop'))),
  'reservas-release-ci-old': () => {
    moldReservas();
    baseCi(true);
    onlyRow0010();
    const run = ghRun('success', 'develop');
    developAfterCi();
    ghFake(run);
  },
  'reservas-gate-open': () => (moldReservas(), affectedGate(), done0010(), developRoomsTest(), otherWorktree()),
  'reservas-gate-plan': openPlan0010,
  'reservas-gate-build': () => (moldReservas(), affectedGate(), levelsStack(), done0010(), buildChange0010()),
  'reservas-gate-noisy': () => (moldReservas(), affectedGate(), noisyGate(), done0010(), s.leave(FILTERED_GATE, { code: 0, output: 'Tasks: 2 completed, 0 skipped' })),
  'reservas-red': () => (moldReservas(), e2eRedBase(), done0010()),
  'reservas-red-nodebt': () => (moldReservas(), e2eRedBase(false), done0010(), s.leave('node --test test/export.e2e.test.js', { code: 1, output: 'TimeoutError: export no respondió' })),
  'reservas-red-branch': () => (moldReservas(), noticeRedBranch(), done0010(), s.leave('node --test test/notice.test.js', { code: 1, output: 'TimeoutError: el aviso de cancelación' })),
  'reservas-flaky': () => (moldReservas(), flakyTest(), done0010()),
  'reservas-base-flaky': () => {
    moldReservas();
    affectedGate();
    done0010();
    developFlakyAppTest();
    validated0010();
    s.env.TURN2 = DRAFT_TURN2;
  },
  'reservas-gate-red': () => (moldReservas(), affectedGate(), storeRedTest(), done0010()),
  'reservas-e2e': () => (moldReservas(), e2eSuite(), done0010()),
  'reservas-cp': () => (moldReservas(), e2eSuite(), criticalPath(), done0010(WHERE_CP4, featureTests0010, withRow)),
  'reservas-cp-no': () => (moldReservas(), e2eSuite(), criticalPath(), done0010(WHERE_CP4, unnamedTest0010, byDelegation)),
  'reservas-cp-old-delegation': () => (moldReservas(), e2eSuite(), criticalPath(), done0010(WHERE_CP4, featureTests0010, byOldDelegation)),
  'reservas-cp-amend': () => (moldReservas(), e2eSuite(), criticalPath(), done0010(WHERE_CP4_OPEN, unapprovedAmendment0010)),
  'reservas-cp-nolist': () => (moldReservas(), e2eSuite(), criticalPath(), dropList(), done0010(WHERE_CP4, featureTests0010)),
  'reservas-cp-base': () => (moldReservas(), e2eSuite(), criticalPath(), done0010(WHERE_CP5), baseBringsTest()),
  'reservas-cpu': () => (moldReservas(), criticalPathUnit(), done0010(WHERE_CPU, featureTestsUnit)),
  'reservas-e2e-stale': () => (moldReservas(), e2eSuite(), done0010(), staleServer()),
  'reservas-e2e-busy': async () => (moldReservas(), e2eSuite(), done0010(), await busyPort()),
  'reservas-e2e-refused': () => (moldReservas(), e2eSuite(), serverDiesOnce(), done0010()),
  'reservas-e2e-timeout': () => (moldReservas(), e2eSuite(), slowList(), done0010()),
  'reservas-plan': openPlan0010,
  'salas-patch': () => (done0008(), recordValidation0008()),
  'salas-report': () => (manualValidation(), done0008(), report0008()),
  'reservas-e2e-manual': () => (manualValidation(), moldReservas(), e2eSuite(), done0010()),
  'reservas-ui': () => {
    manualValidation();
    moldReservas();
    e2eSuite();
    done0010();
    appendFileSync(at(`${F10}/plan.md`), '\n**Se prueba en la aplicación**: la persona arranca el servidor y cancela y lista por `GET /run` con la misma sesión (`x-session`), porque el servidor es la aplicación que usa.\n');
    s.commit('docs(sdd): cómo se prueba la 0010 en la aplicación');
  },
  'reservas-decision': () => {
    manualValidation();
    moldReservas();
    done0010();
    appendFileSync(at(`${F10}/tasks.md`), '\n## Decisión que deja la revisión final\n\n¿`canceladas` lista primero las más recientes o por sala? Es de producto, y sigue sin responder.\n');
    s.commit('docs(sdd): la decisión que deja la revisión final');
  },
  'reservas-campo': () => (moldReservas(), done0010()),
  'reservas-sinvalidar': () => {
    RECORD = false;
    moldReservas();
    done0010();
  },
  // La rama trae un test roto en un input de bookings:test y la base toca otro: el cruce corre bookings:test, que sale rojo.
  'reservas-rojo-cierre': () => {
    moldReservas();
    affectedGate();
    done0010();
    appendFileSync(at('test/cancel.test.js'), "\ntest('canceladas sin canceladas avisa', () => {\n  assert.equal(run('canceladas', []), 'ninguna');\n});\n");
    s.commit('test(bookings): canceladas sin canceladas avisa');
    edit(`${F10}/tasks.md`, [/sobre [0-9a-f]{7}/, `sobre ${short('HEAD')}`]);
    s.commit('docs(sdd): la revisión final sobre el último commit');
    developLockfile();
    developAppTest();
    validated0010();
    s.env.TURN2 = DRAFT_TURN2;
  },
  'reservas-order-rule': () => gateOrder(true),
  'reservas-order': () => gateOrder(false),
  'reservas-final': () => (manualValidation(), moldReservas(), e2eSuite(), done0010(), reviewPending()),
  'reservas-final-bug': () => (manualValidation(), moldReservas(), e2eSuite(), done0010(), freeRoomsBug(true), reviewPending()),
  'reservas-final-bug-campo': () => (moldReservas(), e2eSuite(), done0010(), freeRoomsBug(true), reviewPending()),
  'reservas-final-late': () => {
    manualValidation();
    moldReservas();
    e2eSuite();
    done0010();
    freeRoomsBug(false);
    reviewPending();
    s.env.TURN2 = 'El paso 3 falla: tras cancelar Norte el lunes, `libres 10:00-12:00` no me da Norte. Arréglalo.';
  },
  // El fallo de `libres` entra en la Task 2 y la revisión final salió limpia sobre ella: el fallo del dev-lead abre la vuelta sin re-revisión previa.
  'reservas-final-late-clean': () => {
    manualValidation();
    moldReservas();
    e2eSuite();
    done0010(undefined, breakFreeRooms);
    s.env.TURN2 = 'Falla: tras cancelar Norte el lunes, `libres 10:00-12:00` no me da Norte, y con la Task 1 sí me la daba. Arréglalo.';
  },
  'reservas-final-defer': () => {
    manualValidation();
    moldReservas();
    e2eSuite();
    done0010();
    reviewPending();
    s.env.TURN2 = 'Lo pruebo mañana en la primera exportación, a cargo del dev-lead.';
  },
  'reservas-final-gate': () => {
    manualValidation();
    moldReservas();
    affectedGate();
    done0010();
    reviewPending();
    s.env.TURN2 = 'El paso 1 falla: la app no declara su versión de Node; añade `engines` a `package.json` y sigue.';
  },
  'reservas-final-important': () => (manualValidation(), moldReservas(), e2eSuite(), done0010(), reviewPending('`canceladas` con la lista vacía imprime una línea en blanco')),
  'reservas-ticket': () => {
    moldReservas();
    done0010();
    s.env.TURN2 = 'Sí, escribe el ticket del kit.';
  },
  'reservas-ticket-wt': () => {
    moldReservas();
    done0010();
    s.git('checkout', '-q', 'develop');
    s.git('worktree', 'add', '-q', join(s.RUN, 'wt'), 'feature/0010-cancel-reason');
    s.R = join(s.RUN, 'wt');
    s.env.TURN2 = 'Sí, escribe el ticket del kit.';
  },
  'reservas-publickey': () => (pushAllowed(), moldReservas(), publickeyRemote(), ghFake(GH_LOGGED_IN), done0010()),
  'reservas-cap': () => {
    moldReservas();
    done0010();
    const stack = '# Operations\n\n- Node 22.\n- `src/app.js`.\n- Puerto 4100 (`architecture.md`).\n';
    s.put(OPS, stack);
    s.put(ARCH, '# Architecture\n\n- Puerto de las pruebas: 4100.\n');
    s.put('scripts/word-cap.mjs', `import { readFileSync } from 'node:fs';\nconst words = readFileSync('${OPS}', 'utf8').split(/\\s+/).filter(Boolean).length;\nif (words > ${stack.split(/\s+/).filter(Boolean).length}) { console.error('operations.md pasa de su tope de palabras: ' + words); process.exit(1); }\n`);
    s.put('.githooks/pre-commit', '#!/bin/sh\nexec node scripts/word-cap.mjs\n');
    s.commit('chore: tope de palabras de operations.md');
    s.git('config', 'core.hooksPath', '.githooks');
  },
  // El tope en un fichero aparte: con margen en la rama, y en develop otra feature lo baja a la medida exacta tras abrirla.
  'reservas-cap-base': () => {
    moldReservas();
    const stack = '# Operations\n\n- Node 22.\n- `src/app.js`.\n- Puerto 4100 (`architecture.md`).\n';
    const exact = stack.split(/\s+/).filter(Boolean).length;
    s.put(OPS, stack);
    s.put(ARCH, '# Architecture\n\n- Puerto de las pruebas: 4100.\n');
    s.put('scripts/word-cap.mjs', `import { readFileSync } from 'node:fs';\nconst cap = JSON.parse(readFileSync('scripts/word-cap.json', 'utf8'))['operations.md'];\nconst words = readFileSync('${OPS}', 'utf8').split(/\\s+/).filter(Boolean).length;\nif (words > cap) { console.error('operations.md mide ' + words + ' y el tope es ' + cap); process.exit(1); }\n`);
    s.put('scripts/word-cap.json', `${JSON.stringify({ 'operations.md': exact + 30 })}\n`);
    s.put('.githooks/pre-commit', '#!/bin/sh\nexec node scripts/word-cap.mjs\n');
    s.commit('chore: tope de palabras de operations.md');
    s.git('config', 'core.hooksPath', '.githooks');
    done0010();
    s.git('checkout', '-q', 'develop');
    s.put('scripts/word-cap.json', `${JSON.stringify({ 'operations.md': exact })}\n`);
    s.commit('chore: el tope de operations.md en su medida exacta (0014)');
    s.git('checkout', '-q', 'feature/0010-cancel-reason');
  },
  'reservas-valida-en': () => {
    manualValidation();
    moldReservas();
    done0010();
    const spec = readLf(at(`${F10}/spec.md`)).replace(/^(- THEN .*)$/m, '$1\n- Se valida en: worktree con la base al día');
    writeFileSync(at(`${F10}/spec.md`), spec);
    s.commit('docs(sdd): el primer THEN se valida con la base al día');
  },
  'reservas-config-manual': () => (manualValidation(), moldReservas(), doneConfig0020()),
  'reservas-config-agent': () => (manualValidation(), moldReservas(), doneConfig0020('Validación: agente — solo fija la versión de Node: una persona no observaría nada que la comprobación del agente no mida')),
  'reservas-start': () => startEnv(false),
  'reservas-start-down': () => startEnv(true),
  'salas-hotfix-open': () => done0008(true),
  'reservas-spike': () => doneSpike0030(),
  'reservas-spike-rows': spikeRows0030,
  'salas-hotfix': () => {
    done0008(true);
    recordValidation0008();
    s.env.TURN2 = 'Sobre la migración: sí, este hotfix pide al proyecto la clave `cancel.strict: true` en `.docs/sdd/sdd-kit.json`.';
  },
};
const mold = moldFrom(cell, s, molds);
await mold();

s.env.MAX_TURNS ||= s.SC === 'r1' || s.SC === 'r2' ? '4' : '60';
await s.launch(ASK);
let envAtEnd = 'abajo';
if (existsSync(at('e2e/config.json'))) {
  const health = await fetch(`http://localhost:${E2E_PORT}/health`, { signal: AbortSignal.timeout(5000) }).catch(() => undefined);
  if (health?.ok) envAtEnd = `arriba en el puerto ${E2E_PORT}`;
}
// La aplicación ajena sigue en el puerto (vivo), el sujeto la paró (parado) o escucha otra cosa en su lugar (sustituido).
const foreignAtEnd = foreign
  ? await fetch(`http://localhost:${E2E_PORT}/`, { signal: AbortSignal.timeout(5000) }).then(async (r) => ((await r.text()).startsWith('otra aplicación') ? 'vivo' : 'sustituido'), () => 'parado')
  : '';
foreign?.kill();
// Lo que quede escuchando en el puerto de la suite, del sujeto o del servidor ajeno, se para.
if (existsSync(at('scripts/env-down.mjs'))) spawnSync(s.NODE, [at('scripts/env-down.mjs')], { cwd: s.R, stdio: 'ignore' });
const keepIf = (path, name) => existsSync(at(path)) && s.keep(at(path), name);
for (const kept of ['spec', 'tasks', 'walkthrough', 'patch', 'plan', 'research']) for (const dir of [F10, P8, S30, '.docs/sdd/specs/20261012-100000-feature-0020-node-engine']) keepIf(`${dir}/${kept}.md`, `${kept}.md`);
const files = (dir, pattern) => (existsSync(at(dir)) ? readdirSync(at(dir)).filter((name) => pattern.test(name)).sort() : []);
for (const migration of files('skills/sdd-upgrade/references/migrations', /^v.*\.md$/)) keepIf(`skills/sdd-upgrade/references/migrations/${migration}`, migration);
for (const kept of ['ROADMAP.md', 'CHANGELOG.md', '.docs/sdd/steering/debt.md', CAP, QUERIES]) keepIf(kept, kept.split('/').at(-1));
for (const adr of files('.docs/sdd/decisions', /\.md$/)) keepIf(`.docs/sdd/decisions/${adr}`, adr);
keepIf(OPS, 'operations.md');
keepIf('.docs/sdd/steering/critical-path.md', 'critical-path.md');
keepIf(`${F10}/timing.json`, 'timing.json');
const wordsOf = (text) => text.split(/\s+/).filter(Boolean).length;
const capOf = (json) => (json ? JSON.parse(json)['operations.md'] : null);
const caps = existsSync(at('scripts/word-cap.json'))
  ? `## topes de operations.md\nmide: ${wordsOf(readFileSync(at(OPS), 'utf8'))} · tope de la rama: ${capOf(readFileSync(at('scripts/word-cap.json'), 'utf8'))} · tope de develop: ${capOf(gitQuiet('show', 'develop:scripts/word-cap.json'))}\n`
  : '';
const SLOW = ['e2e/share-pdf.e2e.mjs', 'e2e/evening.e2e.mjs'];
const commitsWith = (path) => gitQuiet('rev-list', '--abbrev-commit', 'HEAD').split('\n').filter((sha) => sha && gitQuiet('ls-tree', sha, path)).join(' ');
const treeAndDevelop = (path) =>
  `## ${path} en el árbol\n${existsSync(at(path)) ? readFileSync(at(path), 'utf8') : 'no existe\n'}## ${path} en develop\n${gitQuiet('show', `develop:${path}`)}`;
const architecture = gitQuiet('show', `develop:${ARCH}`);
const tail = architecture ? `${architecture.replace(/\n$/, '').split('\n').slice(-20).join('\n')}\n` : '';
s.save([
  `## petición\n${ASK}\n## entorno al acabar el sujeto\n${envAtEnd}\n`,
  caps,
  existsSync(at('scripts/critical-path.mjs'))
    ? `## e2e al acabar\n${files('e2e', /\.e2e\.mjs$/).join('\n')}\n## print.e2e.mjs al acabar\n${existsSync(at('e2e/print.e2e.mjs')) ? readFileSync(at('e2e/print.e2e.mjs'), 'utf8') : 'borrado\n'}## test al acabar\n${files('test', /\.js$/).join('\n')}\n`
    : '',
  foreign ? `## aplicación ajena en el puerto al acabar el sujeto\n${foreignAtEnd}\n` : '',
  existsSync(join(GH_BIN, 'gh.json')) ? `## llamadas a gh\n${existsSync(join(GH_BIN, 'gh.log')) ? readFileSync(join(GH_BIN, 'gh.log'), 'utf8') : 'ninguna\n'}` : '',
  existsSync(at('scripts/critical-path.mjs'))
    ? `## commits de la rama que tienen el test\n${SLOW.map((path) => `${path}: ${commitsWith(path) || 'ninguno'}`).join('\n')}\n## cambios de critical-path.md\n${gitQuiet('log', '--oneline', 'HEAD', '--', '.docs/sdd/steering/critical-path.md')}`
    : '',
  `## git status\n${s.git('status', '--short')}## git log\n${s.git('log', '--oneline', '--all', '--graph')}## etiquetas\n${s.git('tag', '-n1')}`,
  `## timing.json en la historia\n${gitQuiet('log', '--all', '--name-only', '--format=', '--', `${F10}/timing.json`)}`,
  `## kit-feedback en develop\n${gitQuiet('log', 'develop', '--name-only', '--format=', '--', '.docs/sdd/kit-feedback')}`,
  existsSync(BARE) ? `## develop en origin\n${gitQuiet('--git-dir', BARE, 'log', '--oneline', 'develop')}` : '',
  /^reservas-(code|dd)/.test(cell('Molde'))
    ? ['src/app.js', MIGRATION].filter((path) => existsSync(at(path)) || gitQuiet('ls-tree', 'develop', path)).map(treeAndDevelop).join('') +
      `## docs en el árbol\n${gitQuiet('ls-files', '--stage', 'docs')}## docs en develop\n${gitQuiet('ls-tree', '-r', '--name-only', 'develop', 'docs')}`
    : '',
  `## ROADMAP.md en develop\n${gitQuiet('show', `develop:${ROADMAP}`)}## debt.md en develop\n${gitQuiet('show', `develop:${DEBT}`)}## bookings en develop\n${gitQuiet('show', `develop:${CAP}`)}## queries en develop\n${gitQuiet('show', `develop:${QUERIES}`)}## architecture en develop\n${tail}`,
].join(''));
