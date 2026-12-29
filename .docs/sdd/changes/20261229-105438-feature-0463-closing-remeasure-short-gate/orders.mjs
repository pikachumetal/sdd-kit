import { readdirSync, readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join, dirname, basename, extname } from 'node:path';
import { execFileSync, spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { DM, DM_CHANGES, DM_WORKTREES, measureFeature, labelAt, mergeOf, quantile, gateOf, agentRole, kindAt } from '../20261217-080135-feature-0440-time-audit/steps.mjs';
import { defaultProjectsRoots, transcriptFolders } from '../../../../cli/src/session/transcripts.ts';

const HERE = dirname(fileURLToPath(import.meta.url));
const SPIKE_START = Date.parse('2026-12-29T11:00:00Z');
export const SHORT_GATE_SINCE = Date.parse('2026-12-28T08:26:57Z');
export const COHORTS = {
  before: { versions: /^3\.2\.[01]$/, since: 0, until: Date.parse('2026-12-23T12:00:00Z'), branches: /^feature\//, slices: ['3.2.x', '3.2.1'], skip: ['1133', '1139', '1248'] },
  after: { versions: /^3\.[23]\.\d$/, since: SHORT_GATE_SINCE, until: SPIKE_START, branches: /^(?:feature|patch)\//, slices: ['posteriores a la 1345', 'gate corta'], skip: [] },
};
const CLOSING_SKILL = /sdd-kit[\\/]+(3\.[23]\.\d)[\\/]+skills[\\/]+(sdd-validate|sdd-archive)\b/;
const NOTIFIED_TOOL = /<tool-use-id>([^<]+)<\/tool-use-id>/;
const ALL_NOTIFIED = new RegExp(NOTIFIED_TOOL, 'g');
const GATE_SCRIPT = /(?:^|[;&|]\s*)(?:exec\s+)?node\s+\S*scripts\/gate\.mjs/;
const GATE_POLL = /(?:\buntil\b|\bwhile\b|\bfor\b)[\s\S]*(?:gate[\s\S]*(?:Start-Sleep|\bsleep\s+\d)|(?:Start-Sleep|\bsleep\s+\d)[\s\S]*gate)|watch\s+command\s+--path\s+\S*gate/i;
const STEPS = ['guion', 'documentos', 'gate'];
const NIGHT_GAP = new Set(['1133']);
const COVERAGE = 0.9;
const NO_ORDER = '(sin orden en curso)';
const SHELL_TOOLS = new Set(['Bash', 'PowerShell']);
const FILE_TOOLS = new Set(['Read', 'Edit', 'Write', 'MultiEdit', 'Grep', 'Glob']);
const KNOWN_FILES = ['spec.md', 'plan.md', 'walkthrough.md', 'timing.json', 'review.md', 'ROADMAP.md', 'debt.md', 'operations.md'];
const KNOWN_FOLDERS = ['capabilities/', 'field-reports/', 'kit-feedback/'];
const CODE_EXTENSIONS = new Set(['.cs', '.csproj', '.ts', '.tsx', '.js', '.mjs', '.html', '.scss', '.css', '.sql']);
const SHELL_PREFIX = /^\s*(?:(?:cd|Set-Location)\s+(?:"[^"]*"|'[^']*'|\S+)\s*(?:&&|;)\s*|\$env:\w+\s*=\s*(?:"[^"]*"|'[^']*'|\S+)\s*;\s*)+/i;
const MILLIS_PER_MINUTE = 60000;

const parse = (text) => {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
};
const blocksOf = (entry) => (Array.isArray(entry.message?.content) ? entry.message.content : []);
const textOf = (entry) => (typeof entry.message?.content === 'string' ? entry.message.content : blocksOf(entry).map((b) => (b.type === 'text' ? b.text : '')).join(''));
const toolsOf = (entry) => blocksOf(entry).filter((b) => b.type === 'tool_use');
const minutes = (millis) => millis / MILLIS_PER_MINUTE;
const fmt = (value) => (value === null || Number.isNaN(value) ? '—' : (Math.round(value * 10) / 10).toLocaleString('es-ES'));
const familyOf = (label) => (label.startsWith('gate ') ? 'gate' : STEPS.includes(label) ? label : null);
const median = (values) => (values.length === 0 ? null : quantile(values, 0.5));

function closingSkillLoads(roots) {
  const loads = new Map();
  const folders = roots.filter(existsSync).flatMap((root) => readdirSync(root).filter((d) => d.includes('document-manager')).map((d) => join(root, d)));
  for (const folder of folders) {
    for (const file of readdirSync(folder).filter((n) => n.endsWith('.jsonl')).map((n) => join(folder, n))) {
      for (const line of readFileSync(file, 'utf8').split('\n')) {
        const match = line.includes('Base directory for this skill') ? CLOSING_SKILL.exec(line) : null;
        const branch = match ? parse(line)?.gitBranch : null;
        if (branch) loads.set(branch, [...(loads.get(branch) ?? []), { skill: match[2], version: match[1], folder: basename(folder) }]);
      }
    }
  }
  return loads;
}

function sliceOf(loads) {
  if (!loads.some((l) => l.skill === 'sdd-validate')) return null;
  const only321 = loads.every((l) => l.version === '3.2.1') && loads.some((l) => l.skill === 'sdd-archive');
  return only321 ? '3.2.1' : '3.2.x';
}

// Una gate también se lanza tras un salto de línea o llamando a su script: el patrón importado no ve ninguna de las dos.
export const wideGate = (gate) => ({ test: (command) => gate.test(command.replace(/\r?\n\s*/g, ' ; ')) || GATE_SCRIPT.test(command.replace(/\r?\n\s*/g, ' ; ')) });

function gateSlice(orders, [all, short]) {
  const gates = orders.filter((o) => o.isGate);
  return gates.length > 0 && gates.every((g) => g.from >= SHORT_GATE_SINCE) ? short : all;
}

// Una feature cerrada desde otro checkout tiene el transcript en la carpeta de ese checkout: su nombre ya es la clave de transcriptFolders.
function featureOf(branch, loads, roots) {
  const [kind, slug] = branch.split('/');
  const folder = readdirSync(DM_CHANGES).find((name) => name.endsWith(`-${kind}-${slug}`)) ?? null;
  const ownWorktree = `${DM_WORKTREES}/${branch.replace('/', '-')}`;
  const worktree = transcriptFolders(ownWorktree, roots).length > 0 ? ownWorktree : loads[0].folder;
  return { id: slug.split('-')[0], folder, version: '3.2.x', branch, timing: null, worktree, merge: mergeOf(branch) };
}

export function sampleOf(roots, cohort) {
  const inWindow = ({ merge }) => merge !== null && merge.time > cohort.since && merge.time < cohort.until;
  return [...closingSkillLoads(roots)]
    .filter(([branch]) => cohort.branches.test(branch))
    .map(([branch, loads]) => [branch, loads.filter((l) => cohort.versions.test(l.version))])
    .filter(([, loads]) => loads.length > 0)
    .map(([branch, loads]) => ({ feature: featureOf(branch, loads, roots), slice: sliceOf(loads) }))
    .filter(({ feature, slice }) => slice !== null && inWindow(feature) && !cohort.skip.includes(feature.id))
    .sort((a, b) => a.feature.id.localeCompare(b.feature.id));
}

function moonKey(tasks, aliases) {
  const named = tasks.trim().split(/\s+/).filter((token) => /^[a-z][\w-]*$|^[\w-]*:[\w-]+$/i.test(token));
  return named.map((token) => {
    if (!token.includes(':')) return token;
    const [project, task] = token.split(':');
    if (project && !aliases.has(project)) aliases.set(project, `p${aliases.size + 1}`);
    return `${project ? aliases.get(project) : ''}:${task}`;
  }).join(' ');
}

const atStatement = (pattern) => new RegExp(String.raw`(?:^|[;&|\n{(]\s*|\b(?:then|do)\s+)(?:node\s+"?[^"\s]*sdd\.js"?\s+)?` + pattern, 'i');

const COMMAND_PATTERNS = [
  [atStatement(String.raw`moon\s+(?:run|ci)\s+([^|;&>\n]+)`), (m, aliases) => `moon run ${moonKey(m[1], aliases)}`],
  [/sdd\.js["']?\s+([a-z][\w-]*)(?:\s+([a-z][\w-]*))?/i, (m) => ['sdd', m[1], m[2]].filter(Boolean).join(' ')],
  [atStatement(String.raw`dotnet\s+([a-z][\w-]*)`), (m) => `dotnet ${m[1]}`],
  [atStatement(String.raw`(pnpm|npx|npm)\s+(?:exec\s+)?([a-z@][\w./@-]*)`), (m) => `${m[1]} ${m[2]}`],
  [atStatement(String.raw`git\s+(?:-C\s+(?:"[^"]*"|\S+)\s+)?([a-z][\w-]*)`), (m) => `git ${m[1]}`],
  [atStatement(String.raw`node\s+(?!-e\b)(?:--\S+\s+)*(?:"([^"]+)"|'([^']+)'|(\S+))`), (m) => `node ${basename(m[1] ?? m[2] ?? m[3])}`],
];

const SHELL_CATEGORIES = [
  [/WriteAllText|Set-Content|Add-Content|writeFileSync|\bsed\s+-i|cat\s+>>?|python\s+(?:-I\s+)?-\s+<</i, 'edición por shell'],
  [/(?:\buntil\b|\bwhile\b|do\s*\{|\bfor\s*\()[\s\S]*(?:Start-Sleep|\bsleep\s+\d)/i, 'espera: bucle de sondeo'],
  [/Get-NetTCPConnection|Stop-Process|Start-Process|\bdocker\b|\bkill\b/i, 'procesos, puertos y contenedores'],
  [/Invoke-WebRequest|Invoke-RestMethod|\bcurl\b/i, 'HTTP'],
  [/\.output\b/i, 'lectura de una salida en segundo plano'],
  [/Get-Content|Select-String|ReadAllText|Get-ChildItem|ConvertFrom-Json|\b(?:cat|grep|rg|head|tail|ls|wc)\b/i, 'lectura por shell'],
];

function shellKey(command, gate, aliases) {
  const body = command.replace(SHELL_PREFIX, '');
  if (gate.test(command.trim())) return `gate: moon run ${moonKey(/moon\s+(?:run|ci)\s+([^|;&>\n]+)/.exec(body)?.[1] ?? '', aliases)}`;
  for (const [pattern, key] of COMMAND_PATTERNS) {
    const match = pattern.exec(body);
    if (match) return key(match, aliases);
  }
  return SHELL_CATEGORIES.find(([pattern]) => pattern.test(body))?.[1] ?? 'shell (otro)';
}

function fileKind(path) {
  const normal = String(path ?? '').replace(/\\/g, '/');
  const name = basename(normal);
  if (KNOWN_FILES.includes(name)) return name;
  const folder = KNOWN_FOLDERS.find((f) => normal.includes(`/${f}`));
  if (folder) return folder;
  return CODE_EXTENSIONS.has(extname(name)) ? `código ${extname(name)}` : 'otro';
}

function keyOf(block, gate, aliases) {
  const input = block.input ?? {};
  if (SHELL_TOOLS.has(block.name)) return shellKey(String(input.command ?? ''), gate, aliases);
  if (FILE_TOOLS.has(block.name)) return `${block.name} ${fileKind(input.file_path ?? input.path ?? '')}`;
  if (block.name === 'Agent') return `Agent ${agentRole(String(input.description ?? ''))}`;
  if (block.name === 'Skill') return `Skill ${String(input.skill ?? '').replace(/^sdd-kit:/, '')}`;
  return block.name;
}

function rawOf(block) {
  const input = block.input ?? {};
  return `${block.name} ${input.command ?? input.file_path ?? input.path ?? input.description ?? input.skill ?? ''} ${input.pattern ?? ''}`.trim();
}

function newOrder(block, entry, { ctx, gate, aliases }) {
  const time = Date.parse(entry.timestamp);
  const isGate = SHELL_TOOLS.has(block.name) && gate.test(String(block.input?.command ?? '').trim());
  const label = labelAt(time, ctx, toolsOf(entry));
  return { key: keyOf(block, gate, aliases), raw: rawOf(block), isGate, label, from: time, foregroundTo: null, backgroundTo: null, launchedInBackground: block.input?.run_in_background === true, shares: {}, stopped: 0 };
}

function queuedNotices(feature, roots) {
  const files = transcriptFolders(feature.worktree, roots).flatMap((folder) => readdirSync(folder).filter((n) => n.endsWith('.jsonl')).map((n) => join(folder, n)));
  const lines = files.flatMap((file) => readFileSync(file, 'utf8').split('\n').filter((text) => text.includes('queued_command')));
  const entries = lines.map(parse).filter((e) => e?.type === 'attachment' && e.attachment?.type === 'queued_command');
  const notices = new Map();
  for (const entry of entries) for (const [, id] of JSON.stringify(entry.attachment).matchAll(ALL_NOTIFIED)) if (!notices.has(id)) notices.set(id, Date.parse(entry.timestamp));
  return notices;
}

function ordersOfLine(line, context) {
  const orders = new Map();
  for (const entry of line.entries) {
    const time = Date.parse(entry.timestamp);
    for (const block of blocksOf(entry)) {
      if (block.type === 'tool_use') orders.set(block.id, newOrder(block, entry, context));
      if (block.type === 'tool_result' && orders.has(block.tool_use_id)) orders.get(block.tool_use_id).foregroundTo = time;
    }
    const notified = entry.type === 'user' ? NOTIFIED_TOOL.exec(textOf(entry))?.[1] : null;
    if (notified && orders.has(notified)) orders.get(notified).backgroundTo = time;
  }
  for (const [id, time] of context.queued) if (orders.has(id)) orders.get(id).backgroundTo ??= time;
  return [...orders.values()];
}

const pollsGate = (order) => !order.isGate && GATE_POLL.test(order.raw);

function activeOrders(orders, from, to) {
  const foreground = orders.filter((o) => o.foregroundTo !== null && o.from <= from && o.foregroundTo >= to);
  if (foreground.length > 0) return foreground;
  return orders.filter((o) => o.backgroundTo !== null && o.foregroundTo !== null && o.foregroundTo <= from && o.backgroundTo >= to);
}

function shareLine(line, allOrders, { ctx, unassigned, reading }) {
  const { entries, timeline, headless } = line;
  const orders = reading.pollsWait ? allOrders.filter((o) => !pollsGate(o)) : allOrders;
  for (let i = 0; i + 1 < entries.length; i++) {
    const [from, to] = [Date.parse(entries[i].timestamp), Date.parse(entries[i + 1].timestamp)];
    const kind = kindAt(from, timeline);
    if (to <= from || !(kind === 'exec' || (reading.pausesWait && kind !== 'agent'))) continue;
    if (!headless && ctx.sessionWindows.some((w) => from >= w.from && from < w.to)) continue;
    const label = labelAt(from, ctx, toolsOf(entries[i]));
    const active = activeOrders(orders, from, to);
    if (active.length === 0) unassigned[label] = (unassigned[label] ?? 0) + to - from;
    for (const order of active) {
      order.shares[label] = (order.shares[label] ?? 0) + (to - from) / active.length;
      order.stopped += to - from;
    }
  }
}

// El reloj de la CLI separa la espera a un proceso de la ejecución; aquí las dos son tiempo de herramientas.
function countProcessWaits(measured) {
  for (const { entries, timeline, headless } of measured.lines) {
    for (let i = 0; i + 1 < entries.length; i++) {
      const [from, to] = [Date.parse(entries[i].timestamp), Date.parse(entries[i + 1].timestamp)];
      if (to <= from || !timeline.processSpans.some((s) => from >= s.from && from < s.to)) continue;
      if (!headless && measured.ctx.sessionWindows.some((w) => from >= w.from && from < w.to)) continue;
      const step = measured.steps[labelAt(from, measured.ctx, toolsOf(entries[i]))];
      step.agent -= to - from;
      step.exec += to - from;
    }
    timeline.runSpans.push(...timeline.processSpans);
  }
  return measured;
}

const LEGACY = { queued: () => new Map(), gate: (gate) => gate };
export const CURRENT = { queued: (item) => item.queued, gate: wideGate };

export function readOrders(item, reading) {
  const { feature, slice, measured } = item;
  const context = { ctx: measured.ctx, gate: reading.gate(gateOf(feature)), aliases: readOrders.aliases, queued: reading.queued(item) };
  const unassigned = {};
  const orders = measured.lines.flatMap((line) => {
    const lineOrders = ordersOfLine(line, context);
    shareLine(line, lineOrders, { ctx: measured.ctx, unassigned, reading });
    return lineOrders.map((o) => ({ ...o, lineEnd: line.timeline.to }));
  });
  return { feature, slice, steps: measured.steps, orders, unassigned };
}
readOrders.aliases = new Map();

function familyMillis(byLabel, family) {
  return Object.entries(byLabel).filter(([label]) => familyOf(label) === family).reduce((sum, [, value]) => sum + value, 0);
}

function stepExec(result, family) {
  return Object.entries(result.steps).filter(([label]) => familyOf(label) === family).reduce((sum, [, step]) => sum + step.exec, 0);
}

function addGateOutside(order, add) {
  const outside = Object.entries(order.shares).filter(([label, millis]) => familyOf(label) !== 'gate' && millis > 0);
  for (const [label, millis] of outside) add(`${order.key} (cae en ${label.replace(/ \d+$/, '')})`, millis, familyOf(order.label) === 'gate' ? 0 : 1);
}

function featureRows(result, family) {
  const rows = new Map();
  const add = (key, millis, count) => {
    const row = rows.get(key) ?? { millis: 0, count: 0 };
    rows.set(key, { millis: row.millis + millis, count: row.count + count });
  };
  for (const order of result.orders) {
    const inFamily = familyOf(order.label) === family;
    const millis = familyMillis(order.shares, family);
    if (inFamily || millis > 0) add(order.key, millis, inFamily ? 1 : 0);
    if (family === 'gate' && order.isGate) addGateOutside(order, add);
  }
  const loose = familyMillis(result.unassigned, family);
  if (loose > 0) add(NO_ORDER, loose, 0);
  return rows;
}

function orderTable(results, family) {
  const perFeature = results.map((r) => featureRows(r, family));
  const keys = new Map();
  perFeature.forEach((rows) => rows.forEach((row, key) => keys.set(key, [...(keys.get(key) ?? []), row])));
  const total = results.reduce((sum, r) => sum + stepExec(r, family), 0);
  const rows = [...keys].map(([key, list]) => ({
    key,
    n: list.length,
    count: median(list.map((r) => r.count)),
    median: median(list.map((r) => minutes(r.millis))),
    p90: quantile(list.map((r) => minutes(r.millis)), 0.9),
    share: total === 0 ? 0 : list.reduce((s, r) => s + r.millis, 0) / total,
  }));
  return rows.sort((a, b) => b.share - a.share);
}

function orderSection(results, family, slice) {
  const rows = orderTable(results, family);
  const outside = rows.filter((r) => r.key.includes(' (cae en '));
  const inside = rows.filter((r) => !outside.includes(r));
  const line = (row, share) => `| \`${row.key}\` | ${row.n} | ${fmt(row.count)} | ${fmt(row.median)} | ${fmt(row.p90)} | ${share} |`;
  const lines = [`### ${family} — ${slice}`, '', '| Orden | n | Veces (mediana) | Min/feature (mediana) | p90 | % del paso |', '| --- | --- | --- | --- | --- | --- |'];
  let covered = 0;
  for (const row of inside) {
    if (covered >= COVERAGE) break;
    covered += row.share;
    lines.push(line(row, fmt(100 * row.share)));
  }
  const rest = inside.reduce((s, r) => s + r.share, 0) - covered;
  lines.push(`| otras | — | — | — | — | ${fmt(100 * Math.max(0, rest))} |`);
  outside.forEach((row) => lines.push(line(row, 'fuera del paso')));
  return [...lines, ''];
}

const GROUPS = [
  ['gate de cierre', /^gate:/],
  ['espera: bucle de sondeo', /^espera: bucle de sondeo$/],
  ['lint', /lint/],
  ['suites y tests', /^moon run .*(?:test|check|e2e|critical-path)|^(?:pnpm|npx) (?:vitest|playwright)|^dotnet test/],
  ['entorno', /env-|install|start|build|procesos, puertos/],
  ['lectura y edición', /^(?:Read|Edit|Write|MultiEdit|Grep|Glob) |lectura|edición/],
  ['git y sdd', /^(?:git|sdd) /],
  ['agentes, skills y mensajes', /^(?:Agent|Skill|SendMessage|ToolSearch|TaskOutput)/],
  ['sin orden en curso', /^\(sin orden en curso\)$/],
];
const groupOf = (key) => GROUPS.find(([, pattern]) => pattern.test(key))?.[0] ?? 'otras';

function groupSection(results, family, slice) {
  const perFeature = results.map((r) => {
    const groups = new Map();
    for (const [key, row] of featureRows(r, family)) if (!key.includes(' (cae en ')) groups.set(groupOf(key), (groups.get(groupOf(key)) ?? 0) + row.millis);
    return groups;
  });
  const total = results.reduce((sum, r) => sum + stepExec(r, family), 0);
  const lines = [`### ${family} — ${slice}`, '', '| Grupo | n | Min/feature (mediana) | p90 | % del paso |', '| --- | --- | --- | --- | --- |'];
  for (const [name] of [...GROUPS, ['otras']]) {
    const values = perFeature.filter((g) => g.has(name)).map((g) => minutes(g.get(name)));
    if (values.length === 0) continue;
    const share = total === 0 ? 0 : (100 * values.reduce((a, b) => a + b, 0)) / minutes(total);
    lines.push(`| ${name} | ${values.length} | ${fmt(median(values))} | ${fmt(quantile(values, 0.9))} | ${fmt(share)} |`);
  }
  return [...lines, ''];
}

const FEATURE_GROUPS = ['gate de cierre', 'suites y tests', 'lint', 'espera: bucle de sondeo'];
const SYNC_SUBJECT = (branch) => new RegExp(`^(?:merge: dev en ${branch}|Merge (?:remote-tracking branch )?'?origin/dev'? into ${branch})$`);

const gitLines = (...args) => execFileSync('git', ['-C', DM, ...args], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }).split('\n').filter(Boolean);

function projectOf(file) {
  const app = /^apps\/([^/]+)\//.exec(file)?.[1];
  if (app) return app;
  if (file.startsWith('.docker/')) return 'docker';
  return file.startsWith('.docs/') || file.endsWith('.md') ? null : 'raíz';
}

const projectsOf = (from, to) => new Set(gitLines('diff', '--name-only', from, to).map(projectOf).filter(Boolean));

function syncOf(feature) {
  const line = gitLines('log', '--first-parent', '--merges', '--format=%H %P %s', feature.merge.second).find((text) => SYNC_SUBJECT(feature.branch).test(text.split(' ').slice(3).join(' ')));
  if (!line) return null;
  const [sha, branchParent, baseParent] = line.split(' ');
  const base = projectsOf(branchParent, sha);
  const branch = projectsOf(baseParent, sha);
  return { sha: sha.slice(0, 9), base, branch, both: [...base].filter((p) => branch.has(p)) };
}

function syncSection(results) {
  const lines = ['## Integración de la base', '', 'Último merge de `dev` en la rama antes de fusionarla. «Proyectos» = carpetas de aplicación, la de contenedores o `raíz` (lo que no es `.docs/` ni `.md`), cifradas como `a1`, `a2`… Re-verificación = gate de cierre + suites y tests del paso documentos.', '', '| Feature | Sync | Proyectos de la base | De la rama | En los dos | Re-verificación (min) |', '| --- | --- | --- | --- | --- | --- |'];
  const alias = new Map();
  const name = (p) => (p === 'raíz' ? p : (alias.has(p) || alias.set(p, `a${alias.size + 1}`), alias.get(p)));
  for (const result of results) {
    const sync = syncOf(result.feature);
    const groups = featureRows(result, 'documentos');
    const reverify = [...groups].filter(([key]) => ['gate de cierre', 'suites y tests'].includes(groupOf(key))).reduce((s, [, row]) => s + row.millis, 0);
    const list = (set) => [...set].map(name).join(', ') || '—';
    lines.push(sync ? `| ${result.feature.id} | ${sync.sha} | ${list(sync.base)} | ${list(sync.branch)} | ${list(sync.both)} | ${fmt(minutes(reverify))} |` : `| ${result.feature.id} | sin merge de sincronización | — | — | — | ${fmt(minutes(reverify))} |`);
  }
  return [...lines, ''];
}

function featureGroupSection(results) {
  const lines = ['## Por feature y grupo (minutos de herramientas en el paso)', '', `| Feature | Paso | ${FEATURE_GROUPS.join(' | ')} | resto | total |`, `| --- | --- | ${FEATURE_GROUPS.map(() => '---').join(' | ')} | --- | --- |`];
  for (const family of STEPS) {
    for (const result of results) {
      const groups = new Map();
      for (const [key, row] of featureRows(result, family)) if (!key.includes(' (cae en ')) groups.set(groupOf(key), (groups.get(groupOf(key)) ?? 0) + row.millis);
      const total = stepExec(result, family);
      if (total === 0) continue;
      const named = FEATURE_GROUPS.map((g) => groups.get(g) ?? 0);
      const rest = total - named.reduce((a, b) => a + b, 0);
      lines.push(`| ${result.feature.id}${result.slice === result.focus ? ` (${result.focus})` : ''} | ${family} | ${named.map((m) => fmt(minutes(m))).join(' | ')} | ${fmt(minutes(rest))} | ${fmt(minutes(total))} |`);
    }
  }
  return [...lines, ''];
}

function repeatedRows(result, family) {
  const groups = new Map();
  for (const order of result.orders.filter((o) => familyOf(o.label) === family)) groups.set(order.raw, [...(groups.get(order.raw) ?? []), order]);
  const rows = new Map();
  for (const list of [...groups.values()].filter((l) => l.length > 1)) {
    const millis = list.slice(1).reduce((s, o) => s + familyMillis(o.shares, family), 0);
    const row = rows.get(list[0].key) ?? { repeats: 0, millis: 0 };
    rows.set(list[0].key, { repeats: row.repeats + list.length - 1, millis: row.millis + millis });
  }
  return rows;
}

function repeatedSection(results, family, slice) {
  const keys = new Map();
  results.forEach((r) => repeatedRows(r, family).forEach((row, key) => keys.set(key, [...(keys.get(key) ?? []), row])));
  const rows = [...keys].map(([key, list]) => ({ key, n: list.length, repeats: median(list.map((r) => r.repeats)), median: median(list.map((r) => minutes(r.millis))), total: list.reduce((s, r) => s + r.millis, 0) }));
  const lines = [`### ${family} — ${slice}`, '', '| Orden | n | Repeticiones (mediana) | Min repetidos/feature (mediana) | Min repetidos en total |', '| --- | --- | --- | --- | --- |'];
  for (const row of rows.sort((a, b) => b.total - a.total)) lines.push(`| \`${row.key}\` | ${row.n} | ${fmt(row.repeats)} | ${fmt(row.median)} | ${fmt(minutes(row.total))} |`);
  if (rows.length === 0) lines.push('| ninguna | — | — | — | — |');
  return [...lines, ''];
}

function gateRows(result) {
  return result.orders.filter((o) => o.isGate).map((order, index) => {
    const background = order.launchedInBackground || order.backgroundTo !== null;
    const end = order.backgroundTo ?? (background ? order.lineEnd : order.foregroundTo ?? order.lineEnd);
    const plane = background ? (order.backgroundTo === null ? 'segundo (sin aviso)' : 'segundo') : order.foregroundTo === null ? 'sin cierre' : 'primero';
    const wait = Object.values(order.shares).reduce((a, b) => a + b, 0);
    const steps = Object.keys(order.shares).filter((label) => order.shares[label] > 0);
    return `| ${result.feature.id} | ${index + 1} | ${new Date(order.from).toISOString().slice(0, 16)}Z | ${plane} | ${fmt(minutes(end - order.from))} | ${fmt(minutes(wait))} | ${fmt(minutes(order.stopped))} | ${order.label}${steps.length ? ` (espera en ${steps.join(', ')})` : ''} |`;
  });
}

function totalsSection(bySlice) {
  const slices = Object.keys(bySlice);
  const lines = ['## Totales por paso (minutos de herramientas)', '', '| Paso | Porción | n | Mediana | p90 | Features |', '| --- | --- | --- | --- | --- | --- |'];
  for (const family of STEPS) {
    for (const slice of slices) {
      const withStep = bySlice[slice].filter((r) => stepExec(r, family) > 0 || featureRows(r, family).size > 0);
      const counted = withStep.filter((r) => !NIGHT_GAP.has(r.feature.id));
      const values = counted.map((r) => minutes(stepExec(r, family)));
      const ids = withStep.map((r) => `${r.feature.id}${NIGHT_GAP.has(r.feature.id) ? '†' : ''} ${fmt(minutes(stepExec(r, family)))}`).join(', ');
      lines.push(`| ${family} | ${slice} | ${counted.length} | ${fmt(median(values))} | ${values.length ? fmt(quantile(values, 0.9)) : '—'} | ${ids} |`);
    }
  }
  return [...lines, '', '† La 1133 tiene una entrada `<synthetic>` tras 551 min de hueco (0442): va en «Features» con su cifra, fuera de n, mediana y p90; sus órdenes sí cuentan en las tablas por orden.', ''];
}

function checkSums(results) {
  const errors = [];
  for (const result of results) {
    for (const family of STEPS) {
      const orders = result.orders.reduce((s, o) => s + familyMillis(o.shares, family), 0) + familyMillis(result.unassigned, family);
      const diff = minutes(orders - stepExec(result, family));
      if (Math.abs(diff) > 1) errors.push(`${result.feature.id} · ${family}: órdenes ${fmt(minutes(orders))} frente a paso ${fmt(minutes(stepExec(result, family)))} (${fmt(diff)} min)`);
    }
  }
  return errors;
}

function report({ name, bySlice }, errors, unclosed) {
  const slices = Object.keys(bySlice);
  const [all, focus] = slices;
  const sample = slices.map((s) => `- ${s} (n = ${bySlice[s].length}): ${bySlice[s].map((r) => r.feature.id + (NIGHT_GAP.has(r.feature.id) ? '†' : '')).join(', ')}`);
  const lines = [`# Órdenes del guion, los documentos y la gate — document-manager, ${name}`, '', '`node .docs/sdd/changes/20261229-105438-feature-0463-closing-remeasure-short-gate/orders.mjs`', '', '## Muestra', '', ...sample, '', ...totalsSection(bySlice)];
  lines.push('## Por grupo de órdenes', '', 'Las órdenes de cada paso, juntas por grupo. «Gate de cierre» cuenta solo los minutos que caen en el paso; los de fuera, en la tabla de la gate.', '');
  for (const family of STEPS) for (const slice of slices) lines.push(...groupSection(bySlice[slice], family, slice));
  lines.push(...featureGroupSection(bySlice[all]), ...syncSection(bySlice[all]));
  lines.push('## Órdenes por paso', '', 'Minutos = los de herramientas del paso mientras la orden corre; si corren varias a la vez, se reparten a partes iguales. «Veces» cuenta las órdenes que arrancan en el paso. Lista hasta cubrir el 90 % del paso.', '');
  for (const family of STEPS) for (const slice of slices) lines.push(...orderSection(bySlice[slice], family, slice));
  lines.push('## Repetidas', '', 'Misma orden exacta dos o más veces en el mismo paso de la misma feature; cuentan los minutos de la segunda vez en adelante.', '');
  for (const family of STEPS) for (const slice of slices) lines.push(...repeatedSection(bySlice[slice], family, slice));
  lines.push('## Pasadas de la gate', '', '| Feature | Pasada | Lanzada | Plano | Duración (min) | Espera del hilo (min) | Hilo parado (min) | Paso donde arranca |', '| --- | --- | --- | --- | --- | --- | --- | --- |', ...bySlice[name.startsWith('0443') ? focus : all].flatMap(gateRows), '');
  lines.push('## Cuadre', '', ...(errors.length ? errors.map((e) => `- ${e}`) : ['- Órdenes + tiempo sin orden = minutos de herramientas del paso en todas las features, a ±1 min.']), `- Órdenes sin \`tool_result\` (sin cierre, no suman minutos): ${unclosed}.`, '');
  return lines.join('\n');
}

function domainNames() {
  const slugs = readdirSync(DM_CHANGES).map((name) => name.replace(/^\d{8}-\d{6}-\w+-\d+-/, '')).filter((slug) => slug.length >= 8);
  const projects = [...readdirSync(join(DM, 'apps')), 'root', 'docker'];
  return [...new Set([...slugs, ...projects])];
}

function leaks(text) {
  return domainNames().filter((name) => new RegExp(`(?<![\\w-])${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\w-])`, 'i').test(text));
}

function dumpRaw(results) {
  const pattern = new RegExp(process.argv[3] ?? '.');
  for (const r of results) for (const o of r.orders) if (pattern.test(o.key)) console.log(r.feature.id, new Date(o.from).toISOString(), o.label, JSON.stringify(o.key), o.raw.slice(0, 400).replace(/\s+/g, ' '));
}

export function measureCohort(cohort, roots) {
  return sampleOf(roots, cohort)
    .map((item) => ({ ...item, measured: measureFeature(item.feature, { roots }), queued: queuedNotices(item.feature, roots) }))
    .filter((item) => item.measured !== null)
    .map((item) => ({ ...item, measured: countProcessWaits(item.measured) }));
}

function writeReport({ name, file, slices: [all, focus] }, results) {
  const labelled = results.map((r) => ({ ...r, focus }));
  const bySlice = { [all]: labelled, [focus]: labelled.filter((r) => r.slice === focus) };
  const errors = checkSums(results);
  errors.forEach((error) => console.error(error));
  const unclosed = results.flatMap((r) => r.orders).filter((o) => o.foregroundTo === null).length;
  const text = report({ name, bySlice }, errors, unclosed);
  const leaked = leaks(text);
  if (leaked.length > 0) throw new Error(`nombres del dominio en la salida: ${leaked.join(', ')}`);
  writeFileSync(join(HERE, 'out', file), text);
  console.log(`${name}: ${results.length} features · ${bySlice[focus].length} en «${focus}» · cuadre: ${errors.length} diferencias > 1 min · sin dominio: sí`);
}

function measureOlder(roots) {
  const { before } = COHORTS;
  const older = measureCohort(before, roots);
  writeReport({ name: '0443 con su lectura', file: 'orders-0443.md', slices: before.slices }, older.map((item) => readOrders(item, LEGACY)));
  writeReport({ name: '0443 recalculada', file: 'orders-0443-queued.md', slices: before.slices }, older.map((item) => readOrders(item, CURRENT)));
}

function measureCurrent(roots) {
  const { after } = COHORTS;
  return measureCohort(after, roots).map((item) => readOrders(item, CURRENT)).map((r) => ({ ...r, slice: gateSlice(r.orders, after.slices) }));
}

function runPart(part) {
  return new Promise((resolve) => {
    spawn(process.execPath, [fileURLToPath(import.meta.url), part], { stdio: 'inherit' }).on('close', resolve);
  });
}

async function main() {
  const [mode] = process.argv.slice(2);
  mkdirSync(join(HERE, 'out'), { recursive: true });
  const roots = defaultProjectsRoots();
  if (mode === '--raw') return dumpRaw(measureCurrent(roots));
  if (mode === 'before') return measureOlder(roots);
  if (mode === 'after') return writeReport({ name: 'posteriores a la 1345', file: 'orders.md', slices: COHORTS.after.slices }, measureCurrent(roots));
  const codes = await Promise.all(['before', 'after'].map(runPart));
  process.exitCode = Math.max(...codes);
}

if (import.meta.main) await main();
