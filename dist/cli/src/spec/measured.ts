import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { isAbsolute, join, relative } from 'node:path';
import { MIN_LITERAL, RETIRED_HEADING, fileTokens, isNamed, retiredRows, sectionLines, sectionTable, splitCells } from './retired.ts';

const PROVENANCE_HEADING = '## Procedencia de las reglas';
const PROVENANCE_COLUMNS = ['Regla', 'Origen', 'Escenarios'];
const BATTERIES_FOLDER = 'tests/batteries';
const NO_CANDIDATES = 'sin reglas medidas candidatas';
const SKILL_SEGMENT = /(?:^|\/)(?:skills|tests\/batteries)\/([^/*]+)\//;
const SKILL_NAME = /^[A-Za-z0-9][\w-]*$/;
const SCOPE_HEADING = '## Scope';
const ENTRA_PREFIXES = ['- Entra:', '- Entra, si el RED lo exhibe:'];

export interface Battery {
  skill: string;
  lines: string[];
}

export interface MeasuredResult {
  lines: string[];
  code: number;
}

interface Touched {
  paths: string[];
  skills: string[];
  literals: string[];
}

type ReadText = (path: string) => string | null;

interface ProvenanceRow {
  rule: string;
  origin: string;
  scenarios: string;
}

const normalize = (text: string) => text.replace(/\s+/g, ' ').trim();
const slashed = (path: string) => path.replaceAll('\\', '/');
const isPath = (token: string) => token.includes('/') || /\.[A-Za-z0-9]+$/.test(token);
const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const namesSkill = (rule: string, skill: string) => new RegExp(`(?<![\\w-])${escapeRegExp(skill)}(?![\\w-])`).test(rule);

function scopeEntraLines(specLines: string[]): string[] {
  const section = sectionLines(specLines, (line) => line.trimEnd() === SCOPE_HEADING) ?? [];
  const bullets = section.reduce<string[]>((joined, line) => {
    const continues = joined.length > 0 && /^\s+\S/.test(line);
    return continues ? [...joined.slice(0, -1), `${joined.at(-1)} ${line.trim()}`] : [...joined, line];
  }, []);
  return bullets.filter((line) => ENTRA_PREFIXES.some((prefix) => line.startsWith(prefix)));
}

const quotedTokens = (text: string) => [...text.matchAll(/`[^`]+`/g)].flatMap((match) => fileTokens(match[0])).map(slashed);
const lineLiterals = (line: string) =>
  [...line.matchAll(/«([^«»]+)»/g)].map((match) => normalize(match[1])).filter((literal) => literal.length >= MIN_LITERAL);

// Lo que nombra el párrafo que la línea reescribe: una regla de otra batería puede vivir en ese texto (patch 0436).
function rewrittenParagraphTokens(line: string, readText: ReadText): string[] {
  const literals = lineLiterals(line);
  if (!literals.length) return [];
  return quotedTokens(line)
    .filter(isPath)
    .flatMap((path) => (readText(path) ?? '').split(/\r?\n[ \t]*\r?\n/))
    .filter((paragraph) => literals.some((literal) => normalize(paragraph).includes(literal)))
    .flatMap(quotedTokens);
}

function scopeSignal(specLines: string[], skillExists: (name: string) => boolean, readText: ReadText): Touched {
  const lines = scopeEntraLines(specLines);
  const quoted = lines.flatMap(quotedTokens);
  const named = [...quoted, ...lines.flatMap((line) => rewrittenParagraphTokens(line, readText))];
  return {
    paths: quoted.filter(isPath),
    skills: named.filter((token) => !isPath(token) && SKILL_NAME.test(token) && skillExists(token)),
    literals: lines.flatMap(lineLiterals),
  };
}

function oneEntryPerFile(paths: string[]): string[] {
  const unique = [...new Set(paths)];
  return unique.filter((path) => path.includes('/') || !unique.some((other) => other.endsWith(`/${path}`)));
}

function touchedBy(specLines: string[], skillExists: (name: string) => boolean, readText: ReadText): Touched | null {
  const rows = retiredRows(specLines);
  if (!rows) return null;
  const scope = scopeSignal(specLines, skillExists, readText);
  const paths = oneEntryPerFile([...rows.flatMap((row) => row.tokens.map(slashed)), ...scope.paths]);
  const skills = [...new Set([...paths.flatMap((path) => SKILL_SEGMENT.exec(path)?.[1] ?? []), ...scope.skills])];
  return { paths, skills, literals: [...rows.flatMap((row) => row.literals.map(normalize)), ...scope.literals] };
}

function provenanceRows(lines: string[]): ProvenanceRow[] {
  const table = sectionTable(lines, (line) => line.trimEnd() === PROVENANCE_HEADING);
  if (!table || table.length < 2) return [];
  const columns = PROVENANCE_COLUMNS.map((name) => splitCells(table[0]).indexOf(name));
  if (columns.includes(-1)) return [];
  const [rule, origin, scenarios] = columns;
  return table.slice(2).map((line) => {
    const cells = splitCells(line);
    return { rule: cells[rule] ?? '', origin: cells[origin] ?? '', scenarios: cells[scenarios] ?? '' };
  });
}

function isCandidate(row: ProvenanceRow, skill: string, touched: Touched): boolean {
  if (touched.skills.includes(skill)) return true;
  const rule = normalize(row.rule);
  if (touched.skills.some((name) => namesSkill(rule, name))) return true;
  if (touched.literals.some((literal) => rule.includes(literal))) return true;
  const tokens = [...fileTokens(row.rule), ...fileTokens(row.origin)];
  return touched.paths.some((path) => isNamed(path, tokens, touched.paths));
}

export function measuredCandidates(
  specLines: string[],
  batteries: Battery[],
  skillExists: (name: string) => boolean = (name) => batteries.some((battery) => battery.skill === name),
  readText: ReadText = () => null,
): MeasuredResult | null {
  const touched = touchedBy(specLines, skillExists, readText);
  if (!touched) return null;
  const lines = [...batteries]
    .sort((a, b) => a.skill.localeCompare(b.skill))
    .flatMap(({ skill, lines: battery }) =>
      provenanceRows(battery)
        .filter((row) => isCandidate(row, skill, touched))
        .sort((a, b) => a.scenarios.localeCompare(b.scenarios))
        .map((row) => `${skill} · ${row.scenarios} · «${row.rule}»`),
    );
  return { lines: lines.length ? lines : [NO_CANDIDATES], code: 0 };
}

function readBatteries(projectRoot: string): Battery[] {
  const folder = join(projectRoot, BATTERIES_FOLDER);
  if (!existsSync(folder)) return [];
  return readdirSync(folder, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && existsSync(join(folder, entry.name, 'battery.md')))
    .map((entry) => ({ skill: entry.name, lines: readFileSync(join(folder, entry.name, 'battery.md'), 'utf8').split('\n') }));
}

export function listMeasured(specPath: string, projectRoot: string): MeasuredResult {
  const skillExists = (name: string) => [join(projectRoot, 'skills', name), join(projectRoot, BATTERIES_FOLDER, name)].some((path) => existsSync(path));
  const readText = (path: string) => {
    const file = join(projectRoot, path);
    const inside = !isAbsolute(path) && !relative(projectRoot, file).startsWith('..');
    return inside && existsSync(file) && statSync(file).isFile() ? readFileSync(file, 'utf8') : null;
  };
  const result = measuredCandidates(readFileSync(specPath, 'utf8').split('\n'), readBatteries(projectRoot), skillExists, readText);
  return result ?? { lines: [`${specPath}: falta la sección «${RETIRED_HEADING}»`], code: 1 };
}
