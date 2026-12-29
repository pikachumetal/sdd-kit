import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { COHORTS, sampleOf, wideGate } from '../20261229-105438-feature-0463-closing-remeasure-short-gate/orders.mjs';
import { agentRole, gateOf } from '../20261217-080135-feature-0440-time-audit/steps.mjs';
import { defaultProjectsRoots, transcriptFolders } from '../../../../cli/src/session/transcripts.ts';

export const SAMPLE = ['0824', '0842', '0912', '1303', '1318', '1325', '1326', '1351'];
export const MILLIS_PER_MINUTE = 60000;
const SHELL_TOOLS = new Set(['Bash', 'PowerShell']);
const NOTIFIED_TOOL = /<tool-use-id>([^<]+)<\/tool-use-id>/g;
const PREVIEW = 230;

function parse(line) {
  try {
    return JSON.parse(line);
  } catch {
    return {};
  }
}

const blocksOf = (entry) => (Array.isArray(entry.message?.content) ? entry.message.content : []);
const plainText = (entry) => (typeof entry.message?.content === 'string' ? entry.message.content : blocksOf(entry).filter((b) => b.type === 'text').map((b) => b.text).join('\n'));

function noticeText(entry) {
  if (entry.type === 'attachment' && entry.attachment?.type === 'queued_command') return JSON.stringify(entry.attachment);
  return entry.type === 'user' ? plainText(entry) : '';
}

function endsOf(entries) {
  const [results, notices] = [new Map(), new Map()];
  const keepFirst = (map, id, value) => map.has(id) || map.set(id, value);
  for (const entry of entries) {
    const time = Date.parse(entry.timestamp);
    for (const [, id] of noticeText(entry).matchAll(NOTIFIED_TOOL)) keepFirst(notices, id, time);
    if (entry.type === 'user') for (const block of blocksOf(entry).filter((b) => b.type === 'tool_result')) keepFirst(results, block.tool_use_id, time);
  }
  return { results, notices };
}

function toolEvents(entries) {
  const { results, notices } = endsOf(entries);
  const event = (block, entry) => ({ kind: 'tool', id: block.id, name: block.name, input: block.input ?? {}, time: Date.parse(entry.timestamp), result: results.get(block.id) ?? null, notice: notices.get(block.id) ?? null });
  const tools = entries.flatMap((entry) => blocksOf(entry).filter((b) => b.type === 'tool_use').map((b) => event(b, entry)));
  return [...new Map(tools.map((tool) => [tool.id, tool])).values()];
}

function textEvents(entries) {
  const spoken = entries.filter((e) => e.type === 'assistant' || (e.type === 'user' && !e.isMeta));
  return spoken.map((e) => ({ kind: e.type === 'user' ? 'dev' : 'hilo', id: e.uuid, time: Date.parse(e.timestamp), text: plainText(e).trim() })).filter((e) => e.text !== '');
}

function entriesOf(feature, roots) {
  const files = transcriptFolders(feature.worktree, roots).flatMap((folder) => readdirSync(folder).filter((n) => n.endsWith('.jsonl')).map((n) => join(folder, n)));
  return files.flatMap((file) => readFileSync(file, 'utf8').split('\n').map(parse)).filter((e) => e.timestamp && e.gitBranch === feature.branch && !e.isSidechain);
}

const isSkill = (event, name) => event.name === 'Skill' && String(event.input.skill ?? '').endsWith(name);

function closingOf(feature, roots) {
  const entries = entriesOf(feature, roots);
  const events = [...toolEvents(entries), ...textEvents(entries)].sort((a, b) => a.time - b.time);
  const pattern = wideGate(gateOf(feature));
  const validate = events.find((e) => isSkill(e, 'sdd-validate'));
  const closing = events.filter((e) => e.time >= validate.time);
  const gate = closing.find((e) => SHELL_TOOLS.has(e.name) && pattern.test(String(e.input.command ?? '').trim()));
  const reviews = closing.filter((e) => e.name === 'Agent' && agentRole(String(e.input.description ?? '')) === 'final');
  return { feature, closing, gate, reviews, archive: closing.find((e) => isSkill(e, 'sdd-archive')) };
}

export function closings() {
  const roots = defaultProjectsRoots();
  const sample = sampleOf(roots, COHORTS.after).filter(({ feature }) => SAMPLE.includes(feature.id));
  return sample.map(({ feature }) => closingOf(feature, roots));
}

const fmt = (value) => (value === null ? '—' : value.toFixed(1));

function describe(event) {
  if (event.kind !== 'tool') return `${event.kind.toUpperCase()}: ${event.text}`;
  const { command, file_path: file, description, skill } = event.input;
  return `${event.name} ${description ?? ''} | ${file ?? command ?? skill ?? ''}`;
}

function print({ feature, closing, gate, archive }) {
  const at = (time) => (time === null ? null : (time - gate.time) / MILLIS_PER_MINUTE);
  const last = archive?.time ?? Infinity;
  console.log(`\n===== ${feature.id} · gate ${new Date(gate.time).toISOString()} → ${fmt(at(gate.notice ?? gate.result))}`);
  for (const event of closing.filter((e) => e.time >= gate.time && e.time <= last)) {
    const ends = event.kind === 'tool' ? ` [r ${fmt(at(event.result))} n ${fmt(at(event.notice))}]` : '';
    console.log(`${fmt(at(event.time))}${ends} ${describe(event).replace(/\s+/g, ' ').slice(0, PREVIEW)}`);
  }
}

if (import.meta.main) closings().filter(({ feature }) => !process.argv[2] || feature.id === process.argv[2]).forEach(print);
