import { DomainError } from '../cli/args.ts';
import { changedFiles, git, gitLines, hasContentChanges, refreshStat } from '../git/git.ts';
import { abortMerge, mergePrepared } from './abort.ts';
import { completeMergeAttempt, MergeConflict, runMerge, type MergeAttempt } from './attempt.ts';
import { cleanRegistries } from './cleanup.ts';
import { assertNoNumberingClash } from './numbering.ts';
import { isLiveTempWorktree } from './temp-worktree.ts';

export type Report = (line: string) => void;

export interface BaseSync {
  into: string;
  remote: string | null;
}

export interface FeatureMerge {
  branch: string;
  into: string;
  noFf: boolean;
  order: string | null;
}

export async function remoteForBranch(worktree: string, into: string): Promise<string | null> {
  const configured = await git(worktree, ['config', '--get', `branch.${into}.remote`]);
  const remote = configured.code === 0 ? configured.stdout.split(/\r?\n/)[0].trim() : '';
  if (remote !== '') return remote;
  const remotes = (await git(worktree, ['remote'])).stdout.split(/\r?\n/);
  return remotes.includes('origin') ? 'origin' : null;
}

export async function fetchBase(worktree: string, { into, remote }: BaseSync): Promise<string> {
  if (remote === null) return into;
  const fetched = await git(worktree, ['fetch', remote, `+refs/heads/${into}:refs/remotes/${remote}/${into}`]);
  if (fetched.code !== 0) throw new DomainError(`base: no se pudo hacer fetch de '${remote}'.`);
  return `${remote}/${into}`;
}

export const shortHead = async (worktree: string) => (await gitLines(worktree, ['rev-parse', '--short', 'HEAD']))[0];

export async function mergeAndClean(attempt: Omit<MergeAttempt, 'output'>, args: string[]): Promise<void> {
  const { worktree } = attempt;
  const [before] = await gitLines(worktree, ['rev-parse', 'HEAD']);
  const merged = await runMerge(worktree, args);
  try {
    await completeMergeAttempt({ ...attempt, output: merged.output }, merged.code);
  } catch (error) {
    // Un conflicto a medias es para una persona.
    throw error instanceof MergeConflict ? error : await undoFailedMerge(worktree, before, error);
  }
  try {
    await cleanRegistries(worktree, attempt.mergedDestination ?? before, attempt.report);
  } catch (error) {
    throw await undoFailedMerge(worktree, before, error);
  }
}

const pendingChanges = (branch: string) => `base: '${branch}' tiene cambios sin commitear; commitéalos antes de integrar la base`;

export async function assertNothingPending(root: string, branch: string): Promise<void> {
  if ((await hasContentChanges(root)) || (await mergePrepared(root))) throw new DomainError(pendingChanges(branch));
  await refreshStat(root);
}

export async function assertNothingStaged(root: string, branch: string): Promise<void> {
  // Sin --ita-visible-in-index, `git diff` no cuenta lo añadido con `git add -N`, y `git merge` se niega.
  const staged = (await git(root, ['diff', '--quiet', '--cached', '--ita-visible-in-index'])).code !== 0;
  if (staged || (await mergePrepared(root))) throw new DomainError(pendingChanges(branch));
}

export async function assertBaseSparesChanges(root: string, ref: string, { branch, report }: { branch: string; report: Report }): Promise<void> {
  const modified = await changedFiles(root);
  const fromBase = new Set(await changedFiles(root, [`HEAD...${ref}`]));
  const clashing = modified.filter((file) => fromBase.has(file));
  if (clashing.length > 0) throw new DomainError(`${pendingChanges(branch)}: ${clashing.join(', ')}`);
  await refreshStat(root, modified);
  if (modified.length > 0) report(`base: cambios sin commitear que la base no toca, se quedan como están: ${modified.join(', ')}`);
}

export const isIntegrated = async (root: string, ref: string) => (await git(root, ['merge-base', '--is-ancestor', ref, 'HEAD'])).code === 0;

export async function integrateRef(root: string, ref: string, report: Report): Promise<void> {
  if (await isIntegrated(root, ref)) return;
  await assertNoNumberingClash(root, { branch: 'HEAD', destination: ref, destinationName: ref });
  await mergeAndClean({ worktree: root, stepName: 'base', report, mergedDestination: ref }, ['--no-edit', ref]);
  const [branch] = await gitLines(root, ['branch', '--show-current']);
  report(`base: integrada '${ref}' en '${branch}': ${await shortHead(root)}`);
}

export async function syncBaseBranch(worktree: string, base: BaseSync, report: Report): Promise<void> {
  if (base.remote === null) return;
  const remoteRef = await fetchBase(worktree, base);
  if (await isIntegrated(worktree, remoteRef)) return;
  if ((await git(worktree, ['merge', '--ff-only', remoteRef])).code === 0) return;
  await mergeAndClean({ worktree, stepName: 'base', report }, ['--no-edit', remoteRef]);
}

export async function branchMergeBase(worktree: string, branch: string): Promise<string> {
  const [base] = await gitLines(worktree, ['merge-base', 'HEAD', branch]);
  if (base === undefined) throw new DomainError(`merge: '${branch}' no tiene historia común con el destino`);
  return base;
}

export async function mergeFeature(worktree: string, { branch, into, noFf, order }: FeatureMerge, report: Report): Promise<void> {
  await assertNoNumberingClash(worktree, { branch, destination: 'HEAD', destinationName: into });
  const flags = noFf ? ['--no-ff'] : [];
  const orderLine = order === null ? [] : ['-m', `Orden del dev-lead: «${order}»`];
  const message = ['-m', `merge: ${branch} en ${into}`, ...orderLine, '-m', 'Fusión hecha con sdd merge (sdd-kit).'];
  await mergeAndClean({ worktree, stepName: 'merge', report }, [...flags, ...message, branch]);
}

export async function unpublishedCommits(worktree: string, remote: string | null, into: string): Promise<string[]> {
  if (remote === null) return [];
  return gitLines(worktree, ['log', '--format=%h %s', `refs/remotes/${remote}/${into}..refs/heads/${into}`]);
}

export function unpublishedLines(into: string, branch: string, commits: string[]): string[] {
  if (commits.length === 0) return [];
  const header = commits.length === 1 ? `1 commit de '${into}' que no es de ${branch}:` : `${commits.length} commits de '${into}' que no son de ${branch}:`;
  return [`push: también publica ${header}`, ...commits.map((commit) => `- ${commit}`)];
}

export async function remoteMoved(worktree: string, remote: string, branch: string): Promise<boolean> {
  const fetched = await git(worktree, ['fetch', remote, `+refs/heads/${branch}:refs/remotes/${remote}/${branch}`]);
  return fetched.code === 0 && (await git(worktree, ['merge-base', '--is-ancestor', `${remote}/${branch}`, `refs/heads/${branch}`])).code !== 0;
}

export const appendGitError = (message: string, stderr: string) => (stderr.trim() === '' ? message : `${message}\n${stderr.trim()}`);

export async function pushDestination(worktree: string, remote: string, into: string): Promise<'pushed' | 'moved'> {
  const pushed = await git(worktree, ['push', remote, `refs/heads/${into}:refs/heads/${into}`]);
  if (pushed.code === 0) return 'pushed';
  if (await remoteMoved(worktree, remote, into)) return 'moved';
  throw new DomainError(appendGitError(`push: no se pudo publicar '${into}' en '${remote}'.`, pushed.stderr));
}

// `--keep` y no `--merge`, que descarta lo añadido al índice: `--keep` lo saca del índice, deja el fichero como está y se niega si lo perdería.
async function resetKeepingChanges(worktree: string, before: string): Promise<boolean> {
  await abortMerge(worktree);
  const [head] = await gitLines(worktree, ['rev-parse', 'HEAD']);
  if (head === before) return !(await mergePrepared(worktree));
  await refreshStat(worktree, await changedFiles(worktree));
  return (await git(worktree, ['reset', '--keep', before])).code === 0;
}

// Devuelve el aviso de lo que no se pudo deshacer. En un worktree temporal nadie edita: lo que haya lo escribió la verificación.
export async function undoMerge(worktree: string, before: string): Promise<string | null> {
  if (isLiveTempWorktree(worktree)) {
    await git(worktree, ['reset', '--hard', before]);
    return null;
  }
  if (await resetKeepingChanges(worktree, before)) return null;
  const [short] = await gitLines(worktree, ['rev-parse', '--short', before]);
  return `base: el merge no se pudo deshacer sin perder cambios; la rama estaba en ${short}`;
}

class UndoRefused extends DomainError {
  readonly worktree: string;

  constructor(message: string, worktree: string) {
    super(message);
    this.worktree = worktree;
  }
}

// Devuelve el error que hay que lanzar: el que tumbó el merge, con el aviso si no se pudo deshacer.
export async function undoFailedMerge(worktree: string, before: string, cause: unknown): Promise<unknown> {
  const refused = await undoMerge(worktree, before);
  const reason = cause instanceof Error ? cause.message : String(cause);
  const alreadySaid = cause instanceof UndoRefused && cause.worktree === worktree;
  return refused === null || alreadySaid ? cause : new UndoRefused(`${reason}\n${refused}`, worktree);
}
