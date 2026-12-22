// Instala dist/ en agy, comprueba lo instalado, lanza su hook y lo desinstala.
// Uso: node install.mjs <dist>
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const dist = resolve(process.argv[2]);
const installed = join(homedir(), '.gemini', 'config', 'plugins', 'sdd-kit');
const log = [];
let failures = 0;

const note = (text) => log.push(text);
function check(name, ok) {
  if (!ok) failures++;
  note(`${ok ? 'bien' : 'MAL '} · ${name}`);
}
function agy(...args) {
  const { stdout, stderr, status } = spawnSync('agy', ['plugin', ...args], { encoding: 'utf8' });
  note(`$ agy plugin ${args.join(' ')}\n${stdout}${stderr}rc=${status}`);
  return { text: `${stdout}${stderr}`, status };
}
const plugins = () => spawnSync('agy', ['plugin', 'list'], { encoding: 'utf8' }).stdout;
const files = (root) => readdirSync(root, { recursive: true, encoding: 'utf8' }).filter((path) => statSync(join(root, path)).isFile()).map((path) => path.replaceAll('\\', '/')).sort();
const differing = (left, right) => [...new Set([...files(left), ...files(right)])].filter((path) => !existsSync(join(left, path)) || !existsSync(join(right, path)) || !readFileSync(join(left, path)).equals(readFileSync(join(right, path))));

function projectAt(version, base) {
  const root = join(base, `proyecto ${version}`);
  mkdirSync(join(root, '.docs', 'sdd'), { recursive: true });
  writeFileSync(join(root, '.docs', 'sdd', 'sdd-kit.json'), JSON.stringify({ version }));
  return root;
}

function runInstalledHook(cwd) {
  const { command } = JSON.parse(readFileSync(join(installed, 'hooks.json'), 'utf8'))['sdd-kit'].SessionStart[0];
  const input = JSON.stringify({ hookEventName: 'SessionStart', cwd, conversationId: 'ec33ebf9' });
  const { stdout, stderr, status } = spawnSync(command, { cwd: installed, input, shell: true, encoding: 'utf8' });
  note(`$ ${command}   (cwd de stdin: ${cwd})\nstdout: ${stdout.slice(0, 1100)}\nstderr: ${stderr}\nrc=${status}`);
  return { stdout, status };
}

function checkHook(base) {
  const { stdout, status } = runInstalledHook(projectAt('99.0.0', base));
  const answer = JSON.parse(stdout);
  const text = answer.injectSteps[0].userMessage;
  check('el hook sale con 0 y solo da injectSteps', status === 0 && Object.keys(answer).join() === 'injectSteps');
  check('empieza por el aviso de versión y da la orden de agy', text.startsWith('AVISO sdd-kit: esta sesión carga el kit') && text.includes('agy plugin install https://github.com/pikachumetal/sdd-kit/tree/main/dist'));
  const cli = /node "([^"]+)"/.exec(text)[1];
  check(`la ruta de la CLI existe en la instalación: ${cli}`, existsSync(cli) && resolve(cli) === join(installed, 'cli', 'bin', 'sdd.js'));
  check('lleva using-sdd', text.includes('# using-sdd'));
  const outside = runInstalledHook(base);
  check('sin proyecto escribe {}', outside.status === 0 && outside.stdout === '{}\n');
}

function checkInstall() {
  const validation = agy('validate', dist);
  check('validate sale con 0', validation.status === 0);
  check('un solo aviso, el de hooks/hooks.json', validation.text.includes('passed with 1 warning') && validation.text.includes('hooks/hooks.json: never loaded'));
  const install = agy('install', dist);
  check('install sale con 0', install.status === 0);
  check('29 skills, 3 agentes y 1 hook', /skills +: 29 installed/.test(install.text) && /agents +: 3 installed/.test(install.text) && /hooks +: 1 installed/.test(install.text));
  const differences = differing(dist, installed);
  check(`lo instalado es dist/, fichero a fichero (${files(dist).length} ficheros)${differences.length > 0 ? `: ${differences.slice(0, 10).join(', ')}` : ''}`, differences.length === 0);
}

function checkReinstall(base) {
  const next = join(base, 'dist');
  cpSync(dist, next, { recursive: true });
  const manifest = join(next, '.antigravity-plugin', 'plugin.json');
  writeFileSync(manifest, JSON.stringify({ ...JSON.parse(readFileSync(manifest, 'utf8')), version: '99.0.1' }));
  rmSync(join(next, 'THIRD_PARTY_NOTICES.md'));
  check('reinstalar sale con 0', agy('install', next).status === 0);
  check('la versión nueva sustituye y no quedan ficheros retirados', differing(next, installed).length === 0);
}

if (existsSync(installed)) throw new Error(`ya hay un sdd-kit instalado en ${installed}: no lo toco`);
const before = plugins();
const base = mkdtempSync(join(tmpdir(), 'sdd agy '));
try {
  checkInstall();
  checkHook(base);
  checkReinstall(base);
} catch (error) {
  check(`sin excepciones: ${error.stack}`, false);
} finally {
  agy('uninstall', 'sdd-kit');
  rmSync(base, { recursive: true, force: true });
}
check('agy queda como estaba', plugins() === before && !existsSync(installed));
note(failures === 0 ? 'TODO BIEN' : `${failures} MAL`);
mkdirSync(join(import.meta.dirname, 'out'), { recursive: true });
writeFileSync(join(import.meta.dirname, 'out', 'install.txt'), `${log.join('\n').replaceAll(homedir(), '~').replaceAll(homedir().replaceAll('\\', '/'), '~')}\n`);
console.log(log.filter((line) => /^(bien|MAL|TODO|\d+ MAL)/.test(line)).join('\n'));
process.exitCode = failures === 0 ? 0 : 1;
