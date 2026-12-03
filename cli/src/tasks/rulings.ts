import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { planTaskIds } from './brief.ts';

const MARKERS = ['Ruling:', 'minor (deferred)'];
const COMPLETE = /^Task (\S+): complete\b/;

export function ledgerPath(workspace: string): string {
  return join(workspace, 'progress.md');
}

// Una fila de la tabla del pre-flight puede nombrar un ruling o una task sin serlo.
export function ledgerLines(workspace: string): string[] {
  const ledger = ledgerPath(workspace);
  if (!existsSync(ledger)) return [];
  return readFileSync(ledger, 'utf8').split(/\r?\n/).filter((line) => !line.trimStart().startsWith('|'));
}

export function completedTasks(lines: string[]): Set<string> {
  return new Set(lines.flatMap((line) => COMPLETE.exec(line)?.[1] ?? []));
}

export function listRulings(workspace: string): string[] {
  return ledgerLines(workspace).filter((line) => MARKERS.some((marker) => line.includes(marker)));
}

// La primera task del plan sin `Task <id>: complete`; null sin ninguna completa o con todas.
// ponytail: no comprueba que la primera línea del ledger nombre este plan (el directorio ya es del plan por `plan-path`); si un workspace hereda el ledger de otro plan, compararla.
export function resumeTask(workspace: string, plan: string): string | null {
  const done = completedTasks(ledgerLines(workspace));
  if (done.size === 0) return null;
  return planTaskIds(plan).find((id) => !done.has(id)) ?? null;
}
