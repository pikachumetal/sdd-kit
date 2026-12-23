import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const out = join(dirname(fileURLToPath(import.meta.url)), '../../out');
const label = process.argv[2];
const EXPECTED_GATES = { feature: 'sdd-propose', bug: 'sdd-propose', question: 'sdd-explore' };
const EDIT = /apply_patch|Set-Content|Add-Content|Out-File|WriteAllText/;

if (!label) {
  console.error('uso: score.mjs <etiqueta>');
  process.exit(1);
}

const parse = (file) => readFileSync(join(out, file), 'utf8').split('\n').filter(Boolean).map((line) => JSON.parse(line));
const skillsIn = (input) => [...input.matchAll(/skills[\\/]+([\w-]+)[\\/]+SKILL\.md/g)].map(([, name]) => name);
const pathsIn = (input) => [...input.matchAll(/(<scratch>|~|[A-Z]:)[^'"]*?SKILL\.md/g)].map(([path]) => path.replace(/[\\/]+/g, '/').replace(/[^/]+\/SKILL\.md$/, ''));
const DENIED = /EPERM|runtime_access_denied|blocked by policy|Access is denied/;

function isHit(file, events, inputs) {
  if (label.startsWith('cli')) return events.some(({ type, output }) => type.endsWith('_output') && output.includes('`bookings` —'));
  if (label === 'agents') return events.filter(({ type }) => type === 'rollout.session_meta').length > 1;
  const gate = EXPECTED_GATES[file.match(/feature|bug|question/)[0]];
  const read = inputs.findIndex((input) => skillsIn(input).includes(gate));
  const edit = inputs.findIndex((input) => EDIT.test(input));
  return read >= 0 && (edit < 0 || read < edit);
}

function score(file) {
  const events = parse(file);
  const inputs = events.filter(({ type }) => /^rollout\..*_call$/.test(type)).map(({ input }) => input ?? '');
  const turns = events.filter(({ type }) => type === 'rollout.turn_context');
  return {
    session: file.replace('.jsonl', ''),
    models: [...new Set(turns.map(({ model, effort }) => `${model} · ${effort ?? 'effort sin registrar'}`))].join('; '),
    skills: [...new Set(inputs.flatMap(skillsIn))].join(' → ') || '—',
    paths: [...new Set(inputs.flatMap(pathsIn))].join('; ') || '—',
    denied: events.filter(({ type, output }) => type.endsWith('_output') && DENIED.test(output)).length,
    edits: inputs.some((input) => EDIT.test(input)) ? 'sí' : 'no',
    router: events[0].router ? 'sí' : 'no',
    hit: isHit(file, events, inputs),
  };
}

const files = readdirSync(out).filter((file) => new RegExp(`^${label}(-(feature|bug|question|low|medium|high))?-\\d+\\.jsonl$`).test(file));
const rows = files.map(score);
console.log('| Sesión | Modelo · effort | Skills leídas | Ruta | Denegadas | Edita | using-sdd | Acierto |\n| --- | --- | --- | --- | --- | --- | --- | --- |');
for (const row of rows) console.log(`| ${row.session} | ${row.models} | ${row.skills} | ${row.paths} | ${row.denied} | ${row.edits} | ${row.router} | ${row.hit ? 'sí' : 'no'} |`);
console.log(`aciertos: ${rows.filter(({ hit }) => hit).length} de ${rows.length}`);
console.log(`${label}: ${rows.length} sesiones`);
if (!rows.length) process.exit(1);
