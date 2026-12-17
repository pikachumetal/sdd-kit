import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { DomainError } from '../cli/args.ts';
import { git } from '../git/git.ts';
import { requireRepo } from './repo.ts';
import { requireRevision } from './revision.ts';
import { workspaceFor } from './workspace.ts';

export interface PackageRequest {
  plan: string;
  base: string;
  head: string;
  out?: string;
  pathspecs?: string[];
  deleted?: boolean;
  cwd?: string;
}

export interface Scope {
  cwd: string;
  range: string;
  paths: string[];
  deleted: boolean;
}

async function output(args: string[], cwd = process.cwd()): Promise<string> {
  return (await git(cwd, args)).stdout;
}

async function checkRange(range: { base: string; head: string }): Promise<number> {
  const { base, head } = range;
  const ancestor = await git(process.cwd(), ['merge-base', '--is-ancestor', base, head]);
  if (ancestor.code !== 0) throw new DomainError(`HEAD is not a descendant of BASE: ${base}..${head}`);
  const count = Number((await output(['rev-list', '--count', `${base}..${head}`])).trim());
  if (count === 0) throw new DomainError(`empty commit range: ${base}..${head}`);
  return count;
}

async function defaultPath(request: PackageRequest): Promise<string> {
  const short = async (rev: string) => (await output(['rev-parse', '--short', rev])).trim();
  const name = `review-${await short(request.base)}..${await short(request.head)}.diff`;
  return join(await workspaceFor(request.plan), name);
}

export function sectionsOf({ range, paths, deleted }: Scope): [string, string[]][] {
  const files = paths.length === 0 ? [] : ['--', ...paths];
  const removed: [string, string[]][] = deleted ? [['Ficheros borrados', ['diff', '--name-only', '--diff-filter=D', range, ...files]]] : [];
  const kept = deleted ? ['--diff-filter=d'] : [];
  return [
    ['Commits', ['log', '--format=medium', range]],
    ['Files changed', ['diff', '--stat', range, ...files]],
    ...removed,
    ['Diff', ['diff', '-U10', ...kept, range, ...files]],
  ];
}

async function packageBody(scope: Scope): Promise<string> {
  const lines = [`# Review package: ${scope.range}`, ''];
  for (const [title, args] of sectionsOf(scope)) lines.push(`## ${title}`, (await output(args, scope.cwd)).replace(/\n$/, ''), '');
  return lines.join('\n');
}

export async function writePackage(request: PackageRequest): Promise<{ path: string; commits: number; bytes: number }> {
  const { base, head } = request;
  await requireRepo('commit');
  await requireRevision(base, 'BASE');
  await requireRevision(head, 'HEAD');
  const commits = await checkRange({ base, head });
  const path = request.out ?? (await defaultPath(request));
  const scope = { cwd: request.cwd ?? process.cwd(), range: `${base}..${head}`, paths: request.pathspecs ?? [], deleted: request.deleted ?? false };
  const body = await packageBody(scope);
  writeFileSync(path, body);
  return { path, commits, bytes: Buffer.byteLength(body) };
}
