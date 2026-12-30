import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { DomainError, UsageError } from '../cli/args.ts';
import type { Io } from '../cli/io.ts';
import { git, gitLines, hasContentChanges, refreshStat, samePath, toplevel } from '../git/git.ts';
import { currentPerson } from '../git/people.ts';
import { runGit, withIntegrationTarget, withMergeLock } from '../merge/integration.ts';
import { configuredMergeInto, configuredMergePush } from '../merge/policy.ts';
import { fetchBase, remoteForBranch, remoteMoved, syncBaseBranch, undoMerge, unpublishedLines } from '../merge/steps.ts';
import { resolveProjectRoot } from '../roadmap/publish.ts';
import { ROADMAP_FILE, STARTS_LOG_FORMAT, assignedTo, hasRow, isOwnStart, isSettled, isStartOf, markStarted, whoStarted, type MarkOutcome, type Starter, type Starting } from '../roadmap/start.ts';
import { raiseCounter, reserveIds } from './next.ts';
import { renumberLines, type IdChange } from './renumber.ts';
import { BRANCH_CHANGE_FOLDERS, BRANCH_ID, BRANCH_ROADMAPS, ID_TAG_PREFIX, TRACKER_BRANCH_ID, idsMode, idsOutsideTask, rowIds } from './scan.ts';
import { commitRoadmapOn, messageArgs, startMessage, withBranch } from './start-commit.ts';
import { refIds, unpublishedReservations, type Reservation } from './unpublished.ts';

export interface ClaimOptions {
  projectRoot: string;
  id: string | null;
  into: string | null;
  reassign: string | null;
  lockTimeoutMinutes: number;
}

interface Claim {
  root: string;
  id: string;
  into: string;
  remote: string;
  push: boolean | null;
  tracker: boolean;
  // Vacía sin rama o en la propia integración: no se puede reconocer después.
  branch: string;
  starting: Starting;
  lockTimeoutMinutes: number;
  io: Io;
}

interface Outcome {
  id: string;
  report: string[];
  // La integración local no pudo recoger lo publicado: la rama no tiene a dónde avanzar.
  behind?: boolean;
}

const ATTEMPTS = 3;
const TAG_ATTEMPTS = 3;
const RENUMBERED_FILES = [...BRANCH_ROADMAPS, '.docs/sdd/steering/debt.md'];
const TASK_ID = /^[0-9]{4}$/;
const TRACKER_ID = /^[0-9]+$/;

type MarkResult = 'marked' | 'published' | 'none' | 'own' | 'later' | 'ambiguous';
type Startable = Exclude<MarkOutcome, { kind: 'assigned' | 'anonymous' }>;
interface LocalStart {
  kind: 'none' | 'own' | 'unnamed';
  starter: Starter | null;
}

const remoteName = (claim: Claim) => `${claim.remote}/${claim.into}`;
const remoteRef = (claim: Claim) => `refs/remotes/${claim.remote}/${claim.into}`;
const localRef = (claim: Claim) => `refs/heads/${claim.into}`;
const takenLine = (claim: Claim, { from, to }: IdChange) => `id: la ${from} ya la tiene otro en ${remoteName(claim)}; la ${from} pasa a ${to}`;
const artifactPattern = (id: string) => new RegExp(`(-(?:feature|task|patch|proposal)-)${id}(?=-)`);

function rewriteFile(path: string, changes: IdChange[], remoteLines: Set<string>): void {
  const text = readFileSync(path, 'utf8');
  const eol = text.includes('\r\n') ? '\r\n' : '\n';
  const lines = changes.reduce((current, change) => renumberLines(current, change, remoteLines), text.split(/\r?\n/));
  writeFileSync(path, lines.join(eol));
}

async function remoteLinesOf(target: string, claim: Claim, file: string): Promise<string[]> {
  return gitLines(target, ['show', `${remoteRef(claim)}:${file}`]);
}

async function moveOwnFolders(target: string, claim: Claim, { from, to }: IdChange): Promise<void> {
  for (const folder of BRANCH_CHANGE_FOLDERS.filter((relative) => existsSync(join(target, relative)))) {
    const published = new Set(await gitLines(target, ['ls-tree', '-d', '--name-only', `${remoteRef(claim)}:${folder}`]));
    const own = readdirSync(join(target, folder)).filter((name) => artifactPattern(from).test(name) && !published.has(name));
    for (const name of own) await runGit(target, ['mv', `${folder}/${name}`, `${folder}/${name.replace(artifactPattern(from), `$1${to}`)}`]);
  }
}

async function nextFreeIds(claim: Claim, count: number): Promise<string[]> {
  return count === 0 ? [] : reserveIds({ root: claim.root, io: claim.io }, count, claim.lockTimeoutMinutes);
}

function startRow(text: string, id: string, { starting }: Claim): Startable {
  const outcome = markStarted(text.split('\n'), id, starting);
  if (outcome.kind === 'anonymous') throw new DomainError('sin user.name: git config user.name "<tu nombre>"');
  if (outcome.kind === 'assigned') {
    throw new DomainError(`la ${id} está asignada a ${outcome.to}; con el «sí» del usuario, relanza con --reassign "${outcome.to}"`);
  }
  return outcome;
}

async function roadmapLines(target: string, ref: string): Promise<string[]> {
  return (await git(target, ['show', `${ref}:${ROADMAP_FILE}`])).stdout.split('\n');
}

async function starterIn(target: string, claim: Claim, ref: string): Promise<Starter | null> {
  const rowPattern = `-G^\\| *${claim.id} *\\|`;
  const log = await gitLines(target, ['log', STARTS_LOG_FORMAT, '--no-merges', '--date=format-local:%Y-%m-%d a las %H:%M', '--unified=0', rowPattern, ref, '--', ROADMAP_FILE]);
  return whoStarted(log, claim.id);
}

function inProgress(claim: Claim, starter: Starter | null, where: string): DomainError {
  const taken = `la ${claim.id} ya está en curso`;
  return new DomainError(starter ? `${taken}: la arrancó ${starter.name} el ${starter.when}` : `${taken} en ${where}`);
}

const isOwn = (claim: Claim, lines: string[], starter: Starter | null) => isOwnStart(lines, claim.id, { starter, person: claim.starting.person, branch: claim.branch });

// Un arranque que solo está en la integración local; el de otro para.
async function localStart(target: string, claim: Claim): Promise<LocalStart> {
  const lines = await roadmapLines(target, localRef(claim));
  if (!isSettled(lines, claim.id)) return { kind: 'none', starter: null };
  const starter = await starterIn(target, claim, localRef(claim));
  if (starter && claim.remote !== '' && (await isAncestor(target, starter.sha, remoteRef(claim)))) return { kind: 'none', starter };
  if (isOwn(claim, lines, starter)) return { kind: 'own', starter };
  // Las versiones que no apuntaban la rama dejaron arranques sin ella.
  if (starter?.branch === '' && isStartOf(lines, claim.id, { starter, person: claim.starting.person })) return { kind: 'unnamed', starter };
  throw inProgress(claim, starter, `'${claim.into}' local`);
}

async function assertLocalStartIsNamed(target: string, claim: Claim): Promise<void> {
  const { kind, starter } = await localStart(target, claim);
  if (kind === 'unnamed') throw inProgress(claim, starter, `'${claim.into}' local`);
}

async function markRow(target: string, claim: Claim, id: string): Promise<MarkResult> {
  const path = join(target, ROADMAP_FILE);
  if (!existsSync(path)) return 'none';
  const outcome = startRow(readFileSync(path, 'utf8'), id, claim);
  if (outcome.kind === 'taken') return 'own';
  if (outcome.kind !== 'marked') return outcome.kind;
  writeFileSync(path, outcome.lines.join('\n'));
  await runGit(target, ['add', '--', ROADMAP_FILE]);
  await runGit(target, ['commit', '-q', ...messageArgs(startMessage(id, claim.branch))]);
  return 'marked';
}

function markLine(claim: Claim, id: string, result: MarkResult): string[] {
  if (result === 'none') return [];
  if (result === 'own') return [`roadmap: la ${id} ya es tuya; sigue`];
  if (result === 'later') return [`roadmap: la ${id} está en Later; no se marca: súbela a Next con su brief`];
  if (result === 'ambiguous') return [`roadmap: la ${id} no es una sola fila de Next; no se marca`];
  if (result === 'published') return [`roadmap: la ${id} pasa a 🔄 en Now; publicada en ${remoteName(claim)}`];
  return [`roadmap: la ${id} pasa a 🔄 en Now de '${claim.into}' local, sin publicar`];
}

// Con la rama: si la fila ya estaba 🔄, este commit pasa a ser el que la arrancó.
async function commitRenumbering(target: string, claim: Claim, { changes, files }: { changes: IdChange[]; files: string[] }): Promise<void> {
  await runGit(target, ['add', '--', ...files]);
  if ((await git(target, ['diff', '--cached', '--quiet'])).code === 0) return;
  const subject = changes.map(({ from, to }) => `la ${from} pasa a ${to}`).join(', ');
  await runGit(target, ['commit', '-q', ...messageArgs(withBranch(`chore(roadmap): ${subject}`, claim.branch))]);
}

async function renumber(target: string, claim: Claim, taken: string[]): Promise<IdChange[]> {
  const fresh = await nextFreeIds(claim, taken.length);
  const changes = taken.map((from, index) => ({ from, to: fresh[index]! }));
  if (changes.length === 0) return changes;
  const files = RENUMBERED_FILES.filter((file) => existsSync(join(target, file)));
  for (const file of files) rewriteFile(join(target, file), changes, new Set(await remoteLinesOf(target, claim, file)));
  for (const change of changes) await moveOwnFolders(target, claim, change);
  await commitRenumbering(target, claim, { changes, files });
  return changes;
}

export function isBusyRef(stderr: string): boolean {
  return stderr.includes('cannot lock ref');
}

async function pushInto(target: string, claim: Claim): Promise<'pushed' | 'moved' | 'protected'> {
  return pushAs(target, claim, localRef(claim));
}

async function pushAs(target: string, claim: Claim, commit: string): Promise<'pushed' | 'moved' | 'protected'> {
  const pushed = await git(target, ['push', claim.remote, `${commit}:refs/heads/${claim.into}`]);
  if (pushed.code === 0) return 'pushed';
  return isBusyRef(pushed.stderr) || (await remoteMoved(target, claim.remote, claim.into)) ? 'moved' : 'protected';
}

async function remoteTagCommit(target: string, claim: Claim, id: string): Promise<string | null> {
  const listed = await runGit(target, ['ls-remote', '--tags', claim.remote, `refs/tags/${ID_TAG_PREFIX}${id}`]);
  return listed === '' ? null : listed.split(/\s+/)[0]!;
}

async function isAncestor(target: string, commit: string, ref: string): Promise<boolean> {
  return (await git(target, ['merge-base', '--is-ancestor', commit, ref])).code === 0;
}

async function tagStep(target: string, claim: Claim, id: string): Promise<'mine' | 'fixed' | 'taken' | 'retry'> {
  const tagged = await remoteTagCommit(target, claim, id);
  if (tagged !== null) return (await isAncestor(target, tagged, claim.into)) ? 'mine' : 'taken';
  const tag = `${ID_TAG_PREFIX}${id}`;
  await runGit(target, ['tag', '-f', tag, claim.into]);
  return (await git(target, ['push', claim.remote, `refs/tags/${tag}`])).code === 0 ? 'fixed' : 'retry';
}

function fixedLine(claim: Claim, id: string): string {
  const reason = claim.push === true ? 'no admite push directo' : `no se publica (${claim.push === false ? 'merge.push: false' : 'sin merge.push'})`;
  return `push: '${claim.into}' ${reason}; id fijado con la etiqueta ${ID_TAG_PREFIX}${id}`;
}

async function claimWithTag(target: string, claim: Claim, outcome: Outcome): Promise<Outcome> {
  let { id } = outcome;
  const report = [...outcome.report];
  for (let attempt = 1; attempt <= TAG_ATTEMPTS; attempt++) {
    const step = await tagStep(target, claim, id);
    if (step === 'mine') return { id, report: [...report, `id: ${id} ya fijada con la etiqueta ${ID_TAG_PREFIX}${id}`] };
    if (step === 'fixed') return { id, report: [...report, fixedLine(claim, id)] };
    if (step === 'taken') {
      const [change] = await renumber(target, claim, [id]);
      report.push(takenLine(claim, change!));
      id = change!.to;
    }
  }
  throw new DomainError(`push: no se pudo fijar la etiqueta ${ID_TAG_PREFIX}${id} en '${claim.remote}'.`);
}

async function claimWithoutRow(target: string, claim: Claim): Promise<Outcome> {
  const taken = (await idsOutsideTask(claim.root)).includes(claim.id) || (await refIds(target, remoteRef(claim))).has(claim.id);
  if (!taken) {
    await raiseCounter({ root: claim.root, io: claim.io }, claim.id, claim.lockTimeoutMinutes);
    return { id: claim.id, report: [`id: ${claim.id} libre en ${remoteName(claim)}`] };
  }
  const [to] = await nextFreeIds(claim, 1);
  return { id: to!, report: [takenLine(claim, { from: claim.id, to: to! })] };
}

async function publishRow(target: string, claim: Claim, reservations: Reservation[]): Promise<Outcome | 'moved'> {
  await assertLocalStartIsNamed(target, claim);
  const others = reservations.filter((reservation) => !reservation.ids.includes(claim.id)).map((reservation) => reservation.commit);
  const remoteIds = await refIds(target, remoteRef(claim));
  const taken = [...new Set(reservations.flatMap((reservation) => reservation.ids))].filter((id) => remoteIds.has(id)).sort();
  const changes = await renumber(target, claim, taken);
  const id = changes.find((change) => change.from === claim.id)?.to ?? claim.id;
  await syncBaseBranch(target, { into: claim.into, remote: claim.remote }, claim.io.out);
  const mark = await markRow(target, claim, id);
  const report = changes.map((change) => takenLine(claim, change));
  const pushed = claim.push === true ? await pushInto(target, claim) : 'protected';
  if (pushed === 'moved') return 'moved';
  if (pushed === 'protected') {
    const tagged = await claimWithTag(target, claim, { id, report });
    return { ...tagged, report: [...tagged.report, ...markLine(claim, tagged.id, mark)] };
  }
  const published = [...unpublishedLines(claim.into, `la ${claim.id}`, others), `id: ${id} es tuya; publicada en ${remoteName(claim)}`];
  return { id, report: [...report, ...published, ...markLine(claim, id, mark === 'marked' ? 'published' : mark)] };
}

function rowTitle(line: string): string {
  return /\*\*(.+?)\*\*/.exec(line)?.[1] ?? (line.split('|')[2] ?? '').trim();
}

async function publishedRowTitle(target: string, claim: Claim): Promise<string | null> {
  for (const file of BRANCH_ROADMAPS) {
    const row = (await remoteLinesOf(target, claim, file)).find((line) => rowIds([line])[0] === claim.id);
    if (row !== undefined) return rowTitle(row);
  }
  return null;
}

// Con el ticket del tracker no hay id que reservar ni línea que lo cuente.
const alreadyThere = (claim: Claim) => (claim.tracker ? [] : [`id: ${claim.id} ya estaba en ${remoteName(claim)}`]);
const nothingToPublish = (idLines: string[]) => idLines.map((line) => `${line}; nada que publicar`);

async function alreadyPublished(target: string, claim: Claim): Promise<string[] | null> {
  if ((await refIds(target, claim.into)).has(claim.id)) return alreadyThere(claim);
  const title = await publishedRowTitle(target, claim);
  return title === null ? null : alreadyThere(claim).map((line) => `${line} («${title}»)`);
}

async function attemptClaim(target: string, claim: Claim): Promise<Outcome | 'moved'> {
  await fetchBase(target, claim);
  await runGit(target, ['fetch', claim.remote, `+refs/tags/${ID_TAG_PREFIX}*:refs/tags/${ID_TAG_PREFIX}*`]);
  const reservations = await unpublishedReservations(target, remoteRef(claim), claim.into);
  if (reservations.some((reservation) => reservation.ids.includes(claim.id))) return publishRow(target, claim, reservations);
  const published = await alreadyPublished(target, claim);
  return published ? markPublished(target, claim, published) : claimWithoutRow(target, claim);
}

// Sin poder recogerlo, lo publicado se queda publicado y la integración local vuelve a como estaba.
async function integratePublished(target: string, claim: Claim, before: string): Promise<{ behind: boolean; lines: string[] }> {
  try {
    await syncBaseBranch(target, { into: claim.into, remote: claim.remote }, claim.io.out);
    return { behind: false, lines: [] };
  } catch (error) {
    if (!(error instanceof DomainError)) throw error;
    const refused = await undoMerge(target, before);
    const [reason] = error.message.split('\n');
    return { behind: true, lines: [`${claim.into}: no integra la fila publicada; hazlo con sdd merge o a mano: ${reason}`, ...(refused === null ? [] : [refused])] };
  }
}

async function resume(target: string, claim: Claim): Promise<Outcome> {
  const lines = await roadmapLines(target, remoteRef(claim));
  const starter = await starterIn(target, claim, remoteRef(claim));
  if (!isOwn(claim, lines, starter)) throw inProgress(claim, starter, remoteName(claim));
  const { behind, lines: pending } = await integratePublished(target, claim, await runGit(target, ['rev-parse', 'HEAD']));
  return { id: claim.id, behind, report: [...nothingToPublish(alreadyThere(claim)), ...markLine(claim, claim.id, 'own'), ...pending] };
}

async function markLocally(target: string, claim: Claim): Promise<MarkResult> {
  await assertLocalStartIsNamed(target, claim);
  return markRow(target, claim, claim.id);
}

// Quien ya la confirmó como suya en la integración local no vuelve a confirmarla.
function startingOver(claim: Claim, local: LocalStart, lines: string[]): Claim {
  return local.kind === 'none' ? claim : { ...claim, starting: { ...claim.starting, reassign: assignedTo(lines, claim.id) } };
}

async function publishStart(target: string, claim: Claim, idLines: string[]): Promise<Outcome | 'moved'> {
  const before = await runGit(target, ['rev-parse', 'HEAD']);
  await syncBaseBranch(target, { into: claim.into, remote: claim.remote }, claim.io.out);
  const lines = await roadmapLines(target, remoteRef(claim));
  const outcome = startRow(lines.join('\n'), claim.id, startingOver(claim, await localStart(target, claim), lines));
  if (outcome.kind !== 'marked') return 'moved';
  const commit = await commitRoadmapOn(target, remoteRef(claim), { text: outcome.lines.join('\n'), message: startMessage(claim.id, claim.branch) });
  const pushed = await pushAs(target, claim, commit);
  if (pushed === 'moved') return 'moved';
  if (pushed === 'protected') return { id: claim.id, report: [...idLines, ...markLine(claim, claim.id, await markLocally(target, claim))] };
  const { behind, lines: pending } = await integratePublished(target, claim, before);
  return { id: claim.id, behind, report: [...idLines, ...markLine(claim, claim.id, 'published'), ...pending] };
}

// La fila que ya está en el remoto; sin nada que marcar, la integración local no se toca.
async function markPublished(target: string, claim: Claim, idLines: string[]): Promise<Outcome | 'moved'> {
  const lines = await roadmapLines(target, remoteRef(claim));
  if (isSettled(lines, claim.id)) return resume(target, claim);
  const starting = startingOver(claim, await localStart(target, claim), lines);
  const { kind } = startRow(lines.join('\n'), claim.id, starting);
  if (kind === 'marked') return publishStart(target, claim, idLines);
  return { id: claim.id, report: [...nothingToPublish(idLines), ...markLine(claim, claim.id, kind === 'taken' ? 'own' : kind)] };
}

// La fila que solo está en la integración local no la ve nadie más: se publica con ella o se queda ahí.
async function markUnpublished(target: string, claim: Claim): Promise<Outcome | 'moved'> {
  const { kind } = startRow((await roadmapLines(target, localRef(claim))).join('\n'), claim.id, claim);
  if (kind !== 'marked' && kind !== 'taken') return { id: claim.id, report: markLine(claim, claim.id, kind) };
  await syncBaseBranch(target, { into: claim.into, remote: claim.remote }, claim.io.out);
  const mark = await markLocally(target, claim);
  const pushed = (mark === 'marked' || mark === 'own') && claim.push === true ? await pushInto(target, claim) : 'protected';
  if (pushed === 'moved') return 'moved';
  return { id: claim.id, report: markLine(claim, claim.id, pushed === 'pushed' ? 'published' : mark) };
}

async function attemptTracker(target: string, claim: Claim): Promise<Outcome | 'moved'> {
  await fetchBase(target, claim);
  const published = hasRow(await roadmapLines(target, remoteRef(claim)), claim.id);
  return published ? markPublished(target, claim, []) : markUnpublished(target, claim);
}

async function attemptLocal(target: string, claim: Claim): Promise<Outcome> {
  return { id: claim.id, report: markLine(claim, claim.id, await markLocally(target, claim)) };
}

// Lo que no tiene seguimiento cuenta como en `git status`; lo que sí, solo si cambia su contenido (patch 0318).
async function hasPendingChanges(root: string): Promise<boolean> {
  const untracked = (await runGit(root, ['status', '--porcelain'])).split('\n').some((line) => line.startsWith('??'));
  return untracked || hasContentChanges(root);
}

async function assertClean(target: string): Promise<void> {
  if (await hasPendingChanges(target)) {
    throw new DomainError(`destino con cambios: ${target}; límpialo y relanza sdd id claim`);
  }
  await refreshStat(target);
}

type Attempt = (target: string, claim: Claim) => Promise<Outcome | 'moved'>;

async function restore(target: string, before: string): Promise<void> {
  await git(target, ['merge', '--abort']);
  await git(target, ['reset', '-q', '--hard', before]);
}

async function claimIn(target: string, claim: Claim, tryClaim: Attempt): Promise<Outcome> {
  await assertClean(target);
  const before = await runGit(target, ['rev-parse', 'HEAD']);
  try {
    for (let attempt = 1; attempt <= ATTEMPTS; attempt++) {
      if (attempt > 1) await runGit(target, ['reset', '-q', '--hard', before]);
      const outcome = await tryClaim(target, claim);
      if (outcome !== 'moved') return outcome;
    }
    throw new DomainError(`push: '${claim.into}' sigue moviéndose en '${claim.remote}' tras ${ATTEMPTS} intentos; relanza sdd id claim en un rato`);
  } catch (error) {
    await restore(target, before);
    throw error;
  }
}

async function hasOwnCommits(root: string, into: string): Promise<boolean> {
  return (await gitLines(root, ['rev-list', 'HEAD', '--not', `refs/heads/${into}`])).length > 0;
}

async function renameBranch(claim: Claim, branch: string, renamed: string): Promise<string[]> {
  if ((await git(claim.root, ['rev-parse', '--verify', '--quiet', `refs/heads/${renamed}`])).code === 0) {
    return [`rama: ya existe ${renamed}; no se renombra`];
  }
  await runGit(claim.root, ['branch', '-m', branch, renamed]);
  return [`rama: ${branch} → ${renamed}`, `worktree: la carpeta sigue en ${claim.root}`];
}

async function fastForward(claim: Claim): Promise<string[]> {
  if (await isAncestor(claim.root, `refs/heads/${claim.into}`, 'HEAD')) return [];
  if (await hasContentChanges(claim.root)) return [`rama: cambios sin commitear; no avanza a ${claim.into}`];
  await refreshStat(claim.root);
  await runGit(claim.root, ['merge', '-q', '--ff-only', `refs/heads/${claim.into}`]);
  return [];
}

async function settleBranch(claim: Claim, branch: string, id: string): Promise<string[]> {
  if (branch === '' || branch === claim.into) return [];
  const renamed = branch.replace(new RegExp(`(^|/)${claim.id}(?=$|-)`), `$1${id}`);
  if (await hasOwnCommits(claim.root, claim.into)) {
    return renamed === branch ? [] : [`rama: tiene commits propios; no se renombra: hazlo tú a ${renamed}`];
  }
  const lines = renamed === branch ? [] : await renameBranch(claim, branch, renamed);
  return [...lines, ...(await fastForward(claim))];
}

type RemoteCheck = { remote: string } | { reason: string; local: boolean };

async function claimRemote(root: string, into: string): Promise<RemoteCheck> {
  const top = await toplevel(root);
  if (top !== null && !samePath(top, root)) return { reason: 'sin comprobar en el remoto: la raíz del proyecto no es la del repositorio;', local: false };
  const remote = top === null ? null : await remoteForBranch(root, into);
  if (remote === null || (await runGit(root, ['ls-remote', '--heads', remote, into])) === '') return { reason: 'sin remoto:', local: await hasBranch(root, into) };
  return { remote };
}

async function hasBranch(root: string, branch: string): Promise<boolean> {
  return (await git(root, ['rev-parse', '--verify', '--quiet', `refs/heads/${branch}`])).code === 0;
}

function taskId(options: ClaimOptions, branch: string): string {
  const id = options.id ?? BRANCH_ID.exec(branch)?.[1];
  if (id === undefined) throw new UsageError(`--id: la rama '${branch}' no lleva id; pásalo con --id`);
  if (!TASK_ID.test(id)) throw new UsageError(`--id debe ser un id de cuatro cifras: '${id}'`);
  return id;
}

function trackerId(options: ClaimOptions, branch: string): string {
  const id = options.id ?? TRACKER_BRANCH_ID.exec(branch)?.[1];
  if (id === undefined) throw new UsageError(`--id: la rama '${branch}' no lleva id; pásalo con --id`);
  if (!TRACKER_ID.test(id)) throw new UsageError(`--id debe ser el número del ticket: '${id}'`);
  return id;
}

function attemptFor(found: RemoteCheck, tracker: boolean): Attempt {
  if ('reason' in found) return attemptLocal;
  return tracker ? attemptTracker : attemptClaim;
}

async function newClaim(options: ClaimOptions, io: Io, branch: string): Promise<{ claim: Claim; found: RemoteCheck; tracker: boolean }> {
  const root = resolveProjectRoot(options.projectRoot);
  const tracker = idsMode(root) === 'tracker';
  const id = tracker ? trackerId(options, branch) : taskId(options, branch);
  const into = options.into ?? configuredMergeInto(root) ?? 'develop';
  const found = await claimRemote(root, into);
  const remote = 'remote' in found ? found.remote : '';
  const starting = { person: await currentPerson(root), reassign: options.reassign };
  return { claim: { root, id, into, remote, push: configuredMergePush(root), tracker, branch: branch === into ? '' : branch, starting, lockTimeoutMinutes: options.lockTimeoutMinutes, io }, found, tracker };
}

export async function claimIds(options: ClaimOptions, io: Io): Promise<string> {
  const [branch = ''] = await gitLines(resolveProjectRoot(options.projectRoot), ['branch', '--show-current']);
  const { claim, found, tracker } = await newClaim(options, io, branch);
  if ('reason' in found && !tracker) io.out(`${found.reason} la ${claim.id} vale (contador local)`);
  if ('reason' in found && !found.local) return claim.id;
  const attempt = attemptFor(found, tracker);
  const outcome = await withMergeLock(claim.root, { branch, io, minutes: claim.lockTimeoutMinutes }, () => withIntegrationTarget(claim.root, claim.into, (target) => claimIn(target, claim, attempt)));
  const settled = outcome.behind ? [] : await settleBranch(claim, branch, outcome.id);
  [...outcome.report, ...settled].forEach((line) => io.out(line));
  return outcome.id;
}
