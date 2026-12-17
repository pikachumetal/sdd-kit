import { readFileSync, existsSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { DM, DM_CHANGES, sampleFeatures, quantile } from './steps.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = join(HERE, 'out');
const ESCAPES = join(OUT, 'escapes.md');
const WINDOW_MS = 7 * 24 * 3600 * 1000;
const SEVERITIES = ['Crítico', 'Importante', 'Menor'];
const SHARED_FILE = /^\.docs\/|(^|\/)(package\.json|pnpm-lock\.yaml|package-lock\.json|.*\.csproj|Directory\.Packages\.props|moon\.yml|Dockerfile|patch-parity\.json)$|\.md$/;
const FINDING = /^\s*[-*\d.]*\s*\*\*(Aceptad[oa]s?|Rechazad[oa]s?)(?: en parte)?(?: \(([^)]*)\))?\*\*\s*[—:-]?\s*(.*)$/;
const VALIDATION_LINE = /^\s*-?\s*\**Validad[oa]\b(?! por el agente)/;
const VALIDATION_FLAG = /falla|fallo|no funciona|rechaz|vuelta|roto|bug|no va\b|observ|no se ve|no sale|error|problema|captura|salvo|excepto|menos el|el resto|no hace|arregl|tras la Task/i;

const read = (path) => (existsSync(path) ? readFileSync(path, 'utf8') : '');
const git = (...args) => execFileSync('git', ['-C', DM, ...args], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, stdio: ['ignore', 'pipe', 'ignore'] }).trim().split('\n').filter(Boolean);
const diffs = new Map();

function sectionKind(heading) {
  if (/enmienda/i.test(heading)) return 'enmienda de spec';
  const round = /ronda\s*(\d+)/i.exec(heading);
  if (round) return `ronda de spec ${round[1]}`;
  return /plan/i.test(heading) ? 'revisión del plan' : 'otra sección';
}

const severityOf = (text) => SEVERITIES.find((s) => new RegExp(`^\\W*${s}`, 'i').test(text) || new RegExp(`\\b${s}\\b`).test(text.slice(0, 40))) ?? 'sin severidad';

export function reviewFindings(text, source = '') {
  const findings = [];
  let kind = 'ronda de spec 1';
  for (const line of text.split(/\r?\n/)) {
    if (/^##\s/.test(line)) kind = sectionKind(line);
    const match = FINDING.exec(line);
    if (match) findings.push({ kind, accepted: /^Aceptad/.test(match[1]), severity: severityOf(`${match[2] ?? ''} ${match[3]}`.trim()) });
    else if (/\*\*(Aceptad|Rechazad)/.test(line)) console.error(`sin casar (${source}): ${line.trim().slice(0, 100)}`);
  }
  return findings;
}

const closingLine = (text, label) => text.split(/\r?\n/).find((line) => new RegExp(`^\\s*-?\\s*\\**${label}:`).test(line)) ?? null;

function countIn(line, pattern) {
  const match = line === null ? null : pattern.exec(line);
  return match ? Number(match[1]) : null;
}

export function finalReview(feature) {
  const folder = join(DM_CHANGES, feature.folder);
  const text = `${read(join(folder, 'tasks.md'))}\n${read(join(folder, 'walkthrough.md'))}`;
  const final = closingLine(text, 'Revisión final');
  const fix = closingLine(text, 'Pasada de fix');
  const rereview = closingLine(text, 'Re-revisión');
  return {
    recorded: final !== null,
    critical: countIn(final, /(\d+)\s*cr[ií]tic/i),
    important: countIn(final, /(\d+)\s*(?:importante|I\b)/i),
    minor: countIn(final, /(\d+)\s*(?:menor|M\b)/i),
    clean: final !== null && /\bNo\b(?! se)|sin hallazgos|limpi/i.test(final) && !/con (arreglos|correcciones|hallazgos)/i.test(final),
    fixed: countIn(fix, /(\d+)\s*hallazgo/i),
    rereview: rereviewOutcome(rereview),
    rereviewLine: rereview,
  };
}

// «sin roturas nuevas» o «sin nuevos» no son hallazgos nuevos: se quitan antes de buscar «nuevo» o «rotura».
function rereviewOutcome(line) {
  if (line === null) return 'sin re-revisión';
  const affirmed = line.replace(/(sin|\b0) [^,;.()]*?(nuev\w*|rotur\w*)/gi, '');
  if (/(cr[ií]tic|important|\bI\b)[^,;.]*(nuev|rotur)|(nuev|rotur)\w*[^,;.]*(cr[ií]tic|important)/i.test(affirmed)) return 'nuevos graves';
  if (/nuev|rotur/i.test(affirmed)) return 'nuevos menores o sin severidad';
  return /limpi|resuelt|cerrad|atendid|ADDRESSED|sin fallos|sin hallazgos/i.test(line) ? 'limpia' : 'pendientes o sin detalle';
}

function diffFiles(merge) {
  if (merge === null) return [];
  if (!diffs.has(merge.sha)) diffs.set(merge.sha, git('diff', '--name-only', `${merge.first}...${merge.second}`).filter((file) => !SHARED_FILE.test(file)));
  return diffs.get(merge.sha);
}

function link(feature, patch) {
  const cites = new RegExp(`\\b${feature.id}\\b`).test(read(join(DM_CHANGES, patch.folder, 'patch.md')));
  const files = new Set(diffFiles(feature.merge));
  const shared = diffFiles(patch.merge).filter((file) => files.has(file));
  return { feature, cites, shared };
}

// Un patch arregla una cosa: va a la feature que cita y, si no cita ninguna, a la más reciente con la que comparte código.
function ownerOf(patch, features) {
  const earlier = features.filter((f) => f.merge !== null && patch.merge.time > f.merge.time && patch.merge.time - f.merge.time <= WINDOW_MS);
  const links = earlier.map((feature) => link(feature, patch)).filter((l) => l.cites || l.shared.length > 0);
  return links.find((l) => l.cites) ?? links.sort((a, b) => b.feature.merge.time - a.feature.merge.time)[0] ?? null;
}

export function escapeCandidates(features, patches) {
  const rows = [];
  for (const patch of patches.filter((p) => p.merge !== null)) {
    const owner = ownerOf(patch, features);
    if (owner === null) continue;
    const days = ((patch.merge.time - owner.feature.merge.time) / 86400000).toFixed(1).replace('.', ',');
    const why = [owner.cites ? 'cita la feature' : null, owner.shared.length ? `comparte ${owner.shared.length} fichero(s) de código` : null].filter(Boolean).join('; ');
    rows.push({ key: `${owner.feature.id}|${patch.id}`, cells: [owner.feature.id, patch.id, days, why] });
  }
  return rows;
}

// Cada «Validado:» del walkthrough con sus líneas de continuación (sangradas), que es donde el dev-lead deja lo que falló.
function validationText(feature) {
  const lines = read(join(DM_CHANGES, feature.folder, 'walkthrough.md')).split(/\r?\n/);
  const found = [];
  lines.forEach((line, index) => {
    if (!VALIDATION_LINE.test(line)) return;
    const block = [line];
    for (let next = index + 1; next < lines.length && /^\s{2,}\S/.test(lines[next]); next++) block.push(lines[next]);
    found.push(block.join(' '));
  });
  return found.length === 0 ? null : found.join(' ').replace(/\s+/g, ' ').trim();
}

export function validationCandidates(features) {
  return features
    .map((feature) => ({ feature, text: validationText(feature) }))
    .filter(({ text }) => text !== null && VALIDATION_FLAG.test(text))
    .map(({ feature }) => ({ key: `${feature.id}|validación`, cells: [feature.id, 'validación', '—', '«Validado:» con un fallo o una observación'] }));
}

function previousVerdicts() {
  const verdicts = new Map();
  for (const line of read(ESCAPES).split(/\r?\n/)) {
    const cells = line.split('|').map((c) => c.trim());
    if (cells.length >= 7 && /^\d{4}$/.test(cells[1])) verdicts.set(`${cells[1]}|${cells[2]}`, cells[5]);
  }
  return verdicts;
}

function escapesReport(rows) {
  const verdicts = previousVerdicts();
  const lines = ['# Escapes — lo que la revisión no vio', '', 'Origen: `reviews.mjs`. Candidatos: un patch fusionado en `dev` ≤ 7 días después de la feature que cita su id en `patch.md` o comparte un fichero de código de su diff (sin `.docs/`, `*.md`, manifiestos ni lockfiles), y cada validación del dev-lead (§4.3 del walkthrough) con un fallo u observación. El «Veredicto» lo escribo a mano tras leer el síntoma y la causa en `patch.md`, o el texto de la validación: `escape (spec)`, `escape (revisión final)` o `no — <motivo>`. Sin títulos ni citas: llevan nombres de clientes y personas, y este repo es público.', '', '| Feature | Patch o validación | Días | Por qué es candidato | Veredicto |', '| --- | --- | --- | --- | --- |'];
  for (const row of rows) lines.push(`| ${row.cells.join(' | ')} | ${verdicts.get(row.key) ?? ''} |`);
  return lines.join('\n') + '\n';
}

const KINDS = ['ronda de spec 1', 'ronda de spec 2', 'ronda de spec 3', 'enmienda de spec', 'revisión del plan', 'otra sección'];

function reviewsReport(features) {
  const perFeature = features.map((f) => ({ feature: f, findings: reviewFindings(read(join(DM_CHANGES, f.folder, 'review.md')), f.id), final: finalReview(f) }));
  const withReview = perFeature.filter((p) => existsSync(join(DM_CHANGES, p.feature.folder, 'review.md')));
  const lines = ['# Lo que aporta cada revisión — document-manager', '', `Origen: \`reviews.mjs\`. Features: ${features.length}; con \`review.md\`: ${withReview.length}; con línea \`Revisión final:\` en \`tasks.md\` o el walkthrough: ${perFeature.filter((p) => p.final.recorded).length}.`, '', '## Revisión de spec (`review.md`)', '', '| Tipo | Features | Aceptados Crítico | Importante | Menor | Sin severidad | Rechazados | Aceptados por feature (mediana) | Features con algún Crítico o Importante aceptado |', '| --- | --- | --- | --- | --- | --- | --- | --- | --- |'];
  for (const kind of KINDS) lines.push(kindRow(withReview, kind));
  lines.push('', '## Revisión final, pasada de fix y re-revisión', '', ...finalRows(perFeature.filter((p) => p.final.recorded)));
  return lines.join('\n') + '\n';
}

function kindRow(withReview, kind) {
  const per = withReview.map((p) => p.findings.filter((f) => f.kind === kind));
  const present = per.filter((list) => list.length > 0);
  const all = present.flat();
  const accepted = (severity) => all.filter((f) => f.accepted && f.severity === severity).length;
  const median = quantile(present.map((list) => list.filter((f) => f.accepted).length), 0.5);
  const weighty = present.filter((list) => list.some((f) => f.accepted && ['Crítico', 'Importante'].includes(f.severity))).length;
  return `| ${kind} | ${present.length} | ${accepted('Crítico')} | ${accepted('Importante')} | ${accepted('Menor')} | ${accepted('sin severidad')} | ${all.filter((f) => !f.accepted).length} | ${median ?? '—'} | ${weighty} |`;
}

function finalRows(recorded) {
  const finals = recorded.map((p) => p.final);
  const sum = (read) => finals.reduce((total, f) => total + (read(f) ?? 0), 0);
  const counted = (read) => finals.filter((f) => read(f) !== null).length;
  const fixed = finals.map((f) => f.fixed).filter((n) => n !== null);
  return [
    '| Medida | Valor | Features con el dato |',
    '| --- | --- | --- |',
    `| Revisión final sin hallazgos («No», «limpia») | ${finals.filter((f) => f.clean).length} | ${finals.length} |`,
    `| Críticos / Importantes / Menores contados en la línea | ${sum((f) => f.critical)} / ${sum((f) => f.important)} / ${sum((f) => f.minor)} | ${counted((f) => f.important ?? f.critical ?? f.minor)} |`,
    `| Hallazgos arreglados en la pasada de fix (mediana, suma) | ${quantile(fixed, 0.5) ?? '—'}, ${fixed.reduce((a, b) => a + b, 0)} | ${fixed.length} |`,
    `| Re-revisión con Crítico o Importante nuevo / otros nuevos (menores o sin severidad) / limpia / pendientes o sin detalle / sin re-revisión | ${['nuevos graves', 'nuevos menores o sin severidad', 'limpia', 'pendientes o sin detalle', 'sin re-revisión'].map((k) => finals.filter((f) => f.rereview === k).length).join(' / ')} | ${finals.length} |`,
    `| Re-revisión con commits «sin revisar» tras ella | ${recorded.filter((p) => /sin revisar/i.test(p.final.rereviewLine ?? '')).length} | ${finals.filter((f) => f.rereview !== 'sin re-revisión').length} |`,
  ];
}

function tally() {
  const rows = read(ESCAPES).split(/\r?\n/).map((line) => line.split('|').map((c) => c.trim())).filter((cells) => cells.length >= 7 && /^\d{4}$/.test(cells[1]));
  const verdict = (pattern) => rows.filter((cells) => pattern.test(cells[5])).length;
  const empty = rows.filter((cells) => cells[5] === '').length;
  console.log(`escapes: ${verdict(/^escape/)} (spec ${verdict(/^escape \(spec\)/)}, final ${verdict(/^escape \(revisión final\)/)}) · descartados: ${verdict(/^no\b/)} · sin veredicto: ${empty}`);
  if (empty > 0) process.exitCode = 1;
}

function main() {
  const features = sampleFeatures('feature');
  const patches = sampleFeatures('patch');
  mkdirSync(OUT, { recursive: true });
  writeFileSync(join(OUT, 'reviews.md'), reviewsReport(features));
  const rows = [...escapeCandidates(features, patches), ...validationCandidates(features)];
  writeFileSync(ESCAPES, escapesReport(rows));
  const withReview = features.filter((f) => existsSync(join(DM_CHANGES, f.folder, 'review.md'))).length;
  const finals = features.filter((f) => finalReview(f).recorded).length;
  console.log(`review.md: ${withReview} · Revisión final: ${finals} · candidatos a escape: ${rows.length}`);
}

if (import.meta.main) (process.argv.includes('--tally') ? tally : main)();
