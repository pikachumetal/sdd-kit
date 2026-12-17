import { readFileSync, readdirSync, existsSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { readSession } from '../../../../cli/src/session/session.ts';
import { clockOf } from '../../../../cli/src/session/clock.ts';
import { kitEvents } from '../../../../cli/src/session/phases.ts';
import { defaultProjectsRoots, transcriptFolders } from '../../../../cli/src/session/transcripts.ts';

const HERE = dirname(fileURLToPath(import.meta.url));
export const DM = 'D:/code/gco/document-manager';
export const DM_CHANGES = `${DM}/.docs/sdd/changes`;
export const DM_WORKTREES = 'D:/code/.worktrees/document-manager';
const INTEGRATION = 'dev';
const SINCE = '20261202';
const UNTIL = '20261217';
// document-manager sigue fusionando en `dev`: la muestra es la fusionada antes de arrancar el spike.
const MERGED_BEFORE = Date.parse('2026-12-17T08:00:00Z');
const DISPATCH_LAG_MS = 120 * 1000;
const EDIT_TOOLS = new Set(['Edit', 'Write', 'MultiEdit', 'NotebookEdit']);
const SHELL_TOOLS = new Set(['Bash', 'PowerShell']);
const FIX_COMMAND = /\bsed\s+-i|vitest|moon\s+run|dotnet\s+test|\b(?:pnpm|npm)\s+(?:exec\s+)?test\b|playwright\s+test/;
const SPEC_AGENT = /spec/i;
const FINAL_AGENT = /final|\beje\b|axis|re-revisi|pasada de fix/i;
const TASK_REVIEW_AGENT = /task/i;
const REVIEW_WORD = /revis|review/i;
const GATE_LINE = /\*\*Gate de cierre\*\*:\s*`moon run ([^`\s]+)/;
const gateCall = (task) => new RegExp(`(?:^|[;&|]\\s*|--\\s+)moon\\s+run\\s+${task.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\w:-])`);
const GUION = /guion/i;
const DOCUMENTS = ['spec.md', 'plan.md', 'walkthrough.md'];

export const versionOf = (folder) => (folder < '20261210' ? '3.0.6' : folder < '20261215' ? '3.1.0' : '3.2.x');

const git = (...args) => execFileSync('git', ['-C', DM, ...args], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }).trim().split('\n').filter(Boolean);

let merges;
function mergeLines() {
  merges ??= git('log', '--first-parent', '--merges', '--format=%ct %H %P %s', INTEGRATION);
  return merges;
}

export function mergeOf(branch) {
  const line = mergeLines().find((text) => text.endsWith(`merge: ${branch} en ${INTEGRATION}`));
  if (line === undefined) return null;
  const [time, sha, first, second] = line.split(' ');
  return { time: Number(time) * 1000, sha, first, second };
}

const readJson = (path) => (existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')) : null);

export function sampleFeatures(kind = 'feature') {
  return readdirSync(DM_CHANGES)
    .filter((name) => name >= SINCE && name < UNTIL && name.includes(`-${kind}-`))
    .map((folder) => {
      const timing = readJson(join(DM_CHANGES, folder, 'timing.json'));
      const id = folder.split('-')[3];
      const branch = timing?.branch ?? `${kind}/${folder.replace(/^\d{8}-\d{6}-\w+-/, '')}`;
      return { id, folder, version: versionOf(folder), branch, timing, worktree: `${DM_WORKTREES}/${branch.replace('/', '-')}`, merge: mergeOf(branch) };
    })
    .filter((item) => item.merge === null || item.merge.time < MERGED_BEFORE);
}

const parse = (text) => {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
};

const entriesOf = (file) => readFileSync(file, 'utf8').split(/\r?\n/).map(parse).filter((e) => (e?.type === 'user' || e?.type === 'assistant') && Number.isFinite(Date.parse(e.timestamp)));

function filesOf(folders) {
  const threads = folders.flatMap((f) => readdirSync(f).filter((n) => n.endsWith('.jsonl')).map((n) => join(f, n)));
  const agents = folders.flatMap((f) =>
    readdirSync(f, { withFileTypes: true }).filter((e) => e.isDirectory()).flatMap((e) => {
      const dir = join(f, e.name, 'subagents');
      return existsSync(dir) ? readdirSync(dir).filter((n) => /^agent-.*\.jsonl$/.test(n)).map((n) => join(dir, n)) : [];
    }));
  return { threads, agents };
}

const blocksOf = (entry) => (Array.isArray(entry.message?.content) ? entry.message.content : []);
const toolsOf = (entry) => blocksOf(entry).filter((b) => b.type === 'tool_use');
const textOf = (entry) => blocksOf(entry).filter((b) => b.type === 'text').map((b) => b.text ?? '').join('');
const skillOf = (tool) => String(tool.input?.skill ?? '').replace(/^sdd-kit:/, '');

function agentFileStats(file) {
  const entries = entriesOf(file);
  if (entries.length === 0) return null;
  const times = entries.map((e) => Date.parse(e.timestamp));
  const output = sumOutput(entries);
  return { from: Math.min(...times), to: Math.max(...times), output };
}

function sumOutput(entries) {
  const byId = new Map();
  for (const e of entries) if (e.type === 'assistant' && e.message?.usage) byId.set(e.message.id ?? e.uuid, e.message.usage.output_tokens ?? 0);
  return [...byId.values()].reduce((a, b) => a + b, 0);
}

function spanOf(time, free) {
  const index = free.findIndex((s) => s.from >= time - 1000 && s.from <= time + DISPATCH_LAG_MS);
  return index === -1 ? { from: time, to: time } : free.splice(index, 1)[0];
}

function roundsOf(dispatchTimes, free) {
  const result = [];
  for (const time of dispatchTimes) {
    const span = spanOf(time, free);
    const open = result.at(-1);
    if (open !== undefined && time < open.firstBack) open.back = Math.max(open.back, span.to);
    else result.push({ from: time, firstBack: span.to, back: span.to });
  }
  return result;
}

const writesTo = (tool, name) => EDIT_TOOLS.has(tool.name) && String(tool.input?.file_path ?? '').replace(/\\/g, '/').endsWith(`/${name}`);
const editsRepo = (tool, folder) => EDIT_TOOLS.has(tool.name) && !/[\\/]\.temp[\\/]/.test(tool.input?.file_path ?? '') && !String(tool.input?.file_path ?? '').includes(folder);
const runsFix = (tool) => SHELL_TOOLS.has(tool.name) && FIX_COMMAND.test(String(tool.input?.command ?? ''));

export function agentRole(description) {
  if (FINAL_AGENT.test(description)) return 'final';
  if (SPEC_AGENT.test(description)) return 'spec';
  return TASK_REVIEW_AGENT.test(description) && REVIEW_WORD.test(description) ? 'task-review' : 'other';
}

// La gate de cierre de document-manager cambió (backend:test-unit, root:critical-path, root:gate): vale la de la base de la feature.
export function gateOf(feature) {
  const base = feature.merge?.first ?? INTEGRATION;
  const text = execFileSync('git', ['-C', DM, 'show', `${base}:.docs/sdd/steering/operations.md`], { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 });
  return gateCall(GATE_LINE.exec(text)?.[1] ?? 'root:gate');
}

function phaseMarks(assistants, { taskStarts, gate }) {
  const marks = [];
  for (const entry of assistants) {
    const time = Date.parse(entry.timestamp);
    for (const tool of toolsOf(entry)) {
      const skill = skillOf(tool);
      if (tool.name === 'Skill' && ['sdd-plan-writing', 'sdd-implement', 'sdd-validate', 'sdd-archive', 'sdd-spec-review'].includes(skill)) marks.push({ time, kind: skill });
      if (SHELL_TOOLS.has(tool.name) && gate.test(String(tool.input?.command ?? '').trim())) marks.push({ time, kind: 'gate' });
      if (tool.name === 'Agent') marks.push({ time, kind: 'agent', role: agentRole(String(tool.input?.description ?? '')) });
      if (tool.name === 'Skill' && skill === 'validation-script') marks.push({ time, kind: 'guion' });
    }
    if (GUION.test(textOf(entry)) && /^#+\s*Guion|\*\*Guion/im.test(textOf(entry))) marks.push({ time, kind: 'guion' });
  }
  for (const { task, time } of taskStarts) marks.push({ time, kind: 'task', task });
  return marks.sort((a, b) => a.time - b.time);
}

const firstTime = (marks, kind, after = -Infinity) => marks.find((m) => m.kind === kind && m.time >= after)?.time ?? null;

function zonesOf(marks) {
  const plan = firstTime(marks, 'sdd-plan-writing');
  const implement = firstTime(marks, 'sdd-implement', plan ?? -Infinity) ?? firstTime(marks, 'task');
  const lastTask = marks.filter((m) => m.kind === 'task').at(-1)?.time ?? implement ?? Infinity;
  const finalDispatch = marks.find((m) => m.kind === 'agent' && m.role === 'final')?.time ?? null;
  const validate = Math.min(...[firstTime(marks, 'sdd-validate', lastTask), firstTime(marks, 'gate', lastTask), finalDispatch].filter((t) => t !== null));
  const archive = firstTime(marks, 'sdd-archive', Number.isFinite(validate) ? validate : (implement ?? -Infinity));
  return { plan, implement: implement ?? Infinity, validate, archive: archive ?? Infinity };
}

function labeler(marks, zones, { agentSpans, folder, assistants }) {
  const specDispatches = marks.filter((m) => m.kind === 'agent' && m.role === 'spec' && m.time < zones.implement).map((m) => m.time);
  const finalDispatches = marks.filter((m) => m.kind === 'agent' && m.role === 'final' && m.time < zones.archive).map((m) => m.time);
  const free = [...agentSpans].sort((a, b) => a.from - b.from);
  const specRounds = roundsOf(specDispatches, free);
  const finalRounds = roundsOf(finalDispatches, free);
  const specWrite = assistants.find((e) => toolsOf(e).some((t) => writesTo(t, 'spec.md')));
  const approvalFrom = specRounds.at(-1)?.back ?? (specWrite ? Date.parse(specWrite.timestamp) : Infinity);
  return { specRounds, finalRounds, approvalFrom, marks, zones, folder };
}

function preImplementationLabel(time, ctx) {
  const { zones, specRounds } = ctx;
  if (zones.plan !== null && time >= zones.plan) return 'plan';
  if (time >= ctx.approvalStart) return 'aprobación';
  const round = specRounds.findLastIndex((r) => time >= r.from);
  return round === -1 ? 'entrevista' : `revisión de spec ${round + 1}`;
}

function implementationLabel(time, ctx) {
  const task = ctx.marks.filter((m) => m.kind === 'task' && m.time <= time).at(-1);
  const number = task?.task ?? 1;
  const reviewAgent = ctx.marks.find((m) => m.kind === 'agent' && m.role === 'task-review' && m.time <= time && m.time >= (task?.time ?? -Infinity));
  return reviewAgent ? `revisión de task ${number}` : `task ${number}`;
}

function closingLabel(time, ctx, tools) {
  const lastMark = ctx.marks.filter((m) => m.time <= time && m.time >= ctx.zones.validate && ['gate', 'guion'].includes(m.kind)).at(-1);
  const round = ctx.finalRounds.findLastIndex((r) => time >= r.from);
  const markTime = lastMark?.time ?? -Infinity;
  const roundTime = round === -1 ? -Infinity : ctx.finalRounds[round].from;
  if (round !== -1 && roundTime >= markTime) {
    if (round > 0) return 're-revisión';
    if (time < ctx.finalRounds[0].back) return 'revisión final';
    return tools.some((t) => editsRepo(t, ctx.folder) || runsFix(t)) ? 'fix' : 'revisión final';
  }
  if (lastMark?.kind === 'guion') return tools.some((t) => editsRepo(t, ctx.folder)) ? 'fix' : 'guion';
  if (lastMark?.kind === 'gate') return `gate ${ctx.marks.filter((m) => m.kind === 'gate' && m.time >= ctx.zones.validate && m.time <= time).length}`;
  return round === -1 ? 'otro' : 'revisión final';
}

export function labelAt(time, ctx, tools = []) {
  if (time >= ctx.zones.archive) return 'documentos';
  if (time >= ctx.zones.validate) return closingLabel(time, ctx, tools);
  if (time >= ctx.zones.implement) return implementationLabel(time, ctx);
  return preImplementationLabel(time, ctx);
}

export function kindAt(time, timeline) {
  const inside = (spans) => spans.some((s) => time >= s.from && time < s.to);
  if (inside(timeline.idleSpans)) return 'idle';
  if (inside(timeline.waitSpans)) return 'wait';
  if (inside(timeline.runSpans)) return 'exec';
  return 'agent';
}

function emptyStep() {
  return { agent: 0, exec: 0, wait: 0, idle: 0, output: 0, subMinutes: 0, subOutput: 0 };
}

function addSegment(steps, label, kind, millis) {
  steps[label] ??= emptyStep();
  steps[label][kind] += millis;
}

const isHeadless = (entries) => entries.some((e) => e.entrypoint === 'sdk-cli');
const insideAny = (time, windows) => windows.some((w) => time >= w.from && time < w.to);

// La sesión de revisión headless corre en su propio transcript mientras el hilo la espera: sus minutos van a sus pasos y la espera del hilo, aparte.
function timelineSegments({ entries, timeline, headless }, ctx, steps) {
  for (let i = 0; i + 1 < entries.length; i++) {
    const [from, to] = [Date.parse(entries[i].timestamp), Date.parse(entries[i + 1].timestamp)];
    if (to <= from) continue;
    const kind = kindAt(from, timeline);
    const owner = kind === 'agent' && entries[i + 1].type === 'assistant' ? entries[i + 1] : entries[i];
    const waitsSession = !headless && insideAny(from, ctx.sessionWindows);
    addSegment(steps, waitsSession ? 'sesión de revisión (hilo)' : labelAt(Date.parse(owner.timestamp), ctx, toolsOf(owner)), kind, to - from);
  }
}

function timelineEntries(threads, timeline, branch) {
  const file = fileOfTimeline(threads, timeline, branch);
  const all = entriesOf(file);
  const entries = all.filter((e) => Date.parse(e.timestamp) >= timeline.from && Date.parse(e.timestamp) <= timeline.to).sort((a, b) => Date.parse(a.timestamp) - Date.parse(b.timestamp));
  return { entries, timeline, headless: isHeadless(all) };
}

function wallMillis(timelines) {
  const spans = timelines.map((t) => ({ from: t.from, to: t.to })).sort((a, b) => a.from - b.from);
  let total = 0;
  let end = -Infinity;
  for (const { from, to } of spans) {
    total += Math.max(0, to - Math.max(from, end));
    end = Math.max(end, to);
  }
  return total;
}

function addOutputs(assistants, ctx, steps) {
  const seen = new Set();
  for (const e of assistants) {
    const key = e.message?.id ?? e.uuid;
    if (seen.has(key) || !e.message?.usage) continue;
    seen.add(key);
    const label = labelAt(Date.parse(e.timestamp), ctx, toolsOf(e));
    steps[label] ??= emptyStep();
    steps[label].output += e.message.usage.output_tokens ?? 0;
  }
}

function addSubagents(agentStats, ctx, steps) {
  for (const stats of agentStats) {
    const label = labelAt(stats.from, ctx);
    steps[label] ??= emptyStep();
    steps[label].subMinutes += (stats.to - stats.from) / 60000;
    steps[label].subOutput += stats.output;
  }
}

// La respuesta que escribe se genera desde la última entrada que no es suya (el resultado de la herramienta anterior o el mensaje del usuario).
function generationStart(ordered, index) {
  const id = ordered[index].message?.id;
  for (let i = index - 1; i >= 0; i--) if (ordered[i].type === 'user' || ordered[i].message?.id !== id) return Date.parse(ordered[i].timestamp);
  return Date.parse(ordered[index].timestamp);
}

function writingCost(lines, folder) {
  const result = Object.fromEntries(DOCUMENTS.map((d) => [d, { agentMillis: 0, output: 0 }]));
  for (const { entries, headless } of lines) {
    if (headless) continue;
    entries.forEach((entry, index) => {
      const doc = entry.type === 'assistant' ? DOCUMENTS.find((d) => toolsOf(entry).some((t) => writesTo(t, d) && String(t.input?.file_path ?? '').includes(folder))) : undefined;
      if (doc === undefined) return;
      result[doc].agentMillis += Date.parse(entry.timestamp) - generationStart(entries, index);
      result[doc].output += entry.message?.usage?.output_tokens ?? 0;
    });
  }
  return result;
}

export function measureFeature(feature, { roots }) {
  const folders = transcriptFolders(feature.worktree, roots);
  if (folders.length === 0) return null;
  const selector = { branch: feature.branch, until: feature.merge?.time };
  const session = readSession(folders, selector);
  if (session.timelines.length === 0) return null;
  const { threads, agents } = filesOf(folders);
  const assistants = threads.flatMap(entriesOf).filter((e) => e.type === 'assistant' && e.gitBranch === feature.branch && Date.parse(e.timestamp) < (feature.merge?.time ?? Infinity));
  assistants.sort((a, b) => Date.parse(a.timestamp) - Date.parse(b.timestamp));
  const marks = phaseMarks(assistants, { taskStarts: kitEvents(session.timelines, []).taskStarts, gate: gateOf(feature) });
  const agentStats = agents.map(agentFileStats).filter(Boolean);
  const ctx = labeler(marks, zonesOf(marks), { agentSpans: agentStats, folder: feature.folder, assistants });
  ctx.approvalStart = approvalStart(ctx, session.timelines);
  const lines = session.timelines.map((timeline) => timelineEntries(threads, timeline, feature.branch));
  ctx.sessionWindows = lines.filter((line) => line.headless).map(({ timeline }) => ({ from: timeline.from, to: timeline.to }));
  const steps = {};
  for (const line of lines) timelineSegments(line, ctx, steps);
  addOutputs(assistants, ctx, steps);
  addSubagents(agentStats.filter((s) => s.from < (feature.merge?.time ?? Infinity)), ctx, steps);
  const headlessMillis = ctx.sessionWindows.reduce((total, w) => total + w.to - w.from, 0);
  return { feature, steps, ctx, lines, clockMillis: clockOf(session.timelines, selector).clockMillis, wallMillis: wallMillis(session.timelines), headlessMillis, writing: writingCost(lines, feature.folder), rounds: { spec: ctx.specRounds.length, final: ctx.finalRounds.length } };
}

function approvalStart(ctx, timelines) {
  const limit = Math.min(ctx.zones.plan ?? Infinity, ctx.zones.implement);
  const waits = timelines.flatMap((t) => t.waitSpans).filter((s) => s.from >= ctx.approvalFrom && s.from < limit).sort((a, b) => a.from - b.from);
  return waits[0]?.from ?? limit;
}

function fileOfTimeline(threads, timeline, branch) {
  return threads.find((file) => {
    const entries = entriesOf(file);
    return entries.some((e) => Date.parse(e.timestamp) === timeline.from) && entries.some((e) => Date.parse(e.timestamp) === timeline.to) && entries.some((e) => e.gitBranch === branch);
  });
}

const minutes = (millis) => millis / 60000;
const round1 = (value) => (Math.round(value * 10) / 10).toLocaleString('es-ES');

export function quantile(values, q) {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const position = (sorted.length - 1) * q;
  const low = Math.floor(position);
  return sorted[low] + (sorted[Math.ceil(position)] - sorted[low]) * (position - low);
}

const STEP_ORDER = ['entrevista', 'revisión de spec', 'aprobación', 'plan', 'task', 'revisión de task', 'gate', 'revisión final', 'fix', 're-revisión', 'sesión de revisión (hilo)', 'guion', 'documentos', 'otro'];
const familyOf = (label) => STEP_ORDER.find((f) => label === f || label.startsWith(`${f} `)) ?? 'otro';

function familySteps(steps) {
  const result = Object.fromEntries(STEP_ORDER.map((f) => [f, emptyStep()]));
  for (const [label, step] of Object.entries(steps)) for (const key of Object.keys(step)) result[familyOf(label)][key] += step[key];
  return result;
}

const totalOf = (step) => step.agent + step.exec + step.wait + step.idle;
const fmt = (value) => (value === null ? '—' : round1(value));

function stepSummaryRows(measured) {
  return STEP_ORDER.map((family) => {
    const per = measured.map((m) => m.families[family]);
    const present = per.filter((s) => totalOf(s) > 0).length;
    const med = (read) => fmt(quantile(per.map(read), 0.5));
    const p90 = (read) => fmt(quantile(per.map(read), 0.9));
    return `| ${family} | ${present}/${per.length} | ${med((s) => minutes(s.agent + s.exec))} | ${p90((s) => minutes(s.agent + s.exec))} | ${med((s) => minutes(s.agent))} | ${med((s) => minutes(s.exec))} | ${med((s) => minutes(s.wait))} | ${med((s) => minutes(s.idle))} | ${med((s) => s.output / 1000)} | ${med((s) => s.subMinutes)} | ${med((s) => s.subOutput / 1000)} |`;
  });
}

const otherShare = (m) => (100 * totalOf(m.families.otro)) / m.clockMillis;

function cuadreSection(measured) {
  const failing = measured.filter((m) => checkSum(m) !== null);
  const high = measured.filter((m) => otherShare(m) >= 10);
  return [
    '## Cuadre y «otro»', '',
    `- Pasos = reloj (±1 min): ${measured.length - failing.length} de ${measured.length}${failing.length ? ` · no cuadran: ${failing.map((m) => m.feature.id).join(', ')}` : ''}.`,
    `- «otro», % del reloj de cada feature: mediana ${fmt(quantile(measured.map(otherShare), 0.5))} %.`,
    `- Features con «otro» ≥ 10 % de su reloj: ${high.length === 0 ? 'ninguna' : high.map((m) => `${m.feature.id} (${round1(otherShare(m))} %)`).join(', ')}.`,
    '',
  ];
}

const CEREMONY_EXCLUDED = new Set(['task', 'sesión de revisión (hilo)']);

function kindTotals(measured) {
  const per = measured.map((m) => {
    const steps = Object.values(m.families);
    const sum = (key) => minutes(steps.reduce((t, s) => t + s[key], 0));
    const ceremony = minutes(Object.entries(m.families).filter(([f]) => !CEREMONY_EXCLUDED.has(f)).reduce((t, [, s]) => t + s.agent + s.exec, 0));
    return { agent: sum('agent'), exec: sum('exec'), wait: sum('wait'), idle: sum('idle'), task: minutes(m.families.task.agent + m.families.task.exec), ceremony, clock: minutes(m.clockMillis) };
  });
  const med = (key) => fmt(quantile(per.map((p) => p[key]), 0.5));
  const share = (key) => fmt(quantile(per.map((p) => (100 * p[key]) / p.clock), 0.5));
  return [
    '## Reparto del reloj por feature (medianas por feature)', '',
    '«Ceremonia» = minutos activos de todos los pasos menos las tasks y la espera del hilo a la sesión headless (que ya cuentan los pasos de la sesión).', '',
    '| Medida | Minutos (mediana) | % del reloj (mediana) |', '| --- | --- | --- |',
    `| Reloj | ${med('clock')} | 100 |`,
    `| Modelo | ${med('agent')} | ${share('agent')} |`,
    `| Herramientas | ${med('exec')} | ${share('exec')} |`,
    `| Espera a una persona | ${med('wait')} | ${share('wait')} |`,
    `| Inactivo (> 1 h) | ${med('idle')} | ${share('idle')} |`,
    `| Activo en las tasks | ${med('task')} | ${share('task')} |`,
    `| Activo en la ceremonia | ${med('ceremony')} | ${share('ceremony')} |`,
    '',
  ];
}

function stepShares(measured) {
  const activeOf = (step) => minutes(step.agent + step.exec);
  const sums = STEP_ORDER.map((f) => measured.reduce((t, m) => t + activeOf(m.families[f]), 0));
  const total = sums.reduce((a, b) => a + b, 0);
  return [
    '## Peso de cada paso en el tiempo activo (suma de las features con transcript)', '',
    '| Paso | Activo medio por feature (min) | % del activo total |', '| --- | --- | --- |',
    ...STEP_ORDER.map((f, i) => `| ${f} | ${round1(sums[i] / measured.length)} | ${round1((100 * sums[i]) / total)} |`),
    '',
  ];
}

const SUMMARY_HEADER = ['| Paso | Con el paso / n | Activo mediana | Activo p90 | Modelo | Herramientas | Espera | Inactivo | Salida hilo (k tok.) | Subagentes (min) | Salida subagentes (k tok.) |', '| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |'];

function stepsReport(measured, misses) {
  const lines = ['# Pasos por feature — document-manager', '', `Origen: \`node .docs/sdd/changes/20261217-080135-feature-0440-time-audit/steps.mjs\`. Features con transcript: ${measured.length}. Minutos del hilo. Activo = modelo + herramientas; espera = el hilo espera a una persona; inactivo = huecos de más de 1 h sin turno abierto (\`clock.ts\`). Los subagentes, aparte: su tiempo ya está en las herramientas del hilo que los espera. Las medianas cuentan 0 en las features sin el paso.`, ''];
  for (const version of ['todas', '3.0.6', '3.1.0', '3.2.x']) {
    const group = version === 'todas' ? measured : measured.filter((m) => m.feature.version === version);
    if (group.length === 0) continue;
    lines.push(`## Resumen por paso — ${version} (n = ${group.length})`, '', ...SUMMARY_HEADER, ...stepSummaryRows(group), '');
  }
  lines.push(...cuadreSection(measured), ...kindTotals(measured), ...stepShares(measured));
  lines.push('## Por feature (minutos activos por paso: modelo + herramientas)', '', `| Feature | Versión | Reloj | ${STEP_ORDER.join(' | ')} | Rondas spec | Rondas final |`, `| ${Array(STEP_ORDER.length + 5).fill('---').join(' | ')} |`);
  for (const m of measured) lines.push(`| ${m.feature.id} | ${m.feature.version} | ${round1(minutes(m.clockMillis))} | ${STEP_ORDER.map((f) => round1(minutes(m.families[f].agent + m.families[f].exec))).join(' | ')} | ${m.rounds.spec} | ${m.rounds.final} |`);
  lines.push('', '## Reloj de `clockOf` frente al reloj de pared', '', 'El reloj de `clockOf` suma la duración de cada transcript; el de pared une los que se solapan. La diferencia es la sesión de revisión headless (`entrypoint: sdk-cli`), que corre mientras el hilo la espera.', '', '| Feature | Versión | Reloj clockOf | Reloj de pared | Sesión headless |', '| --- | --- | --- | --- | --- |');
  for (const m of measured.filter((x) => x.headlessMillis > 0)) lines.push(`| ${m.feature.id} | ${m.feature.version} | ${round1(minutes(m.clockMillis))} | ${round1(minutes(m.wallMillis))} | ${round1(minutes(m.headlessMillis))} |`);
  lines.push(`| mediana (${measured.filter((x) => x.headlessMillis > 0).length} con sesión) | — | — | — | ${fmt(quantile(measured.filter((x) => x.headlessMillis > 0).map((x) => minutes(x.headlessMillis)), 0.5))} |`);
  lines.push('', '## Sin transcript en esta máquina', '', misses.map((f) => f.id).join(', '), '');
  return lines.join('\n');
}

const PHASE_NAMES = ['apertura', 'implementacion', 'revision', 'cierre'];

function phasesReport(features) {
  const unmeasured = features.filter((f) => f.timing && !f.timing.measured);
  const reasons = [...new Set(unmeasured.map((f) => (f.timing.reason ?? 'sin motivo').replace(/ para \S+$/, ' en esta máquina')))].join('; ');
  const lines = ['# Fases por versión — `timing.json` de document-manager', '', 'Origen: `steps.mjs`. Minutos; reloj = modelo + herramientas + espera + inactivo. Las fases `measured: false` no entran en la mediana.', '', `Features: ${features.length}; con \`timing.json\`: ${features.filter((f) => f.timing).length}; de ellas, sin medir entero (\`measured: false\`): ${unmeasured.length}${unmeasured.length ? ` (${unmeasured.map((f) => f.id).join(', ')}: ${reasons})` : ''}.`, ''];
  for (const version of ['3.0.6', '3.1.0', '3.2.x']) {
    const group = features.filter((f) => f.version === version && f.timing?.measured);
    lines.push(`## ${version} (n = ${group.length})`, '', '| Fase | Medidas | Reloj mediana | Modelo | Herramientas | Espera | Sin medir (motivos) |', '| --- | --- | --- | --- | --- | --- | --- |');
    for (const name of PHASE_NAMES) lines.push(phaseRow(group, name));
    const clock = group.map((f) => f.timing.clockSeconds / 60);
    lines.push(`| reloj total | ${group.length} | ${fmt(quantile(clock, 0.5))} | — | — | — | — |`, '');
  }
  return lines.join('\n');
}

function phaseRow(group, name) {
  const phases = group.map((f) => f.timing.phases?.find((p) => p.name === name)).filter(Boolean);
  const measured = phases.filter((p) => p.measured);
  const reasons = [...new Set(phases.filter((p) => !p.measured).map((p) => p.reason ?? 'sin motivo'))];
  const med = (key) => fmt(quantile(measured.map((p) => (p[key] ?? 0) / 60), 0.5));
  const clock = fmt(quantile(measured.map((p) => (p.agentSeconds + p.execSeconds + p.waitSeconds + p.idleSeconds) / 60), 0.5));
  return `| ${name} | ${measured.length}/${phases.length} | ${clock} | ${med('agentSeconds')} | ${med('execSeconds')} | ${med('waitSeconds')} | ${phases.length - measured.length}${reasons.length ? ` (${reasons.join('; ')})` : ''} |`;
}

const countWords = (text) => text.split(/\s+/).filter(Boolean).length;

function wordsReport(features, measured) {
  const lines = ['# Verbosidad — spec, plan y walkthrough', '', 'Origen: `steps.mjs`. Palabras contadas como `measure.mjs` de la 0383 (separadas por espacios).', '', '| Documento | Versión | n | Mediana | p90 | Máximo |', '| --- | --- | --- | --- | --- | --- |'];
  for (const doc of DOCUMENTS) for (const version of ['todas', '3.0.6', '3.1.0', '3.2.x']) {
    const group = features.filter((f) => version === 'todas' || f.version === version);
    const words = group.map((f) => join(DM_CHANGES, f.folder, doc)).filter(existsSync).map((p) => countWords(readFileSync(p, 'utf8')));
    lines.push(`| ${doc} | ${version} | ${words.length} | ${fmt(quantile(words, 0.5))} | ${fmt(quantile(words, 0.9))} | ${words.length ? Math.max(...words) : '—'} |`);
  }
  lines.push('', `## Tiempo del modelo escribiéndolos (features con transcript, n = ${measured.length})`, '', 'Minutos de modelo de las respuestas que hacen `Write` o `Edit` sobre el documento (el hueco desde la entrada anterior), y sus tokens de salida.', '', '| Documento | Min. modelo mediana | p90 | Salida mediana (k tok.) | p90 |', '| --- | --- | --- | --- | --- |');
  for (const doc of DOCUMENTS) {
    const per = measured.map((m) => m.writing[doc]);
    lines.push(`| ${doc} | ${fmt(quantile(per.map((w) => minutes(w.agentMillis)), 0.5))} | ${fmt(quantile(per.map((w) => minutes(w.agentMillis)), 0.9))} | ${fmt(quantile(per.map((w) => w.output / 1000), 0.5))} | ${fmt(quantile(per.map((w) => w.output / 1000), 0.9))} |`);
  }
  return lines.join('\n') + '\n';
}

function checkSum(m) {
  const sum = Object.values(m.steps).reduce((total, step) => total + totalOf(step), 0);
  return Math.abs(sum - m.clockMillis) <= 60000 ? null : `${m.feature.id}: pasos ${round1(minutes(sum))} min frente a reloj ${round1(minutes(m.clockMillis))} min`;
}

function main() {
  const features = sampleFeatures();
  const options = { roots: defaultProjectsRoots() };
  const measured = [];
  const misses = [];
  for (const feature of features) {
    const result = measureFeature(feature, options);
    if (result === null) misses.push(feature);
    else measured.push({ ...result, families: familySteps(result.steps) });
  }
  const out = join(HERE, 'out');
  mkdirSync(out, { recursive: true });
  writeFileSync(join(out, 'steps.md'), stepsReport(measured, misses));
  writeFileSync(join(out, 'phases.md'), phasesReport(features));
  writeFileSync(join(out, 'words.md'), wordsReport(features, measured));
  const errors = measured.map(checkSum).filter(Boolean);
  errors.forEach((error) => console.error(error));
  const other = quantile(measured.map((m) => totalOf(m.families.otro) / m.clockMillis), 0.5) * 100;
  console.log(`features: ${measured.length} con transcript · ${features.filter((f) => f.timing).length} con timing · pasos = reloj: ${errors.length === 0 ? 'sí' : 'no'} · otro: ${round1(other)} % de mediana`);
  if (errors.length > 0 || other >= 10) process.exitCode = 1;
}

if (import.meta.main) main();
