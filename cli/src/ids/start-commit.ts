import { DomainError } from '../cli/args.ts';
import { git } from '../git/git.ts';
import { BRANCH_TRAILER, ROADMAP_FILE } from '../roadmap/start.ts';

export interface RoadmapChange {
  text: string;
  message: string[];
}

export const withBranch = (subject: string, branch: string): string[] => [subject, ...(branch === '' ? [] : [`${BRANCH_TRAILER}: ${branch}`])];

export const startMessage = (id: string, branch: string): string[] => withBranch(`docs(roadmap): la ${id} arranca`, branch);

export const messageArgs = (message: string[]): string[] => message.flatMap((paragraph) => ['-m', paragraph]);

async function plumb(cwd: string, args: string[], input?: string): Promise<string> {
  const { code, stdout, stderr } = await git(cwd, args, input);
  if (code !== 0) throw new DomainError(`git ${args[0]} falló en '${cwd}': ${stderr.trim()}`);
  return stdout;
}

async function treeWithRoadmap(cwd: string, base: string, blob: string): Promise<string> {
  const entries = (await plumb(cwd, ['ls-tree', '-z', base])).split('\0');
  const replaced = entries.map((entry) => (entry.endsWith(`\t${ROADMAP_FILE}`) ? entry.replace(/^(\d+ blob) \w+/, `$1 ${blob}`) : entry));
  return (await plumb(cwd, ['mktree', '-z'], replaced.join('\0'))).trim();
}

// Sin worktree ni índice: así no arrastra lo que la integración local tenga sin publicar.
export async function commitRoadmapOn(cwd: string, base: string, { text, message }: RoadmapChange): Promise<string> {
  const blob = (await plumb(cwd, ['hash-object', '-w', '--stdin'], text)).trim();
  const tree = await treeWithRoadmap(cwd, base, blob);
  return (await plumb(cwd, ['commit-tree', tree, '-p', base, ...messageArgs(message)])).trim();
}
