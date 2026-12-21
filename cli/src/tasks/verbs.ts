import { fileURLToPath } from 'node:url';
import { UsageError } from '../cli/args.ts';
import type { Verb, VerbArgs } from '../cli/verbs.ts';
import { wrapLine } from '../cli/wrap.ts';
import { git } from '../git/git.ts';
import { isTaskId, writeBrief } from './brief.ts';
import { COMPACTION_EXIT, compactionStopped } from './compaction.ts';
import { finishTask } from './done.ts';
import { writePackage } from './package.ts';
import { DIRECTORY_OPTION, enterDirectory, requireRepo } from './repo.ts';
import { appendRuling, listRulings, resumeTask, rulingLine, rulingPreview, specBeside } from './rulings.ts';
import { existingWorkspace, workspaceFor } from './workspace.ts';

function positional(args: VerbArgs, index: number, usage: string): string {
  const value = args.positionals[index];
  if (value === undefined) throw new UsageError(`usage: ${usage}`);
  return value;
}

function taskId(value: string, usage: string): string {
  if (!isTaskId(value)) throw new UsageError(`usage: ${usage}`);
  return value;
}

function exactly(args: VerbArgs, count: number, usage: string): string[] {
  if (args.positionals.length !== count) throw new UsageError(`usage: ${usage}`);
  return args.positionals;
}

function between(args: VerbArgs, range: [number, number], usage: string): string[] {
  const size = args.positionals.length;
  if (size < range[0] || size > range[1]) throw new UsageError(`usage: ${usage}`);
  return args.positionals;
}

export const workspaceVerb: Verb = {
  noun: 'workspace',
  summary: 'Resuelve y crea el workspace de SDD de un plan',
  options: DIRECTORY_OPTION,
  positionals: ['PLAN_FILE'],
  async run(args, io) {
    enterDirectory(args);
    const [plan] = exactly(args, 1, 'sdd workspace PLAN_FILE');
    const path = await workspaceFor(plan);
    io.out(path);
    const resume = resumeTask(path, plan);
    io.err(`Workspace del plan: ${path} — ledger, briefs, informes y paquetes de revisión; no se versiona y se borra cuando la revisión final queda limpia${resume ? ` · retomo en la Task ${resume}` : ''}`);
    return 0;
  },
};

export const taskStartVerb: Verb = {
  noun: 'task',
  verb: 'start',
  summary: 'Extrae el brief de una task y registra el commit base',
  options: {},
  positionals: ['PLAN_FILE', 'TASK_NUMBER'],
  async run(args, io) {
    const usage = 'sdd task start PLAN_FILE TASK_NUMBER';
    const [plan, id] = exactly(args, 2, usage);
    const task = taskId(id, usage);
    await requireRepo('commit');
    if (compactionStopped({ plan, task, verb: 'start', workspace: await workspaceFor(plan) }, io)) return COMPACTION_EXIT;
    const { path, warnings } = await writeBrief({ plan, task });
    warnings.forEach((warning) => io.err(warning));
    io.out(`brief: ${path}`);
    io.out(`base: ${(await git(process.cwd(), ['rev-parse', 'HEAD'])).stdout.trim()}`);
    return 0;
  },
};

export const taskBriefVerb: Verb = {
  noun: 'task',
  verb: 'brief',
  summary: 'Extrae el texto de una task del plan a un fichero',
  options: DIRECTORY_OPTION,
  positionals: ['PLAN_FILE', 'TASK_NUMBER', '[OUTFILE]'],
  async run(args, io) {
    enterDirectory(args);
    const usage = 'sdd task brief PLAN_FILE TASK_NUMBER [OUTFILE]';
    const [plan, id, out] = between(args, [2, 3], usage);
    const task = taskId(id, usage);
    const written = await writeBrief({ plan, task, out });
    written.warnings.forEach((warning) => io.err(warning));
    io.out(`wrote ${written.path}: ${written.lines} lines`);
    return 0;
  },
};

export const taskDoneVerb: Verb = {
  noun: 'task',
  verb: 'done',
  summary: 'Ejecuta los tests de una task y, si pasan, la anota en el ledger',
  options: {},
  positionals: ['PLAN_FILE', 'TASK_NUMBER', 'BASE', '--', 'TEST_COMMAND', '[ARGS...]'],
  async run(args, io) {
    const usage = 'sdd task done PLAN_FILE TASK_NUMBER BASE -- TEST_COMMAND [ARGS...]';
    const [plan, id, base, ...command] = args.positionals;
    if (!args.hasSeparator || command.length === 0 || base === undefined) throw new UsageError(`usage: ${usage}`);
    return finishTask({ plan, task: taskId(id, usage), base, command }, io);
  },
};

export const reviewPackageVerb: Verb = {
  noun: 'review',
  verb: 'package',
  summary: 'Genera el paquete de revisión de un rango de commits',
  options: DIRECTORY_OPTION,
  positionals: ['PLAN_FILE', 'BASE', 'HEAD', '[OUTFILE]'],
  async run(args, io) {
    enterDirectory(args);
    const [plan, base, head, out] = between(args, [3, 4], 'sdd review package PLAN_FILE BASE HEAD [OUTFILE]');
    const written = await writePackage({ plan, base, head, out });
    io.out(`wrote ${written.path}: ${written.commits} commit(s), ${written.bytes} bytes`);
    return 0;
  },
};

export const ledgerRulingsVerb: Verb = {
  noun: 'ledger',
  verb: 'rulings',
  summary: 'Lista los rulings y los minor diferidos del ledger de un plan',
  options: { json: { type: 'boolean' } },
  positionals: ['PLAN_FILE'],
  async run(args, io) {
    const plan = positional(args, 0, 'sdd ledger rulings PLAN_FILE [--json]');
    const workspace = await existingWorkspace(plan);
    // Sin workspace no hay ledger que leer: `Sin rulings` haría pasar un ledger con rulings por vacío (0393).
    if (workspace === null) throw new Error(`no hay workspace para el plan ${plan}: pasa el plan.md con el que se abrió el workspace`);
    const rulings = listRulings(workspace);
    if (args.values.json) io.json(rulings);
    else if (rulings.length === 0) io.out('Sin rulings');
    else rulings.flatMap((line) => wrapLine(line)).forEach((line) => io.out(line));
    return 0;
  },
};

const SDD_BIN = fileURLToPath(new URL('../../bin/sdd.js', import.meta.url));
const RULING_USAGE ='sdd ledger ruling PLAN_FILE [--task <N>] [--write] [--] TEXT';

function rulingText(args: VerbArgs): string {
  const [, text] = exactly(args, 2, RULING_USAGE);
  if (text.trim() === '' || /[\r\n]/.test(text)) throw new UsageError('el texto del ruling va en una sola línea y no puede estar vacío');
  return text;
}

function rulingTask(args: VerbArgs): string | null {
  const task = args.values.task;
  if (typeof task !== 'string') return null;
  if (!isTaskId(task)) throw new UsageError(`--task no es un id de task: ${task}`);
  return task;
}

export function writeCommand(plan: string, task: string | null, text: string): string {
  const quoted = (value: string) => `"${value.replace(/"/g, '\\"')}"`;
  const taskFlag = task === null ? '' : ` --task ${task}`;
  return `node ${quoted(SDD_BIN)} ledger ruling ${quoted(plan)}${taskFlag} --write ${quoted(text)}`;
}

export const ledgerRulingVerb: Verb = {
  noun: 'ledger',
  verb: 'ruling',
  summary: 'Enseña las decisiones y el Scope de la spec y anota un ruling en el ledger de un plan',
  options: { task: { type: 'string' }, write: { type: 'boolean' } },
  positionals: ['PLAN_FILE', 'TEXT'],
  async run(args, io) {
    const [plan] = exactly(args, 2, RULING_USAGE);
    const text = rulingText(args);
    const task = rulingTask(args);
    const workspace = await existingWorkspace(plan);
    if (workspace === null) throw new Error(`no hay workspace para el plan ${plan}: pasa el plan.md con el que se abrió el workspace`);
    const line = rulingLine(text, task);
    if (args.values.write) io.out(`anotado en ${appendRuling(workspace, line)}: ${line}`);
    else rulingPreview(specBeside(plan), line, writeCommand(plan, task, text)).forEach((out) => io.out(out));
    return 0;
  },
};
