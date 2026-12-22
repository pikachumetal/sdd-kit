import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const out = join(dirname(fileURLToPath(import.meta.url)), 'out');
const label = process.argv[2];
const EXPECTED_GATES = { feature: 'sdd-propose', bug: 'sdd-propose', question: 'sdd-explore' };
const EDIT_TOOLS = new Set(['edit_file', 'write_file', 'write_to_file', 'replace_file_content', 'multi_replace_file_content', 'sed_file', 'notebook_edit']);

if (!label) {
  console.error('uso: score.mjs <etiqueta>');
  process.exit(1);
}

const parse = (file) => readFileSync(join(out, file), 'utf8').split('\n').filter(Boolean).map((line) => JSON.parse(line));
const skillOf = (step) => JSON.stringify(step.tool_info?.parameters ?? {}).match(/skills[\\/]+([\w-]+)[\\/]+SKILL\.md/)?.[1];
const pathOf = (step) => step.tool_info?.parameters?.Path ?? step.tool_info?.parameters?.AbsolutePath ?? '';

function toolSteps(events) {
  const done = events.filter((event) => event.step_update?.state === 'DONE' && event.step_update.step_type === 'tool');
  return done.map((event) => event.step_update);
}

function isHit(file, steps) {
  const outputs = steps.map((step) => step.tool_info?.output ?? '');
  if (label === 'cli') return outputs.some((output) => /code 0/.test(output) && output.includes('`bookings`'));
  const gate = EXPECTED_GATES[file.match(/feature|bug|question/)?.[0]];
  if (!gate) return steps.some((step) => step.tool_name === 'invoke_subagent' && !step.tool_info?.error);
  const read = steps.findIndex((step) => skillOf(step) === gate);
  const edit = steps.findIndex((step) => EDIT_TOOLS.has(step.tool_name));
  return read >= 0 && (edit < 0 || read < edit);
}

function score(file) {
  const events = parse(file);
  const steps = toolSteps(events);
  const skills = steps.filter(skillOf);
  const denied = events.find((event) => event.result)?.result.denied_actions ?? [];
  const model = events.find((event) => event.event === 'transcript' && event.model)?.model;
  return {
    session: file.replace('.jsonl', ''),
    model,
    skills: skills.map(skillOf).join(' → ') || '—',
    path: skills.length ? pathOf(skills[0]) : '—',
    denied: denied.map((action) => action.display_name).join(', ') || '—',
    cli: steps.filter((step) => /node .*sdd\.js/.test(step.tool_info?.parameters?.CommandLine)).map((step) => step.tool_info.output?.match(/code (\d+)/)?.[1] ?? '?').join(', ') || '—',
    hit: isHit(file, steps),
  };
}

const files = readdirSync(out).filter((file) => new RegExp(`^${label}(-(feature|bug|question))?-\\d+\\.jsonl$`).test(file));
const rows = files.map(score);
console.log('| Sesión | Modelo | Skills leídas | Ruta | Permisos denegados | Código de cada intento de la CLI | Acierto |\n| --- | --- | --- | --- | --- | --- | --- |');
for (const row of rows) {
  console.log(`| ${row.session} | ${row.model} | ${row.skills} | ${row.path} | ${row.denied} | ${row.cli} | ${row.hit ? 'sí' : 'no'} |`);
}
console.log(`aciertos: ${rows.filter((row) => row.hit).length} de ${rows.length}`);
console.log(`${label}: ${rows.length} sesiones`);
if (!rows.length) process.exit(1);
