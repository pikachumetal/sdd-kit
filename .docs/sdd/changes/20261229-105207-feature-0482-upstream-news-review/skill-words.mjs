import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const clone = join(process.env.SDD_UPSTREAM_DIR, 'OpenSpec');
const skills = ['apply-change', 'archive-change', 'bulk-archive-change', 'explore', 'propose', 'sync-specs', 'update-change', 'verify-change'];

const git = (...args) => execFileSync('git', ['-C', clone, ...args], { encoding: 'utf8' });
const wordsOf = (tag, path) => git('show', `${tag}:${path}`).split(/\s+/).filter(Boolean).length;

function measure(tag, skill) {
  const folder = `skills/openspec-${skill}`;
  const files = git('ls-tree', '-r', '--name-only', tag, folder).split('\n').filter(Boolean);
  const main = `${folder}/SKILL.md`;
  const references = files.filter((path) => path !== main).reduce((total, path) => total + wordsOf(tag, path), 0);
  return { main: wordsOf(tag, main), references };
}

const rows = skills.map((skill) => ({ skill, before: measure('v2.3.0', skill), after: measure('v2.5.0', skill) }));
const sum = (pick) => rows.reduce((total, row) => total + pick(row), 0);
const lines = [
  'skill | SKILL.md v2.3.0 | SKILL.md v2.5.0 | references v2.5.0',
  ...rows.map(({ skill, before, after }) => `${skill} | ${before.main} | ${after.main} | ${after.references}`),
  `total | ${sum((row) => row.before.main)} | ${sum((row) => row.after.main)} | ${sum((row) => row.after.references)}`,
];
writeFileSync(join(here, 'out', 'openspec-words.txt'), `${lines.join('\n')}\n`);
console.log(lines.join('\n'));
