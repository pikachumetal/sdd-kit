import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { RETIRED_HEADING, fileTokens, isNamed, retiredRows, sectionTable, splitCells } from './retired.ts';

const PROVENANCE_HEADING = '## Procedencia de las reglas';
const BATTERIES_FOLDER = 'tests/batteries';
const NO_CANDIDATES = 'sin reglas medidas candidatas';
const SKILL_SEGMENT = /(?:^|\/)(?:skills|tests\/batteries)\/([^/*]+)\//;
const SCOPE_HEADING = '## Scope';
const ENTRA_PREFIXES = ['- Entra:', '- Entra, si el RED lo exhibe:'];
const MIN_LITERAL = 4;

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
  skills: Set<string>;
  literals: string[];
}

interface ProvenanceRow {
  rule: string;
  origin: string;
  scenarios: string;
}

const normalize = (text: string) => text.replace(/\s+/g, ' ').trim();
const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const namesSkill = (rule: string, skill: string) => new RegExp(`(?<![\\w-])${escapeRegExp(skill)}(?![\\w-])`).test(rule);

function scopeEntraLines(specLines: string[]): string[] {
  const plain = specLines.map((line) => line.replace(/\r$/, ''));
  const start = plain.findIndex((line) => line.trimEnd() === SCOPE_HEADING);
  if (start < 0) return [];
  const rest = plain.slice(start + 1);
  const end = rest.findIndex((line) => /^#{1,2} /.test(line));
  return (end < 0 ? rest : rest.slice(0, end)).filter((line) => ENTRA_PREFIXES.some((prefix) => line.startsWith(prefix)));
}

function scopeSignal(specLines: string[], skillExists: (name: string) => boolean): { paths: string[]; skills: string[]; literals: string[] } {
  const lines = scopeEntraLines(specLines);
  const tokens = lines.flatMap(fileTokens).map((token) => token.replaceAll('\\', '/'));
  const isPath = (token: string) => token.includes('/') || /\.[A-Za-z0-9]+$/.test(token);
  const literals = lines.flatMap((line) => [...line.matchAll(/«([^«»]+)»/g)].map((match) => normalize(match[1])));
  return {
    paths: tokens.filter(isPath),
    skills: tokens.filter((token) => !isPath(token) && skillExists(token)),
    literals: literals.filter((literal) => literal.length >= MIN_LITERAL),
  };
}

function touchedBy(specLines: string[], skillExists: (name: string) => boolean): Touched | null {
  const rows = retiredRows(specLines);
  if (!rows) return null;
  const scope = scopeSignal(specLines, skillExists);
  const named = [...rows.flatMap((row) => row.tokens.map((token) => token.replaceAll('\\', '/'))), ...scope.paths];
  // Un fichero citado por su ruta y por su basename es uno solo: si no, isNamed no ve el basename único.
  const paths = [...new Set(named)].filter((path, _, all) => path.includes('/') || !all.some((other) => other.endsWith(`/${path}`)));
  const skills = new Set([...paths.flatMap((path) => SKILL_SEGMENT.exec(path)?.[1] ?? []), ...scope.skills]);
  return { paths, skills, literals: [...rows.flatMap((row) => row.literals.map(normalize)), ...scope.literals] };
}

function provenanceRows(lines: string[]): ProvenanceRow[] {
  const table = sectionTable(lines, (line) => line.trimEnd() === PROVENANCE_HEADING);
  if (!table || table.length < 2) return [];
  const header = splitCells(table[0]);
  const [rule, origin, scenarios] = ['Regla', 'Origen', 'Escenarios'].map((name) => header.indexOf(name));
  return table.slice(2).map((line) => {
    const cells = splitCells(line);
    return { rule: cells[rule] ?? '', origin: cells[origin] ?? '', scenarios: cells[scenarios] ?? '' };
  });
}

function isCandidate(row: ProvenanceRow, skill: string, touched: Touched): boolean {
  if (touched.skills.has(skill)) return true;
  const rule = normalize(row.rule);
  if ([...touched.skills].some((name) => namesSkill(rule, name))) return true;
  if (touched.literals.some((literal) => rule.includes(literal))) return true;
  const tokens = [...fileTokens(row.rule), ...fileTokens(row.origin)];
  return touched.paths.some((path) => isNamed(path, tokens, touched.paths));
}

export function measuredCandidates(
  specLines: string[],
  batteries: Battery[],
  skillExists: (name: string) => boolean = (name) => batteries.some((battery) => battery.skill === name),
): MeasuredResult | null {
  const touched = touchedBy(specLines, skillExists);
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
  const result = measuredCandidates(readFileSync(specPath, 'utf8').split('\n'), readBatteries(projectRoot), skillExists);
  return result ?? { lines: [`${specPath}: falta la sección «${RETIRED_HEADING}»`], code: 1 };
}
