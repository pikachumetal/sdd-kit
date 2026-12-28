import { setTimeout as sleep } from 'node:timers/promises';
import { DomainError } from '../cli/args.ts';
import { git, gitLines } from '../git/git.ts';
import { resolveConflicts } from './registries.ts';
import { failureReport } from './verify.ts';

export interface MergeAttempt {
  worktree: string;
  stepName: string;
  output: string[];
  report: (line: string) => void;
  // En un merge de sincronización la rama destino es el lado que entra: su ref.
  mergedDestination?: string;
}

export class MergeConflict extends DomainError {
  readonly files: string[];

  constructor(stepName: string, files: string[]) {
    super(`${stepName}: conflicto en ${files.join(', ')}.`);
    this.files = files;
  }
}

// merge.autoStash quita del árbol los cambios sin commitear mientras haya un conflicto a medias.
export function mergeArgs(args: string[]): string[] {
  return ['-c', 'merge.conflictStyle=zdiff3', '-c', 'merge.autoStash=false', 'merge', '-X', 'diff-algorithm=histogram', ...args];
}

async function gitWithOutput(cwd: string, args: string[]): Promise<{ code: number; output: string[] }> {
  const { code, stdout, stderr } = await git(cwd, args);
  const output = `${stdout}\n${stderr}`.split(/\r?\n/).filter((line) => line !== '');
  return { code, output };
}

// Otro proceso git con index.lock tumba git merge (su stash interno o la escritura del índice) antes de tocar el destino.
const INDEX_LOCKED = /index\.lock|could not write index|unable to write index|stash failed/i;
const LOCK_RETRIES = 3;
const LOCK_WAIT_MS = 500;

const indexLocked = (output: string[]) => output.some((line) => INDEX_LOCKED.test(line));
export const mergePrepared = async (worktree: string) => (await git(worktree, ['rev-parse', '--verify', '--quiet', 'MERGE_HEAD'])).code === 0;

export async function runMerge(worktree: string, args: string[]): Promise<{ code: number; output: string[] }> {
  let merged = await gitWithOutput(worktree, mergeArgs(args));
  for (let retry = 0; retry < LOCK_RETRIES && merged.code !== 0 && indexLocked(merged.output) && !(await mergePrepared(worktree)); retry++) {
    await sleep(LOCK_WAIT_MS);
    merged = await gitWithOutput(worktree, mergeArgs(args));
  }
  return merged;
}

// Con MERGE_HEAD, git preparó el merge y fue el hook quien no dejó commitearlo; sin él, git no llegó a empezar.
async function abortedMergeError({ worktree, stepName, output }: MergeAttempt): Promise<DomainError> {
  const prepared = await mergePrepared(worktree);
  await git(worktree, ['merge', '--abort']);
  if (prepared) return new DomainError(`verificación: el hook rechazó el merge.\n${failureReport(output)}`);
  const all = output.join('\n');
  if (indexLocked(output)) {
    return new DomainError(`${stepName}: el índice de '${worktree}' lo tiene bloqueado otro proceso git (index.lock) tras ${LOCK_RETRIES + 1} intentos; el destino no cambió, relanza cuando acabe.\n${all}`);
  }
  return new DomainError(`${stepName}: git merge falló sin conflictos.\n${all}`);
}

export async function completeMergeAttempt(attempt: MergeAttempt, mergeCode: number): Promise<void> {
  if (mergeCode === 0) return;
  const conflicted = await gitLines(attempt.worktree, ['diff', '--name-only', '--diff-filter=U']);
  if (conflicted.length === 0) throw await abortedMergeError(attempt);
  const left = await resolveConflicts(attempt, conflicted);
  if (left.length === 0) return;
  // En un merge de sincronización no se aborta: lo ya unido se queda y una persona resuelve el resto.
  if (attempt.mergedDestination === undefined) await git(attempt.worktree, ['merge', '--abort']);
  throw new MergeConflict(attempt.stepName, left);
}
