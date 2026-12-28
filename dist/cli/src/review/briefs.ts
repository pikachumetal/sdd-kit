import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DomainError } from '../cli/args.ts';
import { capabilityIndex, indexLines } from '../capabilities/index.ts';
import { commentLines } from '../comments/verbs.ts';
import { decisionIndex } from '../decisions/index.ts';
import { ledgerPath } from '../tasks/rulings.ts';
import { AXES, HOLES, type Axis, type HoleKey } from './holes.ts';
import { e2eFields } from './inputs.ts';
import { linesOf, sectionOf } from '../cli/markdown.ts';
import type { PreparedReview } from './prepare.ts';

export const TEMPLATE_FILES: Record<Axis, string> = {
  spec: 'sdd-verify/references/spec-reviewer-prompt.md',
  code: 'sdd-verify/references/code-reviewer-prompt.md',
  architecture: 'sdd-verify/references/architecture-reviewer-prompt.md',
  're-review': 'sdd-implement-subagent/re-review-prompt.md',
};

export const SKILLS_DIR = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..', 'skills');

export type Templates = Record<Axis, string>;
type ReviewAxis = Exclude<Axis, 're-review'>;

export interface BriefInputs {
  root: string;
  templates: Templates;
  constraints: string;
  reviewFocus: string | null;
  architectureLine: string | null;
  architectureRaised: boolean;
  findings: string | null;
  reReview: boolean;
}

export interface BriefFile {
  axis: Axis;
  path: string;
  agent: string;
}

const KIT_MARK = /^\s*<!-- kit:(?:(?!-->).)*-->\s*$/;
const HOLE_PATTERN = new RegExp(Object.keys(HOLES).map((hole) => hole.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'), 'g');
const INDENT = '    ';

function promptBlock(text: string, path: string): string {
  const lines = linesOf(text).filter((line) => !KIT_MARK.test(line));
  const start = lines.findIndex((line) => line.trim() === 'prompt: |');
  const end = lines.findIndex((line, index) => index > start && line.startsWith('```'));
  if (start < 0 || end < 0) throw new DomainError(`no encuentro el encargo en la plantilla ${path}`);
  return lines.slice(start + 1, end).map((line) => (line.startsWith(INDENT) ? line.slice(INDENT.length) : line.trimStart())).join('\n');
}

export function loadTemplates(skillsDir = SKILLS_DIR): Templates {
  const entries = Object.entries(TEMPLATE_FILES).map(([axis, file]) => {
    const path = join(skillsDir, file);
    if (!existsSync(path)) throw new DomainError(`no encuentro la plantilla ${path}`);
    return [axis, promptBlock(readFileSync(path, 'utf8'), path)];
  });
  return Object.fromEntries(entries) as Templates;
}

export function axesOf(mode: PreparedReview['mode'], architectureRaised: boolean): ReviewAxis[] {
  if (mode === 'spike') return ['spec'];
  return architectureRaised ? ['spec', 'code', 'architecture'] : ['spec', 'code'];
}

function fill(block: string, values: Record<HoleKey, string>): string {
  return block.replace(HOLE_PATTERN, (hole) => values[HOLES[hole]]);
}

// El hueco del Review Focus va con su título y el párrafo que lo sigue: sin la sección en el plan, no queda nada que comprobar.
function withoutReviewFocus(block: string): string {
  const lines = block.split('\n');
  const heading = lines.indexOf('## Review Focus');
  if (heading < 0) return block;
  let index = heading + 1;
  for (let paragraphs = 0; paragraphs < 2 && index < lines.length; paragraphs++) {
    while (lines[index] === '') index++;
    while (index < lines.length && lines[index] !== '') index++;
  }
  return [...lines.slice(0, heading), ...lines.slice(index + 1)].join('\n');
}

function asList(lines: string[], none: string): string {
  if (lines.length === 0) return none;
  if (!lines[0].startsWith('- ')) return lines.join('\n');
  return `\n${lines.map((line) => `  ${line}`).join('\n')}`;
}

async function valuesOf(review: PreparedReview, inputs: BriefInputs, axes: ReviewAxis[]): Promise<Record<HoleKey, string>> {
  const sdd = join(inputs.root, '.docs', 'sdd');
  const ledger = ledgerPath(review.workspace);
  const architecture = join(sdd, 'steering', 'architecture.md');
  return {
    constraints: inputs.constraints,
    package: review.packagePath,
    worktree: review.worktree,
    sha: review.sha,
    reviewFocus: inputs.reviewFocus ?? '',
    specPath: review.specPath,
    planPath: review.planPath ?? 'sin plan: modo lite',
    researchPath: review.mode === 'spike' ? join(dirname(review.specPath), 'research.md') : 'no es un spike',
    decisions: asList(decisionIndex(sdd, review.diffFiles), 'ninguna'),
    capabilities: asList(indexLines(capabilityIndex(sdd)), 'Sin capacidades'),
    ledger: existsSync(ledger) ? ledger : 'sin ledger',
    e2e: e2eFields(inputs.root),
    comments: axes.includes('code') ? (await commentLines(inputs.root, review.from)).join('\n') : '',
    architecturePath: existsSync(architecture) ? architecture : 'no existe',
    architectureLine: inputs.architectureLine ?? '',
  };
}

function whatToCheck(block: string): string {
  return sectionOf(linesOf(block), (title) => title === 'What to Check') ?? '';
}

function reReviewBrief(review: PreparedReview, inputs: BriefInputs, values: Record<HoleKey, string>, axes: ReviewAxis[]): string {
  const checks = axes.map((axis) => `## What to Check\n\n${whatToCheck(fill(inputs.templates[axis], values))}`);
  const findings = [inputs.findings?.trim() || 'sin hallazgos abiertos', ...checks].join('\n\n');
  const placeholders: Record<string, string> = {
    '[BRIEF_FILE]': `spec.md: ${review.specPath} · plan.md: ${values.planPath}`,
    '[FINDINGS]': findings,
    '[REPORT_FILE]': `el ledger ${values.ledger} y, en SDD, el informe de la pasada de fix en ${review.workspace}`,
    '[FIX_BASE_SHA]': review.from,
    '[HEAD_SHA]': review.sha,
    '[DIFF_FILE]': review.packagePath,
  };
  const brief = fill(inputs.templates['re-review'], values).replace(/\[[A-Z_]+\]/g, (name) => placeholders[name] ?? name);
  return `${brief}\n\n${fill(worktreeSentence(inputs.templates.spec), values)}`;
}

// re-review-prompt.md lo comparte la re-revisión por task, que no tiene worktree: la frase sale de las plantillas de eje.
function worktreeSentence(axisTemplate: string): string {
  return axisTemplate.split('\n').find((line) => line.includes('<REVIEW_DIR>')) ?? '';
}

function axisBrief(axis: ReviewAxis, inputs: BriefInputs, values: Record<HoleKey, string>): string {
  const block = inputs.reviewFocus === null ? withoutReviewFocus(inputs.templates[axis]) : inputs.templates[axis];
  return fill(block, values);
}

function save(review: PreparedReview, axis: Axis, text: string): BriefFile {
  const name = axis === 're-review' ? `re-review-${review.sha}.md` : `review-${axis}-${review.sha}.md`;
  const path = join(review.workspace, name);
  writeFileSync(path, text.endsWith('\n') ? text : `${text}\n`);
  return { axis, path, agent: AXES[axis] };
}

export async function writeBriefs(review: PreparedReview, inputs: BriefInputs): Promise<BriefFile[]> {
  const axes = axesOf(review.mode, inputs.architectureRaised);
  const values = await valuesOf(review, inputs, inputs.reReview ? [] : axes);
  if (inputs.reReview) return [save(review, 're-review', reReviewBrief(review, inputs, values, axes))];
  return axes.map((axis) => save(review, axis, axisBrief(axis, inputs, values)));
}
