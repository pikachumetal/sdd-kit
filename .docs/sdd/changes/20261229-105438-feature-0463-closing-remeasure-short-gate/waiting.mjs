import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { COHORTS, CURRENT, measureCohort, readOrders } from './orders.mjs';
import { counts, readPasses, verdictOf } from './verdict.mjs';
import { quantile } from '../20261217-080135-feature-0440-time-audit/steps.mjs';
import { defaultProjectsRoots } from '../../../../cli/src/session/transcripts.ts';

const HERE = dirname(fileURLToPath(import.meta.url));
const PATCH = '0875';
const FILES = { before: 'orders-0443-queued.md', after: 'orders.md' };
const READINGS = [
  ['aprobada', {}],
  ['con sondeo', { pollsWait: true }],
  ['con sondeo y pausas', { pollsWait: true, pausesWait: true }],
];

const fmt = (value) => value.toLocaleString('es-ES', { maximumFractionDigits: 1 });
const toMinutes = (millis) => Math.round(millis / 6000) / 10;
const median = (values) => quantile(values, 0.5);
const waitOf = (order) => toMinutes(Object.values(order.shares).reduce((a, b) => a + b, 0));

function gateWaits(item, reading) {
  return readOrders(item, { ...CURRENT, ...reading }).orders.filter((o) => o.isGate).map(waitOf);
}

function measure(cohort) {
  const passes = readPasses(FILES[cohort]).filter((p) => counts(p) && p.id !== PATCH && (cohort === 'before' || p.launched >= '2026-12-28'));
  const published = new Set(readPasses('orders-0443.md').filter(counts).map((p) => `${p.id}-${p.launched}`));
  return measureCohort(COHORTS[cohort], defaultProjectsRoots()).flatMap((item) => {
    const own = passes.filter((p) => p.id === item.feature.id);
    if (own.length === 0) return [];
    const readings = READINGS.map(([, reading]) => gateWaits(item, reading));
    return own.map((p) => ({ id: p.id, pass: p.pass, published: published.has(`${p.id}-${p.launched}`), table: p.wait, waits: readings.map((waits) => waits[p.pass - 1]) }));
  });
}

function runPart(cohort) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [fileURLToPath(import.meta.url), cohort], { stdio: ['ignore', 'pipe', 'inherit'] });
    let text = '';
    child.stdout.on('data', (chunk) => { text += chunk; });
    child.on('close', (code) => (code === 0 ? resolve(JSON.parse(text)) : reject(new Error(`${cohort}: salida ${code}`))));
  });
}

function readingLine(index, before, after) {
  const at = (passes) => median(passes.map((p) => p.waits[index]));
  const references = [at(before.filter((p) => p.published)), at(before)];
  const verdict = verdictOf(after.map((p) => p.waits[index]), references);
  return `| ${READINGS[index][0]} | ${references.map(fmt).join(' | ')} | ${fmt(at(after))} | ${verdict} |`;
}

function changedLines(name, passes) {
  return passes.filter((p) => new Set(p.waits).size > 1).map((p) => `| ${name} | ${p.id} | ${p.pass} | ${p.waits.map(fmt).join(' | ')} |`);
}

async function main() {
  const [before, after] = await Promise.all(['before', 'after'].map(runPart));
  const off = [...before, ...after].filter((p) => Math.abs(p.waits[0] - p.table) > 0.11);
  if (before.filter((p) => p.published).length !== 17) throw new Error('no están las 17 pasadas publicadas');
  if (off.length > 0) throw new Error(`la lectura aprobada no da la tabla: ${off.map((p) => p.id).join(', ')}`);
  const lines = [
    '# Si el sondeo y las pausas contaran como espera — document-manager', '',
    '«Aprobada» = la definición de la spec, la de `verdict.md`. «Con sondeo» = una orden que solo mira si la gate ha acabado no cuenta como otra orden, ni en primer ni en segundo plano: esos minutos son espera. «Con pausas» = además, los minutos de la gate en los que el turno está cerrado hasta que escribe el dev, o la sesión inactiva. La primera columna da 16 y no 16,2 porque, al leer los avisos en cola, la 1225 reparte minutos entre sus dos pasadas.', '',
    '| Lectura | 0443, sus 17 pasadas (min) | 0443, recalculada | gate corta | Veredicto |', '| --- | --- | --- | --- | --- |',
    ...READINGS.map((_, index) => readingLine(index, before, after)), '',
    '## Pasadas que cambian', '', `| Muestra | Feature | Pasada | ${READINGS.map(([name]) => `${name} (min)`).join(' | ')} |`, '| --- | --- | --- | --- | --- | --- |',
    ...changedLines('0443', before), ...changedLines('gate corta', after), '',
  ];
  writeFileSync(join(HERE, 'out', 'waiting.md'), lines.join('\n'));
  console.log(`pasadas: ${before.length} y ${after.length} · ${READINGS.map((_, i) => readingLine(i, before, after)).join('\n')}`);
}

const [part] = process.argv.slice(2);
if (part) process.stdout.write(JSON.stringify(measure(part)));
else await main();
