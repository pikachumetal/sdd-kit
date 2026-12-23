import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { sampleOf } from './orders.mjs';
import { measureFeature, quantile } from '../20261217-080135-feature-0440-time-audit/steps.mjs';
import { defaultProjectsRoots } from '../../../../cli/src/session/transcripts.ts';

const OUT = join(dirname(fileURLToPath(import.meta.url)), 'out');
const FIRST_SAMPLE = new Set(['1133', '1139', '1248']);
const WITHOUT_FOLDER = new Set(['1254', '1284']);
const CALIBRATION = '1208, 1224';
const MAX_WAITING_IN_GUION = 2;
const [WAIT_LOW, WAIT_HIGH] = [2.4, 6.9];
const MIN_WITHIN = 0.75;
const LONGEST_IN_0441 = 22.5;
const UNNOTICED = 'segundo (sin aviso)';

const fmt = (value) => value.toLocaleString('es-ES', { maximumFractionDigits: 1 });
const parseMinutes = (cell) => Number(cell.replaceAll('.', '').replace(',', '.'));
const idsOf = (rows) => rows.map((r) => r.id).join(', ') || 'ninguna';
const waitsInGuion = (row) => row.gate !== null && row.gate > WAIT_HIGH;

function rowsOf(text, title) {
  const section = text.split(`\n## ${title}`)[1]?.split('\n## ')[0] ?? '';
  return section.split('\n').filter((line) => /^\| \d{4} /.test(line)).map((line) => line.split('|').slice(1, -1).map((cell) => cell.trim()));
}

export function readGuionGate(text) {
  const minutes = new Map(rowsOf(text, 'Por feature y grupo').filter(([, step]) => step === 'guion').map(([id, , gate]) => [id.slice(0, 4), parseMinutes(gate)]));
  const sample = (slice) => new RegExp(`^- ${slice} \\(n = \\d+\\): (.*)$`, 'm').exec(text)[1].match(/\d{4}/g);
  const current = new Set(sample('3\\.2\\.1'));
  return sample('3\\.2\\.x').map((id) => ({ id, current: current.has(id), gate: minutes.get(id) ?? null }));
}

export function readPasses(text) {
  return rowsOf(text, 'Gate de la 3.2.1').map(([id, pass, plane, duration, wait, step]) => ({ id, pass, plane, duration: parseMinutes(duration), wait: parseMinutes(wait), step }));
}

function setAside(pass) {
  if (pass.plane === 'segundo') return pass.step.startsWith('documentos') ? 'tras integrar la base' : null;
  return pass.plane;
}

export function gatesAfterGuion(marks, { validate, archive }) {
  const guion = marks.find((m) => m.kind === 'guion' && m.time >= validate && m.time < archive);
  if (!guion) return 0;
  return marks.filter((m) => m.kind === 'gate' && m.time > guion.time && m.time < archive).length;
}

function launchesAfterGuion(roots) {
  return new Map(sampleOf(roots).map(({ feature }) => {
    const { ctx } = measureFeature(feature, { roots });
    return [feature.id, gatesAfterGuion(ctx.marks, ctx.zones)];
  }));
}

function guionLine(name, rows, launches) {
  const waiting = rows.filter(waitsInGuion);
  const relaunched = rows.filter((r) => launches.get(r.id) > 0);
  const withGuion = rows.filter((r) => r.gate !== null);
  return `| ${name} | ${rows.length} | ${waiting.length} | ${idsOf(waiting)} | ${rows.length - withGuion.length} | ${relaunched.length} | ${idsOf(relaunched)} |`;
}

const counts = (pass) => setAside(pass) === null;
const unnoticed = (pass) => pass.plane === UNNOTICED;

function waitStats(waits) {
  const within = waits.filter((w) => w <= WAIT_HIGH).length;
  return { n: waits.length, median: quantile(waits, 0.5), p90: quantile(waits, 0.9), within: within / waits.length };
}

function waitLine(name, passes) {
  const { n, median, p90, within } = waitStats(passes.map((p) => p.wait));
  return `| ${name} | ${n} | ${fmt(median)} | ${fmt(p90)} | ${fmt(100 * within)} % |`;
}

function waitTable(passes) {
  const [[, fresh]] = groupsOf(passes);
  const counted = fresh.filter(counts);
  return [
    '| Muestra | Pasadas | Mediana (min) | p90 | En 6,9 min o menos |', '| --- | --- | --- | --- | --- |',
    ...groupsOf(passes).map(([name, rows]) => waitLine(name, rows.filter(counts))),
    waitLine(`nuevas, si las «${UNNOTICED}» esperaran 0`, fresh.filter((p) => counts(p) || unnoticed(p))),
    waitLine(`nuevas, gate de hasta ${fmt(LONGEST_IN_0441)} min`, counted.filter((p) => p.duration <= LONGEST_IN_0441)),
    waitLine(`nuevas, gate de más de ${fmt(LONGEST_IN_0441)} min`, counted.filter((p) => p.duration > LONGEST_IN_0441)),
  ];
}

function asideTable(passes) {
  const [[, fresh]] = groupsOf(passes);
  const reasons = Map.groupBy(fresh.filter((p) => !counts(p)), setAside);
  return [
    '| Motivo | Pasadas nuevas | Features | Mediana de la espera (min) |', '| --- | --- | --- | --- |',
    ...[...reasons].map(([reason, rows]) => `| ${reason} | ${rows.length} | ${new Set(rows.map((p) => p.id)).size} | ${reason === UNNOTICED ? 'sin medir' : fmt(quantile(rows.map((p) => p.wait), 0.5))} |`),
  ];
}

function waitVerdict({ median, within }) {
  if (within < MIN_WITHIN || median > WAIT_HIGH) return 'no confirmado';
  return median < WAIT_LOW ? 'mejor que el indicio' : 'confirmado';
}

const passLine = (p) => `| ${p.id} | ${p.pass} | ${setAside(p) ?? 'cuenta'} | ${fmt(p.duration)} | ${fmt(p.wait)} | ${p.step} |`;

const groupsOf = (rows) => {
  const fresh = rows.filter((r) => !FIRST_SAMPLE.has(r.id));
  return [['nuevas', fresh], ['nuevas sin 1254 ni 1284', fresh.filter((r) => !WITHOUT_FOLDER.has(r.id))], ['todas las de la 3.2.1', rows]];
};

function report({ older, current, passes, launches, verdicts }) {
  return [
    '# Los dos indicios de la 0441 — document-manager 3.2.1', '',
    '## La gate en el guion', '',
    '| Muestra | Features | La esperan más de 6,9 min | Cuáles | Sin guion | Lanzan una gate tras el guion | Cuáles |', '| --- | --- | --- | --- | --- | --- | --- |',
    guionLine('3.2.0 (calibración)', older, launches), ...groupsOf(current).map(([name, rows]) => guionLine(name, rows, launches)), '',
    `Veredicto: ${verdicts.guion}.`, '',
    '## La espera por pasada', '',
    ...waitTable(passes), '',
    `Veredicto: ${verdicts.wait}.`, '',
    '## Pasadas apartadas', '',
    ...asideTable(passes), '',
    '## Todas las pasadas', '',
    '| Feature | Pasada | Cuenta o motivo para apartarla | Duración (min) | Espera (min) | Paso donde arranca |', '| --- | --- | --- | --- | --- | --- |',
    ...passes.map(passLine), '',
  ].join('\n');
}

function main() {
  const text = readFileSync(join(OUT, 'orders.md'), 'utf8').replaceAll('\r\n', '\n');
  const guionGate = readGuionGate(text);
  const [older, current] = [guionGate.filter((r) => !r.current), guionGate.filter((r) => r.current)];
  const calibrated = idsOf(older.filter(waitsInGuion));
  if (calibrated !== CALIBRATION) {
    console.error(`calibración: ${calibrated}; se esperaba ${CALIBRATION}`);
    process.exitCode = 1;
    return;
  }
  const passes = readPasses(text);
  const [[, fresh]] = groupsOf(current);
  const [[, freshPasses]] = groupsOf(passes);
  const verdicts = { guion: fresh.filter(waitsInGuion).length <= MAX_WAITING_IN_GUION ? 'confirmado' : 'no confirmado', wait: waitVerdict(waitStats(freshPasses.filter(counts).map((p) => p.wait))) };
  const launches = launchesAfterGuion(defaultProjectsRoots());
  writeFileSync(join(OUT, 'verdict.md'), report({ older, current, passes, launches, verdicts }));
  console.log(`calibración: ${calibrated} · nuevas: ${fresh.length} · gate en el guion: ${verdicts.guion} · espera: ${verdicts.wait}`);
}

if (import.meta.main) main();
