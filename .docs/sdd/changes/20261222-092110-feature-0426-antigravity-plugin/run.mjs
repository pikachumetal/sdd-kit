import { execFileSync, spawn } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { homedir, userInfo } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const [label, count, prompt, scratch, kitVersion] = process.argv.slice(2);
if (!scratch) {
  console.error('uso: run.mjs <etiqueta> <n> "<petición>" <scratchpad> [versión del marcador]');
  process.exit(1);
}

const gemini = join(homedir(), '.gemini');
const plugin = join(gemini, 'config', 'plugins', 'sdd-kit');
const settings = JSON.stringify({ permissions: { allow: ['command(regex:node .*)', 'custom(*)', `read_file(${plugin})`] } });
const HOST_VARIABLE = /^(CLAUDE|ORCA|ANTHROPIC|SDD|MCP)/i;
const env = Object.fromEntries(Object.entries(process.env).filter(([name]) => !HOST_VARIABLE.test(name)));
const version = execFileSync('agy', ['--version'], { encoding: 'utf8' }).trim();
const git = (cwd, ...args) => execFileSync('git', args, { cwd, stdio: 'ignore' });

function createProject(name) {
  const project = join(resolve(scratch), 'projects', name);
  rmSync(project, { recursive: true, force: true });
  cpSync(join(here, 'project'), project, { recursive: true });
  if (kitVersion) {
    const marker = { version: kitVersion, channel: 'plugin', ids: { mode: 'sequence' } };
    writeFileSync(join(project, '.docs/sdd/sdd-kit.json'), JSON.stringify(marker));
  }
  git(project, 'init', '-q', '-b', 'develop');
  git(project, 'add', '.');
  git(project, '-c', 'user.name=spike', '-c', 'user.email=spike@example.invalid', 'commit', '-q', '-m', 'init');
  return project;
}

function redact(text) {
  const anyHome = /[a-z]:[\\/]+Users[\\/]+[^\\/"]+/gi;
  const email = /[\w.+-]+@[\w-]+\.[\w.]+/g;
  return text.replace(anyHome, '~').replaceAll(userInfo().username, '<usuario>').replace(email, '<correo>');
}

function transcriptEvents(stdout) {
  const conversation = stdout.match(/"conversation_id":"([^"]+)"/)?.[1];
  const path = join(gemini, 'antigravity-cli', 'brain', conversation ?? '-', '.system_generated', 'logs', 'transcript_full.jsonl');
  if (!existsSync(path)) return [];
  return readFileSync(path, 'utf8').split('\n').filter(Boolean).map((line) => {
    const { step_index: step, source, type, model, content = '' } = JSON.parse(line);
    const literalRoot = content.includes('${CLAUDE_PLUGIN_ROOT}');
    return JSON.stringify({ event: 'transcript', step, source, type, model, literalRoot, content: content.slice(0, 400) });
  });
}

// El texto en streaming corta las rutas entre dos trozos y la limpieza no las ve; `result` ya lo trae entero.
function withoutDeltas(stdout) {
  return stdout.split('\n').filter(Boolean).map((line) => {
    const event = JSON.parse(line);
    delete event.step_update?.text_delta;
    return JSON.stringify(event);
  });
}

function saveSession(name, code, output) {
  const header = JSON.stringify({ event: 'run', agy: version, label, prompt, code, stderr: output.stderr });
  const lines = [header, ...withoutDeltas(output.stdout), ...transcriptEvents(output.stdout)];
  writeFileSync(join(here, 'out', `${name}.jsonl`), redact(`${lines.join('\n')}\n`));
  return `${name}: código ${code}`;
}

function runSession(index) {
  const name = `${label}-${index}`;
  const args = ['-p', prompt, '--output-format', 'stream-json', '--print-timeout', '180s', '--settings', settings];
  const child = spawn('agy', args, { cwd: createProject(name), env, stdio: ['ignore', 'pipe', 'pipe'] });
  const output = { stdout: '', stderr: '' };
  child.stdout.setEncoding('utf8').on('data', (data) => { output.stdout += data; });
  child.stderr.setEncoding('utf8').on('data', (data) => { output.stderr += data; });
  return new Promise((done) => child.on('close', (code) => done(saveSession(name, code, output))));
}

mkdirSync(join(here, 'out'), { recursive: true });
const sessions = Array.from({ length: Number(count) }, (_, index) => runSession(index + 1));
console.log((await Promise.all(sessions)).join('\n'));
