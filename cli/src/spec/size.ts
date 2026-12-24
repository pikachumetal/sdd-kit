import { existsSync, readFileSync } from 'node:fs';
import { requiredOption } from '../cli/args.ts';
import type { Io } from '../cli/io.ts';
import type { VerbArgs } from '../cli/verbs.ts';
import { countWords } from '../anchors/words.ts';

const SPEC_MAX = 4875.5;
const PLAN_MAX = 3210;
const DECISION_MAX = 65;
const DECISIONS_NAME = '✋ Decisiones que he tomado yo — valida estas';

interface Section {
  name: string;
  words: number;
}

interface Parsed {
  whole: number;
  body: number;
  sections: Section[];
  decisions: string | null;
}

// Marcador de fence: tanto ``` como ~~~ abren y cierran; solo el mismo tipo cierra.
function fenceMarker(line: string): '`' | '~' | null {
  const trimmed = line.trimStart();
  if (trimmed.startsWith('```')) return '`';
  if (trimmed.startsWith('~~~')) return '~';
  return null;
}

// Trocea el markdown en secciones `## `, respetando los fences: un `## ` dentro de un fence es contenido.
function splitSections(markdown: string): { name: string; lines: string[] }[] {
  const header: string[] = [];
  const sections: { name: string; lines: string[] }[] = [];
  let fence: '`' | '~' | null = null;
  for (const line of markdown.split('\n')) {
    const marker = fenceMarker(line);
    const inFence = fence !== null;
    if (marker !== null) fence = fence === null ? marker : fence === marker ? null : fence;
    if (!inFence && marker === null && line.startsWith('## ')) {
      sections.push({ name: line.slice(3).trim(), lines: [line] });
    } else {
      (sections.at(-1)?.lines ?? header).push(line);
    }
  }
  return sections;
}

function parse(markdown: string): Parsed {
  const raw = splitSections(markdown);
  const measured = raw.map((section) => ({ name: section.name, words: countWords(section.lines.join('\n')) }));
  const decisions = raw.find((section) => section.name === DECISIONS_NAME);
  return {
    whole: countWords(markdown),
    body: measured.reduce((sum, section) => sum + section.words, 0),
    sections: measured,
    decisions: decisions ? decisions.lines.join('\n') : null,
  };
}

// Las palabras de cada decisión del ✋: una línea `N. ` más sus continuaciones sangradas.
export function decisionItems(text: string): number[] {
  const items: number[] = [];
  for (const line of text.split('\n')) {
    if (/^\d+\. /.test(line)) items.push(countWords(line));
    else if (items.length > 0 && /^\s+\S/.test(line)) items[items.length - 1] += countWords(line);
  }
  return items;
}

function topThree(sections: Section[]): Section[] {
  return sections
    .map((section, index) => ({ section, index }))
    .sort((a, b) => b.section.words - a.section.words || a.index - b.index)
    .slice(0, 3)
    .map(({ section }) => section);
}

function sectionsClause(sections: Section[]): string {
  const top = topThree(sections);
  if (top.length === 0) return '';
  const parts = top.map((section) => `«${section.name}» (${section.words})`);
  const joined = parts.length === 1 ? parts[0] : `${parts.slice(0, -1).join(', ')} y ${parts.at(-1)}`;
  return `: sus secciones más largas son ${joined}; recorta dentro de ellas`;
}

interface SizeView {
  subject: string;
  suffix: string;
  count: number;
  max: number;
  label: string;
  sections: Section[];
}

function sizeLine(view: SizeView): string {
  if (view.count > view.max) {
    return `Aviso: ${view.subject} tiene ${view.count} palabras${view.suffix}; pasa del umbral medido de ${view.label}${sectionsClause(view.sections)}`;
  }
  return `Tamaño: ${view.subject} tiene ${view.count} palabras${view.suffix}, no pasa de ${view.label}`;
}

function decisionLines(text: string | null): string[] {
  if (text === null) return [];
  return decisionItems(text).flatMap((words, index) =>
    words > DECISION_MAX ? [`Aviso: la ${index + 1}.ª decisión del ✋ tiene ${words} palabras; pasa de ${DECISION_MAX}: una línea por decisión`] : [],
  );
}

export function specSizeReport(markdown: string): string[] {
  const parsed = parse(markdown);
  const size = sizeLine({ subject: 'la spec', suffix: '', count: parsed.whole, max: SPEC_MAX, label: '4875,5', sections: parsed.sections });
  return [size, ...decisionLines(parsed.decisions)];
}

export function planSizeReport(markdown: string): string[] {
  const parsed = parse(markdown);
  return [sizeLine({ subject: 'el plan', suffix: ' sin la cabecera', count: parsed.body, max: PLAN_MAX, label: String(PLAN_MAX), sections: parsed.sections })];
}

// Lo comparten los dos verbos de tamaño.
export function readArtifact(args: VerbArgs, io: Io): string | null {
  const artifact = requiredOption(args, 'artifact');
  if (existsSync(artifact)) return readFileSync(artifact, 'utf8');
  io.out(`no existe el artefacto: ${artifact}`);
  return null;
}
