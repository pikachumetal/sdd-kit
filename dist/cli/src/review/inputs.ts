import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { DomainError, UsageError } from '../cli/args.ts';
import { linesOf, sectionOf } from '../cli/markdown.ts';

const NO_CONSTRAINTS = 'no encuentro el bloque «De código»: pásalo con --constraints <fichero>';
const ARCHITECTURE_LINE = /^\**Eje Arquitectura\**\s*:\s*\**\s*(.*?)\s*$/;
const E2E_FIELD = /^\s*-\s*\*\*(Flujos core|Camino crítico|Retries|Timeouts)\*\*/;
const FLOW_FIELD = /\*\*(Flujos core|Camino crítico)\*\*/;

export function readGiven(path: string): string {
  if (!existsSync(path)) throw new UsageError(`no existe el fichero: ${path}`);
  return readFileSync(path, 'utf8');
}

function readIfExists(path: string | null): string[] | null {
  return path !== null && existsSync(path) ? linesOf(readFileSync(path, 'utf8')) : null;
}

export function codeConstraints(root: string, planPath: string | null, given: string | null): string {
  if (given !== null) return given.trim();
  const plan = readIfExists(planPath);
  const fromPlan = plan === null ? null : sectionOf(plan, (title) => title.includes('De código'));
  if (fromPlan !== null) return fromPlan;
  const constitution = readIfExists(join(root, '.docs', 'sdd', 'steering', 'constitution.md'));
  const article = constitution === null ? null : sectionOf(constitution, (title) => title.includes('Calidad de código') || title.includes('Code quality'));
  if (article === null) throw new DomainError(NO_CONSTRAINTS);
  return article;
}

export function reviewFocusOf(planPath: string | null): string | null {
  const plan = readIfExists(planPath);
  return plan === null ? null : sectionOf(plan, (title) => title === 'Review Focus', true);
}

export function architectureLineOf(planPath: string | null): string | null {
  const plan = readIfExists(planPath) ?? [];
  for (const line of plan) {
    const found = ARCHITECTURE_LINE.exec(line);
    if (found !== null) return found[1];
  }
  return null;
}

export function e2eFields(root: string): string {
  const operations = readIfExists(join(root, '.docs', 'sdd', 'steering', 'operations.md'));
  const testing = operations === null ? null : sectionOf(operations, (title) => title.includes('Testing'));
  const fields = fieldsWithChildren(linesOf(testing ?? ''));
  return fields.some((line) => FLOW_FIELD.test(line)) ? fields.join('\n') : 'sin E2E declarados';
}

const indentOf = (line: string) => line.length - line.trimStart().length;

// La plantilla pone los flujos y los títulos heredados debajo de su campo, uno por línea.
function fieldsWithChildren(lines: string[]): string[] {
  const kept: string[] = [];
  let fieldIndent: number | null = null;
  for (const line of lines) {
    if (E2E_FIELD.test(line)) fieldIndent = indentOf(line);
    else if (fieldIndent === null || line.trim() === '' || indentOf(line) <= fieldIndent) {
      fieldIndent = null;
      continue;
    }
    kept.push(line);
  }
  return kept;
}
