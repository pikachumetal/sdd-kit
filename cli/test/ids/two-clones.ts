import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { header, row, separator } from '../roadmap/project.ts';
import { BRANCH, save, write } from './claim-fixture.ts';
import { git, tempDir } from './helpers.ts';

export interface TwoClones {
  remote: string;
  ana: string;
  anaBranch: string;
  luis: string;
}

export interface ClonesOptions {
  config?: object;
  rows?: string[];
  now?: string[];
  eol?: string;
}

const NO_PUSH = { ids: { mode: 'sequence' }, merge: { into: 'develop', push: false } };

export const MINE = 'roadmap: la 0203 ya es tuya; sigue';
export const TAKEN = /la 0203 ya está en curso: la arrancó Ana el \d{4}-\d{2}-\d{2} a las \d{2}:\d{2}$/;

export const onBranch = (repo: string, branch: string) => git(repo, ['checkout', '-q', '-b', branch]);
export const startable = (id: string, state = '⏳', assignee = '—') => row({ id, state, assignee });

function peopleRoadmap({ rows = [startable('0203'), startable('0204')], now = [], eol = '\n' }: ClonesOptions): string {
  return ['# Roadmap — salas', '', '## Now', '', header, separator, ...now, '', '## Next', '', header, separator, ...rows, ''].join(eol);
}

export function signAs(repo: string, name: string): void {
  git(repo, ['config', 'user.email', `${name.toLowerCase()}@local`]);
  git(repo, ['config', 'user.name', name]);
}

function cloneOf(root: string, name: string): string {
  const dir = join(root, name.toLowerCase());
  git(root, ['clone', '-q', '-c', 'core.autocrlf=false', '-b', 'develop', join(root, 'origin.git'), dir]);
  signAs(dir, name);
  return dir;
}

export function twoClones(options: ClonesOptions = {}): TwoClones {
  const root = tempDir();
  const remote = join(root, 'origin.git');
  const seed = join(root, 'seed');
  git(root, ['init', '-q', '--bare', '-b', 'develop', remote]);
  git(root, ['init', '-q', '-b', 'develop', seed]);
  signAs(seed, 'Fixture');
  git(seed, ['config', 'core.autocrlf', 'false']);
  write(seed, '.docs/sdd/sdd-kit.json', JSON.stringify(options.config ?? NO_PUSH));
  write(seed, 'ROADMAP.md', peopleRoadmap(options));
  save(seed, 'feat: base');
  git(seed, ['push', '-q', remote, 'develop']);
  const ana = cloneOf(root, 'Ana');
  const anaBranch = join(root, 'ana-wt');
  git(ana, ['worktree', 'add', '-q', '-b', BRANCH, anaBranch, 'develop']);
  return { remote, ana, anaBranch, luis: cloneOf(root, 'Luis') };
}

export function publishedRow(clones: TwoClones, id: string): string {
  return git(clones.remote, ['show', 'develop:ROADMAP.md']).split('\n').find((line) => line.startsWith(`| ${id} `)) ?? '';
}

export function installHook(repo: string, name: string, script: string[]): void {
  const path = join(resolve(repo, git(repo, ['rev-parse', '--git-path', 'hooks'])), name);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, ['#!/bin/sh', ...script, ''].join('\n'), { mode: 0o755 });
}
