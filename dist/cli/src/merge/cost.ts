import { existsSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { readText } from '../cli/files.ts';
import type { Io } from '../cli/io.ts';
import type { TimingCost } from '../estimation/timing-file.ts';
import { git, gitLines } from '../git/git.ts';
import { measureCost } from '../session/measure.ts';
import { readStart } from '../session/timing.ts';

export type CostRemeasure =
  | { kind: 'ready'; folder: string; cost: TimingCost & { measured: true } }
  | { kind: 'skip' }
  | { kind: 'failed'; reason: string };

const CHANGES = '.docs/sdd/changes';
const BRANCH = /^(feature|patch)\/(\d+)(?:-|$)/;
const MERGE_PARENTS = 2;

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

async function isMergeCommit(path: string): Promise<boolean> {
  const [line] = await gitLines(path, ['rev-list', '--parents', '-n', '1', 'HEAD']);
  return (line ?? '').split(' ').length > MERGE_PARENTS;
}

function writeCost(path: string, { folder, cost }: { folder: string; cost: TimingCost }): string {
  const relative = `${folder}/timing.json`;
  const file = join(path, relative);
  writeFileSync(file, `${JSON.stringify({ ...JSON.parse(readText(file)), cost }, null, 2)}\n`, 'utf8');
  return relative;
}

// Sin deshacer, un índice con la enmienda a medias deja el destino con cambios pendientes para el siguiente merge.
async function amend(path: string, relative: string): Promise<string | null> {
  const added = await git(path, ['add', '--', relative]);
  const amended = added.code === 0 ? await git(path, ['commit', '-q', '--amend', '--no-edit']) : added;
  if (amended.code === 0) return null;
  await git(path, ['reset', '-q', 'HEAD', '--', relative]);
  await git(path, ['checkout', 'HEAD', '--', relative]);
  return messageOf(`${amended.stderr}${amended.stdout}`.trim() || `git salió con ${amended.code}`);
}

export async function amendWithCost(path: string, remeasure: CostRemeasure, io: Io): Promise<void> {
  if (remeasure.kind === 'skip') return;
  if (remeasure.kind === 'failed') return io.err(`timing: no remedido (${remeasure.reason})`);
  if (!(await isMergeCommit(path))) return io.err('timing: no remedido (merge en fast-forward)');
  const failure = await amend(path, writeCost(path, remeasure));
  if (failure !== null) return io.err(`timing: no remedido (la enmienda falló: ${failure})`);
  io.out(`timing: remedido hasta el merge (${remeasure.folder.slice(CHANGES.length + 1)})`);
}
