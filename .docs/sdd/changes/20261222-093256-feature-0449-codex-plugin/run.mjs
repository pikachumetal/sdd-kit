import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { codex, redact } from './codex.mjs';
import { createProject } from './project.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const [label, count, prompt, scratchArgument, variant, ...extra] = process.argv.slice(2);
if (!variant) {
  console.error('uso: run.mjs <etiqueta> <n> "<petición>" <scratchpad> <variante> [opciones de codex exec]');
  process.exit(1);
}

const scratch = resolve(scratchArgument);
const { stdout: version } = await codex({ scratch, variant, cwd: scratch }, ['--version']);
const short = (value) => (typeof value === 'string' ? value : JSON.stringify(value) ?? '').slice(0, 1500);

const SUMMARIES = {
  session_meta: ({ id, source, agent_role }) => ({ id, source, role: agent_role }),
  turn_context: ({ model, effort }) => ({ model, effort }),
  custom_tool_call: ({ name, input }) => ({ name, input: short(input) }),
  function_call: ({ name, arguments: input }) => ({ name, input: short(input) }),
  custom_tool_call_output: ({ output }) => ({ output: short(output) }),
  function_call_output: ({ output }) => ({ output: short(output) }),
  message: ({ role, content }) => ({ role, text: short(content?.map(({ text }) => text).join('\n')) }),
};

function summarize({ type, payload }) {
  const kind = type === 'response_item' ? payload.type : type;
  return SUMMARIES[kind] && { type: `rollout.${kind}`, ...SUMMARIES[kind](payload) };
}

function rolloutsOf(project) {
  const sessions = join(scratch, 'homes', variant, 'sessions');
  const files = readdirSync(sessions, { recursive: true }).filter((path) => path.endsWith('.jsonl'));
  const rollouts = files.map((path) => readFileSync(join(sessions, path), 'utf8').split('\n').filter(Boolean).map((line) => JSON.parse(line)));
  return rollouts.filter(([meta]) => resolve(meta.payload.cwd) === project);
}

async function runSession(index) {
  const name = `${label}-${index}`;
  const cwd = createProject(scratch, `${name}-${Date.now()}`);
  const args = ['exec', '--json', '-s', 'workspace-write', '-c', 'approval_policy="never"', '-c', 'windows.sandbox="unelevated"', ...extra, prompt];
  const { code, stdout, stderr } = await codex({ scratch, variant, cwd }, args);
  const header = JSON.stringify({ type: 'run', codex: version.trim(), variant, args, code, stderr });
  const records = rolloutsOf(cwd).flat().map(summarize).filter(Boolean).map((record) => JSON.stringify(record));
  writeFileSync(join(here, 'out', `${name}.jsonl`), redact(`${[header, stdout.trimEnd(), ...records].join('\n')}\n`, scratch));
  return `${name}: código ${code}`;
}

mkdirSync(join(here, 'out'), { recursive: true });
const sessions = Array.from({ length: Number(count) }, (_, index) => runSession(index + 1));
console.log((await Promise.all(sessions)).join('\n'));
