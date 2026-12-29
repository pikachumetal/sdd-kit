import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { quantile } from '../20261217-080135-feature-0440-time-audit/steps.mjs';
import { defaultProjectsRoots } from '../../../../cli/src/session/transcripts.ts';

const OUT = join(dirname(fileURLToPath(import.meta.url)), 'out');
const SINCE = Date.parse('2026-12-01T00:00:00Z');
const MILLIS_PER_MINUTE = 60000;
const NEW_WORKTREE = /git\s+(?:-C\s+\S+\s+)?(?:-c\s+\S+\s+)*worktree\s+add/;
const INSTALL = /pnpm\s+(?:--dir\s+\S+\s+|-C\s+\S+\s+)?(?:install|i)\b/;
const ENVIRONMENT = /run env-setup|env-setup\.mjs/;
const KINDS = { bare: 'solo el worktree', dependencies: 'worktree y dependencias', environment: 'worktree, dependencias y entorno' };
const NOTICE = /<tool-use-id>(toolu_[^<]+)</;
const NOTICE_FAILED = /<status>(?:failed|killed)</;
const IN_BACKGROUND = /running in (?:the )?background|moved to (?:the )?background/i;
const FAILED = /ERR_[A-Z_]+|fatal: /;
const LONGEST_COMMAND = 500;
const TESTS = /(?:frontend|backend|root):|vitest|dotnet\s+(?:test|build)|playwright/;

function parse(line) {
  try {
    return JSON.parse(line);
  } catch {
    return {};
  }
}

const blocksOf = (entry) => (Array.isArray(entry.message?.content) ? entry.message.content : []);

function transcripts() {
  const folders = defaultProjectsRoots().filter(existsSync).flatMap((root) => readdirSync(root).filter((name) => name.includes('document-manager')).map((name) => join(root, name)));
  const files = folders.flatMap((folder) => readdirSync(folder).filter((name) => name.endsWith('.jsonl')).map((name) => join(folder, name)));
  return files.filter((file) => statSync(file).mtimeMs > SINCE);
}

const textOf = (block) => (typeof block.content === 'string' ? block.content : JSON.stringify(block.content ?? ''));

function outcomeOf(block, time) {
  const text = textOf(block);
  if (block.is_error || FAILED.test(text)) return { failed: true };
  return { time, pending: IN_BACKGROUND.test(text) };
}

function readOrders(file) {
  const [orders, results, notices] = [new Map(), new Map(), new Map()];
  for (const line of readFileSync(file, 'utf8').split('\n').filter((l) => l.includes('toolu_'))) {
    const entry = parse(line);
    const time = Date.parse(entry.timestamp);
    if (Number.isNaN(time)) continue;
    for (const block of blocksOf(entry)) {
      if (block.type === 'tool_use' && NEW_WORKTREE.test(block.input?.command ?? '')) orders.set(block.id, { id: block.id, command: block.input.command, start: time });
      if (block.type === 'tool_result' && orders.has(block.tool_use_id)) results.set(block.tool_use_id, outcomeOf(block, time));
    }
    const notified = NOTICE.exec(line)?.[1];
    if (orders.has(notified) && !notices.has(notified)) notices.set(notified, { time, failed: NOTICE_FAILED.test(line) });
  }
  return { orders, results, notices };
}

function preparationsIn(file) {
  const { orders, results, notices } = readOrders(file);
  const endOf = ({ id }) => {
    const result = results.get(id);
    const notice = notices.get(id);
    if (!result || result.failed || notice?.failed) return null;
    return notice?.time ?? (result.pending ? null : result.time);
  };
  return [...orders.values()].filter((order) => endOf(order) !== null).map((order) => ({ ...order, minutes: (endOf(order) - order.start) / MILLIS_PER_MINUTE }));
}

function kindOf({ command }) {
  if (command.length > LONGEST_COMMAND || TESTS.test(command)) return null;
  if (ENVIRONMENT.test(command)) return KINDS.environment;
  return INSTALL.test(command) ? KINDS.dependencies : KINDS.bare;
}

const fmt = (value) => value.toLocaleString('es-ES', { maximumFractionDigits: 1 });

const minutesOf = (list, kind) => list.filter((p) => kindOf(p) === kind).map((p) => p.minutes);
const medianOf = (list, kind) => quantile(minutesOf(list, kind), 0.5);

function preparations() {
  const all = transcripts().flatMap(preparationsIn);
  return [...new Map(all.map((p) => [p.id, p])).values()].filter((p) => kindOf(p) !== null);
}

function rowOf(list, kind) {
  const minutes = minutesOf(list, kind);
  return `| ${kind} | ${minutes.length} | ${fmt(quantile(minutes, 0.5))} | ${fmt(Math.min(...minutes))} | ${fmt(Math.max(...minutes))} |`;
}

function report(list) {
  const intro = 'Órdenes que crean un worktree de document-manager, en los transcripts modificados desde el 1 de diciembre de 2026. Generado por `worktree-cost.mjs`. Fuera, las que fallan, las que además pasan tests o compilan, y las de más de 500 caracteres, que mezclan otros trabajos.';
  const head = ['| Qué prepara la orden | Órdenes | Mediana (min) | Mínimo | Máximo |', '| --- | --- | --- | --- | --- |'];
  mkdirSync(OUT, { recursive: true });
  writeFileSync(join(OUT, 'worktree-cost.md'), ['# Lo que cuesta preparar otro worktree', '', intro, '', ...head, ...Object.values(KINDS).map((kind) => rowOf(list, kind)), ''].join('\n'));
}

export function preparationCost() {
  const list = preparations();
  report(list);
  return { withoutApp: medianOf(list, KINDS.dependencies), withApp: medianOf(list, KINDS.environment) };
}

if (import.meta.main) {
  console.log(preparationCost());
  if (process.argv[2] === '--list') preparations().filter((p) => kindOf(p) !== KINDS.bare).forEach((p) => console.log(p.id, kindOf(p), p.minutes.toFixed(2)));
}
