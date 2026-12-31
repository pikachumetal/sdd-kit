// uso: node probe.mjs <raíz del repo>
// Lee de git la spec y el plan de la apertura de nueve features y mide tres comprobaciones sin modelo:
//   parecido: la cláusula comparte menos del 30 % de sus palabras con la línea de §4 que más se le parece
//   ausente:  un trozo de la cláusula (partida por , ; : . «y» «o» «ni») no tiene ninguna palabra en todo el plan
//   tipo:     §4 no menciona el Intent, las decisiones o las «Reglas de la capacidad», según de dónde salga la cláusula
import { execFileSync } from 'node:child_process';

const repo = process.argv[2] ?? '.';
const CH = '.docs/sdd/changes/';
const OLD = '.docs/sdd/specs/';
const CASES = [
  ['0441', '12ac56ec7', `${CH}20261217-102259-feature-0441-closing-tools-split`, /en las features que la corren/],
  ['0489', 'f00f0425c', `${CH}20261230-193757-feature-0489-capability-behavior-drift`, /Regla ante conflicto/],
  ['0492', '7bfb7f8d2', `${CH}20261230-104510-feature-0492-row-reporter-and-assignee`, /ramas abiertas ese día dan conflicto/],
  ['0493', '1ecc1a3b3', `${CH}20261230-152919-feature-0493-roadmap-row-priority`, /no una fila en curso, aparcada/],
  ['0284', '75050fac7', `${OLD}20261109-105429-feature-0284-word-budgets-without-slack`],
  ['0289', '5d1f31eb8', `${OLD}20261102-210125-feature-0289-upstream-review`],
  ['0320', 'd6b51d924', `${OLD}20261107-211900-feature-0320-battery-launcher-n-forecast-resume`],
  ['0396', '2def17365', `${CH}20261217-114958-feature-0396-spec-plan-size-warning`],
  ['0438', 'cb6037ad0', `${CH}20261215-153423-feature-0438-validation-gate-and-diff-reviewers`],
];
const KINDS = { intent: /intent|éxito|fracas/i, decision: /decisi[oó]n(es)? \d/i, regla: /reglas? de la capacidad|las reglas/i };
const STOP = new Set('para como este esta esto desde hasta sobre entre cada cuando donde sino pero porque tiene tienen sale salen dice dicen misma mismo otra otro otras otros todo toda todos todas solo antes despues tras hace hacen queda quedan ella ellos ellas unos unas sigue siguen'.split(' '));

const git = (...args) => execFileSync('git', ['-C', repo, ...args], { encoding: 'utf8', maxBuffer: 1e8 }).replace(/\r/g, '');
const stems = (s) => {
  const words = s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().match(/[a-z0-9]{4,}/g) ?? [];
  return [...new Set(words.filter((w) => !STOP.has(w)).map((w) => w.slice(0, 5)))];
};
const section = (md, title) => {
  const lines = md.split('\n');
  const start = lines.findIndex((l) => /^## /.test(l) && title.test(l));
  if (start < 0) return '';
  const end = lines.findIndex((l, i) => i > start && /^## /.test(l));
  return lines.slice(start + 1, end < 0 ? undefined : end).join('\n');
};
const share = (text, set) => {
  const s = stems(text);
  return s.length ? s.filter((w) => set.has(w)).length / s.length : 1;
};

function clausesOf(spec, sha) {
  const known = new Set(git('grep', '-h', '-E', '^- (THEN|AND|\\*\\*)', sha, '--', '.docs/sdd/capabilities').split('\n').map((l) => l.trim()));
  const out = [];
  let inRules = false;
  for (const line of spec.split('\n')) {
    if (/^#+ /.test(line)) inRules = /Reglas de la capacidad/.test(line);
    if (known.has(line.trim())) continue;
    if (/^- (THEN|AND) /.test(line)) out.push(['then', line]);
    else if (inRules && /^- \*\*/.test(line)) out.push(['regla', line]);
  }
  for (const s of section(spec, /Intent/).split(/(?<=\.)\s+/)) if (/Fracas|Éxito/i.test(s)) out.push(['intent', s]);
  for (const l of section(spec, /✋/).split('\n')) if (/^\s*(\d+\.|-) /.test(l)) out.push(['decision', l]);
  return out;
}

const good = { total: 0, parecido: 0, ausente: 0, tipo: 0 };
const caught = { parecido: 0, ausente: 0, tipo: 0 };
for (const [id, sha, dir, target] of CASES) {
  const spec = git('show', `${sha}:${dir}/spec.md`);
  const plan = git('show', `${sha}:${dir}/plan.md`);
  const inPlan = new Set(stems(plan));
  const coverage = section(plan, /^## 4\./);
  const rows = coverage.split('\n').filter((l) => /^- /.test(l)).map((l) => new Set(stems(l)));
  const checks = {
    parecido: ([, t]) => Math.max(0, ...rows.map((r) => share(t, r))) < 0.3,
    ausente: ([, t]) => t.split(/[,;:.]\s+| — | y | o | ni /).some((p) => stems(p).length > 0 && share(p, inPlan) === 0),
    tipo: ([kind]) => kind in KINDS && !KINDS[kind].test(coverage),
  };
  const clauses = clausesOf(spec, sha);
  const cells = Object.entries(checks).map(([name, check]) => {
    const flagged = clauses.filter(check);
    if (!target) {
      good[name] += flagged.length;
      return `${name} ${flagged.length}`;
    }
    const hit = flagged.some(([, t]) => target.test(t));
    if (hit) caught[name] += 1;
    return `${name} ${flagged.length} ${hit ? '(caza)' : '(no caza)'}`;
  });
  if (!target) good.total += clauses.length;
  const missed = target && clauses.find(([, t]) => target.test(t));
  if (target && !missed) throw new Error(`${id}: la cláusula perdida no se extrae`);
  const words = missed ? ` · palabras de la perdida que están en el plan: ${Math.round(share(missed[1], inPlan) * 100)} %` : '';
  console.log(`${id} ${target ? 'caso ' : 'bueno'} · ${clauses.length} cláusulas · ${cells.join(' · ')}${words}`);
}
for (const name of Object.keys(caught)) console.log(`${name}: caza ${caught[name]} de 4 · marca ${good[name]} de ${good.total} cláusulas en los planes buenos`);
