import { existsSync, statSync } from 'node:fs';
import { join } from 'node:path';
import type { Io } from '../cli/io.ts';
import { compactionTimes, defaultProjectsRoots, readSessionTranscript } from '../session/transcripts.ts';
import { planTaskIds } from './brief.ts';
import { completedTasks, ledgerLines, ledgerPath } from './rulings.ts';
import { PLAN_MARKER } from './workspace.ts';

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

export interface SessionSource {
  env: NodeJS.ProcessEnv;
  roots: string[];
}

interface Ruling {
  task: string;
  sdd: boolean;
}

const RULING = /^Task (\S+): Ruling: compactaci/i;

function rulingsOf(lines: string[]): Ruling[] {
  return lines.flatMap((line) => {
    const match = RULING.exec(line);
    return match ? [{ task: match[1], sdd: /sigo con SDD/i.test(line) }] : [];
  });
}

function pendingCount(plan: string, lines: string[]): number {
  const done = completedTasks(lines);
  return Math.max(1, planTaskIds(plan).filter((id) => !done.has(id)).length);
}

function rulingStop(request: CompactionRequest, pending: number): string[] {
  const ledger = ledgerPath(request.workspace);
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

function sessionText(env: NodeJS.ProcessEnv, roots: string[]): { text: string | null; warnings: string[] } {
  const session = env.CLAUDE_CODE_SESSION_ID;
  if (!session) {
    const warnings = env.CLAUDECODE === '1' ? ['aviso: Claude Code no da el id de la sesión (CLAUDE_CODE_SESSION_ID); no compruebo la compactación'] : [];
    return { text: null, warnings };
  }
  const text = readSessionTranscript(session, roots);
  return { text, warnings: text !== null ? [] : [`aviso: no encuentro el transcript de la sesión ${session}; no compruebo la compactación`] };
}

export function checkCompaction(request: CompactionRequest, env: NodeJS.ProcessEnv = process.env, roots: string[] = defaultProjectsRoots()): CompactionCheck {
  const { text, warnings } = sessionText(env, roots);
  const marker = join(request.workspace, PLAN_MARKER);
  if (text === null || !existsSync(marker)) return { warnings, stop: null };
  const lines = ledgerLines(request.workspace);
  const rulings = rulingsOf(lines);
  const since = statSync(marker).mtimeMs;
  if (compactionTimes(text).filter((time) => time > since).length > rulings.length) {
    return { warnings, stop: rulingStop(request, pendingCount(request.plan, lines)) };
  }
  return { warnings, stop: sddBlock(request, rulings.at(-1)) };
}

export function compactionStopped(request: CompactionRequest, io: Io, source?: SessionSource): boolean {
  const { warnings, stop } = checkCompaction(request, source?.env, source?.roots);
  [...warnings, ...(stop ?? [])].forEach((line) => io.err(line));
  return stop !== null;
}
