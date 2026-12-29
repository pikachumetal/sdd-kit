import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const outFile = (name) => join(here, 'out', name);

const sources = {
  OpenSpec: { clone: 'OpenSpec', from: 'v2.2.0', to: 'v2.5.0', read: readOpenSpec },
  SpecKit: { clone: 'spec-kit', from: 'v1.2.6', to: 'v1.5.1', read: readSpecKit },
  impeccable: { clone: 'impeccable', from: 'skill-v4.13.15', to: 'skill-v4.13.22', read: readImpeccable },
  Wondel: { clone: 'wondelai-skills', from: 'v1.8.0', to: 'v1.11.0', read: readWondel },
};

function git(source, args) {
  const root = process.env.SDD_UPSTREAM_DIR;
  if (!root) throw new Error('falta SDD_UPSTREAM_DIR');
  return execFileSync('git', ['-C', join(root, source.clone), ...args], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
}

function changelogEntries(source, headingPattern, bulletPattern) {
  const stop = source.from.slice(1);
  const entries = [];
  let version = null;
  for (const line of git(source, ['show', `${source.to}:CHANGELOG.md`]).split(/\r?\n/)) {
    version = line.match(headingPattern)?.[1] ?? version;
    if (version === stop) break;
    if (!version || !bulletPattern.test(line)) continue;
    const index = entries.filter((entry) => entry.version === version).length + 1;
    entries.push({ version, ref: `${version}/${index}`, title: line.slice(2) });
  }
  return entries;
}

function readOpenSpec(source) {
  return changelogEntries(source, /^## (\d+\.\d+\.\d+)/, /^- \[#\d+\]/).map((entry) => ({
    ...entry,
    title: entry.title.replace(/^\[(#\d+)\].*?Thanks \[@[^\]]*\]\([^)]*\)! - /, '$1 '),
  }));
}

function readSpecKit(source) {
  return changelogEntries(source, /^## \[?(\d+\.\d+\.\d+)/, /^- /);
}

function readImpeccable(source) {
  const log = git(source, ['log', '--first-parent', '--format=%h%x1f%s%x1f%b%x1e', `${source.from}..${source.to}`]);
  return log.split('\x1e').filter((record) => record.trim()).map((record) => {
    const [ref, subject, body = ''] = record.trim().split('\x1f');
    const pull = subject.match(/^Merge pull request (#\d+)/);
    const title = pull ? `${pull[1]} ${body.trim().split('\n')[0]}` : subject;
    return { version: source.to, ref, title };
  });
}

function readWondel(source) {
  const added = git(source, ['diff', '--diff-filter=A', '--name-only', source.from, source.to]).split('\n');
  return added.filter((path) => /^[^/]+\/SKILL\.md$/.test(path)).map((path) => {
    const skill = dirname(path);
    return { version: source.to, ref: skill, title: skill };
  });
}

function extract() {
  const rows = Object.entries(sources).flatMap(([name, source]) =>
    source.read(source).map(({ version, ref, title }) => [name, version, ref, title.replaceAll('\t', ' ')].join('\t')));
  mkdirSync(join(here, 'out'), { recursive: true });
  writeFileSync(outFile('entries.tsv'), `source\tversion\tref\ttitle\n${rows.join('\n')}\n`);
  for (const name of Object.keys(sources)) {
    console.log(`${name}: ${rows.filter((row) => row.startsWith(`${name}\t`)).length} entradas`);
  }
}

function readTable(name) {
  if (!existsSync(outFile(name))) return [];
  const [header, ...lines] = readFileSync(outFile(name), 'utf8').trim().split(/\r?\n/);
  const fields = header.split('\t');
  return lines.map((line) => Object.fromEntries(line.split('\t').map((value, index) => [fields[index], value])));
}

function countLine(name, entries, rowOf) {
  const counts = {};
  for (const entry of entries) {
    const row = rowOf.get(`${name}\t${entry.ref}`) ?? '?';
    counts[row] = (counts[row] ?? 0) + 1;
  }
  return `${name}: ${entries.length} entradas · ${Object.entries(counts).map((pair) => pair.join('=')).join(' ')}`;
}

function checkCoverage(names, research) {
  const rowIds = new Set([...research.matchAll(/^\| ((?:OS|SK|IM|WO)-\w+) \|/gm)].map((match) => match[1]));
  const allClassified = readTable('classified.tsv');
  const entries = readTable('entries.tsv').filter((entry) => names.includes(entry.source));
  const rowOf = new Map(allClassified.map((item) => [`${item.source}\t${item.ref}`, item.row]));
  names.forEach((name) => console.log(countLine(name, entries.filter((entry) => entry.source === name), rowOf)));
  const missing = entries.filter((entry) => !rowOf.has(`${entry.source}\t${entry.ref}`));
  const problems = [
    ...missing.map((entry) => `falta: ${entry.source} ${entry.ref} ${entry.title}`),
    ...allClassified.filter((item) => !rowIds.has(item.row)).map((item) => `fila inexistente: ${item.row} (${item.ref})`),
    ...[...rowIds].filter((id) => !allClassified.some((item) => item.row === id)).map((id) => `fila sin entradas: ${id}`),
  ];
  problems.forEach((problem) => console.log(problem));
  console.log(`sin clasificar: ${missing.length}`);
  return problems.length === 0;
}

function sourceFileExists(name, tag, path) {
  try {
    git(sources[name], ['cat-file', '-e', `${tag}:${path}`]);
    return true;
  } catch {
    return false;
  }
}

function brokenPaths(research) {
  const root = execFileSync('git', ['rev-parse', '--show-toplevel'], { cwd: here, encoding: 'utf8' }).trim();
  const roadmap = readFileSync(join(root, 'ROADMAP.md'), 'utf8');
  const cited = new Set([...research.matchAll(/`(\w+)@([\w.-]+):([^`]+)`/g)].map((match) => match.slice(1).join('\t')));
  const upstream = [...cited].map((item) => item.split('\t')).filter(([name, tag, path]) => !sources[name] || !sourceFileExists(name, tag, path));
  const kit = [...research.matchAll(/`kit:([^`]+)`/g)].filter((match) => !existsSync(join(root, match[1])));
  const links = [...research.matchAll(/\[([^\]]*)\]\((?!https?:)([^)#]+)[^)]*\)/g)];
  const local = links.filter((match) => !existsSync(join(here, match[2])));
  const rows = links.filter((match) => match[2].endsWith('ROADMAP.md') && !roadmap.includes(`| ${match[1]} |`));
  return [...upstream.map((item) => item.join(' ')), ...[...kit, ...local, ...rows].map((match) => match[0])];
}

function checkProposals(research) {
  const lines = research.split(/\r?\n/).filter((line) => /^- R\d+ — /.test(line));
  const malformed = lines.filter((line) => !/ · resuelve: .*\]\([^)]+\).* · fuente: .*`\w+@[\w.-]+:[^`]+`.* → /.test(line));
  const broken = brokenPaths(research);
  malformed.forEach((line) => console.log(`propuesta sin problema o sin fuente: ${line.slice(0, 80)}`));
  broken.forEach((path) => console.log(`ruta rota: ${path}`));
  console.log(`propuestas: ${lines.length}`);
  console.log(`rutas rotas: ${broken.length}`);
  return lines.length <= 5 && malformed.length === 0 && broken.length === 0;
}

function check(names) {
  const research = readFileSync(join(here, 'research.md'), 'utf8');
  const covered = checkCoverage(names, research);
  process.exitCode = checkProposals(research) && covered ? 0 : 1;
}

const [command, flag, value] = process.argv.slice(2);
if (command === 'extract') {
  extract();
} else if (command === 'check') {
  check(flag === '--source' ? value.split(',') : Object.keys(sources));
} else {
  console.error('uso: node coverage.mjs extract | check [--source a,b]');
  process.exitCode = 2;
}
