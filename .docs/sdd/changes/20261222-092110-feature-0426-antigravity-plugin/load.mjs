import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const installed = join(homedir(), '.gemini', 'config', 'plugins', 'sdd-kit');
const [variant, scratch] = process.argv.slice(2);
if (!scratch) {
  console.error('uso: load.mjs <variante> <scratchpad>');
  process.exit(1);
}

function run(command, args) {
  const result = spawnSync(command, args, { encoding: 'utf8' });
  return { code: result.status, text: `${result.stdout}${result.stderr}`.trimEnd() };
}

function markedSkills(folder) {
  const root = join(installed, folder);
  if (!existsSync(root)) return 0;
  const files = readdirSync(root).map((name) => join(root, name, 'SKILL.md')).filter(existsSync);
  return files.filter((file) => /^<!-- kit:/m.test(readFileSync(file, 'utf8'))).length;
}

const target = run('node', [join(here, 'build.mjs'), variant, scratch]).text;
const report = [`$ agy --version\n${run('agy', ['--version']).text}`];
for (const action of ['validate', 'install']) {
  const { code, text } = run('agy', ['plugin', action, target]);
  report.push(`$ agy plugin ${action} <${variant}>\n${text}\nrc=${code}`);
}
const plugins = JSON.parse(run('agy', ['plugin', 'list', '--json']).text);
const listed = (Array.isArray(plugins) ? plugins : plugins.plugins).filter((plugin) => plugin.name === 'sdd-kit');
report.push(`$ agy plugin list --json (sdd-kit)\n${JSON.stringify(listed)}`);
report.push(`instalado: ${existsSync(installed) ? readdirSync(installed).join(' ') : 'nada'}`);
report.push(`SKILL.md con marca en skills/: ${markedSkills('skills')}`);
report.push(`SKILL.md con marca en dist/skills/: ${markedSkills('dist/skills')}`);
report.push(run('agy', ['plugin', 'uninstall', 'sdd-kit']).text);

const home = new RegExp(homedir().replaceAll('\\', '[\\\\/]+'), 'gi');
mkdirSync(join(here, 'out'), { recursive: true });
writeFileSync(join(here, 'out', `load-${variant}.txt`), `${report.join('\n\n').replace(home, '~')}\n`);
console.log(`${variant}: skills ${listed[0]?.skills?.length ?? 0}, agentes ${listed[0]?.agents?.length ?? 0}`);
console.log(report.slice(-3, -1).join('\n'));
