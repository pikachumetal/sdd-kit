import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { RETIRED_HEADING, fileTokens, isNamed, retiredRows, sectionTable, splitCells } from './retired.ts';

const PROVENANCE_HEADING = '## Procedencia de las reglas';
const BATTERIES_FOLDER = 'tests/batteries';
const NO_CANDIDATES = 'sin reglas medidas candidatas';
const SKILL_SEGMENT = /(?:^|\/)(?:skills|tests\/batteries)\/([^/*]+)\//;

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

function touchedBy(specLines: string[]): Touched | null {
  const rows = retiredRows(specLines);
  if (!rows) return null;
  const paths = rows.flatMap((row) => row.tokens.map((token) => token.replaceAll('\\', '/')));
  const skills = new Set(paths.flatMap((path) => SKILL_SEGMENT.exec(path)?.[1] ?? []));
  return { paths, skills, literals: rows.flatMap((row) => row.literals.map(normalize)) };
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

export function measuredCandidates(specLines: string[], batteries: Battery[]): MeasuredResult | null {
  const touched = touchedBy(specLines);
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
  const result = measuredCandidates(readFileSync(specPath, 'utf8').split('\n'), readBatteries(projectRoot));
  return result ?? { lines: [`${specPath}: falta la sección «${RETIRED_HEADING}»`], code: 1 };
}
