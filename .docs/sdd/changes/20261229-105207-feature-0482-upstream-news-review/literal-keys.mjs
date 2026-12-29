import { execFileSync, spawnSync } from 'node:child_process';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = execFileSync('git', ['rev-parse', '--show-toplevel'], { cwd: here, encoding: 'utf8' }).trim();
const capabilitiesDir = join(root, '.docs', 'sdd', 'capabilities');
const codeFolders = /^(cli\/(src|bin)|skills|hooks|agents|build|includes|\.githooks|\.claude|\.github)\//;
const rootScript = /^[^/]+\.mjs$/;
const codeFile = /\.(ts|js|mjs|md|json|yml|yaml)$|^\.githooks\//;

const tracked = execFileSync('git', ['-c', 'core.quotepath=false', 'ls-files'], { cwd: root, encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 }).split('\n').filter(Boolean);
const basenames = new Set(tracked.map((path) => basename(path)));
const code = tracked.filter((path) => rootScript.test(path) || (codeFolders.test(path) && codeFile.test(path))).map((path) => readFileSync(join(root, path), 'utf8')).join('\n');
const cli = spawnSync(process.execPath, [join(root, 'dist', 'cli', 'bin', 'sdd.js')], { encoding: 'utf8' });
const verbs = new Set(cli.stderr.match(/uso: sdd (\S+)/)[1].split('|'));

const kinds = {
  orden: { pattern: /^sdd [a-z]+( |$)/, exists: (key) => verbs.has(key.split(' ')[1]) },
  fichero: { pattern: /^[\w./-]+\.(ts|js|mjs|md|json|yml)$/, exists: (key) => basenames.has(basename(key)) },
  opción: { pattern: /^--[a-z][a-z-]+$/, exists: (key) => code.includes(key) || code.includes(`'${key.slice(2)}'`) },
  clave: { pattern: /^[a-z]+(\.[a-zA-Z]+)+$/, exists: (key) => code.includes(key) || code.includes(key.split('.').at(-1)) },
};

function keysOf(file) {
  const text = readFileSync(join(capabilitiesDir, file), 'utf8');
  return new Set([...text.matchAll(/`([^`\n]+)`/g)].map((match) => match[1].trim()));
}

function kindOf(key) {
  return Object.keys(kinds).find((kind) => kinds[kind].pattern.test(key));
}

const found = readdirSync(capabilitiesDir).filter((file) => file.endsWith('.md')).flatMap((file) =>
  [...keysOf(file)].map((key) => ({ file, key, kind: kindOf(key) })).filter((item) => item.kind));
const missing = found.filter((item) => !kinds[item.kind].exists(item.key));
const lines = [
  `claves exactas: ${found.length} · sin rastro en el código: ${missing.length}`,
  ...Object.keys(kinds).map((kind) => `${kind}: ${found.filter((item) => item.kind === kind).length} · sin rastro ${missing.filter((item) => item.kind === kind).length}`),
  ...missing.map((item) => `${item.file} | ${item.kind} | ${item.key}`),
];
writeFileSync(join(here, 'out', 'literal-keys.txt'), `${lines.join('\n')}\n`);
console.log(lines.join('\n'));
