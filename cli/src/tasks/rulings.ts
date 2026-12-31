import { appendFileSync, existsSync, readFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { linesOf, sectionOf } from '../cli/markdown.ts';
import { planTaskIds } from './brief.ts';

const DECISIONS = 'Decisiones tomadas con el dev-lead';
const SCOPE = 'Scope';
const SPIKE_FORM = 'Forma spike';
const NO_SPEC = 'sin spec.md junto al plan: no hay decisiones ni Scope que contrastar';
const DEVIATION_LINE =
  'Si cambia alguna de estas líneas, es un desvío de la spec aprobada, salvo lo que «Deviations and rulings» de sdd-implement deja salir con un ruling: para y pregúntalo.';
const FENCE = /^\s*(```|~~~)/;
const FENCED = '\0';
const SDD_BIN = fileURLToPath(new URL('../../bin/sdd.js', import.meta.url));

export function specBeside(plan: string): string | null {
  const spec = basename(plan) === 'spec.md' ? plan : join(dirname(plan), 'spec.md');
  return existsSync(spec) ? readFileSync(spec, 'utf8') : null;
}

// Un encabezado dentro de un bloque de código es un ejemplo, no una sección: la marca impide que se lea como encabezado.
function markFences(lines: string[]): string[] {
  let inside = false;
  return lines.map((line) => {
    if (FENCE.test(line)) inside = !inside;
    return inside || FENCE.test(line) ? FENCED + line : line;
  });
}

function section(lines: string[], title: string): string | null {
  return sectionOf(lines, (heading) => heading === title);
}

export function specSections(spec: string | null): string[] {
  if (spec === null) return [NO_SPEC];
  const lines = markFences(linesOf(spec));
  const scopeTitle = section(lines, SCOPE) === null && section(lines, SPIKE_FORM) !== null ? SPIKE_FORM : SCOPE;
  return [DECISIONS, scopeTitle].flatMap((title) => {
    const body = section(lines, title);
    return body === null ? [`la spec no tiene «${title}»`] : linesOf(body.replaceAll(FENCED, ''));
  });
}

// La orden de cierre va entre comillas simples; PowerShell también cierra la cadena con ‘ ’ ‚ ‛, y ʼ (U+02BC) es literal en las dos shells.
const withoutApostrophe = (text: string): string => text.replace(/['‘’‚‛]/g, 'ʼ');

export function rulingLine(text: string, task: string | null): string {
  const ruling = `Ruling: ${withoutApostrophe(text)}`;
  return task === null ? ruling : `Task ${task}: ${ruling}`;
}

export function writeCommand(plan: string, task: string | null, text: string): string {
  const taskFlag = task === null ? '' : ` --task ${task}`;
  const separator = text.startsWith('-') ? ' --' : '';
  return `node '${SDD_BIN}' ledger ruling '${plan}'${taskFlag} --write${separator} '${withoutApostrophe(text)}'`;
}

export function rulingPreview(plan: string, task: string | null, text: string): string[] {
  // La última: es la única que ve quien corta la salida con `tail -1`.
  const writeLine = `Sin anotar. Si no cambia ninguna de las líneas de arriba y no es otra parada de «Rulings, not stalls», anótalo: ${writeCommand(plan, task, text)}`;
  return [...specSections(specBeside(plan)), rulingLine(text, task), DEVIATION_LINE, writeLine];
}

export function appendRuling(workspace: string, plan: string, line: string): string {
  const ledger = ledgerPath(workspace);
  if (!existsSync(ledger)) throw new Error(`no hay ledger en ${ledger}: créalo con la primera línea «# SDD ledger — plan: ${resolve(plan)}»`);
  const text = readFileSync(ledger, 'utf8');
  const lineBreak = text === '' || text.endsWith('\n') ? '' : '\n';
  appendFileSync(ledger, `${lineBreak}${line}\n`);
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
