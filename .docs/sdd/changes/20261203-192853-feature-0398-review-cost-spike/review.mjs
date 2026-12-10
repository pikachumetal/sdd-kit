import { readFileSync, readdirSync, existsSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { readSession } from '../../../../cli/src/session/session.ts';
import { readResponses, tokenSum, CATEGORIES } from '../../../../cli/src/session/usage.ts';
import { kitEvents, phaseStarts } from '../../../../cli/src/session/phases.ts';
import { defaultProjectsRoots, transcriptFolders } from '../../../../cli/src/session/transcripts.ts';
import { readPrices, costOfModel } from '../../../../cli/src/session/cost.ts';

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = resolve(HERE, '../../../..');
const CHANGES = join(HERE, '..');
const WORKTREES = 'D:/code/.worktrees/sdd-kit';
const SAMPLE = ['0344', '0387', '0379', '0385', '0380', '0384', '0354', '0378', '0340', '0381'];
const SLICES = ['gate', 'espera', 'plegado', 'fix', 're-revisión', 'registro'];
const PAUSE_MS = 5 * 60 * 1000;
const DISPATCH_LAG_MS = 120 * 1000;
const EDIT_TOOLS = new Set(['Edit', 'Write', 'MultiEdit', 'NotebookEdit']);
const SHELL_TOOLS = new Set(['Bash', 'PowerShell']);
const FIX_COMMAND = /\bsed\s+-i|vitest|moon\s+run|\b(?:pnpm|npm)\s+(?:exec\s+)?test\b/;
const RECORD_TARGET = /walkthrough\.md|timing\.json/;
const SHELL_WRITE = />|\btee\b|Set-Content|Add-Content|Out-File|--artifact/;
const BRIEF_PREP = /encargo-revision|reviewer-prompt|re-review-prompt|brief|worktree\s+(?:add|remove)|review-\d{4}|REVIEW_DIR|Review package/i;
const WATCH_COMMAND =/\bwatch\s+(?:subagent|command)\b|\bpkill\b|\btaskkill\b|Stop-Process/;

const git = (...args) => execFileSync('git', ['-C', REPO, ...args], { encoding: 'utf8' }).trim().split('\n').filter(Boolean);

function sampleFeature(id) {
  const folder = readdirSync(CHANGES).find((name) => name.includes(`-feature-${id}-`));
  const slug = folder.replace(/^\d{8}-\d{6}-feature-/, '');
  return { id, folder, branch: `feature/${slug}`, worktree: `${WORKTREES}/feature-${slug}` };
}

function branchCommits(branch) {
  const merge = git('log', '--first-parent', '--merges', '--format=%ct %P %s', 'develop').find((line) => line.includes(`merge: ${branch} en`));
  if (merge === undefined) return [];
  const [, first, second] = merge.split(' ');
  const times = git('log', '--first-parent', '--no-merges', '--reverse', '--format=%ct', `${first}..${second}`);
  return times.map((t, index) => ({ time: Number(t) * 1000, closing: index === times.length - 1 }));
}

function reviewWindow(timelines, commits) {
  const events = kitEvents(timelines, commits);
  const starts = phaseStarts(events);
  const implementation = starts.implementacion ?? Infinity;
  const closing = starts.cierre ?? Infinity;
  const validate = events.skills.find((s) => s.name === 'sdd-validate' && s.time >= implementation && s.time < closing)?.time;
  return { from: validate ?? starts.revision ?? Infinity, to: closing, implementation };
}

function jsonlFiles(folders) {
  const threads = folders.flatMap((f) => readdirSync(f).filter((n) => n.endsWith('.jsonl')).map((n) => join(f, n)));
  const agents = folders.flatMap((f) =>
    readdirSync(f, { withFileTypes: true }).filter((e) => e.isDirectory()).flatMap((e) => {
      const dir = join(f, e.name, 'subagents');
      return existsSync(dir) ? readdirSync(dir).filter((n) => /^agent-.*\.jsonl$/.test(n)).map((n) => join(dir, n)) : [];
    }));
  return { threads, agents };
}

const parse = (text) => {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
};

const firstTime = (times) => Math.min(...times.map((t) => Date.parse(t)).filter(Number.isFinite));

function toolsByMessage(file, branch) {
  const tools = new Map();
  for (const text of readFileSync(file, 'utf8').split(/\r?\n/)) {
    if (!text.includes('"tool_use"')) continue;
    const line = parse(text);
    if (line?.type !== 'assistant' || line.gitBranch !== branch) continue;
    const key = String(line.message.id || line.uuid).toLowerCase();
    const blocks = (line.message.content ?? []).filter((b) => b.type === 'tool_use');
    tools.set(key, [...(tools.get(key) ?? []), ...blocks]);
  }
  return tools;
}

function messageKeys(file, branch) {
  const keys = [];
  for (const text of readFileSync(file, 'utf8').split(/\r?\n/)) {
    if (!text.includes('"assistant"')) continue;
    const line = parse(text);
    if (line?.type === 'assistant' && line.gitBranch === branch && line.message?.usage != null && line.message.model !== '<synthetic>') keys.push(String(line.message.id || line.uuid).toLowerCase());
  }
  return [...new Set(keys)];
}

function threadTurns(file, { branch, window }) {
  const keys = messageKeys(file, branch);
  const tools = toolsByMessage(file, branch);
  const responses = readResponses(file, { branch });
  if (keys.length !== responses.length) throw new Error(`${file}: ${keys.length} claves para ${responses.length} respuestas`);
  return responses
    .map((response, index) => ({ ...response, time: firstTime(response.times), tools: tools.get(keys[index]) ?? [] }))
    .filter((turn) => turn.time >= window.from && turn.time < window.to)
    .sort((a, b) => a.time - b.time);
}

function agentSpans(files) {
  return files.map((file) => {
    const times = readFileSync(file, 'utf8').split(/\r?\n/).map((t) => Date.parse(parse(t)?.timestamp)).filter(Number.isFinite);
    return times.length === 0 ? null : { from: Math.min(...times), to: Math.max(...times) };
  }).filter(Boolean);
}

const dispatches = (turns) => turns.flatMap((t) => t.tools.filter((b) => b.name === 'Agent').map(() => t.time));

function spanOf(time, free) {
  const index = free.findIndex((s) => s.from >= time - 1000 && s.from <= time + DISPATCH_LAG_MS);
  return index === -1 ? { from: time, to: time } : free.splice(index, 1)[0];
}

function rounds(turns, spans) {
  const free = [...spans].sort((a, b) => a.from - b.from);
  const result = [];
  for (const time of dispatches(turns)) {
    const span = spanOf(time, free);
    const open = result.at(-1);
    if (open !== undefined && time < open.firstBack) open.back = Math.max(open.back, span.to);
    else result.push({ from: time, firstBack: span.to, back: span.to });
  }
  return result;
}

const touchesRepoFile = (block, folder) => EDIT_TOOLS.has(block.name) && !/[\\/]\.temp[\\/]/.test(block.input.file_path ?? '') && !String(block.input.file_path ?? '').includes(folder);
const runsFix = (block) => SHELL_TOOLS.has(block.name) && FIX_COMMAND.test(String(block.input.command ?? ''));
const writesRecord = (block) =>
  (EDIT_TOOLS.has(block.name) && RECORD_TARGET.test(String(block.input.file_path ?? ''))) ||
  (SHELL_TOOLS.has(block.name) && RECORD_TARGET.test(String(block.input.command ?? '')) && SHELL_WRITE.test(String(block.input.command ?? '')));

function afterReturn(turn, { folder, last }) {
  if (last && turn.tools.some(writesRecord)) return 'registro';
  return turn.tools.some((b) => touchesRepoFile(b, folder) || runsFix(b)) ? 'fix' : 'plegado';
}

function sliceOf(turn, { rounds: list, folder }) {
  const index = list.findLastIndex((r) => turn.time >= r.from);
  if (index === -1) return 'gate';
  const round = list[index];
  if (index > 0 && turn.time < round.back) return 're-revisión';
  if (turn.time < round.back) return 'espera';
  const kind = afterReturn(turn, { folder, last: index === list.length - 1 });
  return index > 0 && kind !== 'registro' ? 're-revisión' : kind;
}

const contextOf = (usage) => usage.input + usage.cacheWrite5m + usage.cacheWrite1h + usage.cacheRead;

function categoryUsd(turn, prices) {
  const zero = Object.fromEntries(CATEGORIES.map((c) => [c, 0]));
  return Object.fromEntries(CATEGORIES.map((c) => [c, costOfModel({ ...zero, [c]: turn.usage[c] }, turn.model, prices) ?? 0]));
}

function pausesOf(turns, prices) {
  return turns.slice(1).flatMap((turn, index) => {
    const gap = turn.time - turns[index].time;
    if (gap <= PAUSE_MS) return [];
    const usd = categoryUsd(turn, prices);
    return [{ minutes: Math.round(gap / 60000), write: turn.usage.cacheWrite5m + turn.usage.cacheWrite1h, usd: usd.cacheWrite5m + usd.cacheWrite1h, slice: turn.slice }];
  });
}

function reference(files, { branch, window, prices }) {
  const responses = files.flatMap((file) => readResponses(file, { branch })).filter((r) => {
    const time = firstTime(r.times);
    return time >= window.from && time < window.to;
  });
  return { tokens: responses.reduce((s, r) => s + tokenSum(r.usage), 0), usd: responses.reduce((s, r) => s + (costOfModel(r.usage, r.model, prices) ?? 0), 0) };
}

function measureFeature(id, prices) {
  const feature = sampleFeature(id);
  const folders = transcriptFolders(feature.worktree, defaultProjectsRoots());
  const window = reviewWindow(readSession(folders, { branch: feature.branch }).timelines, branchCommits(feature.branch));
  const files = jsonlFiles(folders);
  const turns = files.threads.flatMap((file) => threadTurns(file, { branch: feature.branch, window })).sort((a, b) => a.time - b.time);
  const list = rounds(turns, agentSpans(files.agents));
  for (const turn of turns) Object.assign(turn, { slice: sliceOf(turn, { rounds: list, folder: feature.folder }), usd: categoryUsd(turn, prices) });
  const opening = files.threads.flatMap((file) => threadTurns(file, { branch: feature.branch, window: { from: window.implementation, to: Infinity } }))[0];
  const fresh = opening === undefined ? null : contextOf(opening.usage);
  const start = files.threads.flatMap((file) => threadTurns(file, { branch: feature.branch, window: { from: -Infinity, to: Infinity } })).sort((a, b) => a.time - b.time)[0];
  return { feature, turns, fresh, first: contextOf(start.usage), rounds: list.length, pauses: pausesOf(turns, prices), reference: reference(files.threads, { branch: feature.branch, window, prices }) };
}

const priceOf = (category, model, prices) => (costOfModel({ ...Object.fromEntries(CATEGORIES.map((c) => [c, 0])), [category]: 1e6 }, model, prices) ?? 0) / 1e6;

function freshStartSaving(m, base, prices) {
  const model = m.turns[0].model;
  const opening = contextOf(m.turns[0].usage);
  const read = priceOf('cacheRead', model, prices) * m.turns.length;
  const write = priceOf('cacheWrite1h', model, prices);
  return { net: read * Math.max(0, opening - base) - write * base, breakEven: (read * opening) / (read + write) };
}

function phasesReference() {
  const path = join(CHANGES, '20261203-142716-feature-0383-spec-plan-size-and-cost', 'out', 'phases.md');
  const rows = readFileSync(path, 'utf8').split(/\r?\n/).map((line) => line.split('|').map((cell) => cell.trim()));
  const review = (cells) => /^([\d,]+) \/ [\d,]+ · ([\d,]+) \//.exec(cells[5] ?? '');
  return new Map(rows.filter((cells) => SAMPLE.includes(cells[1]) && review(cells)).map((cells) => [cells[1], { tokens: review(cells)[1], usd: review(cells)[2] }]));
}

const turnUsd = (turn) => CATEGORIES.reduce((s, c) => s + turn.usd[c], 0);
const sliceTurns = (m, slice) => m.turns.filter((t) => t.slice === slice);
const sliceUsd = (m, slice) => sliceTurns(m, slice).reduce((s, t) => s + turnUsd(t), 0);

function checks(m, published) {
  const tokens = m.turns.reduce((s, t) => s + tokenSum(t.usage), 0);
  const total = m.turns.reduce((s, t) => s + turnUsd(t), 0);
  const errors = [];
  if (tokens !== m.reference.tokens || Math.abs(total - m.reference.usd) > 1e-6) errors.push(`${m.feature.id}: tramos ${tokens} tokens / ${total.toFixed(4)} $ ≠ revisión ${m.reference.tokens} / ${m.reference.usd.toFixed(4)} $`);
  const row = published.get(m.feature.id);
  const mine = { tokens: num(m.reference.tokens / 1e6, 1), usd: usd(m.reference.usd) };
  if (row?.tokens !== mine.tokens || row?.usd !== mine.usd) errors.push(`${m.feature.id}: revisión ${mine.tokens} M / ${mine.usd} $ ≠ out/phases.md de la 0383 ${row?.tokens} M / ${row?.usd} $`);
  return errors;
}

function median(values) {
  const sorted = [...values].sort((a, b) => a - b);
  if (sorted.length === 0) return null;
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

const num = (n, digits = 0) => (n === null ? '—' : n.toLocaleString('es-ES', { minimumFractionDigits: digits, maximumFractionDigits: digits }));
const usd = (n) => num(n, 2);
const ktok = (n) => (n === null ? '—' : `${num(n / 1000)} k`);
const pct = (part, whole) => (whole ? `${Math.round((part / whole) * 100)} %` : '—');
const table = (head, rows) => [`| ${head.join(' | ')} |`, `| ${head.map(() => '---').join(' | ')} |`, ...rows.map((r) => `| ${r.join(' | ')} |`)].join('\n');

function featureTable(results) {
  const head = ['Feature', 'Rondas', ...SLICES.map((s) => `${s}: turnos · $`), 'Revisión del hilo $', 'Revisión del hilo (M tokens)'];
  const rows = results.map((m) => [m.feature.id, m.rounds, ...SLICES.map((s) => `${sliceTurns(m, s).length} · ${usd(sliceUsd(m, s))}`), usd(m.reference.usd), num(m.reference.tokens / 1e6, 1)]);
  return table(head, rows);
}

function summaryTable(results) {
  const total = results.reduce((s, m) => s + m.reference.usd, 0);
  const rows = SLICES.map((slice) => {
    const contexts = results.flatMap((m) => sliceTurns(m, slice).map((t) => contextOf(t.usage)));
    const sum = results.reduce((s, m) => s + sliceUsd(m, slice), 0);
    return [slice, num(median(results.map((m) => sliceTurns(m, slice).length)), 1), ktok(median(contexts)), ktok(contexts.length ? Math.max(...contexts) : null), usd(median(results.map((m) => sliceUsd(m, slice)))), usd(sum), pct(sum, total)];
  });
  const totals = ['**Total**', num(median(results.map((m) => m.turns.length)), 1), ktok(median(results.flatMap((m) => m.turns.map((t) => contextOf(t.usage))))), '—', usd(median(results.map((m) => m.reference.usd))), usd(total), '100 %'];
  return table(['Tramo', 'Turnos, mediana', 'Contexto por turno, mediana', 'Contexto, máximo', '$, mediana', '$, suma de las 10', '% del $'], [...rows, totals]);
}

function categoryTable(results, prices) {
  const rows = SLICES.map((slice) => {
    const turns = results.flatMap((m) => sliceTurns(m, slice));
    const sums = CATEGORIES.map((c) => turns.reduce((s, t) => s + t.usd[c], 0));
    const whole = sums.reduce((a, b) => a + b, 0);
    return [slice, ...CATEGORIES.map((c, i) => `${usd(sums[i])} (${pct(sums[i], whole)})`), usd(whole)];
  });
  const sonnet = results.map((m) => m.turns.reduce((s, t) => s + (costOfModel(t.usage, 'claude-sonnet-5-5', prices) ?? 0), 0));
  const models = [...new Set(results.flatMap((m) => m.turns.map((t) => t.model)))].join(', ');
  const saving = median(results.map((m, i) => m.reference.usd - sonnet[i]));
  return `${table(['Tramo', ...CATEGORIES.map((c) => `${c} $`), 'Total $'], rows)}\n\nModelos del hilo en la revisión: ${models}. Con los mismos tokens al precio de claude-sonnet-5-5, la revisión del hilo bajaría una mediana de ${usd(saving)} $ por feature.`;
}

function pauseTable(results) {
  const rows = results.flatMap((m) => m.pauses.map((p) => [m.feature.id, p.minutes, p.slice, ktok(p.write), usd(p.usd)]));
  const sums = results.map((m) => m.pauses.reduce((s, p) => s + p.usd, 0));
  return `${table(['Feature', 'Minutos', 'Tramo de la respuesta siguiente', 'Escritura de caché siguiente', '$ de esa escritura'], rows)}\n\nPausas por feature, mediana: ${num(median(results.map((m) => m.pauses.length)), 1)} · $ de reescritura por feature, mediana: ${usd(median(sums))} · suma: ${usd(sums.reduce((a, b) => a + b, 0))}`;
}

function savingTable(results, prices) {
  const rows = results.map((m) => {
    const high = freshStartSaving(m, m.fresh, prices);
    const low = freshStartSaving(m, m.first, prices);
    return { m, high, low, cells: [m.feature.id, m.turns.length, ktok(contextOf(m.turns[0].usage)), ktok(m.fresh), usd(high.net), ktok(m.first), usd(low.net), ktok(low.breakEven)] };
  });
  const head = ['Feature', 'Turnos', 'Contexto al abrir la revisión', 'Arranque = apertura de la implementación', 'Ahorro neto $', 'Arranque = primer turno de la rama', 'Ahorro neto $', 'Arranque con el que empata'];
  const summary = `Ahorro neto por feature, mediana: ${usd(median(rows.map((r) => r.high.net)))} $ arrancando con el contexto de la apertura de la implementación; ${usd(median(rows.map((r) => r.low.net)))} $ arrancando con el del primer turno de la rama (cota optimista: sin spec, plan ni paquete). Empata con un arranque de ${ktok(median(rows.map((r) => r.low.breakEven)))} de mediana.`;
  return `${table(head, rows.map((r) => r.cells))}\n\n${summary}`;
}

const toolLabel = (turn) => (turn.tools.length === 0 ? 'sin herramienta' : [...new Set(turn.tools.map((b) => b.name))].sort().join('+'));

const isWatch = (turn) => turn.tools.some((b) => SHELL_TOOLS.has(b.name) && WATCH_COMMAND.test(String(b.input.command ?? '')));
const isBare = (turn) => turn.tools.length === 0;
const isBriefPrep = (turn) => turn.tools.some((b) => b.name !== 'Agent' && BRIEF_PREP.test(String(b.input.command ?? b.input.file_path ?? '')));
const kindCell = (turns, test) => `${turns.filter(test).length} · ${usd(turns.filter(test).reduce((s, t) => s + turnUsd(t), 0))}`;

function toolTable(results) {
  const rows = SLICES.map((slice) => {
    const turns = results.flatMap((m) => sliceTurns(m, slice));
    const counts = new Map();
    for (const turn of turns) counts.set(toolLabel(turn), (counts.get(toolLabel(turn)) ?? 0) + 1);
    const top = [...counts].sort((a, b) => b[1] - a[1]).slice(0, 5).map(([name, n]) => `${name} ${n}`);
    return [slice, turns.length, kindCell(turns, isBriefPrep), kindCell(turns, isWatch), kindCell(turns, isBare), top.join(' · ')];
  });
  return table(['Tramo', 'Turnos de las 10', 'Preparar encargos: turnos · $', 'Vigilancia: turnos · $', 'Sin herramienta: turnos · $', 'Herramientas de cada turno (las cinco más frecuentes)'], rows);
}

function watchSummary(results) {
  const per = (test) => results.map((m) => m.turns.filter(test).reduce((s, t) => s + turnUsd(t), 0));
  const counts = (test) => results.map((m) => m.turns.filter(test).length);
  return `Por feature, medianas: preparar encargos ${num(median(counts(isBriefPrep)), 1)} turnos y ${usd(median(per(isBriefPrep)))} $; vigilancia ${num(median(counts(isWatch)), 1)} turnos y ${usd(median(per(isWatch)))} $; sin herramienta ${num(median(counts(isBare)), 1)} turnos y ${usd(median(per(isBare)))} $. $ medio por turno de revisión: ${usd(median(results.map((m) => m.reference.usd / m.turns.length)))} (mediana de las 10).`;
}

function baseTable(results) {
  const rows = results.map((m) => [m.feature.id, ktok(m.first), ktok(m.fresh), ktok(contextOf(m.turns[0].usage)), ktok(median(m.turns.map((t) => contextOf(t.usage))))]);
  return table(['Feature', 'Primer turno de la rama', 'Apertura de la implementación', 'Apertura de la revisión', 'Mediana de la revisión'], rows);
}

function render(results, prices) {
  const command = 'node .docs/sdd/changes/20261203-192853-feature-0398-review-cost-spike/review.mjs';
  return [
    `# Tramos de la revisión del hilo — salida de \`${command}\``,
    '', '## Por feature', '', featureTable(results),
    '', '## Resumen por tramo (contexto = entrada + escritura + lectura de caché de cada turno)', '', summaryTable(results),
    '', '## Dólares por categoría y tramo (suma de las 10)', '', categoryTable(results, prices),
    '', '## Qué hace cada turno, por tramo (vigilancia: lanza o para un vigilante de silencio; sin herramienta: el hilo despierta y solo escribe texto)', '', toolTable(results), '', watchSummary(results),
    '', '## Contexto por turno a lo largo de la rama', '', baseTable(results),
    '', '## Pausas de más de 5 minutos', '', pauseTable(results),
    '', '## Revisión en una sesión nueva (cada turno deja de releer lo que sobra; la sesión nueva escribe su arranque una vez a 1 h)', '', savingTable(results, prices), '',
  ].join('\n');
}

function main() {
  const prices = readPrices(REPO);
  const results = SAMPLE.map((id) => measureFeature(id, prices));
  const published = phasesReference();
  const errors = results.flatMap((m) => checks(m, published));
  mkdirSync(join(HERE, 'out'), { recursive: true });
  writeFileSync(join(HERE, 'out', 'review.md'), render(results, prices));
  console.log(`features: ${results.length} · tramos = revisión: ${errors.length ? 'no' : 'sí'}`);
  if (errors.length === 0) return;
  console.error(errors.join('\n'));
  process.exit(1);
}

main();
