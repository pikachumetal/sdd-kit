import { join } from 'node:path';
import { header, row, separator } from '../roadmap/project.ts';
import { BRANCH, save, write } from './claim-fixture.ts';
import { git, tempDir } from './helpers.ts';

export interface TwoClones {
  remote: string;
  ana: string;
  anaBranch: string;
  luis: string;
}

const CONFIG = JSON.stringify({ ids: { mode: 'sequence' }, merge: { into: 'develop', push: false } });
const PEOPLE_ROADMAP = ['# Roadmap — salas', '', '## Now', '', header, separator, '', '## Next', '', header, separator, row({ id: '0203' }), row({ id: '0204' }), ''].join('\n');

function signAs(repo: string, name: string): void {
  git(repo, ['config', 'user.email', `${name.toLowerCase()}@local`]);
  git(repo, ['config', 'user.name', name]);
}

function cloneOf(root: string, name: string): string {
  const dir = join(root, name.toLowerCase());
  git(root, ['clone', '-q', '-c', 'core.autocrlf=false', '-b', 'develop', join(root, 'origin.git'), dir]);
  signAs(dir, name);
  return dir;
}

export function twoClones(): TwoClones {
  const root = tempDir();
  const remote = join(root, 'origin.git');
  const seed = join(root, 'seed');
  git(root, ['init', '-q', '--bare', '-b', 'develop', remote]);
  git(root, ['init', '-q', '-b', 'develop', seed]);
  signAs(seed, 'Fixture');
  git(seed, ['config', 'core.autocrlf', 'false']);
  write(seed, '.docs/sdd/sdd-kit.json', CONFIG);
  write(seed, 'ROADMAP.md', PEOPLE_ROADMAP);
  save(seed, 'feat: base');
  git(seed, ['push', '-q', remote, 'develop']);
  const ana = cloneOf(root, 'Ana');
  const anaBranch = join(root, 'ana-wt');
  git(ana, ['worktree', 'add', '-q', '-b', BRANCH, anaBranch, 'develop']);
  return { remote, ana, anaBranch, luis: cloneOf(root, 'Luis') };
}
