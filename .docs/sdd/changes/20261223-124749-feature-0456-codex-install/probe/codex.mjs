import { mkdirSync, rmSync } from 'node:fs';
import { delimiter, dirname, join, resolve } from 'node:path';
import { buildVariant, COMMANDS, fake, hasRouter, LEDGER, project, readLog, RULING, run, sse } from './lib.mjs';

const [form, repo, work, entry] = process.argv.slice(2);
const root = resolve(work, `codex ${form}`);
rmSync(root, { recursive: true, force: true });
for (const folder of ['home', 'user', 'tmp']) mkdirSync(join(root, folder), { recursive: true });
buildVariant(repo, join(root, 'kit'), form);
const cwd = join(root, 'p');
project(cwd);
const log = join(root, 'log.jsonl');

const inherited = Object.entries(process.env).filter(([name]) => !/^(CLAUDE|ORCA|ANTHROPIC|OPENAI|CODEX|SDD|MCP|PATH$|HOME$|USERPROFILE$)/i.test(name));
const paths = process.env.PATH.split(delimiter).filter((path) => !/WindowsApps/i.test(path));
const env = {
  ...Object.fromEntries(inherited),
  PATH: [dirname(process.execPath), ...paths].join(delimiter),
  TEMP: join(root, 'tmp'), TMP: join(root, 'tmp'), TMPDIR: join(root, 'tmp'),
  HOME: join(root, 'user'), USERPROFILE: join(root, 'user'),
  CODEX_HOME: join(root, 'home'),
  HOOK_LOG: log,
};
const codex = (args) => run(process.execPath, [entry, ...args], { cwd, env });
const added = await codex(['plugin', 'marketplace', 'add', join(root, 'kit')]);
const installed = await codex(['plugin', 'add', 'sdd-kit@sdd-kit', '--json']);

const patch = `*** Begin Patch\n*** Update File: ${LEDGER}\n@@\n # SDD ledger — plan: plan.md\n+${RULING}\n*** End Patch`;
let turn = 0;
let tools = '';

function itemFor(names, n) {
  const command = COMMANDS[n];
  const ids = { id: `i_${n}`, call_id: `c_${n}` };
  const shell = ['exec_command', 'shell_command', 'shell'].find((name) => names.includes(name));
  if (command && shell) {
    const args = { exec_command: { cmd: command }, shell_command: { command }, shell: { command: ['bash', '-lc', command] } }[shell];
    return { type: 'function_call', ...ids, name: shell, arguments: JSON.stringify(args) };
  }
  if (command && true) return { type: 'custom_tool_call', ...ids, name: 'exec', input: `const r = await tools.exec_command({cmd: ${JSON.stringify(command)}}); text(JSON.stringify(r));` };
  if (n === COMMANDS.length && names.includes('apply_patch')) return { type: 'custom_tool_call', ...ids, name: 'apply_patch', input: patch };
  if (n === COMMANDS.length && true) return { type: 'custom_tool_call', ...ids, name: 'exec', input: `text(JSON.stringify(await tools.apply_patch(${JSON.stringify(patch)})));` };
  return { type: 'message', id: `m_${n}`, role: 'assistant', content: [{ type: 'output_text', text: 'fin' }] };
}

const server = await fake((request, response, body) => {
  if (request.method !== 'POST') return response.writeHead(404).end();
  const names = (body.tools ?? []).map(({ name, type }) => name ?? type);
  tools ||= names.join(',');
  const n = turn++;
  sse(response, [
    { type: 'response.created', response: { id: `r${n}` } },
    { type: 'response.output_item.done', output_index: 0, item: itemFor(names, n) },
    { type: 'response.completed', response: { id: `r${n}`, usage: { input_tokens: 1, output_tokens: 1, total_tokens: 2 } } },
  ]);
});
const settings = {
  model_provider: '"cap"',
  'model_providers.cap.name': '"cap"',
  'model_providers.cap.base_url': `"http://127.0.0.1:${server.port}/v1"`,
  'model_providers.cap.wire_api': '"responses"',
  'model_providers.cap.request_max_retries': '0',
  'model_providers.cap.stream_max_retries': '0',
  approval_policy: '"never"',
  'windows.sandbox': '"unelevated"',
};
const options = Object.entries(settings).flatMap(([key, value]) => ['-c', `${key}=${value}`]);
const result = await codex(['exec', '--json', '-s', 'workspace-write', '-m', 'gpt-6.2-sol', ...(process.env.UNTRUSTED ? [] : ['--dangerously-bypass-hook-trust']), ...options, 'hola']);
server.close();
if (process.env.DUMP) (await import('node:fs')).writeFileSync(process.env.DUMP, JSON.stringify(server.seen[0].json, null, 1));
console.log(`### codex ${form}${process.env.UNTRUSTED ? ' sin aprobar' : ''} (${process.platform}): instalar ${added.code}/${installed.code}; código ${result.code}; peticiones ${server.seen.length}; using-sdd en el contexto: ${hasRouter(server.seen)}; tools: ${tools.slice(0, 300)}`);
const skills = new Set(JSON.stringify(server.seen[0]?.json ?? '').match(/sdd-kit:[a-z-]+/g));
console.log(`skills del kit en la primera petición: ${skills.size}; aviso del kit en la salida de codex exec: ${result.text.includes('AVISO sdd-kit')}; en el contexto: ${JSON.stringify(server.seen).includes('AVISO sdd-kit')}`);
console.log(readLog(log));
console.log(result.text.slice(-2500));
