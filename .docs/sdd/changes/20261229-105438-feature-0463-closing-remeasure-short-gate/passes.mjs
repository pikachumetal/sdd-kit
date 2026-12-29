import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { COHORTS, sampleOf, wideGate } from './orders.mjs';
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

function noticeText(entry) {
  if (entry.type === 'attachment' && entry.attachment?.type === 'queued_command') return JSON.stringify(entry.attachment);
  if (entry.type !== 'user') return '';
  const content = entry.message?.content;
  return typeof content === 'string' ? content : blocksOf(entry).map((b) => b.text ?? '').join('');
}

function noticesOf(entries) {
  const notices = new Map();
  for (const entry of entries) for (const [, id] of noticeText(entry).matchAll(NOTIFIED_TOOL)) if (!notices.has(id)) notices.set(id, Date.parse(entry.timestamp));
  return notices;
}

function toolsOf(feature, roots) {
  const files = transcriptFolders(feature.worktree, roots).flatMap((folder) => readdirSync(folder).filter((n) => n.endsWith('.jsonl')).map((n) => join(folder, n)));
  const entries = files.flatMap((file) => readFileSync(file, 'utf8').split('\n').map(parse)).filter((e) => e.timestamp && e.gitBranch === feature.branch);
  const tools = entries.flatMap((e) => blocksOf(e).filter((b) => b.type === 'tool_use').map((b) => ({ ...b, time: Date.parse(e.timestamp), model: e.message.model })));
  const notices = noticesOf(entries);
  return [...new Map(tools.map((t) => [t.id, { ...t, end: notices.get(t.id) ?? null }])).values()].sort((a, b) => a.time - b.time);
}

const isSkill = (tool, name) => tool.name === 'Skill' && String(tool.input?.skill ?? '').endsWith(name);
const isFinalReview = (tool) => tool.name === 'Agent' && agentRole(String(tool.input?.description ?? '')) === 'final';

export function closingOf(tools, gate) {
  const validate = tools.find((t) => isSkill(t, 'sdd-validate'));
  const closing = tools.filter((t) => t.time >= validate.time);
  const isGate = (t) => SHELL_TOOLS.has(t.name) && gate.test(String(t.input?.command ?? '').trim());
  return { validate, closing, gates: closing.filter(isGate), reviews: closing.filter(isFinalReview), archive: closing.find((t) => isSkill(t, 'sdd-archive')), agents: tools.filter((t) => t.name === 'Agent') };
}

function orderOf({ gates, reviews, archive }) {
  const [gate, review] = [gates[0], reviews[0]];
  if (!gate || (archive && gate.time > archive.time)) return 'valida sin gate';
  if (!review) return 'sin revisión final reconocida';
  return gate.time < review.time ? 'gate antes' : 'revisión antes';
}

function row({ feature, closing }) {
  const from = (tool) => (tool ? fmt((tool.time - closing.validate.time) / MILLIS_PER_MINUTE) : '—');
  return `| ${feature.id} | ${orderOf(closing)} | ${from(closing.gates[0])} | ${from(closing.reviews[0])} | ${from(closing.archive)} | ${closing.gates.length} | ${closing.validate.model} |`;
}

function duringLine({ feature, closing: { closing, gates, reviews } }) {
  return gates.filter((gate) => gate.end !== null).map((gate) => {
    const inside = (tool) => tool.time > gate.time && tool.time < gate.end;
    const at = (time) => (time ? fmt((time - gate.time) / MILLIS_PER_MINUTE) : '—');
    const back = reviews.filter(inside).map((r) => r.end).filter(Boolean);
    return `| ${feature.id} | ${at(gate.end)} | ${at(back.length ? Math.max(...back) : null)} | ${at(closing.filter(inside).at(-1)?.time)} |`;
  });
}

function countLines(rows) {
  const groups = Map.groupBy(rows, ({ closing }) => orderOf(closing));
  return [...groups].map(([order, list]) => `- ${order}: ${list.length} de ${rows.length} (${list.map((r) => r.feature.id).join(', ')})`);
}

function main() {
  const roots = defaultProjectsRoots();
  const rows = sampleOf(roots, COHORTS.after).map(({ feature }) => ({ feature, closing: closingOf(toolsOf(feature, roots), wideGate(gateOf(feature))) }));
  if (process.argv[2] === '--agents') return rows.forEach(({ feature, closing }) => closing.agents.forEach((a) => console.log(feature.id, new Date(a.time).toISOString(), agentRole(a.input.description), a.input.description)));
  const intro = 'Features y patches fusionados después de la 1345. Minutos desde que se carga `sdd-validate` hasta la primera gate, la primera revisión final y `sdd-archive`.';
  const header = ['| Feature | Orden | Primera gate | Primera revisión final | sdd-archive | Gates lanzadas | Modelo del hilo |', '| --- | --- | --- | --- | --- | --- | --- |'];
  writeFileSync(join(OUT, 'passes.md'), ['# Qué sale antes, la gate o la revisión final — document-manager', '', intro, '', ...countLines(rows), '', ...header, ...rows.map(row), '', '## Mientras corre la gate', '', 'Minutos desde que se lanza la gate. «Última orden» = la última que lanza el hilo antes de que acabe.', '', '| Feature | Fin de la gate | Vuelve la última revisión lanzada durante la gate | Última orden |', '| --- | --- | --- | --- |', ...rows.flatMap(duringLine), ''].join('\n'));
  console.log(countLines(rows).join('\n'));
}

if (import.meta.main) main();
