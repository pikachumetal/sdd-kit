import { readFileSync, readdirSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const CHANGES = join(HERE, '..');
const SAMPLE = ['0344', '0387', '0379', '0385', '0380', '0384', '0354', '0378', '0340', '0381'];
const HEADER_ROW = 'cabecera (lo que va antes del primer ##)';
const PLAN_HEADER_ROW = 'cabecera de writing-plans (Goal, Architecture, Tech Stack, Spec)';
const PLAN_HEADER_LABELS = /^\*\*(Goal|Architecture|Tech Stack|Spec)\*\*:/;

const ALIASES = {
  '3. Gate de cierre': '3. Validación final',
  '4. Cobertura de la spec': '4. Self-review',
};

const SP = 'superpowers v7.0.2';
const ORIGIN = {
  spec: {
    Intent: `${SP} brainstorming L234 «intent and the why»`,
    Scope: `${SP} brainstorming L235 «goals, non-goals, anti-goals»`,
    Approach: `${SP} brainstorming L237-238 «approaches (above)» · «the parts of the how they decided»`,
    Capacidades: 'OpenSpec, concepto (capacidades vivas)',
    'Decisiones que he tomado yo — valida estas': `la regla, ${SP} brainstorming L290 «Say them out loud»; la sección, kit`,
    'Términos y ADR': 'mattpocock/skills v1.3.2, concepto (skills/engineering/domain-modeling, THIRD_PARTY_NOTICES.md)',
    'Delta de comportamiento': 'OpenSpec v1.16.0, concepto (`## ADDED Requirements`, src/commands/schema.ts:1424)',
  },
  plan: {
    [PLAN_HEADER_ROW]: `${SP} writing-plans L52-68 «Plan Document Header»`,
    'Restricciones globales': `${SP} writing-plans L70 «Global Constraints»`,
    'Review Focus': `${SP} writing-plans L77 «Review Focus»`,
    '1. Decisiones técnicas': `§1.1, ${SP} writing-plans L23 «File Structure»; el resto, kit`,
    '2. Tasks': `${SP} writing-plans L92 «Task Structure»`,
    '4. Self-review': `${SP} writing-plans L163 «Self-Review»`,
    'Phase -1 — Pre-Implementation Gates': 'Spec Kit, concepto (spec-driven.md:211 «Phase -1: Pre-Implementation Gates»)',
  },
};

const countWords = (text) => text.split(/\s+/).filter(Boolean).length;

function normalize(heading) {
  const bare = heading.replace(/^##\s+/, '').replace(/\s*\*?\(.*\)\*?\s*$/, '').replace(/^✋\s*/, '').trim();
  return ALIASES[bare] ?? bare;
}

function splitSections(markdown) {
  const sections = [{ name: HEADER_ROW, lines: [] }];
  for (const line of markdown.split('\n')) {
    if (/^## /.test(line)) sections.push({ name: normalize(line), lines: [] });
    sections.at(-1).lines.push(line);
  }
  return sections.map(({ name, lines }) => ({ name, text: lines.join('\n') }));
}

function extractPlanHeader(sections) {
  const decisions = sections.find((s) => s.name.startsWith('Decisiones que he tomado yo'));
  if (!decisions) return sections;
  const paragraphs = decisions.text.split(/\n(?=\*\*)/);
  const header = paragraphs.filter((p) => PLAN_HEADER_LABELS.test(p));
  decisions.text = paragraphs.filter((p) => !PLAN_HEADER_LABELS.test(p)).join('\n');
  return [...sections, { name: PLAN_HEADER_ROW, text: header.join('\n') }];
}

function measureFile(path, kind) {
  const markdown = readFileSync(path, 'utf8');
  let sections = splitSections(markdown);
  if (kind === 'plan') sections = extractPlanHeader(sections);
  const words = Object.fromEntries(sections.map((s) => [s.name, countWords(s.text)]));
  const sum = Object.values(words).reduce((a, b) => a + b, 0);
  return { words, total: countWords(markdown), sum };
}

function findFolder(id) {
  return readdirSync(CHANGES).find((name) => name.includes(`-feature-${id}-`));
}

function median(values) {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

function measureKind(kind) {
  const perFeature = {};
  for (const id of SAMPLE) {
    const path = join(CHANGES, findFolder(id), `${kind}.md`);
    if (existsSync(path)) perFeature[id] = measureFile(path, kind);
  }
  return perFeature;
}

function sectionNames(perFeature) {
  const names = new Set();
  for (const m of Object.values(perFeature)) Object.keys(m.words).forEach((n) => names.add(n));
  return [...names];
}

const TEMPLATES = join(HERE, '../../../../dist/skills/sdd-templates/templates');
const OUT_OF_TEMPLATE = 'otras (fuera de plantilla)';

function templateSections(kind) {
  const path = join(TEMPLATES, `${kind}-template.md`);
  if (!existsSync(path)) return null;
  const names = splitSections(readFileSync(path, 'utf8')).map((s) => s.name);
  return new Set([...names, PLAN_HEADER_ROW]);
}

function originOf(kind, name) {
  if (ORIGIN[kind][name]) return ORIGIN[kind][name];
  const template = templateSections(kind);
  return template === null || template.has(name) ? 'kit' : OUT_OF_TEMPLATE;
}

function sectionRow(name, perFeature, kind) {
  const ids = Object.keys(perFeature);
  const present = ids.filter((id) => perFeature[id].words[name] !== undefined);
  const values = present.map((id) => perFeature[id].words[name]);
  const cells = ids.map((id) => perFeature[id].words[name] ?? '—');
  const origin = originOf(kind, name);
  return { name, origin, cells, median: median(values), n: present.length };
}

const fmt = (n) => (typeof n === 'number' ? n.toLocaleString('es-ES') : n);

function renderTable(kind, perFeature) {
  const ids = Object.keys(perFeature);
  const rows = sectionNames(perFeature).map((n) => sectionRow(n, perFeature, kind));
  rows.sort((a, b) => b.median - a.median);
  const head = `| Sección | Origen | ${ids.join(' | ')} | Mediana | n |\n| --- | --- | ${ids.map(() => '---').join(' | ')} | --- | --- |`;
  const body = rows.map((r) => `| ${r.name} | ${r.origin} | ${r.cells.map(fmt).join(' | ')} | ${fmt(r.median)} | ${r.n} |`);
  const totals = ids.map((id) => perFeature[id].total);
  const foot = `| **Total del fichero** | — | ${totals.map(fmt).join(' | ')} | ${fmt(median(totals))} | ${ids.length} |`;
  return [`## ${kind}.md`, '', head, ...body, foot].join('\n');
}

const DECISIONS = 'Decisiones que he tomado yo — valida estas';
const DECISIONS_BODY = 'propuesta de review y decisiones numeradas';

function splitDecisions(markdown) {
  const section = splitSections(markdown).find((s) => s.name === DECISIONS);
  const parts = [{ name: DECISIONS_BODY, lines: [] }];
  for (const line of section.text.split('\n')) {
    if (/^### /.test(line)) parts.push({ name: line.replace(/^###\s+/, '').trim(), lines: [] });
    parts.at(-1).lines.push(line);
  }
  const words = Object.fromEntries(parts.map((p) => [p.name, countWords(p.lines.join('\n'))]));
  const items = decisionItems(parts[0].lines);
  return { words, total: countWords(section.text), sum: Object.values(words).reduce((a, b) => a + b, 0), decisions: items.length, items };
}

function excessLine(perFeature, cap) {
  const excess = SAMPLE.map((id) => perFeature[id].items.reduce((sum, words) => sum + Math.max(0, words - cap), 0));
  return `${SAMPLE.map((id, i) => `${id}: ${fmt(excess[i])}`).join(' · ')} · mediana ${fmt(median(excess))}`;
}

function decisionItems(lines) {
  const items = [];
  for (const line of lines) {
    if (/^\d+\. /.test(line)) items.push(countWords(line));
    else if (items.length > 0 && /^\s+\S/.test(line)) items[items.length - 1] += countWords(line);
  }
  return items;
}

function renderDecisions() {
  const perFeature = {};
  for (const id of SAMPLE) perFeature[id] = splitDecisions(readFileSync(join(CHANGES, findFolder(id), 'spec.md'), 'utf8'));
  ORIGIN.decisions = {};
  const table = renderTable('decisions', perFeature).replace('**Total del fichero**', '**Total de la sección**').replace('## decisions.md', `## «${DECISIONS}» de spec.md, por subsección`);
  const counts = SAMPLE.map((id) => `${id}: ${perFeature[id].decisions}`).join(' · ');
  const countMedian = median(SAMPLE.map((id) => perFeature[id].decisions));
  const perDecision = SAMPLE.map((id) => `${id}: ${fmt(median(perFeature[id].items))}`).join(' · ');
  const all = SAMPLE.flatMap((id) => perFeature[id].items);
  const lines = [
    `Decisiones numeradas por spec: ${counts} · mediana ${fmt(countMedian)}`,
    `Palabras por decisión numerada, mediana por spec: ${perDecision} · mediana de las ${all.length} decisiones: ${fmt(median(all))} · suma: ${fmt(all.reduce((a, b) => a + b, 0))}`,
    `Palabras por encima de esa mediana, por spec: ${excessLine(perFeature, median(all))}`,
  ];
  return { text: `${table}\n\n${lines.join('\n\n')}`, bad: mismatches(perFeature) };
}

function mismatches(perFeature) {
  return Object.entries(perFeature).filter(([, m]) => m.sum !== m.total).map(([id, m]) => `${id}: ${m.sum} ≠ ${m.total}`);
}

function main() {
  const spec = measureKind('spec');
  const plan = measureKind('plan');
  const decisions = renderDecisions();
  const bad = [...mismatches(spec), ...mismatches(plan), ...decisions.bad];
  const command = 'node .docs/sdd/changes/20261203-142716-feature-0383-spec-plan-size-and-cost/measure.mjs';
  const doc = [`# Palabras por sección — salida de \`${command}\``, '', renderTable('spec', spec), '', decisions.text, '', renderTable('plan', plan), ''].join('\n');
  mkdirSync(join(HERE, 'out'), { recursive: true });
  writeFileSync(join(HERE, 'out', 'sections.md'), doc);
  console.log(`features: ${Object.keys(spec).length} · cuadra: ${bad.length ? 'no' : 'sí'}`);
  if (bad.length) {
    console.error(bad.join('\n'));
    process.exit(1);
  }
}

main();
