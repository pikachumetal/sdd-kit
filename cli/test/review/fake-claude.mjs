// claude falso de los tests de `sdd review session`: apunta lo que recibe y hace lo que diga FAKE_CLAUDE_MODE.
import { appendFileSync, writeFileSync } from 'node:fs';

const mode = process.env.FAKE_CLAUDE_MODE ?? 'clean';
writeFileSync(process.env.FAKE_CLAUDE_LOG, JSON.stringify({ args: process.argv.slice(2), cwd: process.cwd(), session: process.env.SDD_REVIEW_SESSION ?? null, pid: process.pid }));

const emit = (event) => process.stdout.write(`${JSON.stringify(event)}\n`);
const usage = (input, creation, read) => ({ input_tokens: input, cache_creation_input_tokens: creation, cache_read_input_tokens: read, output_tokens: 10 });

if (mode === 'exit-2') {
  emit({ type: 'result', is_error: false, result: 'cortado', total_cost_usd: 0.1 });
  process.exitCode = 2;
} else if (mode === 'silent') {
  setTimeout(() => undefined, 60_000);
} else if (mode === 'error') {
  process.stderr.write('fallo de claude en stderr\n');
  emit({ type: 'result', is_error: true, result: 'falló', total_cost_usd: 0.5 });
} else {
  process.stdout.write('aviso de claude que no es JSON\n');
  emit({ type: 'system', subtype: 'init' });
  emit({ type: 'assistant', parent_tool_use_id: 't0', message: { usage: usage(1, 900000, 0), content: [] } });
  emit({ type: 'assistant', parent_tool_use_id: null, message: { usage: usage(5, 70000, 3000), content: [{ type: 'tool_use', id: 't1', name: 'Agent', input: { description: 'eje Spec' } }] } });
  emit({ type: 'assistant', parent_tool_use_id: 't1', message: { usage: usage(2, 40000, 0), content: [{ type: 'tool_use', id: 't2', name: 'Read', input: { file_path: 'spec.md' } }] } });
  emit({ type: 'result', is_error: false, result: 'intermedio', total_cost_usd: 1.0 });
  emit({ type: 'result', is_error: false, result: 'INFORME', total_cost_usd: 4.2 });
  if (mode === 'clean') appendFileSync(process.env.FAKE_CLAUDE_TASKS, '\nRevisión final: Spec opus+high, limpia, sobre abc1234\n');
}
