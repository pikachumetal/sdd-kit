import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { sampleOf } from './orders.mjs';
import { agentRole, gateOf } from '../20261217-080135-feature-0440-time-audit/steps.mjs';
import { defaultProjectsRoots, transcriptFolders } from '../../../../cli/src/session/transcripts.ts';

const OUT = join(dirname(fileURLToPath(import.meta.url)), 'out');
const SHELL_TOOLS = new Set(['Bash', 'PowerShell']);
const NOTIFIED_TOOL = /<tool-use-id>([^<]+)<\/tool-use-id>/g;
const MILLIS_PER_MINUTE = 60000;

const fmt = (value) => value.toLocaleString('es-ES', { maximumFractionDigits: 1 });
const parse = (line) => {
  try {
    return JSON.parse(line);
  } catch {
    return {};
  }
};
const blocksOf = (entry) => (Array.isArray(entry.message?.content) ? entry.message.content : []);

function noticeOf(entry) {
  if (entry.type === 'attachment' && entry.attachment?.type === 'queued_command') return { text: JSON.stringify(entry.attachment), kind: 'hilo ocupado' };
  if (entry.type !== 'user') return null;
  const content = entry.message?.content;
  return { text: typeof content === 'string' ? content : blocksOf(entry).map((b) => b.text ?? '').join(''), kind: 'hilo libre' };
}

function noticesOf(entries) {
  const notices = new Map();
  for (const entry of entries) {
    const notice = noticeOf(entry);
    for (const [, id] of notice?.text.matchAll(NOTIFIED_TOOL) ?? []) if (!notices.has(id)) notices.set(id, { time: Date.parse(entry.timestamp), kind: notice.kind });
  }
  return notices;
}

function toolsOf(feature, roots) {
  const files = transcriptFolders(feature.worktree, roots).flatMap((folder) => readdirSync(folder).filter((n) => n.endsWith('.jsonl')).map((n) => join(folder, n)));
  const entries = files.flatMap((file) => readFileSync(file, 'utf8').split('\n').map(parse)).filter((e) => e.timestamp);
  const own = entries.filter((e) => !e.gitBranch || e.gitBranch === feature.branch);
  const tools = own.flatMap((e) => blocksOf(e).filter((b) => b.type === 'tool_use').map((b) => ({ ...b, time: Date.parse(e.timestamp) })));
  return { tools: [...new Map(tools.map((t) => [t.id, t])).values()].sort((a, b) => a.time - b.time), notices: noticesOf(own) };
}

const isFinalReview = (tool) => tool.name === 'Agent' && agentRole(String(tool.input?.description ?? '')) === 'final';

export function passesOf({ tools, notices }, gate) {
  const reviews = tools.filter(isFinalReview);
  const launches = tools.filter((t) => SHELL_TOOLS.has(t.name) && t.input?.run_in_background === true && gate.test(String(t.input.command ?? '').trim()));
  return launches.map((launch) => {
    const notice = notices.get(launch.id);
    const at = (time) => (time - launch.time) / MILLIS_PER_MINUTE;
    const near = reviews.map((r) => ({ from: at(r.time), to: notices.has(r.id) ? at(notices.get(r.id).time) : null }));
    const inside = notice ? tools.filter((t) => t.time > launch.time && t.time < notice.time) : [];
    return { notice: notice?.kind ?? 'sin rastro', duration: notice ? at(notice.time) : null, reviews: near, lastOrder: inside.length ? at(inside.at(-1).time) : null };
  });
}

function reviewCell({ reviews, duration }) {
  const during = reviews.filter((r) => r.from >= -5 && r.from <= (duration ?? 5));
  const before = reviews.filter((r) => r.from < -5);
  if (during.length > 0) return `durante: sale a ${fmt(during[0].from)}, la última vuelve a ${fmt(Math.max(...during.map((r) => r.to ?? r.from)))}`;
  return before.length > 0 ? `antes: ${fmt(-before.at(-1).from)} min antes` : 'sin revisión antes';
}

const minutes = (value) => (value === null ? '—' : fmt(value));

function main() {
  const roots = defaultProjectsRoots();
  const sample = sampleOf(roots).filter((s) => s.slice === '3.2.1');
  const rows = sample.flatMap(({ feature }) => passesOf(toolsOf(feature, roots), gateOf(feature)).map((pass, index) => `| ${feature.id} | ${index + 1} | ${pass.notice} | ${minutes(pass.duration)} | ${reviewCell(pass)} | ${minutes(pass.lastOrder)} |`));
  const intro = 'Gates en segundo plano de las features de la 3.2.1. Minutos desde que se lanza la gate. «Última orden» = la última que lanza el hilo mientras corre.';
  const header = ['| Feature | Pasada | Aviso de fin | Duración | Revisión final | Última orden |', '| --- | --- | --- | --- | --- | --- |'];
  writeFileSync(join(OUT, 'passes.md'), ['# Qué corre durante cada gate — document-manager 3.2.1', '', intro, '', ...header, ...rows, ''].join('\n'));
  console.log(`features: ${sample.length} · gates en segundo plano: ${rows.length}`);
}

if (import.meta.main) main();
