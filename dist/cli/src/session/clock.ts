import { isRecord, sameText, type Json } from '../cli/records.ts';
import { readText } from '../cli/files.ts';
import { inRange, readResponses, type Selector } from './usage.ts';

export interface Clock {
  clockMillis: number;
  hours: number;
  clockHours: number;
  start: string;
  waitMinutes: number;
  waits: number;
  processMinutes: number;
  processWaits: number;
  idleMinutes: number;
  idleGaps: number;
  sessions: number;
}

export interface Span {
  from: number;
  to: number;
}

export interface ToolCall extends Span {
  name: string;
  input: Json;
}

export interface Timeline extends Span {
  waitSpans: Span[];
  processSpans: Span[];
  idleSpans: Span[];
  runSpans: Span[];
  calls: ToolCall[];
}

interface ClockState {
  turnClosedAt: number | null;
  previous: number | null;
  questions: Map<string, number>;
  answered: Set<string>;
  running: Map<string, number>;
  calls: Map<string, ToolCall>;
  notifiedAgents: Set<string>;
  runningAgents: Set<string>;
  waitSpans: Span[];
  processSpans: Span[];
  idleSpans: Span[];
  runSpans: Span[];
}

const TASK_NOTIFICATION = '<task-notification>';
const SUBAGENT_SUMMARY = '<summary>Agent "';
const NOTICE_TOOL_USE = /<tool-use-id>([^<]+)<\/tool-use-id>/;
const HARNESS_PREFIXES = [TASK_NOTIFICATION, '<system-reminder>', '<local-command-stdout>', '<local-command-stderr>', '<local-command-caveat>'];
const QUEUED_NOTICE = 'queued-notice';
const TURN_CLOSERS = ['end_turn', 'stop_sequence'];
const MILLIS_PER_MINUTE = 60_000;
const MILLIS_PER_HOUR = 60 * MILLIS_PER_MINUTE;
const IDLE_MILLIS = MILLIS_PER_HOUR;

const roundToHundredths = (value: number): number => Math.round(value * 100) / 100;
const earlier = (first: number, second: number): number => Math.min(first, second);
const later = (first: number, second: number): number => Math.max(first, second);

// El aviso que llega con el turno abierto no es una entrada de usuario, sino un adjunto encolado: solo dice qué subagente acabó.
function queuedNotice(entry: Json): Json | null {
  const prompt = entry.attachment?.prompt;
  if (!sameText(entry.attachment?.type, 'queued_command') || typeof prompt !== 'string' || !prompt.trim().startsWith(TASK_NOTIFICATION)) return null;
  return { type: QUEUED_NOTICE, timestamp: entry.timestamp, message: { content: prompt } } as Json;
}

function parseEntry(text: string): Json | null {
  try {
    const parsed: unknown = JSON.parse(text);
    if (!isRecord(parsed) || !Number.isFinite(Date.parse(String(parsed.timestamp)))) return null;
    if (sameText(parsed.type, 'user') || sameText(parsed.type, 'assistant')) return parsed as Json;
    return queuedNotice(parsed as Json);
  } catch {
    return null;
  }
}

const blocksOf = (entry: Json): Json[] => (Array.isArray(entry.message?.content) ? entry.message.content : []);

function typedText(entry: Json): string | null {
  if (entry.isMeta === true) return null;
  const content = entry.message?.content;
  if (typeof content === 'string') return content;
  const blocks = blocksOf(entry);
  if (blocks.length === 0 || blocks.some((block) => sameText(block.type, 'tool_result'))) return null;
  return blocks.filter((block) => sameText(block.type, 'text')).map((block) => String(block.text ?? '')).join('');
}

function isTypedByUser(entry: Json): boolean {
  if (entry.isCompactSummary === true) return false;
  const text = typedText(entry)?.trim();
  return text !== undefined && text !== '' && !HARNESS_PREFIXES.some((prefix) => text.startsWith(prefix));
}

const isTaskNotification = (entry: Json): boolean => typedText(entry)?.trim().startsWith(TASK_NOTIFICATION) === true;

const isSubagentNotice = (entry: Json): boolean => isTaskNotification(entry) && typedText(entry)!.includes(SUBAGENT_SUMMARY);

const noticeToolUse = (entry: Json): string | undefined => NOTICE_TOOL_USE.exec(typedText(entry) ?? '')?.[1];

const closesTurn = (entry: Json): boolean => TURN_CLOSERS.some((reason) => sameText(entry.message?.stop_reason, reason));

// Una llamada sin resultado (sesión cortada) no está en curso: si lo estuviera, la noche tras el corte contaría como trabajo.
function answeredTools(entries: Json[]): Set<string> {
  const results = entries.flatMap((entry) => blocksOf(entry).filter((block) => sameText(block.type, 'tool_result')));
  return new Set(results.map((block) => String(block.tool_use_id)));
}

// Solo está en segundo plano el subagente que avisa: el de primer plano o el que muere con la sesión quedaría en marcha para siempre.
function notifiedAgents(entries: Json[]): Set<string> {
  return new Set(entries.filter(isSubagentNotice).map(noticeToolUse).filter((id): id is string => id !== undefined));
}

// Un subagente hace el trabajo estimado; un proceso corre solo. Con los dos en marcha, manda el subagente.
const endsProcessWait = (state: ClockState, entry: Json): boolean => isTaskNotification(entry) && !isSubagentNotice(entry) && state.runningAgents.size === 0;

function addOpenTurnGap(state: ClockState, entry: Json, time: number): void {
  const gap = state.previous === null ? 0 : time - state.previous;
  if (state.turnClosedAt !== null || state.running.size > 0 || gap <= IDLE_MILLIS) return;
  const span = { from: state.previous!, to: time };
  if (endsProcessWait(state, entry)) state.processSpans.push(span);
  else if (!isTaskNotification(entry)) state.idleSpans.push(span);
}

// El harness escribe al volver un «No response requested.» sintético: con el turno ya cerrado, la espera sigue abierta desde el cierre real.
const isSynthetic = (entry: Json): boolean => sameText(entry.message?.model, '<synthetic>');

function readAgentEntry(state: ClockState, entry: Json, time: number): void {
  if (state.turnClosedAt !== null && isSynthetic(entry)) return;
  state.turnClosedAt = closesTurn(entry) ? time : null;
  for (const block of blocksOf(entry)) {
    if (!sameText(block.type, 'tool_use')) continue;
    const id = String(block.id);
    state.calls.set(id, { name: String(block.name), input: { skill: block.input?.skill, command: block.input?.command }, from: time, to: time });
    if (state.answered.has(id)) state.running.set(id, time);
    if (state.notifiedAgents.has(id)) state.runningAgents.add(id);
    if (sameText(block.name, 'AskUserQuestion')) state.questions.set(id, time);
  }
}

// Una pregunta al usuario es espera, no ejecución: lo que tarda es el dev-lead.
function closeTool(state: ClockState, id: string, time: number): void {
  const started = state.running.get(id);
  state.running.delete(id);
  const call = state.calls.get(id);
  if (call !== undefined) call.to = time;
  const asked = state.questions.get(id);
  state.questions.delete(id);
  if (asked !== undefined) state.waitSpans.push({ from: asked, to: time });
  else if (started !== undefined) state.runSpans.push({ from: started, to: time });
}

function readUserEntry(state: ClockState, entry: Json, time: number): void {
  for (const block of blocksOf(entry)) {
    if (!sameText(block.type, 'tool_result')) continue;
    closeTool(state, String(block.tool_use_id), time);
  }
  settleAgent(state, entry);
  if (state.turnClosedAt !== null) closeWait(state, entry, { from: state.turnClosedAt, to: time });
}

function settleAgent(state: ClockState, entry: Json): void {
  if (isSubagentNotice(entry)) state.runningAgents.delete(noticeToolUse(entry) ?? '');
}

function closeWait(state: ClockState, entry: Json, span: Span): void {
  if (isTypedByUser(entry)) state.waitSpans.push(span);
  else if (endsProcessWait(state, entry)) state.processSpans.push(span);
  else if (isTaskNotification(entry)) state.runSpans.push(span);
  else return;
  state.turnClosedAt = null;
}

interface Range {
  from?: number;
  to?: number;
  anchored?: boolean;
}

// Solo la ventana fija el inicio del reloj: con un `Inicio:`, cada transcript empieza en su primera entrada desde él.
const rangeOf = ({ from, until, window }: Selector): Range => (window === undefined ? { from, to: until } : { from: window.from, to: window.to, anchored: true });

function initialState(entries: Json[]): ClockState {
  return {
    turnClosedAt: null,
    previous: null,
    questions: new Map(),
    answered: answeredTools(entries),
    running: new Map(),
    calls: new Map(),
    notifiedAgents: notifiedAgents(entries),
    runningAgents: new Set(),
    waitSpans: [],
    processSpans: [],
    idleSpans: [],
    runSpans: [],
  };
}

const isQueuedNotice = (entry: Json): boolean => entry.type === QUEUED_NOTICE;

const timeOf = (entry: Json): number => Date.parse(String(entry.timestamp));

function readEntry(state: ClockState, entry: Json, time: number): void {
  if (isQueuedNotice(entry)) return settleAgent(state, entry);
  addOpenTurnGap(state, entry, time);
  if (sameText(entry.type, 'assistant')) readAgentEntry(state, entry, time);
  else readUserEntry(state, entry, time);
  state.previous = time;
}

function timeline(file: string, range: Range): Timeline | null {
  const all = readText(file).split(/\r\n|\n|\r/).map(parseEntry).filter((entry): entry is Json => entry !== null);
  const entries = all.filter((entry) => inRange(timeOf(entry), range.from, range.to));
  const times = entries.filter((entry) => !isQueuedNotice(entry)).map(timeOf);
  if (times.length === 0) return null;
  const state = initialState(entries);
  entries.forEach((entry) => readEntry(state, entry, timeOf(entry)));
  const { waitSpans, processSpans, idleSpans, runSpans, calls } = state;
  return { from: range.anchored === true ? range.from! : times.reduce(earlier), to: times.reduce(later), waitSpans, processSpans, idleSpans, runSpans, calls: [...calls.values()] };
}

export const formatMinute = (millis: number): string => `${new Date(millis).toISOString().slice(0, 16)}Z`;

// En la ventana, los transcripts se solapan con su inicio común: el reloj es de pared, no la suma de cada uno.
function clockMillisOf(timelines: Timeline[], { window }: Selector): number {
  if (window !== undefined) return Math.max(...timelines.map((item) => item.to)) - window.from;
  return timelines.reduce((total, item) => total + item.to - item.from, 0);
}

const spansMillis = (spans: Span[]): number => spans.reduce((total, span) => total + span.to - span.from, 0);

export function readTimelines(files: string[], selector: Selector): Timeline[] {
  return files
    .filter((file) => readResponses(file, selector).length > 0)
    .map((file) => timeline(file, rangeOf(selector)))
    .filter((item): item is Timeline => item !== null);
}

export function clockOf(timelines: Timeline[], selector: Selector): Clock | null {
  if (timelines.length === 0) return null;
  const clockMillis = clockMillisOf(timelines, selector);
  const waitMillis = timelines.reduce((total, item) => total + spansMillis(item.waitSpans), 0);
  const processMillis = timelines.reduce((total, item) => total + spansMillis(item.processSpans), 0);
  const idleMillis = timelines.reduce((total, item) => total + spansMillis(item.idleSpans), 0);
  return {
    clockMillis,
    hours: roundToHundredths((clockMillis - waitMillis - processMillis - idleMillis) / MILLIS_PER_HOUR),
    clockHours: roundToHundredths(clockMillis / MILLIS_PER_HOUR),
    start: formatMinute(timelines.map((item) => item.from).reduce(earlier)),
    waitMinutes: Math.round(waitMillis / MILLIS_PER_MINUTE),
    waits: timelines.reduce((total, item) => total + item.waitSpans.length, 0),
    processMinutes: Math.round(processMillis / MILLIS_PER_MINUTE),
    processWaits: timelines.reduce((total, item) => total + item.processSpans.length, 0),
    idleMinutes: Math.round(idleMillis / MILLIS_PER_MINUTE),
    idleGaps: timelines.reduce((total, item) => total + item.idleSpans.length, 0),
    sessions: timelines.length,
  };
}
