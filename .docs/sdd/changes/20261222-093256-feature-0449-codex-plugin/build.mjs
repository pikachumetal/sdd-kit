import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { codex, redact } from './codex.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const repo = resolve(here, '../../../..');
const SKIPPED = new Set(['.git', '.docs', '.temp', '.moon', 'node_modules', 'tests']);
const BUILT_ON = { 'hook-args': 'dist', 'hook-command': 'dist', 'kit-hook': 'dist' };
const [variant, scratchArgument] = process.argv.slice(2);

if (!variant || !scratchArgument) {
  console.error('uso: build.mjs <variante> <scratchpad>');
  process.exit(1);
}

const scratch = resolve(scratchArgument);
const marketplace = join(scratch, 'variants', variant);
const home = join(scratch, 'homes', variant);
const project = join(scratch, 'empty');

function assemble() {
  rmSync(marketplace, { recursive: true, force: true });
  const isShipped = (path) => !relative(repo, path).split(/[\\/]/).some((part) => SKIPPED.has(part));
  for (const entry of readdirSync(repo).filter((name) => !SKIPPED.has(name))) {
    cpSync(join(repo, entry), join(marketplace, entry), { recursive: true, filter: isShipped });
  }
  for (const layer of [BUILT_ON[variant], variant].filter(Boolean)) {
    const overlay = join(here, 'variants', layer);
    if (existsSync(overlay)) cpSync(overlay, marketplace, { recursive: true });
  }
}

function prepareHome() {
  rmSync(home, { recursive: true, force: true });
  mkdirSync(project, { recursive: true });
  execFileSync('git', ['init', '-q', project]);
  cpSync(join(scratch, 'codex-home'), home, { recursive: true });
}

async function run(args) {
  const { code, stdout, stderr } = await codex({ scratch, variant, cwd: project }, args);
  return { text: `$ codex ${args.join(' ')}\n${stdout}${stderr}[código ${code}]\n`, stdout };
}

function installedSkills(root) {
  if (!existsSync(root)) return [];
  const files = readdirSync(root, { recursive: true }).filter((path) => /[\\/]SKILL\.md$/.test(path));
  return files.map((path) => ({ path, marks: (readFileSync(join(root, path), 'utf8').match(/<!-- kit:/g) ?? []).length }));
}

function describeInstalled() {
  const skills = installedSkills(join(home, 'plugins', 'cache'));
  const marked = skills.filter(({ marks }) => marks > 0);
  const lines = skills.map(({ path, marks }) => `${path} · marcas: ${marks}`);
  return `SKILL.md en la caché: ${skills.length}; con marcas: ${marked.length}\n${lines.join('\n')}\n`;
}

function describePrompt(stdout) {
  const text = stdout.replaceAll('\\n', '\n').replaceAll('\\\\', '\\');
  const lines = text.split('\n').filter((line) => /sdd-|using-sdd|add-to-changelog|skills? root/i.test(line));
  return `Líneas del prompt que nombran el kit: ${lines.length}\n${lines.map((line) => line.slice(0, 260)).join('\n')}\n`;
}

assemble();
prepareHome();
const version = await run(['--version']);
const added = await run(['plugin', 'marketplace', 'add', marketplace]);
const installed = await run(['plugin', 'add', 'sdd-kit@sdd-kit', '--json']);
const listed = await run(['plugin', 'list', '--json']);
const prompt = await run(['debug', 'prompt-input', 'hola']);
const report = [version.text, added.text, installed.text, listed.text, describeInstalled(), '$ codex debug prompt-input hola', describePrompt(prompt.stdout)];
mkdirSync(join(here, 'out'), { recursive: true });
writeFileSync(join(here, 'out', `load-${variant}.txt`), redact(report.join('\n'), scratch));
console.log(`${variant}: out/load-${variant}.txt`);
