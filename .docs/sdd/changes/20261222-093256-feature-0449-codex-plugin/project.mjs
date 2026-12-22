import { execFileSync } from 'node:child_process';
import { cpSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const mold = join(dirname(fileURLToPath(import.meta.url)), 'project');
const git = (cwd, ...args) => execFileSync('git', args, { cwd, stdio: 'ignore' });

export function createProject(scratch, name, kitVersion) {
  const project = join(scratch, 'projects', name);
  rmSync(project, { recursive: true, force: true });
  cpSync(mold, project, { recursive: true });
  if (kitVersion) {
    const marker = { version: kitVersion, channel: 'plugin', ids: { mode: 'sequence' } };
    writeFileSync(join(project, '.docs/sdd/sdd-kit.json'), JSON.stringify(marker));
  }
  git(project, 'init', '-q', '-b', 'develop');
  git(project, 'add', '.');
  git(project, '-c', 'user.name=spike', '-c', 'user.email=spike@example.invalid', 'commit', '-q', '-m', 'init');
  return project;
}
