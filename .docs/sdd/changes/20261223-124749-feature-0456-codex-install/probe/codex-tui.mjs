// Sesión interactiva de Codex en tmux, con el modelo falso: qué ve el usuario antes y después de aprobar el hook.
// Solo Linux. Uso: codex-tui.mjs <raíz con dist/ y .claude-plugin/> <carpeta de trabajo> <codex.js> <teclas…>
// Cada argumento de teclas es un `tmux send-keys`; `new` abre una sesión nueva de Codex.
import { execFileSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { buildVariant, fake, hasRouter, project, readLog, run, sse } from './lib.mjs';

const [repo, work, entry, ...keys] = process.argv.slice(2);
const root = resolve(work);
for (const folder of ['home', 'user']) mkdirSync(join(root, folder), { recursive: true });
buildVariant(repo, join(root, 'kit'), 'args');
const cwd = join(root, 'p');
project(cwd);
const log = join(root, 'log.jsonl');
const env = { ...process.env, HOME: join(root, 'user'), CODEX_HOME: join(root, 'home'), HOOK_LOG: log, TERM: 'xterm-256color', LANG: 'C.UTF-8' };
for (const args of [['plugin', 'marketplace', 'add', join(root, 'kit')], ['plugin', 'add', 'sdd-kit@sdd-kit']]) {
  const { code } = await run(process.execPath, [entry, ...args], { cwd, env });
  if (code !== 0) throw new Error(`codex ${args.join(' ')}: ${code}`);
}

const server = await fake((request, response) => {
  if (request.method !== 'POST') return response.writeHead(404).end();
  sse(response, [
    { type: 'response.created', response: { id: 'r' } },
    { type: 'response.output_item.done', output_index: 0, item: { type: 'message', id: 'm', role: 'assistant', content: [{ type: 'output_text', text: 'fin' }] } },
    { type: 'response.completed', response: { id: 'r', usage: { input_tokens: 1, output_tokens: 1, total_tokens: 2 } } },
  ]);
});
const settings = [
  'model_provider="cap"', 'model_providers.cap.name="cap"', `model_providers.cap.base_url="http://127.0.0.1:${server.port}/v1"`,
  'model_providers.cap.wire_api="responses"', `projects."${cwd}".trust_level="trusted"`, 'check_for_update_on_startup=false',
];
const command = [process.execPath, entry, '-m', 'gpt-6.2-sol', ...settings.flatMap((value) => ['-c', value])].map((part) => `'${part}'`).join(' ');
const tmux = (...args) => execFileSync('tmux', args, { env, encoding: 'utf8' });

async function open() {
  tmux('new-session', '-d', '-s', 'codex', '-x', '170', '-y', '45', '-c', cwd, command);
  await sleep(8000);
}

function show(label) {
  const screen = tmux('capture-pane', '-p', '-S', '-200', '-t', 'codex').split('\n').map((line) => line.trimEnd()).filter((line) => line && !/[⠁-⣿]|^─+$/.test(line)).join('\n');
  console.log(`===== ${label} · using-sdd en alguna petición: ${hasRouter(server.seen)} · peticiones: ${server.seen.length}\n${screen}\n----- registro\n${readLog(log)}`);
}

await open();
show('inicio');
for (const key of keys) {
  if (key === 'new') {
    tmux('kill-session', '-t', 'codex');
    await open();
  } else {
    tmux('send-keys', '-t', 'codex', key);
    await sleep(3000);
  }
  show(key);
}
tmux('kill-server');
server.close();
