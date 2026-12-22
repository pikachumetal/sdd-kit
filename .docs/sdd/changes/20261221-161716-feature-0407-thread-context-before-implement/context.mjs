import { readFileSync, readdirSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { readSession } from '../../../../cli/src/session/session.ts';
import { kitEvents, phaseStarts } from '../../../../cli/src/session/phases.ts';
import { defaultProjectsRoots, transcriptFolders, compactionTimes } from '../../../../cli/src/session/transcripts.ts';
import { readPrices } from '../../../../cli/src/session/cost.ts';

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = resolve(HERE, '../../../..');
const CHANGES = join(HERE, '..');
const WORKTREES = 'D:/code/.worktrees/sdd-kit';
const SAMPLE = { '0411': 'lite', '0416': 'lite', '0405': 'full', '0420': 'full', '0436': 'patch', '0442': 'patch', '0441': 'spike' };
const LANES = ['lite', 'full', 'patch', 'spike'];
const CANDIDATE_MIN_TOKENS = 2000;
const SQUARE_TOLERANCE = 0.01;
const COVERAGE = 0.9;
const ENTERING_ATTACHMENTS = new Set([
  'hook_additional_context', 'environment', 'model', 'language', 'deferred_tools_delta', 'agent_listing_delta',
  'mcp_instructions_delta', 'skill_listing', 'auto_mode', 'instructions', 'session_context', 'date', 'credential_org',
  'remote_session_change', 'nested_memory', 'silent_turn_reminder', 'queued_command', 'todo_reminder', 'plan_mode',
  'critical_system_reminder', 'edited_text_file', 'diagnostics', 'task_status', 'invoked_skills',
]);
const SHELL_TOOLS = new Set(['Bash', 'PowerShell']);
const SHELL_PREFIX = /^(?:(?:cd\s+\S+|\$?\w+=\S+)\s*(?:&&|;|\n)?\s*)+/;
const SKILL_BASE = /^Base directory for this skill: (.+)[\\/]skills[\\/]([^\\/\s]+)/;
const HEADING = /^#{1,6} /;
const LINE_NUMBER = /^\s*\d+\t/;

const git = (...args) => execFileSync('git', ['-C', REPO, ...args], { encoding: 'utf8', maxBuffer: 1 << 26 }).trim().split('\n').filter(Boolean);

function sampleOf(id) {
  const folder = readdirSync(CHANGES).find((name) => new RegExp(`-(feature|patch)-${id}-`).test(name));
  const [, kind, slug] = /-(feature|patch)-(.+)$/.exec(folder.replace(/^\d{8}-\d{6}/, ''));
  return { id, lane: SAMPLE[id], folder, branch: `${kind}/${slug}`, worktree: `${WORKTREES}/${kind}-${slug}` };
}

function branchCommits(branch) {
  const merge = git('log', '--merges', '--format=%P %s', 'develop').find((line) => line.endsWith(`merge: ${branch} en develop`));
  if (merge === undefined) {
    process.stderr.write(`commits: ${branch} sin merge en develop; el inicio de la implementación sale solo de las skills y las tasks\n`);
    return [];
  }
  const [first, second] = merge.split(' ');
  const times = git('log', '--first-parent', '--no-merges', '--reverse', '--format=%ct', `${first}..${second}`);
  return times.map((t, index) => ({ time: Number(t) * 1000, closing: index === times.length - 1 }));
}

function threadFiles(feature) {
  const folders = transcriptFolders(feature.worktree, defaultProjectsRoots());
  return { folders, files: folders.flatMap((f) => readdirSync(f).filter((n) => n.endsWith('.jsonl')).map((n) => join(f, n))) };
}

function parseLines(text) {
  return text.split('\n').filter(Boolean).flatMap((raw) => {
    try {
      return [JSON.parse(raw)];
    } catch {
      return [];
    }
  });
}

function threadLines(files, branch) {
  const seen = new Set();
  const lines = files.flatMap((file) => parseLines(readFileSync(file, 'utf8')))
    .filter((line) => line.timestamp && !line.isSidechain && (line.gitBranch === undefined || line.gitBranch === branch))
    .filter((line) => !line.uuid || (!seen.has(line.uuid) && seen.add(line.uuid)));
  const sorted = lines.map((line, order) => ({ line, order, time: Date.parse(line.timestamp) }))
    .sort((a, b) => a.time - b.time || a.order - b.order);
  const thread = sorted.find(({ line }) => isResponse(line))?.line.sessionId;
  return sorted.filter(({ line }) => line.sessionId === undefined || line.sessionId === thread);
}

const contextOf = (usage) => (usage.input_tokens ?? 0) + (usage.cache_creation_input_tokens ?? 0) + (usage.cache_read_input_tokens ?? 0);
const isResponse = (line) => line.type === 'assistant' && line.message?.usage && line.message.model !== '<synthetic>';

function textOf(content) {
  if (typeof content === 'string') return content;
  if (!Array.isArray(content)) return '';
  return content.map((part) => (part.type === 'text' ? part.text : '')).join('\n');
}

function relativePath(path, worktree) {
  const normal = String(path ?? '').replace(/\\/g, '/');
  const root = worktree.toLowerCase() + '/';
  const relative = normal.toLowerCase().startsWith(root) ? normal.slice(root.length) : normal;
  const own = worktree.split('/').at(-1).replace(/^(feature|patch)-/, '');
  return relative.replace(/^\.docs\/sdd\/changes\/([^/]+)\//, (_, folder) => (folder.endsWith(own) ? 'changes/<propia>/' : 'changes/<otra>/'));
}

function shellKey(command) {
  const body = command.trim().replace(SHELL_PREFIX, '');
  const sdd = /\bsdd(?:\.js)?["']?\s+([a-z][a-z-]*)(?:\s+([a-z][a-z-]*))?/.exec(body);
  if (sdd) return `sdd ${sdd[1]}${sdd[2] ? ` ${sdd[2]}` : ''}`;
  const moon = /\bmoon\s+(run|ci)\s+([\w:-]+)/.exec(body);
  if (moon) return `moon ${moon[1]} ${moon[2]}`;
  const gitSub = /\bgit\s+(?:-C\s+\S+\s+)?([a-z-]+)/.exec(body);
  if (gitSub) return `git ${gitSub[1]}`;
  const node = /\bnode\s+(?:-e|--eval)\b|\bnode\s+["']?[^\s"']*?([\w.-]+\.m?[jt]s)/.exec(body);
  if (node) return node[1] ? `node ${node[1]}` : 'node -e';
  return /^[A-Za-z][\w-]*(?=$|[\s(|;&])/.exec(body)?.[0] ?? 'shell (otro)';
}

function toolKey(call, worktree) {
  const input = call.input ?? {};
  if (SHELL_TOOLS.has(call.name)) return { key: `${call.name}: ${shellKey(String(input.command ?? ''))}`, kind: 'salida de orden' };
  if (call.name === 'Read') {
    const scope = input.offset !== undefined || input.limit !== undefined ? 'parcial' : 'entero';
    return { key: `Read ${relativePath(input.file_path, worktree)} (${scope})`, kind: 'fichero leído', whole: scope === 'entero' };
  }
  if (call.name === 'Grep' || call.name === 'Glob') return { key: call.name, kind: 'salida de orden' };
  if (call.name === 'Skill') return { key: `skill ${String(input.skill ?? '').replace(/^[\w-]+:/, '')}`, kind: 'skill' };
  if (call.name === 'Agent') return { key: `Agent ${input.subagent_type ?? 'general-purpose'}`, kind: 'resultado de subagente' };
  if (call.name === 'Write' || call.name === 'Edit') return { key: `escrito ${call.name} ${relativePath(input.file_path, worktree)}`, kind: 'escrito por el hilo' };
  return { key: call.name, kind: 'salida de orden' };
}

function outputBlocks(line, worktree) {
  return (line.message.content ?? []).flatMap((block) => {
    if (block.type === 'text') return [{ key: 'escrito texto', kind: 'escrito por el hilo', chars: block.text.length }];
    if (block.type === 'thinking') return [{ key: 'escrito razonamiento', kind: 'escrito por el hilo', chars: (block.thinking ?? '').length }];
    if (block.type !== 'tool_use') return [];
    const written = block.name === 'Write' || block.name === 'Edit';
    const key = written ? toolKey(block, worktree).key : 'escrito llamada';
    return [{ key, kind: 'escrito por el hilo', chars: JSON.stringify(block.input ?? {}).length }];
  });
}

function skillBlock(text) {
  const match = SKILL_BASE.exec(text);
  if (!match) return null;
  const source = /[\\/]dist$/.test(match[1]) ? 'dist' : 'caché';
  return { key: `skill ${match[2]}`, kind: 'skill', chars: text.length, text, source, whole: true };
}

function toolResultBlocks(content, calls, worktree) {
  return content.filter((part) => part.type === 'tool_result').map((part) => {
    const call = calls.get(part.tool_use_id) ?? { name: 'desconocida', input: {} };
    const text = textOf(part.content);
    const piece = { ...toolKey(call, worktree), chars: text.length, text, calledAt: call.time };
    return call.name === 'Skill' ? { ...piece, launch: true } : piece;
  });
}

function userBlocks(line, calls, worktree) {
  const content = line.message?.content;
  if (Array.isArray(content) && content.some((part) => part.type === 'tool_result')) return toolResultBlocks(content, calls, worktree);
  const text = textOf(content);
  if (text.length === 0) return [];
  if (line.isMeta) return [skillBlock(text) ?? { key: 'arnés reminder', kind: 'arnés', chars: text.length }];
  return [{ key: 'arnés usuario', kind: 'arnés', chars: text.length }];
}

function inputBlocks(entry, calls, worktree) {
  const { line } = entry;
  if (line.type === 'user') return userBlocks(line, calls, worktree);
  if (line.type === 'attachment' && ENTERING_ATTACHMENTS.has(line.attachment?.type))
    return [{ key: `arnés ${line.attachment.type}`, kind: 'arnés', chars: JSON.stringify(line.attachment).length }];
  return [];
}

function recordCalls(line, calls, time) {
  for (const block of line.message.content ?? []) if (block.type === 'tool_use') calls.set(block.id, { ...block, time });
}

function addResponse(responses, entry, { pending, worktree }) {
  const { line } = entry;
  const last = responses.at(-1);
  if (last?.id === line.message.id) {
    last.output.push(...outputBlocks(line, worktree));
    return;
  }
  const blocks = [...(last?.output ?? []), ...pending.splice(0)];
  responses.push({ id: line.message.id, time: entry.time, model: line.message.model, context: contextOf(line.message.usage), blocks, output: outputBlocks(line, worktree) });
}

function responsesOf(entries, worktree) {
  const responses = [];
  const calls = new Map();
  const pending = [];
  for (const entry of entries) {
    if (!isResponse(entry.line)) {
      pending.push(...inputBlocks(entry, calls, worktree));
      continue;
    }
    recordCalls(entry.line, calls, entry.time);
    addResponse(responses, entry, { pending, worktree });
  }
  return responses;
}

function apportion(response, previous) {
  const growth = response.context - previous.context;
  const chars = response.blocks.reduce((sum, block) => sum + block.chars, 0);
  if (growth <= 0 || chars === 0) return { pieces: [], adjustment: growth, unassigned: growth !== 0 || chars > 0 };
  const minutesOf = (block) => (block.calledAt === undefined || block.launch || block.kind === 'skill' ? 0 : (response.time - block.calledAt) / 60000);
  const pieces = response.blocks.filter((block) => block.chars > 0)
    .map((block) => ({ ...block, tokens: (growth * block.chars) / chars, minutes: minutesOf(block), enteredAt: response.time }));
  return { pieces, adjustment: 0 };
}

function compactionsOf(files) {
  return files.flatMap((file) => compactionTimes(readFileSync(file, 'utf8'))).sort((a, b) => a - b);
}

function windowOf(responses, { implementation, compactions }) {
  const from = responses[0]?.time ?? Infinity;
  const to = implementation ?? Infinity;
  const compactedAt = compactions.find((time) => time > from && time < to) ?? null;
  return { from, to: compactedAt ?? to, compactedAt };
}

function piecesOf(responses, window) {
  const inside = responses.filter((r) => r.time >= window.from && r.time < window.to);
  const result = { pieces: [], adjustment: 0, unassigned: 0, first: inside[0]?.context ?? 0, last: inside.at(-1)?.context ?? 0, count: inside.length };
  for (let index = 1; index < inside.length; index++) {
    const { pieces, adjustment, unassigned } = apportion(inside[index], inside[index - 1]);
    result.pieces.push(...pieces);
    result.adjustment += adjustment;
    if (unassigned) result.unassigned++;
  }
  return result;
}

const priceOf = (prices, model, category) => (prices[model]?.[category] ?? prices['claude-opus-5-5'][category]) / 1e6;

function rereadCost(piece, { responses, prices, limits }) {
  const until = Math.min(limits.end, limits.compactions.find((time) => time > piece.enteredAt) ?? Infinity);
  const later = responses.filter((r) => r.time > piece.enteredAt && r.time < until);
  const readsTo = (cut) => later.filter((r) => r.time < cut).reduce((sum, r) => sum + priceOf(prices, r.model, 'cacheRead'), 0);
  const write = piece.tokens * priceOf(prices, later[0]?.model ?? 'claude-opus-5-5', 'cacheWrite1h');
  return { rereads: later.length, toClose: piece.tokens * readsTo(Infinity) + write, toReview: piece.tokens * readsTo(limits.closing) + write };
}

function capabilityIndex() {
  const out = execFileSync('node', [join(REPO, 'dist/cli/bin/sdd.js'), 'capability', 'index', '--path', join(REPO, '.docs/sdd')], { encoding: 'utf8' });
  return new Map(out.split('\n').map((line) => [/^- `([^`]+)`/.exec(line)?.[1], line]).filter(([name]) => name));
}

function indexTokens(piece, capabilities) {
  if (!piece.whole || piece.text === undefined || piece.tokens <= CANDIDATE_MIN_TOKENS) return null;
  const lines = piece.text.split('\n').map((line) => line.replace(LINE_NUMBER, ''));
  if (!lines.some((line) => HEADING.test(line))) return null;
  const capability = /capabilities\/([\w-]+)\.md/.exec(piece.key)?.[1];
  const indexLines = capability ? [capabilities.get(capability) ?? ''] : lines.filter((line) => HEADING.test(line) || (piece.kind === 'skill' && line.includes('references/')));
  const indexChars = indexLines.reduce((sum, line) => sum + line.length + 1, 0);
  return (indexChars * piece.tokens) / piece.chars;
}

function measureFeature(id, { prices, capabilities }) {
  const feature = sampleOf(id);
  const { folders, files } = threadFiles(feature);
  const commits = branchCommits(feature.branch);
  const starts = phaseStarts(kitEvents(readSession(folders, { branch: feature.branch }).timelines, commits));
  const entries = threadLines(files, feature.branch);
  const responses = responsesOf(entries, feature.worktree);
  const synthetic = entries.filter(({ line }) => line.type === 'assistant' && line.message?.model === '<synthetic>').length;
  const compactions = compactionsOf(files);
  const window = windowOf(responses, { implementation: starts.implementacion, compactions });
  const measured = piecesOf(responses, window);
  const limits = { end: Infinity, closing: starts.cierre ?? Infinity, compactions };
  const pieces = measured.pieces.map((piece) => {
    const cost = rereadCost(piece, { responses, prices, limits });
    const index = indexTokens(piece, capabilities);
    return { ...piece, ...cost, index, saving: index === null ? 0 : ((piece.tokens - index) * cost.toClose) / piece.tokens, text: undefined };
  });
  return { feature, window, measured, pieces, synthetic, responsesToClose: responses.filter((r) => r.time >= window.from).length };
}

function squareOf(m) {
  const pieces = m.pieces.reduce((sum, p) => sum + p.tokens, 0);
  const expected = m.measured.last - m.measured.first;
  const difference = pieces + m.measured.adjustment - expected;
  return { pieces, expected, difference, ok: Math.abs(difference) <= Math.abs(expected) * SQUARE_TOLERANCE };
}

function median(values) {
  const sorted = values.filter((v) => Number.isFinite(v)).sort((a, b) => a - b);
  if (sorted.length === 0) return null;
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}

function groupBy(items, keyOf) {
  const groups = new Map();
  for (const item of items) {
    const key = keyOf(item);
    groups.set(key, [...(groups.get(key) ?? []), item]);
  }
  return groups;
}

function summed(pieces) {
  return [...groupBy(pieces, (p) => p.key)].map(([key, list]) => ({
    key, kind: list[0].kind, source: [...new Set(list.map((p) => p.source).filter(Boolean))].join(', '), times: list.filter((p) => !p.launch).length || list.length,
    tokens: list.reduce((s, p) => s + p.tokens, 0), minutes: list.reduce((s, p) => s + p.minutes, 0),
    toClose: list.reduce((s, p) => s + p.toClose, 0), toReview: list.reduce((s, p) => s + p.toReview, 0),
    index: list.some((p) => p.index !== null) ? list.reduce((s, p) => s + (p.index ?? p.tokens), 0) : null,
    saving: list.reduce((s, p) => s + p.saving, 0), rereads: median(list.map((p) => p.rereads)),
  })).sort((a, b) => b.tokens - a.tokens);
}

const k = (n) => (n === null ? '—' : (n / 1000).toLocaleString('es-ES', { maximumFractionDigits: 1 }));
const usd = (n) => (n === null ? '—' : n.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
const min = (n) => n.toLocaleString('es-ES', { maximumFractionDigits: 1 });
const mark = (m) => (m.window.compactedAt === null ? '' : ' †');

function featureTable(results) {
  const rows = results.map((m) => {
    const square = squareOf(m);
    const cost = m.pieces.reduce((s, p) => s + p.toClose, 0);
    const candidates = m.pieces.filter((p) => p.index !== null);
    const candidateTokens = candidates.reduce((s, p) => s + p.tokens, 0);
    const saving = candidates.reduce((s, p) => s + p.saving, 0);
    return `| ${m.feature.id}${mark(m)} | ${m.feature.lane} | ${k(m.measured.first)} | ${k(m.measured.last)} | ${m.measured.count} | ${m.responsesToClose} | ${usd(cost)} | ${k(candidateTokens)} | ${usd(saving)} | ${square.ok ? 'sí' : `no (${k(square.difference)})`} · ajuste ${k(m.measured.adjustment)} |`;
  });
  return ['| Feature | Carril | Primer turno (k) | Apertura de la implementación (k) | Respuestas en la ventana | Respuestas hasta el cierre | $ de lo que entra, hasta el cierre | Candidatas (k) | Ahorro de las candidatas ($, cota alta) | Cuadre |', '| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |', ...rows].join('\n');
}

function piecesTable(m) {
  const rows = summed(m.pieces).filter((p) => p.tokens >= 500).map((p) =>
    `| ${p.key.replace(/\|/g, '\\|')} | ${p.kind} | ${p.source || '—'} | ${p.times} | ${k(p.tokens)} | ${min(p.minutes)} | ${usd(p.toClose)} | ${usd(p.toReview)} |`);
  const header = `### ${m.feature.id}${mark(m)} (${m.feature.lane}) — piezas de 0,5 k o más`;
  return [header, '', '| Pieza | Clase | Origen de la skill | Veces | Tokens (k) | Min | $ hasta el cierre | $ hasta la revisión |', '| --- | --- | --- | --- | --- | --- | --- | --- |', ...rows].join('\n');
}

function classTable(results) {
  const kinds = [...new Set(results.flatMap((m) => m.pieces.map((p) => p.kind)))];
  const sumOf = (m, kind, field) => m.pieces.filter((p) => p.kind === kind).reduce((s, p) => s + p[field], 0);
  const rows = kinds.map((kind) => {
    const byLane = LANES.map((lane) => k(median(results.filter((m) => m.feature.lane === lane).map((m) => sumOf(m, kind, 'tokens')))));
    const n = results.filter((m) => m.pieces.some((p) => p.kind === kind)).length;
    return `| ${kind} | ${byLane.join(' | ')} | ${k(median(results.map((m) => sumOf(m, kind, 'tokens'))))} | ${n} | ${usd(median(results.map((m) => sumOf(m, kind, 'toClose'))))} |`;
  });
  return ['| Clase | lite | full | patch | spike | mediana (k) | n | $/feature hasta el cierre (mediana) |', '| --- | --- | --- | --- | --- | --- | --- | --- |', ...rows].join('\n');
}

function aggregate(results) {
  const perFeature = results.flatMap((m) => summed(m.pieces).map((p) => ({ ...p, feature: m.feature.id })));
  return [...groupBy(perFeature, (p) => p.key)].map(([key, list]) => ({
    key, kind: list[0].kind, n: list.length, total: list.reduce((s, p) => s + p.tokens, 0),
    tokens: median(list.map((p) => p.tokens)), toClose: median(list.map((p) => p.toClose)),
    index: median(list.filter((p) => p.index !== null).map((p) => p.index)), saving: median(list.filter((p) => p.index !== null).map((p) => p.saving)),
    rereads: median(list.filter((p) => p.index !== null).map((p) => p.rereads)), candidates: list.filter((p) => p.index !== null).length,
    candidateTokens: median(list.filter((p) => p.index !== null).map((p) => p.tokens)),
  })).sort((a, b) => b.total - a.total);
}

function pieceTable(rows) {
  const total = rows.reduce((s, p) => s + p.total, 0);
  let covered = 0;
  const shown = rows.filter((p) => (covered += p.total) - p.total < total * COVERAGE);
  const rest = rows.slice(shown.length);
  const lines = shown.map((p) => `| ${p.key.replace(/\|/g, '\\|')} | ${p.kind} | ${p.n} | ${k(p.tokens)} | ${usd(p.toClose)} |`);
  lines.push(`| otras (${rest.length}) | — | — | ${k(rest.reduce((s, p) => s + p.total, 0) / Object.keys(SAMPLE).length)} (media) | — |`);
  return ['| Pieza | Clase | n | Tokens/feature (mediana, k) | $/feature (mediana) |', '| --- | --- | --- | --- | --- |', ...lines].join('\n');
}

function candidateTable(rows) {
  const candidates = rows.filter((p) => p.candidates > 0).sort((a, b) => b.saving - a.saving);
  const lines = candidates.map((p) => `| ${p.key.replace(/\|/g, '\\|')} | ${p.candidates} | ${k(p.candidateTokens)} | ${k(p.index)} | ${p.rereads === null ? '—' : min(p.rereads)} | ${usd(p.saving)} |`);
  return ['| Pieza | n | Tokens (k) | Índice (k) | Relecturas (mediana) | Ahorro $/feature (mediana) |', '| --- | --- | --- | --- | --- | --- |', ...lines].join('\n');
}

const CUT_GROUPS = [
  ['documentos de anclaje', /^Read (PRODUCT\.md|ROADMAP\.md|\.docs\/sdd\/steering\/|\.docs\/sdd\/capabilities\/)/],
  ['plantillas', /^Read (dist\/)?skills\/sdd-templates\/templates\//],
  ['artefactos de otras features', /^Read (changes\/<otra>\/|\.docs\/sdd\/field-reports\/)/],
  ['skills cargadas', /^skill /],
  ['ficheros de skills leídos', /^Read (dist\/)?skills\//],
];
const cutGroupOf = (key) => CUT_GROUPS.find(([, pattern]) => pattern.test(key))?.[0] ?? 'otros';

function cutGroupTable(results) {
  const savingOf = (m, group) => m.pieces.filter((p) => p.index !== null && cutGroupOf(p.key) === group).reduce((s, p) => s + p.saving, 0);
  const tokensOf = (m, group) => m.pieces.filter((p) => p.index !== null && cutGroupOf(p.key) === group).reduce((s, p) => s + p.tokens - p.index, 0);
  const rows = [...CUT_GROUPS.map(([name]) => name), 'otros'].map((group) => {
    const perFeature = results.map((m) => `${k(tokensOf(m, group))} · ${usd(savingOf(m, group))}`);
    return `| ${group} | ${perFeature.join(' | ')} | ${k(median(results.map((m) => tokensOf(m, group))))} · ${usd(median(results.map((m) => savingOf(m, group))))} |`;
  });
  const ids = results.map((m) => `${m.feature.id} (${m.feature.lane})`);
  return [`| Grupo | ${ids.join(' | ')} | mediana |`, `| --- |${' --- |'.repeat(ids.length + 1)}`, ...rows].join('\n');
}

function laneOfFolder(folder) {
  if (folder.includes('-patch-')) return 'patch';
  try {
    return /^mode:\s*(\w+)/m.exec(readFileSync(join(CHANGES, folder, 'spec.md'), 'utf8'))?.[1] ?? 'full';
  } catch {
    return null;
  }
}

function estimationTable() {
  const rows = readFileSync(join(REPO, '.docs/sdd/steering/estimation-log.md'), 'utf8').split('\n')
    .filter((line) => /^\| 2026-1[12]-/.test(line)).map((line) => line.split('|').map((cell) => cell.trim()))
    .map((cells) => ({ lane: laneOfFolder(cells[11]), hours: Number(cells[5]), usd: Number(cells[10]) }));
  const lines = LANES.map((lane) => {
    const list = rows.filter((r) => r.lane === lane);
    const hours = list.filter((r) => Number.isFinite(r.hours) && r.hours > 0);
    const costs = list.filter((r) => Number.isFinite(r.usd) && r.usd > 0);
    return `| ${lane} | ${min(median(hours.map((r) => r.hours)))} (n = ${hours.length}) | ${usd(median(costs.map((r) => r.usd)))} (n = ${costs.length}) |`;
  });
  return ['| Carril | Real (h), mediana | Sesión ($), mediana |', '| --- | --- | --- |', ...lines].join('\n');
}

function render(results) {
  const rows = aggregate(results);
  return [
    '# Contexto del hilo antes de implementar', '',
    'Origen: `node .docs/sdd/changes/20261221-161716-feature-0407-thread-context-before-implement/context.mjs`. `†`: compactación dentro de la ventana, medida hasta ella y fuera de las medianas de contexto.', '',
    '## Features', '', featureTable(results), '',
    '## Por clase y carril (tokens, mediana por feature)', '', classTable(results.filter((m) => m.window.compactedAt === null)), '',
    '## Por pieza (90 % de los tokens)', '', pieceTable(rows), '',
    '## Candidatas a leerse por índice', '', candidateTable(rows), '',
    '## Candidatas por grupo de recorte (tokens que no entrarían, k · ahorro $, cota alta)', '', cutGroupTable(results), '',
    '## Coste por carril (`estimation-log.md`, filas de noviembre y diciembre de 2026, carril por el `mode` de su spec)', '', estimationTable(), '',
    '## Piezas por feature', '', ...results.flatMap((m) => [piecesTable(m), '']),
  ].join('\n');
}

function main() {
  const prices = readPrices(REPO);
  const capabilities = capabilityIndex();
  const results = Object.keys(SAMPLE).map((id) => measureFeature(id, { prices, capabilities }));
  mkdirSync(join(HERE, 'out'), { recursive: true });
  writeFileSync(join(HERE, 'out/context.md'), render(results));
  const off = results.filter((m) => !squareOf(m).ok);
  off.forEach((m) => process.stderr.write(`cuadre: ${m.feature.id} difiere en ${Math.round(squareOf(m).difference)} tokens\n`));
  const compacted = results.filter((m) => m.window.compactedAt !== null).length;
  const unassigned = results.reduce((s, m) => s + m.measured.unassigned, 0);
  const synthetic = results.reduce((s, m) => s + m.synthetic, 0);
  if (synthetic > 0) process.stderr.write(`respuestas <synthetic> saltadas: ${synthetic}\n`);
  console.log(`features: ${results.length} · cuadre: ${off.length} diferencias > 1 % · compactadas en la ventana: ${compacted} · respuestas sin reparto: ${unassigned} · <synthetic>: ${synthetic}`);
}

main();
