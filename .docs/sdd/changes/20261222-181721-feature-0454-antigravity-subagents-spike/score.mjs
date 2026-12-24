import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

const BRAIN = join(homedir(), '.gemini', 'antigravity-cli', 'brain');
const OUT = join(import.meta.dirname, 'out');
const EMAIL = /[\w.+-]+@[\w-]+\.[\w.]+/g;
const EFFORT = /-(low|medium|high|xhigh)$/;
const LOCAL_ROOT = /[A-Za-z]:[^\s"']*?(?=scratchpad|\.gemini)/g;
const USER_HOME = /[A-Za-z]:[\\/]+Users[\\/]+[^\\/"\s]+/g;

const readLines = (path) =>
  readFileSync(path, 'utf8')
    .split('\n')
    .filter(Boolean)
    .map((line) => JSON.parse(line));

const sanitize = (text) =>
  text.replaceAll(LOCAL_ROOT, '~/').replaceAll(USER_HOME, '~').replaceAll(EMAIL, '<correo>');

const readTranscript = (id) => readLines(join(BRAIN, id, '.system_generated', 'logs', 'transcript.jsonl'));

const readChildren = (id) => {
  const folder = join(BRAIN, id, '.system_generated', 'subagents');
  if (!existsSync(folder)) return [];
  return readdirSync(folder)
    .map((file) => JSON.parse(readFileSync(join(folder, file), 'utf8')))
    .sort((a, b) => a.spawnStepIndex - b.spawnStepIndex);
};

const toSubagent = ({ conversationId, subagentDescriptor }) => ({
  conversation: conversationId,
  type: subagentDescriptor.typeName,
  role: subagentDescriptor.role,
  steps: readTranscript(conversationId),
});

const collect = (label, id) => {
  const record = { conversation: id, steps: readTranscript(id), subagents: readChildren(id).map(toSubagent) };
  mkdirSync(OUT, { recursive: true });
  writeFileSync(join(OUT, `${label}-${id.slice(0, 8)}.json`), `${sanitize(JSON.stringify(record, null, 1))}\n`);
};

const unquote = (value) => value?.replaceAll('"', '');

const callsOf = (steps) => steps.flatMap((step) => step.tool_calls ?? []);

const withEffort = (model) => (EFFORT.test(model) ? model : `${model} (sin effort en el registro)`);

const modelsOf = (steps) =>
  [...new Set(steps.map((step) => step.model).filter(Boolean))].map(withEffort).join(', ') || 'sin registro';

const requestedModel = (steps, role) =>
  unquote(callsOf(steps).find((call) => unquote(call.args.Role) === role)?.args.Model) ?? '—';

const answerOf = (steps) => {
  const message = callsOf(steps).findLast((call) => call.name === 'send_message')?.args.Message;
  return (unquote(message) ?? 'sin respuesta').replaceAll(/\s+/g, ' ').slice(0, 90);
};

const rowsOf = ({ steps, subagents }) =>
  subagents.map((child) => {
    const models = [requestedModel(steps, child.role), modelsOf(steps), modelsOf(child.steps)];
    return `| ${[child.type, ...models, child.conversation.slice(0, 8), answerOf(child.steps)].join(' | ')} |`;
  });

const report = (label) => {
  const files = readdirSync(OUT).filter((file) => file.startsWith(`${label}-`) && file.endsWith('.json'));
  const rows = files.flatMap((file) => rowsOf(JSON.parse(readFileSync(join(OUT, file), 'utf8'))));
  console.log('| Tipo | `Model` pedido | Sesión | Modelo | Transcript | Respuesta |');
  console.log('| --- | --- | --- | --- | --- | --- |');
  console.log(rows.join('\n'));
  console.log(`${label}: ${rows.length} subagentes`);
  if (rows.length === 0) process.exitCode = 1;
};

const [command, label, id] = process.argv.slice(2);
if (command === 'collect') collect(label, id);
else report(command);
