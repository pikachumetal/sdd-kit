import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import type { Io } from '../cli/io.ts';
import { defaultProjectsRoots } from '../session/transcripts.ts';
import { planTaskIds } from './brief.ts';
import { workspaceFor } from './workspace.ts';

export const COMPACTION_EXIT = 3;

export interface CompactionCheck {
  warnings: string[];
  stop: string[] | null;
}

export interface CompactionRequest {
  plan: string;
  task: string;
  verb: 'start' | 'done';
  workspace: string;
}

interface Ruling {
  task: string;
  sdd: boolean;
}

const RULING = /^Task (\S+): Ruling: compactaci/i;
const COMPLETE = /^Task (\S+): complete\b/;

function newestTranscript(session: string, roots: string[]): string | null {
  const name = `${session}.jsonl`;
  const found = roots
    .filter((root) => existsSync(root))
    .flatMap((root) => readdirSync(root).map((folder) => join(root, folder, name)))
    .filter((path) => existsSync(path));
  if (found.length === 0) return null;
  return found.reduce((newest, path) => (statSync(path).mtimeMs > statSync(newest).mtimeMs ? path : newest));
}

function boundaryTime(line: string): number | null {
  try {
    const entry = JSON.parse(line);
    if (entry?.type !== 'system' || entry.subtype !== 'compact_boundary') return null;
    const time = Date.parse(String(entry.timestamp));
    return Number.isFinite(time) ? time : null;
  } catch {
    return null;
  }
}

function readTranscript(transcript: string): string | null {
  try {
    return readFileSync(transcript, 'utf8');
  } catch {
    return null;
  }
}

// Una línea a medio escribir (sesión viva) no parsea y no cuenta.
function compactionsAfter(text: string, since: number): number {
  const times = text.split(/\r?\n/).map(boundaryTime);
  return times.filter((time) => time !== null && time > since).length;
}

function ledgerLines(workspace: string): string[] {
  const ledger = join(workspace, 'progress.md');
  if (!existsSync(ledger)) return [];
  return readFileSync(ledger, 'utf8').split(/\r?\n/).filter((line) => !line.trimStart().startsWith('|'));
}

function rulingsOf(lines: string[]): Ruling[] {
  return lines.flatMap((line) => {
    const match = RULING.exec(line);
    return match ? [{ task: match[1], sdd: /sigo con SDD/i.test(line) }] : [];
  });
}

function pendingCount(plan: string, lines: string[]): number {
  const done = new Set(lines.map((line) => COMPLETE.exec(line)?.[1]).filter((id) => id !== undefined));
  return Math.max(1, planTaskIds(plan).filter((id) => !done.has(id)).length);
}

function rulingStop(request: CompactionRequest, pending: number): string[] {
  const ledger = join(request.workspace, 'progress.md');
  const { task } = request;
  if (pending === 1) {
    return [`compactación: la sesión se compactó y queda 1 task: sigue en Native. Anota en ${ledger} la línea «Task ${task}: Ruling: compactación — sigo con Native — queda 1 task» y vuelve a lanzar este mismo comando.`];
  }
  const stop = [`compactación: la sesión se compactó y quedan ${pending} tasks sin su línea complete. Con la herramienta Agent, anota en ${ledger} la línea «Task ${task}: Ruling: compactación — sigo con SDD — quedan ${pending} tasks» e invoca sdd-implement-subagent con Skill: las tasks sin empezar las despacha él sobre este mismo ledger. Sin ella, anota la línea «Task ${task}: Ruling: compactación — sigo con Native — quedan ${pending} tasks» y vuelve a lanzar este mismo comando.`];
  if (request.verb === 'done') stop.push(`Antes, vuelve a lanzar este sdd task done para cerrar la Task ${task}.`);
  return stop;
}

function sddBlock(request: CompactionRequest, last: Ruling | undefined): string[] | null {
  if (!last?.sdd || (request.verb === 'done' && request.task === last.task)) return null;
  return [`compactación: el ledger dice «sigo con SDD»: despacha la Task ${request.task} con sdd-implement-subagent (sdd task brief), no con task start.`];
}

function sessionTranscript(env: NodeJS.ProcessEnv, roots: string[]): { transcript: string | null; warnings: string[] } {
  const session = env.CLAUDE_CODE_SESSION_ID;
  if (!session) {
    const warnings = env.CLAUDECODE === '1' ? ['aviso: Claude Code no da el id de la sesión (CLAUDE_CODE_SESSION_ID); no compruebo la compactación'] : [];
    return { transcript: null, warnings };
  }
  const path = newestTranscript(session, roots);
  const transcript = path === null ? null : readTranscript(path);
  return { transcript, warnings: transcript !== null ? [] : [`aviso: no encuentro el transcript de la sesión ${session}; no compruebo la compactación`] };
}

export async function checkCompaction(request: CompactionRequest, env: NodeJS.ProcessEnv = process.env, roots: string[] = defaultProjectsRoots()): Promise<CompactionCheck> {
  const { transcript, warnings } = sessionTranscript(env, roots);
  const marker = join(request.workspace, 'plan-path');
  if (transcript === null || !existsSync(marker)) return { warnings, stop: null };
  const lines = ledgerLines(request.workspace);
  const rulings = rulingsOf(lines);
  if (compactionsAfter(transcript, statSync(marker).mtimeMs) > rulings.length) {
    return { warnings, stop: rulingStop(request, pendingCount(request.plan, lines)) };
  }
  return { warnings, stop: sddBlock(request, rulings.at(-1)) };
}

export async function compactionStopped(request: Omit<CompactionRequest, 'workspace'>, io: Io): Promise<boolean> {
  const { warnings, stop } = await checkCompaction({ ...request, workspace: await workspaceFor(request.plan) });
  [...warnings, ...(stop ?? [])].forEach((line) => io.err(line));
  return stop !== null;
}
