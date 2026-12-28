import { DomainError, UsageError } from '../cli/args.ts';
import type { Io } from '../cli/io.ts';
import { gitLines } from '../git/git.ts';
import { resolveMergePolicy } from './policy.ts';
import { resolveProjectRoot, type MergeOptions } from './run.ts';
import { assertBaseSparesChanges, assertNothingStaged, fetchBase, integrateRef, isIntegrated, remoteForBranch, undoKeepingChanges } from './steps.ts';

const REFUSED: [keyof MergeOptions, string][] = [
  ['into', '--into'], ['tag', '--tag'], ['order', '--order'], ['push', '--push'], ['noPush', '--no-push'], ['verify', '--verify'], ['verifiedAt', '--verified-at'], ['check', '--check'], ['branch', '--branch'],
];

function refuseMergeOptions(options: MergeOptions): void {
  const refused = REFUSED.find(([key]) => options[key] !== null && options[key] !== false);
  if (refused !== undefined) throw new UsageError(`--sync no admite ${refused[1]}`);
}

export async function syncBranch(options: MergeOptions, io: Io): Promise<void> {
  refuseMergeOptions(options);
  const root = resolveProjectRoot(options.projectRoot);
  const { into } = resolveMergePolicy(root);
  const [branch] = await gitLines(root, ['branch', '--show-current']);
  if (branch === undefined) throw new DomainError('base: HEAD desacoplado; --sync integra la base en una rama');
  await assertNothingStaged(root, branch);
  const base = await fetchBase(root, { into, remote: await remoteForBranch(root, into) });
  if (await isIntegrated(root, base)) return io.out(`base: al día: '${base}' ya está en '${branch}'`);
  await assertBaseSparesChanges(root, base, { branch, report: io.out });
  await integrateRef(root, base, { report: io.out, undo: undoKeepingChanges });
}
