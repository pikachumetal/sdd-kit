import { readFileSync, readdirSync, existsSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { readSession } from '../../../../cli/src/session/session.ts';
import { readResponses, tokenSum, totalTokens, mergeTotals } from '../../../../cli/src/session/usage.ts';
import { kitEvents, phaseStarts } from '../../../../cli/src/session/phases.ts';
import { defaultProjectsRoots, transcriptFolders } from '../../../../cli/src/session/transcripts.ts';
import { readPrices, costOfModel } from '../../../../cli/src/session/cost.ts';

const HERE = dirname(fileURLToPath(import.meta.url));
export const REPO = resolve(HERE, '../../../..');
const CHANGES = join(HERE, '..');
const WORKTREES = 'D:/code/.worktrees/sdd-kit';
export const SAMPLE = ['0344', '0387', '0379', '0385', '0380', '0384', '0354', '0378', '0340', '0381'];
const PHASES = ['spec', 'plan', 'implementación', 'revisión', 'cierre'];
const TIMING_PHASES = { apertura: 'spec + plan', implementacion: 'implementación', revision: 'revisión', cierre: 'cierre' };

const git = (...args) => execFileSync('git', ['-C', REPO, ...args], { encoding: 'utf8' }).trim().split('\n').filter(Boolean);

export function sampleFeature(id) {
  const folder = readdirSync(CHANGES).find((name) => name.includes(`-feature-${id}-`));
  const slug = folder.replace(/^\d{8}-\d{6}-feature-/, '');
  return { id, folder, branch: `feature/${slug}`, worktree: `${WORKTREES}/feature-${slug}` };
}

export function branchHistory(branch) {
  const merge = git('log', '--first-parent', '--merges', '--format=%ct %P %s', 'develop').find((line) => line.includes(`merge: ${branch} en`));
  if (merge === undefined) return { commits: [], mergedAt: undefined };
  const [time, first, second] = merge.split(' ');
  const times = git('log', '--first-parent', '--no-merges', '--reverse', '--format=%ct', `${first}..${second}`);
  const commits = times.map((t, index) => ({ time: Number(t) * 1000, closing: index === times.length - 1 }));
  return { commits, mergedAt: Number(time) * 1000 };
}

function firstSkillBetween(events, name, { from, to }) {
  return events.skills.find((stamp) => stamp.name === name && stamp.time >= from && stamp.time < to)?.time ?? null;
}

function phaseBoundaries(timelines, commits) {
  const events = kitEvents(timelines, commits);
  const starts = phaseStarts(events);
  const implementation = starts.implementacion ?? Infinity;
  const plan = firstSkillBetween(events, 'sdd-plan-writing', { from: -Infinity, to: implementation });
  const validate = firstSkillBetween(events, 'sdd-validate', { from: implementation, to: starts.cierre ?? Infinity });
  return { plan, implementation: starts.implementacion, review: validate ?? starts.revision, reviewByValidate: validate !== null, closing: starts.cierre };
}

function phaseAt(time, bounds) {
  const opens = [['plan', bounds.plan], ['implementación', bounds.implementation], ['revisión', bounds.review], ['cierre', bounds.closing]];
  let phase = 'spec';
  for (const [name, start] of opens) if (start !== null && time >= start) phase = name;
  return phase;
}

const firstTime = (response) => Math.min(...response.times.map((t) => Date.parse(t)).filter(Number.isFinite));

function jsonlFiles(folders) {
  const threads = folders.flatMap((f) => readdirSync(f).filter((n) => n.endsWith('.jsonl')).map((n) => join(f, n)));
  const agents = folders.flatMap((f) =>
    readdirSync(f, { withFileTypes: true }).filter((e) => e.isDirectory()).flatMap((e) => {
      const dir = join(f, e.name, 'subagents');
      return existsSync(dir) ? readdirSync(dir).filter((n) => /^agent-.*\.jsonl$/.test(n)).map((n) => join(dir, n)) : [];
    }));
  return { threads, agents };
}

function emptyPhases() {
  return Object.fromEntries(PHASES.map((p) => [p, { thread: 0, agents: 0, usd: 0, threadUsd: 0, agentsUsd: 0 }]));
}

function addResponse(bucket, response, { kind, prices }) {
  bucket[kind] += tokenSum(response.usage);
  const cost = costOfModel(response.usage, response.model, prices) ?? 0;
  bucket.usd += cost;
  bucket[`${kind}Usd`] += cost;
}

function attribute(files, { selector, bounds, prices }) {
  const phases = emptyPhases();
  for (const file of files.threads)
    for (const r of readResponses(file, selector)) addResponse(phases[phaseAt(firstTime(r), bounds)], r, { kind: 'thread', prices });
  for (const file of files.agents) {
    const responses = readResponses(file, selector);
    if (responses.length === 0) continue;
    const phase = phaseAt(Math.min(...responses.map(firstTime)), bounds);
    responses.forEach((r) => addResponse(phases[phase], r, { kind: 'agents', prices }));
  }
  return phases;
}

function usdSince(files, { selector, prices }) {
  const responses = [...files.threads, ...files.agents].flatMap((file) => readResponses(file, selector));
  return responses.reduce((sum, r) => sum + (costOfModel(r.usage, r.model, prices) ?? 0), 0);
}

function cliTotals(feature) {
  const out = execFileSync('node', [join(REPO, 'dist/cli/bin/sdd.js'), 'session', 'tokens', '--project-root', feature.worktree, '--branch', feature.branch, '--json'], { encoding: 'utf8' });
  const json = JSON.parse(out);
  return { thread: json.thread.tokens ?? 0, agents: json.subagents.tokens ?? 0 };
}

function timingClock(feature) {
  const path = join(CHANGES, feature.folder, 'timing.json');
  if (!existsSync(path)) return null;
  const timing = JSON.parse(readFileSync(path, 'utf8'));
  if (!timing.measured) return null;
  return Object.fromEntries(timing.phases.map((p) => [TIMING_PHASES[p.name], p.measured ? Math.round(((p.agentSeconds ?? 0) + (p.execSeconds ?? 0)) / 60) : null]));
}

export function measureFeature(id, prices) {
  const feature = sampleFeature(id);
  const { commits, mergedAt } = branchHistory(feature.branch);
  const folders = transcriptFolders(feature.worktree, defaultProjectsRoots());
  const selector = { branch: feature.branch };
  const session = readSession(folders, selector);
  const bounds = phaseBoundaries(session.timelines, commits);
  const phases = attribute(jsonlFiles(folders), { selector, bounds, prices });
  const own = { thread: totalTokens(session.thread), agents: totalTokens(mergeTotals(session.dispatches.map((d) => d.totals))) };
  const mode = /^mode:\s*(\w+)/m.exec(readFileSync(join(CHANGES, feature.folder, 'spec.md'), 'utf8'))?.[1] ?? 'full';
  const afterMergeUsd = mergedAt === undefined ? null : usdSince(jsonlFiles(folders), { selector: { branch: feature.branch, from: mergedAt }, prices });
  return { feature, mode, bounds, phases, afterMergeUsd, own, cli: cliTotals(feature), clock: timingClock(feature), sessions: jsonlFiles(folders).threads.length };
}

const sumPhases = (phases, kind) => PHASES.reduce((s, p) => s + phases[p][kind], 0);

function checks(m) {
  const errors = [];
  if (sumPhases(m.phases, 'thread') !== m.own.thread) errors.push(`${m.feature.id}: hilo, fases ${sumPhases(m.phases, 'thread')} ≠ total ${m.own.thread}`);
  if (sumPhases(m.phases, 'agents') !== m.own.agents) errors.push(`${m.feature.id}: subagentes, fases ${sumPhases(m.phases, 'agents')} ≠ total ${m.own.agents}`);
  if (m.own.thread !== m.cli.thread || m.own.agents !== m.cli.agents) errors.push(`${m.feature.id}: distinto de sdd session tokens (${m.cli.thread} / ${m.cli.agents})`);
  return errors;
}

function median(values) {
  const sorted = values.filter((v) => v !== null && v !== undefined).sort((a, b) => a - b);
  if (sorted.length === 0) return null;
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

const mtok = (n) => (n === null ? '—' : (n / 1e6).toLocaleString('es-ES', { maximumFractionDigits: 1 }));
const usd = (n) => (n === null ? '—' : n.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
const pct = (part, whole) => (whole ? `${Math.round((part / whole) * 100)} %` : '—');

function notes(m) {
  const missing = [];
  if (m.bounds.plan === null) missing.push(m.mode === 'lite' ? 'lite: sin plan' : 'sin `sdd-plan-writing`: el plan cae en spec');
  if (m.bounds.review === null) missing.push('sin `sdd-validate` ni `sdd-verify`: la revisión cae en implementación');
  else if (!m.bounds.reviewByValidate) missing.push('sin `sdd-validate`: la revisión empieza en el último `sdd-verify`');
  if (m.bounds.closing === null) missing.push('sin cierre detectado');
  if (m.sessions > 1) missing.push(`${m.sessions} transcripts (sesión retomada), sumados`);
  return missing.join('; ') || '—';
}

function featureRows(results) {
  const head = `| Feature | ${PHASES.map((p) => `${p}: hilo / sub (M) · hilo / sub ($)`).join(' | ')} | Total $ | Tras el merge $ | Notas |\n| --- | ${PHASES.map(() => '---').join(' | ')} | --- | --- | --- |`;
  const rows = results.map((m) => {
    const cells = PHASES.map((p) => `${mtok(m.phases[p].thread)} / ${mtok(m.phases[p].agents)} · ${usd(m.phases[p].threadUsd)} / ${usd(m.phases[p].agentsUsd)}`);
    return `| ${m.feature.id} | ${cells.join(' | ')} | ${usd(sumPhases(m.phases, 'usd'))} | ${usd(m.afterMergeUsd)} | ${notes(m)} |`;
  });
  return [head, ...rows].join('\n');
}

function summaryRows(results) {
  const head = '| Fase | Hilo, mediana (M tokens) | Subagentes, mediana (M tokens) | Hilo $, mediana | Subagentes $, mediana | $, mediana | $, suma | % del $ total |\n| --- | --- | --- | --- | --- | --- | --- | --- |';
  const total = results.reduce((s, m) => s + sumPhases(m.phases, 'usd'), 0);
  const rows = PHASES.map((p) => {
    const sum = results.reduce((s, m) => s + m.phases[p].usd, 0);
    const pick = (k) => median(results.map((m) => m.phases[p][k]));
    return `| ${p} | ${mtok(pick('thread'))} | ${mtok(pick('agents'))} | ${usd(pick('threadUsd'))} | ${usd(pick('agentsUsd'))} | ${usd(pick('usd'))} | ${usd(sum)} | ${pct(sum, total)} |`;
  });
  return [head, ...rows, `| **Total** | — | — | — | — | ${usd(median(results.map((m) => sumPhases(m.phases, 'usd'))))} | ${usd(total)} | 100 % |`].join('\n');
}

function clockRows(results) {
  const names = Object.values(TIMING_PHASES);
  const head = `| Feature | ${names.map((n) => `${n} (min)`).join(' | ')} |\n| --- | ${names.map(() => '---').join(' | ')} |`;
  const rows = results.map((m) => `| ${m.feature.id} | ${names.map((n) => m.clock?.[n] ?? '—').join(' | ')} |`);
  const medians = names.map((n) => median(results.map((m) => m.clock?.[n] ?? null))?.toLocaleString('es-ES') ?? '—');
  return [head, ...rows, `| **Mediana** | ${medians.join(' | ')} |`].join('\n');
}

function render(results) {
  const command = 'node .docs/sdd/changes/20261203-142716-feature-0383-spec-plan-size-and-cost/phases.mjs';
  return [
    `# Tokens, dólares y reloj por fase — salida de \`${command}\``,
    '', '## Por feature (tokens del hilo / de subagentes en millones · dólares)', '', featureRows(results),
    '', '## Resumen por fase', '', summaryRows(results),
    '', '## Reloj de trabajo por fase (agente + ejecución, de `timing.json`; la apertura junta spec y plan)', '', clockRows(results), '',
  ].join('\n');
}

function main() {
  const prices = readPrices(REPO);
  const results = SAMPLE.map((id) => measureFeature(id, prices));
  const errors = results.flatMap(checks);
  mkdirSync(join(HERE, 'out'), { recursive: true });
  writeFileSync(join(HERE, 'out', 'phases.md'), render(results));
  console.log(`features: ${results.length} · fases = total: ${errors.length ? 'no' : 'sí'}`);
  if (errors.length) {
    console.error(errors.join('\n'));
    process.exit(1);
  }
}


