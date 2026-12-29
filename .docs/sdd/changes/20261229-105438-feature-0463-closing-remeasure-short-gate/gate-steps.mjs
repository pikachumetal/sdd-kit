import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defaultProjectsRoots } from '../../../../cli/src/session/transcripts.ts';
import { SHORT_GATE_SINCE } from './orders.mjs';
import { readPasses } from './verdict.mjs';
import { quantile } from '../20261217-080135-feature-0440-time-audit/steps.mjs';

const OUT = join(dirname(fileURLToPath(import.meta.url)), 'out');
const BENCH = 'root:bench-session';
const E2E = 'frontend:e2e';
const NAMES = new Map([
  ['root:critical-path', 'camino crítico'],
  ['backend:test', 'tests de servidor'],
  ['frontend:check', 'check de la interfaz'],
  [E2E, 'E2E'],
  [BENCH, 'banco de la sesión'],
]);
const FEATURE_FOLDER = /-(?:feature|patch)-(\d{4})-/;
const STEP = /((?:root|backend|frontend):[a-z0-9-]+) +(?:verde|rojo) +(\d+):(\d\d) +\.temp\/gate\/(\d{8}-\d{6})\//g;

const SHORT_STAMP = new Date(SHORT_GATE_SINCE).toISOString().replace(/[-:]/g, '').replace('T', '-').slice(0, 15);

const fmt = (value) => value.toLocaleString('es-ES', { maximumFractionDigits: 1 });

function transcripts(roots) {
  const folders = roots.filter(existsSync).flatMap((root) => readdirSync(root).filter((d) => d.includes('document-manager')).map((d) => join(root, d)));
  return folders.flatMap((folder) => readdirSync(folder).filter((n) => n.endsWith('.jsonl')).map((n) => join(folder, n)));
}

export function readSteps(text) {
  return [...text.matchAll(STEP)].map(([, step, minutes, seconds, stamp]) => ({ stamp, step, minutes: Number(minutes) + Number(seconds) / 60 }));
}

function fullRuns(files) {
  const runs = new Map();
  for (const file of files) {
    const id = FEATURE_FOLDER.exec(file)?.[1];
    for (const { stamp, step, minutes } of readSteps(readFileSync(file, 'utf8'))) {
      const run = runs.get(stamp) ?? { stamp, steps: {} };
      runs.set(stamp, { stamp, id: run.id ?? id, steps: { ...run.steps, [step]: minutes } });
    }
  }
  return [...runs.values()].filter(({ steps }) => E2E in steps).sort((a, b) => a.stamp.localeCompare(b.stamp));
}

const cell = (values) => (values.length === 0 ? '—' : `${fmt(quantile(values, 0.5))} (n ${values.length})`);
const sum = (values) => values.reduce((a, b) => a + b, 0);
const totalOf = ({ steps }) => sum(Object.values(steps));
const othersOf = ({ steps }) => sum(Object.keys(steps).filter((step) => !NAMES.has(step)).map((step) => steps[step]));

function stepTable(runs) {
  const withBench = runs.filter((r) => BENCH in r.steps);
  const groups = [withBench.filter((r) => r.stamp < SHORT_STAMP), withBench.filter((r) => r.stamp >= SHORT_STAMP)];
  const row = (name, valuesOf) => `| ${name} | ${groups.map((group) => cell(valuesOf(group))).join(' | ')} |`;
  return [
    '| Paso de la gate | Con el banco, antes de la 1345 | Con el banco, después |', '| --- | --- | --- |',
    ...[...NAMES].map(([step, name]) => row(name, (group) => group.filter((r) => step in r.steps).map((r) => r.steps[step]))),
    row('otros pasos', (group) => group.map(othersOf)),
    row('Suma de los pasos', (group) => group.map(totalOf)),
  ];
}

function featureTable(runs) {
  const sample = new Set(readPasses('orders.md').map((p) => p.id));
  const rows = runs.filter((r) => sample.has(r.id) && BENCH in r.steps).sort((a, b) => a.id.localeCompare(b.id));
  return ['## Por feature de la muestra', '', '| Feature | Pasada (UTC) | Banco (min) | Suma de los pasos (min) |', '| --- | --- | --- | --- |', ...rows.map((r) => `| ${r.id} | ${r.stamp} | ${fmt(r.steps[BENCH])} | ${fmt(totalOf(r))} |`)];
}

function main() {
  const runs = fullRuns(transcripts(defaultProjectsRoots()));
  const intro = 'Mediana en minutos, de los resúmenes que imprime la gate y que quedaron en un transcript de esta máquina, de cualquier rama. Solo pasadas con E2E.';
  writeFileSync(join(OUT, 'gate-steps.md'), ['# Pasos de la gate completa — document-manager', '', intro, '', ...stepTable(runs), '', ...featureTable(runs), ''].join('\n'));
  const withBench = runs.filter((r) => BENCH in r.steps);
  console.log(`pasadas completas: ${runs.length} · con el banco: ${withBench.length} · después de la 1345: ${withBench.filter((r) => r.stamp >= SHORT_STAMP).length}`);
}

if (import.meta.main) main();
