import { mkdirSync, readFileSync, rmSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { buildVariant, COMMANDS, fake, hasRouter, LEDGER, LEDGER_TEXT, project, readLog, RULING, run, sse } from './lib.mjs';

const [form, repo, work, bin = 'claude'] = process.argv.slice(2);
// la ruta lleva un espacio a propósito: es donde falla una forma shell sin comillas
const root = resolve(work, `claude ${form}`);
rmSync(root, { recursive: true, force: true });
mkdirSync(join(root, 'cfg'), { recursive: true });
buildVariant(repo, join(root, 'kit'), form);
const cwd = join(root, 'p');
project(cwd);
const log = join(root, 'log.jsonl');

const calls = [
  ...COMMANDS.map((command) => ['Bash', { command, description: 'x' }]),
  ['PowerShell', { command: `Add-Content ${LEDGER} 'Task 1: Ruling: con Add-Content'`, description: 'x' }],
  ['Read', { file_path: join(cwd, LEDGER) }],
  ['Write', { file_path: join(cwd, LEDGER), content: `${LEDGER_TEXT}Task 1: Ruling: con Write\n` }],
  ['Edit', { file_path: join(cwd, LEDGER), old_string: 'plan.md', new_string: `plan.md\n${RULING}` }],
];
let turn = 0;

function answer(name, input) {
  const block = name ? { type: 'tool_use', id: `toolu_${turn}`, name, input: {} } : { type: 'text', text: '' };
  const delta = name ? { type: 'input_json_delta', partial_json: JSON.stringify(input) } : { type: 'text_delta', text: 'fin' };
  return [
    { type: 'message_start', message: { id: `m${turn}`, type: 'message', role: 'assistant', model: 'x', content: [], stop_reason: null, usage: { input_tokens: 1, output_tokens: 1 } } },
    { type: 'content_block_start', index: 0, content_block: block },
    { type: 'content_block_delta', index: 0, delta },
    { type: 'content_block_stop', index: 0 },
    { type: 'message_delta', delta: { stop_reason: name ? 'tool_use' : 'end_turn' }, usage: { output_tokens: 1 } },
    { type: 'message_stop' },
  ];
}

let tools = '';
const server = await fake((request, response, body) => {
  if (!request.url.includes('/messages') || request.url.includes('count_tokens')) {
    return response.writeHead(200, { 'content-type': 'application/json' }).end('{"input_tokens":1}');
  }
  const names = (body.tools ?? []).map(({ name }) => name);
  tools ||= names.join(',');
  const available = calls.filter(([name]) => names.includes(name));
  sse(response, answer(...(names.length ? available[turn++] ?? [] : [])));
});

const inherited = Object.entries(process.env).filter(([name]) => !/^(CLAUDE|ANTHROPIC|SDD|ORCA|MCP)/i.test(name));
const env = {
  ...Object.fromEntries(inherited),
  CLAUDE_CONFIG_DIR: join(root, 'cfg'),
  ANTHROPIC_BASE_URL: `http://127.0.0.1:${server.port}`,
  ANTHROPIC_API_KEY: 'sk-ant-falsa',
  HOOK_LOG: log,
  CLAUDE_CODE_USE_POWERSHELL_TOOL: '1',
  DISABLE_AUTOUPDATER: '1',
  CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC: '1',
};
const args = ['-p', 'hola', '--plugin-dir', join(root, 'kit/dist'), '--output-format', 'stream-json', '--verbose', '--allowedTools', 'Bash,PowerShell,Read,Write,Edit'];
const result = await run(bin, args, { cwd, env });
server.close();
const untouched = readFileSync(join(cwd, LEDGER), 'utf8') === LEDGER_TEXT;
console.log(`### claude ${form} (${process.platform}): código ${result.code}; peticiones ${server.seen.length}; using-sdd en el contexto: ${hasRouter(server.seen)}; ledger intacto: ${untouched}; tools: ${tools.slice(0, 200)}`);
console.log(readLog(log));
if (result.code !== 0 || turn < 5) console.log(result.text.slice(-2500));
