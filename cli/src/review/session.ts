import { spawn, type ChildProcess } from 'node:child_process';
import { appendFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname, isAbsolute, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Readable } from 'node:stream';
import { UsageError } from '../cli/args.ts';
import type { Io } from '../cli/io.ts';
import { launchSpec, resolveCommand, stopTree } from '../tasks/command.ts';
import { requireRepo } from '../tasks/repo.ts';
import { workspaceFor } from '../tasks/workspace.ts';
import { reviewSessionBrief } from './brief.ts';
import { REVIEW_SESSION_ENV } from './env.ts';

const TIME_LIMIT_MINUTES = 120;
const MAX_BUDGET_USD = '25';
const SESSION_EFFORT = 'high';
const FINAL_REVIEW_LINE = 'Revisión final:';
const HINT_LENGTH = 80;
const STOP_SIGNALS = ['SIGINT', 'SIGTERM', 'SIGHUP'] as const;

interface Usage {
  input_tokens?: number;
  cache_creation_input_tokens?: number;
  cache_read_input_tokens?: number;
}

interface ToolBlock {
  type?: string;
  name?: string;
  input?: { description?: string; file_path?: string; command?: string };
}

interface StreamEvent {
  type?: string;
  parent_tool_use_id?: string | null;
  is_error?: boolean;
  result?: string;
  total_cost_usd?: number;
  message?: { usage?: Usage; content?: ToolBlock[] };
}

export interface StreamSummary {
  report: string | null;
  isError: boolean;
  startTokens: number | null;
  costUsd: number | null;
  toolUses: string[];
}

interface Target {
  id: string;
  root: string;
  spec: string;
  plan: string | null;
  ledger: string;
  stream: string;
  tasks: string;
}

interface Exit {
  code: number;
  timedOut: boolean;
}

export interface SessionDeps {
  claude: string[] | null;
  timeoutMs: number;
}

function toEvent(line: string): StreamEvent[] {
  try {
    const parsed: unknown = JSON.parse(line);
    return typeof parsed === 'object' && parsed !== null ? [parsed as StreamEvent] : [];
  } catch {
    return [];
  }
}

function toolLines(event: StreamEvent): string[] {
  const blocks = event.type === 'assistant' ? (event.message?.content ?? []) : [];
  return blocks
    .filter((block) => block.type === 'tool_use')
    .map(({ name, input }) => {
      const hint = (input?.description ?? input?.file_path ?? input?.command ?? '').slice(0, HINT_LENGTH);
      return hint === '' ? `· ${name}` : `· ${name} — ${hint}`;
    });
}

function inputTokens(usage: Usage | undefined): number {
  return (usage?.input_tokens ?? 0) + (usage?.cache_creation_input_tokens ?? 0) + (usage?.cache_read_input_tokens ?? 0);
}

export function parseStream(text: string): StreamSummary {
  const events = text.split('\n').flatMap(toEvent);
  const result = events.findLast((event) => event.type === 'result');
  const first = events.find((event) => event.type === 'assistant' && !event.parent_tool_use_id);
  return {
    report: result?.result ?? null,
    isError: result?.is_error === true,
    startTokens: first === undefined ? null : inputTokens(first.message?.usage),
    costUsd: result?.total_cost_usd ?? null,
    toolUses: events.flatMap(toolLines),
  };
}

function pluginRoot(): string {
  return resolve(fileURLToPath(new URL('../../..', import.meta.url))).replaceAll('\\', '/');
}

function countFinalReviews(tasks: string): number {
  if (!existsSync(tasks)) return 0;
  return readFileSync(tasks, 'utf8').split('\n').filter((line) => line.startsWith(FINAL_REVIEW_LINE)).length;
}

function planPath(option: string, root: string): string {
  const fromCwd = resolve(option);
  return isAbsolute(option) || existsSync(fromCwd) ? fromCwd : resolve(root, option);
}

async function resolveTarget(planOption: string): Promise<Target> {
  const root = await requireRepo('repo');
  const plan = planPath(planOption, root);
  const folder = dirname(plan);
  const id = /-(?:feature|patch|spike)-(\d{4})/.exec(basename(folder))?.[1];
  if (id === undefined) throw new UsageError(`no saco el id de la carpeta de la spec: ${folder}`);
  const workspace = await workspaceFor(plan);
  const lite = basename(plan) === 'spec.md';
  return {
    id,
    root,
    spec: join(folder, 'spec.md'),
    plan: lite ? null : plan,
    ledger: join(workspace, 'progress.md'),
    stream: join(workspace, 'review-session.jsonl'),
    tasks: join(folder, 'tasks.md'),
  };
}

function claudeArguments(model: string, target: Target): string[] {
  const root = pluginRoot();
  return [
    '-p', reviewSessionBrief(target),
    '--model', model,
    '--effort', SESSION_EFFORT,
    '--permission-mode', 'acceptEdits',
    '--allowedTools', 'Bash', 'Agent', 'Skill', 'Read', 'Edit', 'Write', 'Glob', 'Grep',
    '--disallowedTools', 'PowerShell',
    '--plugin-dir', root,
    '--add-dir', root,
    '--settings', '{"enabledPlugins":{"sdd-kit@sdd-kit":false}}',
    '--max-budget-usd', MAX_BUDGET_USD,
    '--output-format', 'stream-json',
    '--verbose',
  ];
}

function launch(command: string[], target: Target): ChildProcess {
  const { file, args: fullArgs, windowsVerbatimArguments } = launchSpec(command[0], command.slice(1));
  return spawn(file, fullArgs, {
    cwd: target.root,
    env: { ...process.env, [REVIEW_SESSION_ENV]: target.id },
    stdio: ['ignore', 'pipe', 'pipe'],
    windowsHide: true,
    windowsVerbatimArguments,
    detached: process.platform !== 'win32',
  });
}

function lineReader(stream: Readable | null, onLine: (line: string) => void): () => void {
  let pending = '';
  stream?.setEncoding('utf8');
  stream?.on('data', (chunk: string) => {
    const lines = (pending + chunk).split('\n');
    pending = lines.pop() ?? '';
    lines.forEach(onLine);
  });
  return () => {
    if (pending !== '') onLine(pending);
    pending = '';
  };
}

function collectStream(child: ChildProcess, target: Target, io: Io): () => string {
  let all = '';
  child.stdout?.setEncoding('utf8');
  child.stdout?.on('data', (chunk: string) => {
    all += chunk;
    appendFileSync(target.stream, chunk);
  });
  const flushOut = lineReader(child.stdout, (line) => toEvent(line).flatMap(toolLines).forEach((tool) => io.out(tool)));
  const flushErr = lineReader(child.stderr, (line) => io.err(line));
  return () => {
    flushOut();
    flushErr();
    return all;
  };
}

// La hija va en su propio grupo de procesos en POSIX: si matan al verbo, nadie más la para.
function stopWithParent(child: ChildProcess): () => void {
  const stop = (signal: NodeJS.Signals) => {
    stopTree(child.pid);
    process.kill(process.pid, signal);
  };
  STOP_SIGNALS.forEach((signal) => process.once(signal, stop));
  return () => STOP_SIGNALS.forEach((signal) => process.off(signal, stop));
}

function waitForExit(child: ChildProcess, timeoutMs: number, io: Io): Promise<Exit> {
  return new Promise((done) => {
    let timedOut = false;
    const release = stopWithParent(child);
    const timer = setTimeout(() => {
      timedOut = true;
      stopTree(child.pid);
    }, timeoutMs);
    const finish = (code: number) => {
      clearTimeout(timer);
      release();
      done({ code, timedOut });
    };
    child.on('error', (error) => {
      io.err(`sdd review session: no puedo lanzar claude: ${error.message}`);
      finish(1);
    });
    child.on('close', (code) => finish(code ?? 1));
  });
}

function printMeasures({ report, startTokens, costUsd }: StreamSummary, io: Io): void {
  if (report !== null) io.out(report);
  if (startTokens !== null) io.out(`arranque: ${Math.round(startTokens / 1000)} k`);
  if (costUsd !== null) io.out(`coste de la sesión: ${costUsd.toFixed(2)} $`);
}

function failureReasons(code: number, summary: StreamSummary, gainedLine: boolean): string[] {
  return [
    code === 0 ? null : `sdd review session: claude salió con ${code}`,
    summary.isError ? 'sdd review session: el informe de la sesión trae is_error' : null,
    gainedLine ? null : `sdd review session: tasks.md no ganó una línea «${FINAL_REVIEW_LINE}»`,
  ].filter((reason) => reason !== null);
}

function defaultClaude(): string[] | null {
  const found = resolveCommand('claude');
  return found === null ? null : [found];
}

export async function runReviewSession(options: { plan: string; model: string }, io: Io, deps: Partial<SessionDeps> = {}): Promise<number> {
  const outer = process.env[REVIEW_SESSION_ENV];
  if (outer !== undefined) {
    io.out(`ya estás en la sesión de revisión de la ${outer}: haz aquí los pasos 1 a 3`);
    return 3;
  }
  const claude = deps.claude === undefined ? defaultClaude() : deps.claude;
  if (claude === null) {
    io.err('sdd review session: no encuentro claude en el PATH');
    return 1;
  }
  const target = await resolveTarget(options.plan);
  const command = [...claude, ...claudeArguments(options.model, target)];
  return runSession(command, target, { io, timeoutMs: deps.timeoutMs ?? TIME_LIMIT_MINUTES * 60_000 });
}

async function runSession(command: string[], target: Target, { io, timeoutMs }: { io: Io; timeoutMs: number }): Promise<number> {
  writeFileSync(target.stream, '');
  const reviewsBefore = countFinalReviews(target.tasks);
  const child = launch(command, target);
  const streamText = collectStream(child, target, io);
  const { code, timedOut } = await waitForExit(child, timeoutMs, io);
  if (timedOut) {
    io.err(`la sesión de revisión pasó de ${TIME_LIMIT_MINUTES} min`);
    return 1;
  }
  const summary = parseStream(streamText());
  printMeasures(summary, io);
  const reasons = failureReasons(code, summary, countFinalReviews(target.tasks) > reviewsBefore);
  reasons.forEach((reason) => io.err(reason));
  return reasons.length === 0 ? 0 : 1;
}
