export const PROVEN_HEADING = '### Lo nuevo, ejecutado';

const COMMAND = /^(?:\w+=\S+ )*(?:node|npx|pnpm|npm|yarn|bun|bunx|moon|git|gh|sdd|agy|claude|codex|bash|sh|pwsh|cmd|python3?|uv|pip|orca|grep|rg|curl|docker|dotnet|make|cargo|go|psql)(?:\.exe)? \S/;
const REGEX = /\.[*+]|\\[bdsw]|\(\?[:=!<]|\[[^\]]+\][*+]/;
// Una ruta relativa acaba en un nombre; en `sala\d.js` la clase no abre un nombre y es una expresión.
const WINDOWS_PATH = /^[A-Za-z]:\\|^(?!.*\\[bdsw](?![\w-]))[\w.%~-]+(?:\\[\w.-]+)+$/;
const INLINE_CODE = /(?<!`)(`{1,2})(?!`)(.+?)(?<!`)\1(?!`)/g;
const ADDED = /^#### ADDED — (.+)$/;
const OBJECTIVE = /^\s*- (?:\*\*Objetivos\*\*: )?(?:\*\*)?(O\d+)\b/;
const SPIKE_HEADING = '## Forma spike';
const UNREAD_HEADINGS = ['Lo que se retira o cambia de forma', 'Reglas medidas que se mueven', 'Topes de palabras', 'Previsión de coste', 'Enmiendas', 'Aprobaciones'].map((name) => `## ${name}`);

export interface SpecElement {
  kind: 'added' | 'objective' | 'literal';
  text: string;
  line: number;
  block: string;
}

interface ReadableLine {
  text: string;
  line: number;
  section: string;
}

export function inlineCode(text: string): string[] {
  return [...text.matchAll(INLINE_CODE)].map(([, , code]) => code!.trim().replaceAll('\\|', '|'));
}

export const withoutInlineCode = (text: string) => text.replace(INLINE_CODE, 'x');

function bodyStart(lines: string[]): number {
  return lines[0] === '---' ? lines.indexOf('---', 1) + 1 : 0;
}

export function withBlankFences(lines: string[]): string[] {
  let fence: string | null = null;
  return lines.map((line) => {
    const mark = /^\s*(`{3,}(?!.*`)|~~~)/.exec(line)?.[1];
    const isFenced = fence !== null || mark !== undefined;
    if (fence === null) fence = mark ?? null;
    else if (mark === fence) fence = null;
    return isFenced ? '' : line;
  });
}

function readableLines(lines: string[]): ReadableLine[] {
  const readable: ReadableLine[] = [];
  let section = '';
  let inTable = false;
  const start = bodyStart(lines);
  withBlankFences(lines.slice(start)).forEach((text, i) => {
    if (text.startsWith('## ')) section = text;
    if (/^#{1,3} /.test(text)) inTable = text.trimEnd() === PROVEN_HEADING;
    if (!inTable && !UNREAD_HEADINGS.some((heading) => section.startsWith(heading))) readable.push({ text, line: start + i + 1, section });
  });
  return readable;
}

function blockFrom(lines: string[], start: number, isNext: (line: string) => boolean): string {
  const length = withBlankFences(lines.slice(start + 1)).findIndex(isNext);
  return lines.slice(start, length < 0 ? undefined : start + 1 + length).join('\n').trimEnd();
}

const requirementBlock = (lines: string[], start: number) => blockFrom(lines, start, (line) => /^#{1,4} /.test(line));

function objectiveBlock(lines: string[], start: number): string {
  const indent = lines[start]!.search(/\S/);
  return blockFrom(lines, start, (line) => /^#{1,6} /.test(line) || OBJECTIVE.test(line) || (/^\s*- /.test(line) && line.search(/\S/) <= indent));
}

const isNewKind = (code: string) => !code.includes('«') && !WINDOWS_PATH.test(code) && (COMMAND.test(code) || REGEX.test(code));

function lineElements(lines: string[], { text, line, section }: ReadableLine): SpecElement[] {
  const title = ADDED.exec(text)?.[1]?.trim();
  if (title) return [{ kind: 'added', text: title, line, block: requirementBlock(lines, line - 1) }];
  const objective = section.startsWith(SPIKE_HEADING) ? OBJECTIVE.exec(text)?.[1] : undefined;
  const literals = inlineCode(text).filter(isNewKind).map((code): SpecElement => ({ kind: 'literal', text: code, line, block: code }));
  return objective ? [{ kind: 'objective', text: objective, line, block: objectiveBlock(lines, line - 1) }, ...literals] : literals;
}

export function specElements(specLines: string[]): SpecElement[] {
  const lines = specLines.map((line) => line.replace(/\r$/, ''));
  const elements = readableLines(lines).flatMap((readable) => lineElements(lines, readable));
  const seen = new Set(elements.filter(({ kind }) => kind === 'added').flatMap(({ text }) => inlineCode(text)));
  return elements.filter(({ kind, text }) => {
    if (kind !== 'literal') return true;
    if (seen.has(text)) return false;
    seen.add(text);
    return true;
  });
}
