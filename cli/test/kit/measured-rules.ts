import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { frontmatter } from './kit-files.ts';

const CHANGES = '.docs/sdd/changes';
const SECTION = '## Reglas medidas que se mueven';
const CLOSED_STATUSES = ['cancelled', 'superseded'];
const UNMEASURED = 'sin medir';

interface MeasuredRow {
  rule: string;
  provenance: string;
  origin: string;
  destination: string;
}

export function measuredRuleFailures(root: string): string[] {
  return openSpecs(root).flatMap((spec) => specFailures(root, spec));
}

function openSpecs(root: string): string[] {
  const changes = join(root, CHANGES);
  if (!existsSync(changes)) return [];
  return readdirSync(changes)
    .map((folder) => `${CHANGES}/${folder}`)
    .filter((folder) => existsSync(join(root, folder, 'spec.md')) && !existsSync(join(root, folder, 'walkthrough.md')))
    .map((folder) => `${folder}/spec.md`)
    .filter((spec) => !CLOSED_STATUSES.includes(frontmatter(readFileSync(join(root, spec), 'utf8')).status));
}

function specFailures(root: string, spec: string): string[] {
  return tableLines(readFileSync(join(root, spec), 'utf8')).flatMap((line) => {
    const cells = splitCells(line);
    if (cells.length < 4) return [`${spec}: fila mal formada, con ${cells.length} celdas en vez de 4: ${line}`];
    const row = { rule: ruleOf(cells[0]), provenance: cells[1], origin: lastPath(cells[2]), destination: cells[3] };
    const reason = rowFailure(root, row);
    return reason ? [`${spec}: «${row.rule}» (${row.origin} → ${row.destination}): ${reason}`] : [];
  });
}

function tableLines(text: string): string[] {
  const lines = text.split(/\r?\n/);
  const start = lines.findIndex((line) => line.trim().startsWith(SECTION));
  if (start < 0) return [];
  const body = lines.slice(start + 1);
  const end = body.findIndex((line) => line.startsWith('## '));
  const rows = (end < 0 ? body : body.slice(0, end)).filter((line) => line.trim().startsWith('|'));
  return rows.slice(2);
}

function splitCells(line: string): string[] {
  return line
    .trim()
    .replace(/^\||\|$/g, '')
    .split(/(?<!\\)\|/)
    .map((cell) => cell.trim().replaceAll('\\|', '|'));
}

function ruleOf(cell: string): string {
  const first = cell.indexOf('«');
  const last = cell.lastIndexOf('»');
  return first >= 0 && last > first ? cell.slice(first + 1, last) : cell;
}

function lastPath(cell: string): string {
  return [...cell.matchAll(/`([^`]+)`/g)].at(-1)?.[1] ?? '';
}

function rowFailure(root: string, row: MeasuredRow): string | undefined {
  const form = destinationForm(row.destination);
  if (!form) return 'Destino sin ninguna de las cuatro formas (literal en, sustituida por — RED y GREEN, sale — A/B, descartada —)';
  if (form === 'discarded' && row.provenance !== UNMEASURED) return 'una regla medida no se descarta: lleva su A/B o su sustituta con RED y GREEN';
  if (contains(root, row.origin, row.rule)) return undefined;
  if (form === 'literal') return contains(root, lastPath(row.destination), row.rule) ? undefined : 'la regla no está ni en su origen ni literal en su destino';
  if (form === 'evidence') return existsSync(join(root, lastPath(row.destination))) ? undefined : 'la regla salió de su origen y su evidencia no existe';
  return undefined;
}

function destinationForm(destination: string): 'literal' | 'evidence' | 'discarded' | undefined {
  if (/^literal en `[^`]+`/.test(destination)) return 'literal';
  if (/^sustituida por .+ — RED y GREEN `[^`]+`$/.test(destination) || /^sale — A\/B `[^`]+`$/.test(destination)) return 'evidence';
  if (/^descartada — \S/.test(destination)) return 'discarded';
  return undefined;
}

function contains(root: string, path: string, rule: string): boolean {
  const file = join(root, path);
  if (!path || !existsSync(file) || !statSync(file).isFile()) return false;
  return normalized(readFileSync(file, 'utf8')).includes(normalized(rule));
}

function normalized(text: string): string {
  return text.replace(/\s+/g, ' ').trim();
}
