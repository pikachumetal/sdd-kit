import { appendFileSync, existsSync, readFileSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { linesOf, sectionOf } from '../review/markdown.ts';
import { planTaskIds } from './brief.ts';

const DECISIONS = 'Decisiones tomadas con el dev-lead';
const SCOPE = 'Scope';
const SPIKE_FORM = 'Forma spike';
const NO_SPEC = 'sin spec.md junto al plan: no hay decisiones ni Scope que contrastar';
const DEVIATION_LINE =
  'Si cambia alguna, es un desvío de la spec aprobada, salvo lo que «Deviations and rulings» de sdd-implement deja salir con un ruling: para y pregúntalo.';
const FENCE = /^\s*(```|~~~)/;

export function specBeside(plan: string): string | null {
  const spec = basename(plan) === 'spec.md' ? plan : join(dirname(plan), 'spec.md');
  return existsSync(spec) ? readFileSync(spec, 'utf8') : null;
}

// Un encabezado dentro de un bloque de código es un ejemplo, no una sección.
function withoutFences(lines: string[]): string[] {
  let inside = false;
  return lines.map((line) => {
    if (FENCE.test(line)) inside = !inside;
    return inside || FENCE.test(line) ? '' : line;
  });
}

function section(lines: string[], title: string): string | null {
  return sectionOf(lines, (heading) => heading === title);
}

export function specSections(spec: string | null): string[] {
  if (spec === null) return [NO_SPEC];
  const lines = withoutFences(linesOf(spec));
  const scopeTitle = section(lines, SCOPE) === null && section(lines, SPIKE_FORM) !== null ? SPIKE_FORM : SCOPE;
  return [DECISIONS, scopeTitle].flatMap((title) => {
    const body = section(lines, title);
    return body === null ? [`la spec no tiene «${title}»`] : linesOf(body);
  });
}

export function rulingLine(text: string, task: string | null): string {
  return task === null ? `Ruling: ${text}` : `Task ${task}: Ruling: ${text}`;
}

export function rulingPreview(spec: string | null, line: string, writeCommand: string): string[] {
  const writeLine = `Si no cambia ninguna de estas líneas y no es otra parada de «Rulings, not stalls», anótalo: ${writeCommand}`;
  return [...specSections(spec), line, writeLine, DEVIATION_LINE];
}

export function appendRuling(workspace: string, line: string): string {
  const ledger = ledgerPath(workspace);
  appendFileSync(ledger, `${line}\n`);
  return ledger;
}

const MARKERS = ['Ruling:', 'minor (deferred)'];
const COMPLETE = /^Task (\S+): complete\b/;

export function ledgerPath(workspace: string): string {
  return join(workspace, 'progress.md');
}

// Una fila de la tabla del pre-flight puede nombrar un ruling o una task sin serlo.
export function ledgerLines(workspace: string): string[] {
  const ledger = ledgerPath(workspace);
  if (!existsSync(ledger)) return [];
  return readFileSync(ledger, 'utf8').split(/\r?\n/).filter((line) => !line.trimStart().startsWith('|'));
}

export function completedTasks(lines: string[]): Set<string> {
  return new Set(lines.flatMap((line) => COMPLETE.exec(line)?.[1] ?? []));
}

export function listRulings(workspace: string): string[] {
  return ledgerLines(workspace).filter((line) => MARKERS.some((marker) => line.includes(marker)));
}

// La primera task del plan sin `Task <id>: complete`; null sin ninguna completa o con todas.
// ponytail: no comprueba que la primera línea del ledger nombre este plan (el directorio ya es del plan por `plan-path`); si un workspace hereda el ledger de otro plan, compararla.
export function resumeTask(workspace: string, plan: string): string | null {
  const done = completedTasks(ledgerLines(workspace));
  if (done.size === 0) return null;
  return planTaskIds(plan).find((id) => !done.has(id)) ?? null;
}
