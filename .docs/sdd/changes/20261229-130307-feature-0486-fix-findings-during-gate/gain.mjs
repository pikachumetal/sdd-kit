import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { quantile } from '../20261217-080135-feature-0440-time-audit/steps.mjs';
import { closings, MILLIS_PER_MINUTE, SAMPLE } from './timeline.mjs';
import { preparationCost } from './worktree-cost.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = join(HERE, 'out');
const THRESHOLD = 5;
const ENOUGH = 6;
const LOW = { kinds: ['edit', 'mixed'], cost: 'withoutApp' };
const HIGH = { kinds: ['edit', 'mixed', 'check', 'app', 'commit'], cost: 'withApp' };
const REPEATS = {
  done: { none: 'nada', docs: 'nada', code: 'parcial', tools: 'parcial', check: 'parcial' },
  kit: { none: 'nada', docs: 'nada', code: 'entera', tools: 'parcial', check: 'nada' },
};

const fmt = (value) => value.toLocaleString('es-ES', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const sum = (values) => values.reduce((total, value) => total + value, 0);
const ended = (event) => event.notice ?? event.result;

function toolById(closing, id) {
  const tool = closing.closing.find((event) => event.id === id);
  if (!tool) throw new Error(`${closing.feature.id}: la marca ${id} no está en su transcript`);
  return tool;
}

function lastReviewBack({ reviews, gate }) {
  const back = reviews.filter((review) => review.time < ended(gate)).map(ended);
  return back.length === 0 || back.includes(null) ? null : Math.max(...back);
}

function busyMinutes(closing, spans) {
  return sum(spans.map(([from, to]) => toolById(closing, to).result - toolById(closing, from).time)) / MILLIS_PER_MINUTE;
}

function minutesByKind(closing, segments) {
  const totals = { edit: 0, mixed: 0, check: 0, app: 0, commit: 0, other: 0 };
  let start = ended(closing.gate);
  for (const [kind, id] of segments) {
    const end = toolById(closing, id).result;
    totals[kind] += (end - start) / MILLIS_PER_MINUTE;
    start = end;
  }
  return totals;
}

function gainOf(pass, kinds, cost) {
  const fix = sum(kinds.map((kind) => pass.minutes[kind]));
  return fix === 0 || pass.window <= 0 ? 0 : Math.min(pass.window, fix) - cost;
}

function missingIn(marks, closing) {
  if (!closing) return 'sin transcript';
  if (!ended(closing.gate)) return 'sin fin de la gate';
  if (!lastReviewBack(closing)) return 'sin vuelta de la última revisión';
  return marks.segments.length === 0 ? 'sin principio ni fin del arreglo' : null;
}

function checkEvidence({ findings }, closing) {
  findings.map((finding) => finding[5]).filter((evidence) => evidence.startsWith('toolu_')).forEach((id) => toolById(closing, id));
}

function passOf(marks, closing, cost) {
  const missing = missingIn(marks, closing);
  if (missing) return { ...marks, measurable: false, missing };
  checkEvidence(marks, closing);
  const total = Math.max(0, ended(closing.gate) - lastReviewBack(closing)) / MILLIS_PER_MINUTE;
  const busy = busyMinutes(closing, marks.busy);
  const pass = { ...marks, measurable: true, total, busy, window: total - busy, minutes: minutesByKind(closing, marks.segments) };
  return { ...pass, low: gainOf(pass, LOW.kinds, cost[LOW.cost]), high: gainOf(pass, HIGH.kinds, cost[HIGH.cost]) };
}

function verdictOf(passes) {
  if (passes.length < ENOUGH) return 'faltan datos';
  return quantile(passes.map((pass) => pass.low), 0.5) >= THRESHOLD ? 'sí' : 'no';
}

function passRow(pass) {
  if (!pass.measurable) return `| ${pass.feature} | fuera: ${pass.missing} | | | | | | | |`;
  const { edit, mixed, check, app, commit } = pass.minutes;
  const cells = [pass.total, pass.busy, edit + mixed, check + commit, app, pass.low, pass.high].map(fmt);
  return `| ${pass.feature} | ${pass.gateRed ? 'rojo' : 'verde'} | ${cells.join(' | ')} |`;
}

function gainTable(marks, passes) {
  const lows = passes.map((pass) => pass.low);
  const highs = passes.map((pass) => pass.high);
  const head = ['| Feature | Gate | Ventana | Ocupado en ella | Editar | Comprobar y commit | Con la aplicación | Ganancia baja | Ganancia alta |', '| --- | --- | --- | --- | --- | --- | --- | --- | --- |'];
  return [...head, ...marks.map(passRow), `| **Mediana** | | | | | | | **${fmt(quantile(lows, 0.5))}** | **${fmt(quantile(highs, 0.5))}** |`];
}

function findingRows(marks) {
  const all = marks.flatMap(({ feature, findings }) => findings.map(([name, severity, touches, needsApp, outcome]) => ({ feature, name, severity, touches, needsApp, outcome })));
  const groupOf = (finding, reading) => (reading === 'done' && finding.outcome === 'aplazado' ? 'nada' : REPEATS[reading][finding.touches]);
  const count = (list, reading, group) => list.filter((finding) => groupOf(finding, reading) === group).length;
  const row = (label, list) => `| ${label} | ${list.length} | ${['nada', 'parcial', 'entera'].flatMap((group) => [count(list, 'done', group), count(list, 'kit', group)]).join(' | ')} | ${list.filter((f) => f.needsApp).length} | ${list.filter((f) => f.outcome === 'descartado').length} |`;
  const perFeature = marks.map(({ feature }) => row(feature, all.filter((finding) => finding.feature === feature)));
  return ['| Feature | Hallazgos | Nada (hecho) | Nada (kit) | Parcial (hecho) | Parcial (kit) | Entera (hecho) | Entera (kit) | Con la aplicación | Descartados |', '| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |', ...perFeature, row('**Total**', all)];
}

function sensitivity(passes, cost) {
  const at = (kinds, extra) => fmt(quantile(passes.map((pass) => gainOf(pass, kinds, extra)), 0.5));
  const cases = [['sin las ediciones que mezclan hallazgos que piden la aplicación', ['edit'], cost[LOW.cost]], ['sin coste ninguno', LOW.kinds, 0], ['con el commit', [...LOW.kinds, 'commit'], cost[LOW.cost]], ['con las comprobaciones y el commit, sin lo que pide la aplicación', [...LOW.kinds, 'check', 'commit'], cost[LOW.cost]]];
  return ['| Qué cambia en el extremo bajo | Mediana |', '| --- | --- |', ...cases.map(([label, kinds, extra]) => `| ${label} | ${at(kinds, extra)} |`)];
}

function report(marks, passes, cost) {
  const measured = `Coste de adelantar por pasada: ${fmt(cost.withoutApp)} min en el extremo bajo, un worktree con sus dependencias, y ${fmt(cost.withApp)} en el alto, que además prepara el entorno (medianas de \`worktree-cost.md\`).`;
  const parts = ['# Minutos ganados por pasada', '', 'Minutos. Generado por `gain.mjs` desde los transcripts y `findings.json`.', '', measured, '', ...gainTable(marks, passes), '', '## Qué movería el extremo bajo', '', ...sensitivity(passes, cost), '', '## Qué obliga a repetir cada hallazgo', '', ...findingRows(marks), ''];
  mkdirSync(OUT, { recursive: true });
  writeFileSync(join(OUT, 'gain.md'), parts.join('\n'));
}

function main() {
  const marks = JSON.parse(readFileSync(join(HERE, 'findings.json'), 'utf8'));
  const found = new Map(closings().map((closing) => [closing.feature.id, closing]));
  const cost = preparationCost();
  const all = marks.map((mark) => passOf(mark, found.get(mark.feature), cost));
  const passes = all.filter((pass) => pass.measurable);
  report(all, passes, cost);
  const [low, high] = ['low', 'high'].map((end) => fmt(quantile(passes.map((pass) => pass[end]), 0.5)));
  console.log(`marcas: todas en su transcript · medibles: ${passes.length} de ${SAMPLE.length} · mediana: ${low} a ${high} min · veredicto: ${verdictOf(passes)}`);
}

main();
