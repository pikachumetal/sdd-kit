import { changedFiles, git } from '../git/git.ts';

export const mergePrepared = async (worktree: string) => (await git(worktree, ['rev-parse', '--verify', '--quiet', 'MERGE_HEAD'])).code === 0;

// Lo que hay en el índice y no salió de fusionar los dos lados. Un fichero en conflicto no cuenta: su resolución es del merge.
async function stagedByOthers(worktree: string): Promise<string[]> {
  const merge = ['merge-tree', '--write-tree', '--name-only', '--no-messages', '-z', '-X', 'diff-algorithm=histogram', 'HEAD', 'MERGE_HEAD'];
  const { code, stdout } = await git(worktree, merge);
  if (code !== 0 && code !== 1) return [];
  const [tree, ...conflicted] = stdout.split('\0');
  return (await changedFiles(worktree, ['--cached', tree])).filter((file) => !conflicted.includes(file));
}

// `git merge --abort` descarta lo que alguien añadió al índice mientras corría un hook: fuera del índice, lo conserva.
export async function abortMerge(worktree: string): Promise<void> {
  if (!(await mergePrepared(worktree))) return;
  const staged = (await stagedByOthers(worktree)).map((file) => `:(top,literal)${file}`);
  if (staged.length > 0) await git(worktree, ['reset', '-q', '--pathspec-from-file=-', '--pathspec-file-nul'], staged.join('\0'));
  await git(worktree, ['merge', '--abort']);
}
