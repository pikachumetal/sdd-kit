import { existsSync, readFileSync } from 'node:fs';
import { basename, dirname, join, relative, resolve, sep } from 'node:path';
import { DomainError, UsageError } from '../cli/args.ts';
import { git, samePath, worktrees } from '../git/git.ts';
import { configuredMergeInto } from '../merge/policy.ts';
import { writePackage } from '../tasks/package.ts';
import { requireRepo } from '../tasks/repo.ts';
import { workspaceFor } from '../tasks/workspace.ts';

export type Mode = 'full' | 'lite' | 'spike';

export interface ReviewRequest {
  plan: string;
  base?: string;
  reReview?: string;
  warn?: (message: string) => void;
}

export interface PreparedReview {
  id: string;
  sha: string;
  from: string;
  worktree: string;
  packagePath: string;
  workspace: string;
  specPath: string;
  planPath: string | null;
  mode: Mode;
  diffFiles: string[];
  uncommitted: number;
}

interface Feature {
  root: string;
  folder: string;
  specPath: string;
  planPath: string | null;
  mode: Mode;
}

interface Range {
  from: string;
  fromShort: string;
  head: string;
  sha: string;
}

const ALWAYS_EXCLUDED = [
  ':(exclude,glob).docs/sdd/changes/**/red/**',
  ':(exclude,glob).docs/sdd/changes/**/green/**',
  ':(exclude,attr:linguist-generated)',
];
const OUTPUT_EXCLUDED = ':(exclude,glob).docs/sdd/changes/**/out/**';
const ADD_ATTEMPTS = 3;
const JUST_WRITTEN = /^.*unable to stat just-written file.*$/m;
const FEATURE_ID = /-(?:feature|patch|task)-(\d+)-/;

async function revParse(cwd: string, args: string[]): Promise<string | null> {
  const result = await git(cwd, ['rev-parse', ...args]);
  return result.code === 0 ? result.stdout.trim() : null;
}

export function modeOf(specPath: string): Mode {
  if (!existsSync(specPath)) return 'full';
  const front = /^---\r?\n([\s\S]*?)\r?\n---/.exec(readFileSync(specPath, 'utf8'));
  const mode = front === null ? null : /^mode:\s*(\w+)/m.exec(front[1]);
  return mode?.[1] === 'spike' || mode?.[1] === 'lite' ? mode[1] : 'full';
}

async function locateFeature(plan: string): Promise<Feature> {
  if (!existsSync(plan)) throw new UsageError(`no existe el plan: ${plan}`);
  const root = await requireRepo('commit');
  const folder = dirname(resolve(plan));
  const specPath = join(folder, 'spec.md');
  const planPath = basename(plan) === 'plan.md' ? resolve(plan) : null;
  return { root, folder, specPath, planPath, mode: modeOf(specPath) };
}

async function finalBase(root: string, base: string | undefined): Promise<{ from: string; into: string }> {
  const into = base ?? configuredMergeInto(root);
  if (into === null) throw new UsageError('review brief: sin merge.into en sdd-kit.json; pasa --base <ref>');
  const remote = await revParse(root, ['-q', '--verify', `origin/${into}`]);
  const merged = await git(root, ['merge-base', 'HEAD', into, ...(remote === null ? [] : [remote])]);
  if (merged.code !== 0) throw new DomainError(`no encuentro la base ${into}: ${merged.stderr.trim()}`);
  const from = merged.stdout.trim();
  const count = await git(root, ['rev-list', '--count', `${from}..HEAD`]);
  if (count.stdout.trim() === '0') throw new DomainError(`nada que revisar: la rama no tiene commits sobre ${into}`);
  return { from, into };
}

async function reReviewBase(root: string, rev: string, head: string): Promise<string> {
  const from = await revParse(root, ['-q', '--verify', `${rev}^{commit}`]);
  if (from === null) throw new DomainError(`no existe el commit ${rev}`);
  if (from === head) throw new DomainError(`nada que re-revisar: ${rev} es HEAD`);
  return from;
}

async function rangeOf(root: string, request: ReviewRequest): Promise<Range> {
  const head = (await revParse(root, ['HEAD'])) ?? '';
  const sha = (await revParse(root, ['--short', head])) ?? head;
  const from = request.reReview === undefined ? (await finalBase(root, request.base)).from : await reReviewBase(root, request.reReview, head);
  return { from, fromShort: (await revParse(root, ['--short', from])) ?? from, head, sha };
}

async function needsWorktree(root: string, path: string, range: Range): Promise<boolean> {
  if (!existsSync(path)) return true;
  const known = (await worktrees(root)).some((tree) => samePath(tree.path, path));
  if (!known) throw new DomainError(`${path} existe y no es un worktree de este repo: no la toco`);
  const at = await revParse(path, ['HEAD']);
  if (at !== range.head) throw new DomainError(`el worktree ${path} está en ${(await revParse(path, ['--short', 'HEAD'])) ?? at}, no en ${range.sha}`);
  return false;
}

function pathspecs(feature: Feature, reReview: boolean): string[] {
  if (reReview && feature.mode === 'spike') return ['.', ...ALWAYS_EXCLUDED];
  const folder = relative(feature.root, feature.folder).split(sep).join('/');
  const own = feature.mode === 'spike' ? `:(exclude,glob)${folder}/*.md` : `:(exclude,glob)${folder}/**`;
  return ['.', ...ALWAYS_EXCLUDED, OUTPUT_EXCLUDED, own];
}

async function uncommittedCount(root: string): Promise<number> {
  const status = await git(root, ['status', '--porcelain', '--untracked-files=no']);
  return status.stdout.split('\n').filter((line) => line.trim() !== '').length;
}

async function diffFiles(worktree: string, range: Range, paths: string[]): Promise<string[]> {
  const names = await git(worktree, ['diff', '--name-only', '--diff-filter=d', range.from, range.head, '--', ...paths]);
  return names.stdout.split('\n').filter((line) => line !== '');
}

function featureId(folder: string): string {
  return FEATURE_ID.exec(basename(folder))?.[1] ?? basename(folder);
}

// Git para Windows falla a ratos con ese error, sin causa conocida, y repetir la orden suele bastar.
async function addWorktree(root: string, { path, head }: { path: string; head: string }, warn: ReviewRequest['warn']): Promise<void> {
  for (let attempt = 1; ; attempt++) {
    const added = await git(root, ['worktree', 'add', '--quiet', '--detach', path, head]);
    if (added.code === 0) return;
    const passing = JUST_WRITTEN.exec(added.stderr);
    if (passing === null || attempt === ADD_ATTEMPTS || existsSync(path)) throw new DomainError(`git worktree add: ${added.stderr.trim()}`);
    warn?.(`git worktree add falló y se repite (intento ${attempt + 1} de ${ADD_ATTEMPTS}): ${passing[0].trim()}`);
  }
}

function packageName(request: ReviewRequest, range: Range): string {
  return request.reReview === undefined ? `review-final-${range.sha}.diff` : `review-${range.fromShort}..${range.sha}.diff`;
}

export async function prepareReview(request: ReviewRequest): Promise<PreparedReview> {
  const feature = await locateFeature(request.plan);
  const range = await rangeOf(feature.root, request);
  const id = featureId(feature.folder);
  const worktree = join(dirname(feature.root), `review-${id}-${range.sha}`);
  if (await needsWorktree(feature.root, worktree, range)) await addWorktree(feature.root, { path: worktree, head: range.head }, request.warn);
  const workspace = await workspaceFor(request.plan);
  const paths = pathspecs(feature, request.reReview !== undefined);
  const packagePath = join(workspace, packageName(request, range));
  await writePackage({ plan: request.plan, base: range.from, head: range.head, out: packagePath, pathspecs: paths, deleted: true, cwd: worktree });
  const { specPath, planPath, mode } = feature;
  const files = await diffFiles(worktree, range, paths);
  const uncommitted = await uncommittedCount(feature.root);
  return { id, sha: range.sha, from: range.fromShort, worktree, packagePath, workspace, specPath, planPath, mode, diffFiles: files, uncommitted };
}
