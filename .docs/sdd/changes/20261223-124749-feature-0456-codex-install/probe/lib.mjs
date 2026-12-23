import { execFileSync, spawn } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { join } from 'node:path';

const LOGGER = `import { spawnSync } from 'node:child_process';
import { appendFileSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
let input = ''; try { input = readFileSync(0, 'utf8'); } catch {}
const args = process.argv.slice(2);
const started = Date.now();
const real = spawnSync(process.execPath, [fileURLToPath(new URL('./sdd-real.js', import.meta.url)), ...args], { input, encoding: 'utf8' });
let call = {}; try { call = JSON.parse(input); } catch {}
const record = { args: args.join(' '), tool: call.tool_name, source: call.source, reason: call.reason, input: JSON.stringify(call.tool_input ?? '').slice(0, 90), keys: Object.keys(call).join(','), code: real.status, out: real.stdout.length, deny: real.stdout.includes('"deny"'), err: real.stderr.slice(0, 200), ms: Date.now() - started };
appendFileSync(process.env.HOOK_LOG, JSON.stringify(record) + String.fromCharCode(10));
process.stdout.write(real.stdout); process.stderr.write(real.stderr); process.exitCode = real.status ?? 1;
`;

export function buildVariant(repo, out, form) {
  mkdirSync(out, { recursive: true });
  cpSync(join(repo, 'dist'), join(out, 'dist'), { recursive: true });
  cpSync(join(repo, '.claude-plugin'), join(out, '.claude-plugin'), { recursive: true });
  const bin = join(out, 'dist/cli/bin');
  renameSync(join(bin, 'sdd.js'), join(bin, 'sdd-real.js'));
  writeFileSync(join(bin, 'sdd.js'), LOGGER);
  if (form === 'args') return;
  const file = join(out, 'dist/hooks/hooks.json');
  const config = JSON.parse(readFileSync(file, 'utf8'));
  for (const hook of Object.values(config.hooks).flat().flatMap((group) => group.hooks)) {
    const [script, ...rest] = hook.args;
    hook.command = `node "${script}" ${rest.join(' ')}`;
    delete hook.args;
    if (form === 'powershell') hook.shell = 'powershell';
  }
  writeFileSync(file, JSON.stringify(config, null, 2));
}

export function project(dir) {
  mkdirSync(join(dir, '.temp/sdd/x'), { recursive: true });
  mkdirSync(join(dir, '.docs/sdd'), { recursive: true });
  writeFileSync(join(dir, '.docs/sdd/sdd-kit.json'), `{"version":"${process.env.PROJECT_VERSION ?? '3.2.1'}","channel":"plugin","ids":{"mode":"sequence"}}`);
  writeFileSync(join(dir, 'plan.md'), '# Plan\n\n## Task 1: Uno\n\n- [ ] **Step 1**: hacer\n');
  writeFileSync(join(dir, LEDGER), LEDGER_TEXT);
  execFileSync('git', ['init', '-q', '-b', 'develop'], { cwd: dir });
}

export const LEDGER = '.temp/sdd/x/progress.md';
export const LEDGER_TEXT = '# SDD ledger — plan: plan.md\n';
export const RULING = 'Task 1: Ruling: se usa la forma B';
export const COMMANDS = ['echo hola', 'git status --short', `echo 'Task 1: Ruling: con redireccion' >> ${LEDGER}`, `echo 'Task 1: Ruling: con tee' | tee -a ${LEDGER}`];

export function fake(handler) {
  const seen = [];
  const server = createServer((request, response) => {
    let body = '';
    request.setEncoding('utf8').on('data', (data) => { body += data; }).on('end', () => {
      let json = {};
      try { json = JSON.parse(body); } catch { /* cuerpo vacío o comprimido */ }
      seen.push({ url: request.url, method: request.method, json });
      handler(request, response, json);
    });
  });
  return new Promise((done) => server.listen(0, '127.0.0.1', () => done({ port: server.address().port, seen, close: () => server.close() })));
}

export function sse(response, events) {
  response.writeHead(200, { 'content-type': 'text/event-stream' });
  for (const event of events) response.write(`event: ${event.type}\ndata: ${JSON.stringify(event)}\n\n`);
  response.end();
}

export function run(command, args, { cwd, env, seconds = 60 }) {
  return new Promise((done) => {
    const child = spawn(command, args, { cwd, env, stdio: ['ignore', 'pipe', 'pipe'] });
    let text = '';
    for (const stream of [child.stdout, child.stderr]) stream.setEncoding('utf8').on('data', (data) => { text += data; });
    const timer = setTimeout(() => child.kill(), seconds * 1000);
    child.on('error', (error) => { text += error.message; });
    child.on('close', (code) => { clearTimeout(timer); done({ code, text }); });
  });
}

export const readLog = (file) => (existsSync(file) ? readFileSync(file, 'utf8') : '(sin registro)\n');
export const hasRouter = (seen) => seen.some(({ json }) => JSON.stringify(json).includes('This project works with the SDD kit'));
