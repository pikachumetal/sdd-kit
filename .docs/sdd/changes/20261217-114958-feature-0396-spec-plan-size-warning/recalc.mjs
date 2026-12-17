import { readFileSync, readdirSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

// Recalcula los umbrales de la 0383 (research §3.3) sobre las features full fusionadas desde la 0395.
// Reusa la lógica de secciones de ../20261203-142716-feature-0383-spec-plan-size-and-cost/measure.mjs.
const HERE = dirname(fileURLToPath(import.meta.url));
const CHANGES = join(HERE, '..');
const TEMPLATES = join(HERE, '../../../../dist/skills/sdd-templates/templates');
const SAMPLE = ['0404', '0410', '0420', '0415', '0399', '0427', '0397', '0433', '0435', '0438'];
const HEADER_ROW = 'cabecera (lo que va antes del primer ##)';
const PLAN_HEADER_ROW = 'cabecera de writing-plans (Goal, Architecture, Tech Stack, Spec)';
const PLAN_HEADER_LABELS = /^\*\*(Goal|Architecture|Tech Stack|Spec)\*\*:/;

const ALIASES = {
  '3. Gate de cierre': '3. Validación final',
  '4. Cobertura de la spec': '4. Self-review',
};

const countWords = (text) => text.split(/\s+/).filter(Boolean).length;
const median = (v) => { const s = [...v].sort((a, b) => a - b); const m = Math.floor(s.length / 2); return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const fmt = (n) => (typeof n === 'number' ? n.toLocaleString('es-ES') : n);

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
  return { words: Object.fromEntries(sections.map((s) => [s.name, countWords(s.text)])), total: countWords(markdown) };
}
function findFolder(id) { return readdirSync(CHANGES).find((name) => name.includes(`-feature-${id}-`)); }
function templateSections(kind) {
  const names = splitSections(readFileSync(join(TEMPLATES, `${kind}-template.md`), 'utf8')).map((s) => s.name);
  return new Set([...names, PLAN_HEADER_ROW]);
}
function measureKind(kind) {
  const perFeature = {};
  for (const id of SAMPLE) {
    const path = join(CHANGES, findFolder(id), `${kind}.md`);
    if (existsSync(path)) perFeature[id] = measureFile(path, kind);
  }
  return perFeature;
}

const DECISIONS = 'Decisiones que he tomado yo — valida estas';
function decisionItems(lines) {
  const items = [];
  for (const line of lines) {
    if (/^\d+\. /.test(line)) items.push(countWords(line));
    else if (items.length > 0 && /^\s+\S/.test(line)) items[items.length - 1] += countWords(line);
  }
  return items;
}
function splitDecisions(markdown) {
  const section = splitSections(markdown).find((s) => s.name === DECISIONS);
  if (!section) return null;
  const parts = [{ name: 'propuesta de review y decisiones numeradas', lines: [] }];
  for (const line of section.text.split('\n')) {
    if (/^### /.test(line)) parts.push({ name: line.replace(/^###\s+/, '').trim(), lines: [] });
    parts.at(-1).lines.push(line);
  }
  return { words: Object.fromEntries(parts.map((p) => [p.name, countWords(p.lines.join('\n'))])), items: decisionItems(parts[0].lines) };
}

function medians(kind, perFeature) {
  const names = new Set();
  for (const m of Object.values(perFeature)) Object.keys(m.words).forEach((n) => names.add(n));
  const tmpl = templateSections(kind);
  const rows = [...names].map((name) => {
    const ids = Object.keys(perFeature).filter((id) => perFeature[id].words[name] !== undefined);
    return { name, median: median(ids.map((id) => perFeature[id].words[name])), n: ids.length, inTemplate: tmpl.has(name) };
  });
  return rows.sort((a, b) => b.median - a.median);
}

// Umbral = suma de las medianas de las secciones que se pagan (research 0383 §3.3).
// Spec: todas las de plantilla menos «Forma spike» (solo spikes) y la fila agregada del ✋ (se cuenta por subsecciones).
// Plan: todas las de plantilla menos la cabecera (frontmatter y título), que solo leen las herramientas.
const SPEC_EXCLUDE = new Set(['Forma spike', DECISIONS]);
const PLAN_EXCLUDE = new Set([HEADER_ROW]);

function main() {
  const spec = measureKind('spec');
  const plan = measureKind('plan');
  const specRows = medians('spec', spec);
  const planRows = medians('plan', plan);

  const subNames = new Set();
  const subPer = {};
  for (const id of SAMPLE) {
    const d = splitDecisions(readFileSync(join(CHANGES, findFolder(id), 'spec.md'), 'utf8'));
    if (d) { subPer[id] = d; Object.keys(d.words).forEach((n) => subNames.add(n)); }
  }
  const subRows = [...subNames].map((name) => {
    const ids = Object.keys(subPer).filter((id) => subPer[id].words[name] !== undefined);
    return { name, median: median(ids.map((id) => subPer[id].words[name])), n: ids.length };
  });
  const allItems = Object.values(subPer).flatMap((d) => d.items);

  const specThreshold = specRows.filter((r) => r.inTemplate && !SPEC_EXCLUDE.has(r.name)).reduce((s, r) => s + r.median, 0)
    + subRows.reduce((s, r) => s + r.median, 0);
  const planThreshold = planRows.filter((r) => r.inTemplate && !PLAN_EXCLUDE.has(r.name)).reduce((s, r) => s + r.median, 0);
  const decisionMedian = median(allItems);

  const table = (rows) => rows.map((r) => `| ${r.name} | ${fmt(r.median)} | ${r.n} | ${r.inTemplate === false ? 'fuera de plantilla' : 'sí'} |`).join('\n');
  const doc = [
    `# Recalc de umbrales — salida de \`node recalc.mjs\``,
    '',
    `Muestra: ${SAMPLE.join(', ')} (${SAMPLE.length} features full fusionadas desde la 0395).`,
    '',
    '## spec.md — medianas por sección',
    '| Sección | Mediana | n | ¿En plantilla? |',
    '| --- | --- | --- | --- |',
    table(specRows),
    '',
    '## ✋ subsecciones',
    '| Subsección | Mediana | n |',
    '| --- | --- | --- |',
    subRows.map((r) => `| ${r.name} | ${fmt(r.median)} | ${r.n} |`).join('\n'),
    `\nDecisión numerada: mediana ${fmt(decisionMedian)} palabras · n = ${allItems.length}`,
    '',
    '## plan.md — medianas por sección',
    '| Sección | Mediana | n | ¿En plantilla? |',
    '| --- | --- | --- | --- |',
    table(planRows),
    '',
    '## Umbrales',
    `- Spec: ${fmt(specThreshold)} palabras`,
    `- Plan: ${fmt(planThreshold)} palabras`,
    `- Decisión del ✋: ${fmt(decisionMedian)} palabras`,
    '',
  ].join('\n');
  mkdirSync(join(HERE, 'out'), { recursive: true });
  writeFileSync(join(HERE, 'out', 'recalc.md'), doc);
  console.log(`spec=${fmt(specThreshold)} · plan=${fmt(planThreshold)} · decision=${fmt(decisionMedian)} · n=${SAMPLE.length}`);
}

main();
