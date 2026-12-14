import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import type { Io } from '../cli/io.ts';
import { parseTiming, type TimingCost } from '../estimation/timing-file.ts';
import { git, gitLines } from '../git/git.ts';
import { measureCost } from '../session/measure.ts';
import { readStart, writeTiming } from '../session/timing.ts';

export type CostRemeasure =
  | { kind: 'ready'; folder: string; cost: TimingCost & { measured: true } }
  | { kind: 'skip' }
  | { kind: 'failed'; reason: string };

export interface CostAmend {
  remeasure: CostRemeasure;
  before: string;
  branch: string;
}

const CHANGES = '.docs/sdd/changes';
const BRANCH = /^(feature|patch)\/(\d+)(?:-|$)/;

function artifactFolder(projectRoot: string, branch: string): string | null {
  const match = BRANCH.exec(branch);
  const changes = join(projectRoot, CHANGES);
  if (match === null || !existsSync(changes)) return null;
  const prefix = new RegExp(`^\\d{8}-\\d{6}-${match[1]}-${match[2]}-`);
  const name = readdirSync(changes).find((entry) => prefix.test(entry) && existsSync(join(changes, entry, 'timing.json')));
  return name === undefined ? null : `${CHANGES}/${name}`;
}

const messageOf = (error: unknown): string => (error instanceof Error ? error.message : String(error)).split('\n')[0]!;

export function remeasureCost(projectRoot: string, branch: string): CostRemeasure {
  const folder = artifactFolder(projectRoot, branch);
  if (folder === null) return { kind: 'skip' };
  try {
    const cost = measureCost({ path: projectRoot, branch, projectsRoots: [], since: readStart(join(projectRoot, folder)) });
    return cost.measured ? { kind: 'ready', folder, cost } : { kind: 'failed', reason: cost.reason };
  } catch (error) {
    return { kind: 'failed', reason: messageOf(error) };
  }
}

// Solo el commit de merge que crea este merge (padres before y la punta de la rama): ni uno ya publicado ni uno de la rama.
async function withoutMergeReason(path: string, { before, branch }: Omit<CostAmend, 'remeasure'>): Promise<string | null> {
  const commits = await gitLines(path, ['rev-list', '--parents', `${before}..HEAD`]);
  if (commits.length === 0) return 'la rama ya estaba fusionada';
  const [tip] = await gitLines(path, ['rev-parse', branch]);
  return commits.some((line) => line.endsWith(` ${before} ${tip}`)) ? null : 'merge en fast-forward';
}

function writeCost(path: string, { folder, cost }: { folder: string; cost: TimingCost }): string | null {
  const timing = parseTiming(join(path, folder, 'timing.json'));
  if (timing === null) return 'sin timing.json legible en el destino';
  if (!timing.measured) return 'el timing.json del cierre no está medido';
  writeTiming(join(path, folder), { ...timing, cost });
  return null;
}

const lastLine = (text: string): string => text.split(/\r?\n/).map((line) => line.trim()).filter(Boolean).at(-1) ?? '';

// Sin deshacer, un índice con la enmienda a medias deja el destino con cambios pendientes para el siguiente merge.
async function amend(path: string, relative: string): Promise<string | null> {
  const added = await git(path, ['add', '--', relative]);
  const amended = added.code === 0 ? await git(path, ['commit', '-q', '--amend', '--no-edit']) : added;
  if (amended.code === 0) return null;
  await git(path, ['reset', '-q', 'HEAD', '--', relative]);
  await git(path, ['checkout', 'HEAD', '--', relative]);
  return `la enmienda falló: ${lastLine(`${amended.stdout}\n${amended.stderr}`) || `git salió con ${amended.code}`}`;
}

async function remeasured(path: string, ready: { folder: string; cost: TimingCost }, merge: Omit<CostAmend, 'remeasure'>): Promise<string | null> {
  const skipped = (await withoutMergeReason(path, merge)) ?? writeCost(path, ready);
  return skipped ?? amend(path, `${ready.folder}/timing.json`);
}

export async function amendWithCost(path: string, { remeasure, ...merge }: CostAmend, io: Io): Promise<void> {
  if (remeasure.kind === 'skip') return;
  if (remeasure.kind === 'failed') return io.err(`timing: no remedido (${remeasure.reason})`);
  const failure = await remeasured(path, remeasure, merge);
  if (failure !== null) return io.err(`timing: no remedido (${failure})`);
  io.out(`timing: remedido hasta el merge (${remeasure.folder.slice(CHANGES.length + 1)})`);
}
