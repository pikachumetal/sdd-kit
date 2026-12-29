import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SHORT_GATE_SINCE } from './orders.mjs';
import { quantile } from '../20261217-080135-feature-0440-time-audit/steps.mjs';

const OUT = join(dirname(fileURLToPath(import.meta.url)), 'out');
const PATCHES = new Set(['0875']);
const CALIBRATION = '17 pasadas, 16,2 min';
const MIN_PASSES = 8;
const MIN_DROP = 5;
const WAIT_GOAL = 6.9;
const UNNOTICED = 'segundo (sin aviso)';

const fmt = (value) => value.toLocaleString('es-ES', { maximumFractionDigits: 1 });
const parseMinutes = (cell) => Number(cell.replaceAll('.', '').replace(',', '.'));
const sum = (values) => values.reduce((a, b) => a + b, 0);
const median = (values) => quantile(values, 0.5);

export function readPasses(file) {
  const text = readFileSync(join(OUT, file), 'utf8').replaceAll('\r\n', '\n');
  const section = text.split('\n## Pasadas de la gate')[1].split('\n## ')[0];
  const cells = section.split('\n').filter((line) => /^\| \d{4} /.test(line)).map((line) => line.split('|').slice(1, -1).map((cell) => cell.trim()));
  return cells.map(([id, pass, launched, plane, duration, wait, stopped, step]) => ({ id, pass, launched, plane, duration: parseMinutes(duration), wait: parseMinutes(wait), stopped: parseMinutes(stopped), step }));
}

function setAside({ plane, step }) {
  if (plane !== 'segundo') return plane;
  return step.startsWith('documentos') ? 'tras integrar la base' : null;
}

export const counts = (pass) => setAside(pass) === null;

export function verdictOf(waits, references) {
  const drops = references.map((reference) => reference - median(waits));
  const improved = drops.filter((drop) => drop >= MIN_DROP).length;
  if (waits.length < MIN_PASSES || (improved > 0 && improved < references.length)) return 'faltan datos';
  return improved === references.length ? 'ha mejorado' : 'no ha mejorado';
}

function statsLine(name, passes) {
  const counted = passes.filter(counts);
  const waits = counted.map((p) => p.wait);
  const within = (100 * waits.filter((w) => w <= WAIT_GOAL).length) / waits.length;
  const features = new Set(counted.map((p) => p.id)).size;
  return `| ${name} | ${waits.length} | ${features} | ${fmt(median(waits))} | ${fmt(quantile(waits, 0.9))} | ${fmt(within)} % | ${fmt(median(counted.map((p) => p.stopped)))} | ${fmt(median(counted.map((p) => p.duration)))} |`;
}

function perFeatureLine(name, passes) {
  const groups = [...Map.groupBy(passes, (p) => p.id).values()];
  const late = groups.filter((rows) => rows.some((p) => setAside(p) === 'tras integrar la base')).length;
  const several = groups.filter((rows) => rows.length > 1).length;
  return `| ${name} | ${groups.length} | ${several} | ${late} | ${fmt(median(groups.map((rows) => sum(rows.map((p) => p.wait)))))} | ${fmt(median(groups.map((rows) => sum(rows.map((p) => p.stopped)))))} |`;
}

function asideLines(name, passes) {
  const reasons = Map.groupBy(passes.filter((p) => !counts(p)), setAside);
  if (reasons.size === 0) return [`| ${name} | ninguna | — | — | — |`];
  return [...reasons].map(([reason, rows]) => `| ${name} | ${reason} | ${rows.length} | ${new Set(rows.map((p) => p.id)).size} | ${reason === UNNOTICED ? 'sin medir' : fmt(median(rows.map((p) => p.wait)))} |`);
}

const passLine = (p) => `| ${p.id} | ${p.pass} | ${p.launched} | ${setAside(p) ?? 'cuenta'} | ${fmt(p.duration)} | ${fmt(p.wait)} | ${fmt(p.stopped)} | ${p.step} |`;

function passSection(title, passes) {
  return [`## ${title}`, '', '| Feature | Pasada | Lanzada | Cuenta o motivo para apartarla | Duración (min) | Espera (min) | Hilo parado (min) | Paso donde arranca |', '| --- | --- | --- | --- | --- | --- | --- | --- |', ...passes.map(passLine), ''];
}

function report(samples, { verdict, inGoal }) {
  const { short, patch, long } = samples;
  const compared = [['0443, como se publicó', samples.published], ['0443, recalculada', samples.recomputed], ['gate corta', short]];
  return [
    '# La espera de la gate con la gate corta — document-manager', '', 'En `orders.md`, la porción «gate corta» incluye el patch; aquí va aparte.', '',
    '«Espera» = minutos en los que el hilo no tiene otra orden y corre la gate; si corre también un revisor, se reparten a partes iguales. «Hilo parado» = los mismos minutos sin repartir.', '',
    '## La espera por pasada', '',
    '| Muestra | Pasadas | Features | Mediana (min) | p90 | En 6,9 min o menos | Hilo parado, mediana | Duración, mediana |', '| --- | --- | --- | --- | --- | --- | --- | --- |',
    ...compared.map(([name, passes]) => statsLine(name, passes)), '',
    `Veredicto: ${verdict}. Mediana en ${fmt(WAIT_GOAL)} min o menos: ${inGoal ? 'sí' : 'no'}.`, '',
    '## La espera por feature', '', 'Suma de todas las pasadas de cada feature, también las apartadas; las que no tienen aviso suman 0.', '',
    '| Muestra | Features | Con más de una pasada | Con pasada tras integrar la base | Espera, mediana (min) | Hilo parado, mediana (min) |', '| --- | --- | --- | --- | --- | --- |',
    ...compared.map(([name, passes]) => perFeatureLine(name, passes)), '',
    '## Pasadas apartadas', '', '| Muestra | Motivo | Pasadas | Features | Mediana de la espera (min) |', '| --- | --- | --- | --- | --- |',
    ...compared.flatMap(([name, passes]) => asideLines(name, passes)), '',
    ...passSection('Gate corta', short), ...passSection('Gate anterior a la 1345, fuera del veredicto', long), ...passSection('Patch, fuera del veredicto', patch),
  ].join('\n');
}

function readSamples() {
  const after = readPasses('orders.md');
  const isShort = (p) => Date.parse(p.launched.replace('Z', ':00Z')) >= SHORT_GATE_SINCE;
  const features = after.filter((p) => !PATCHES.has(p.id));
  return { published: readPasses('orders-0443.md'), recomputed: readPasses('orders-0443-queued.md'), short: features.filter(isShort), long: features.filter((p) => !isShort(p)), patch: after.filter((p) => PATCHES.has(p.id)) };
}

function main() {
  const samples = readSamples();
  const waitsOf = (passes) => passes.filter(counts).map((p) => p.wait);
  const [published, recomputed, short] = [samples.published, samples.recomputed, samples.short].map(waitsOf);
  const calibrated = `${published.length} pasadas, ${fmt(median(published))} min`;
  if (calibrated !== CALIBRATION) {
    console.error(`calibración: ${calibrated}; se esperaba ${CALIBRATION}`);
    process.exitCode = 1;
    return;
  }
  const verdict = verdictOf(short, [median(published), median(recomputed)]);
  writeFileSync(join(OUT, 'verdict.md'), report(samples, { verdict, inGoal: median(short) <= WAIT_GOAL }));
  console.log(`calibración: ${calibrated} · recalculada: ${recomputed.length} pasadas, ${fmt(median(recomputed))} min · gate corta: ${short.length} pasadas, ${fmt(median(short))} min · veredicto: ${verdict}`);
}

if (import.meta.main) main();
