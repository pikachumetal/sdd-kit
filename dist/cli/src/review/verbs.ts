import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { text, UsageError } from '../cli/args.ts';
import type { Io } from '../cli/io.ts';
import type { Verb, VerbArgs } from '../cli/verbs.ts';
import { requireRepo } from '../tasks/repo.ts';
import { loadTemplates, writeBriefs, type BriefFile, type BriefInputs } from './briefs.ts';
import { architectureLineOf, codeConstraints, readGiven, reviewFocusOf } from './inputs.ts';
import { modeOf, prepareReview, type PreparedReview } from './prepare.ts';

const USAGE = 'uso: sdd review brief <plan.md | spec.md> [--re-review <sha>] [--findings <fichero>] [--architecture "<ruling>"] [--constraints <fichero>] [--base <ref>]';

interface Options {
  plan: string;
  reReview: string | null;
  findings: string | null;
  architecture: string | null;
  constraints: string | null;
  base: string | null;
}

function optionsOf(args: VerbArgs): Options {
  if (args.positionals.length !== 1) throw new UsageError(USAGE);
  const options = {
    plan: args.positionals[0],
    reReview: text(args, 're-review'),
    findings: text(args, 'findings'),
    architecture: text(args, 'architecture'),
    constraints: text(args, 'constraints'),
    base: text(args, 'base'),
  };
  if (options.findings !== null && options.reReview === null) throw new UsageError(USAGE);
  if (options.architecture !== null && options.reReview !== null) throw new UsageError(USAGE);
  return options;
}

async function briefInputs(options: Options): Promise<BriefInputs> {
  if (!existsSync(options.plan)) throw new UsageError(`no existe el plan: ${options.plan}`);
  const mode = modeOf(join(dirname(options.plan), 'spec.md'));
  if (options.architecture !== null && mode === 'spike') throw new UsageError(USAGE);
  const findings = options.findings === null ? null : readGiven(options.findings);
  const given = options.constraints === null ? null : readGiven(options.constraints);
  const planPath = options.plan.endsWith('plan.md') ? options.plan : null;
  const planLine = architectureLineOf(planPath);
  const root = await requireRepo('commit');
  return {
    root,
    templates: loadTemplates(),
    constraints: codeConstraints(root, planPath, given),
    reviewFocus: reviewFocusOf(planPath),
    architectureLine: options.architecture ?? planLine,
    architectureRaised: options.architecture !== null || (planLine?.startsWith('sí') ?? false),
    findings,
    reReview: options.reReview !== null,
  };
}

function report(review: PreparedReview, briefs: BriefFile[], io: Io): void {
  io.out(`worktree: ${review.worktree}`);
  io.out(`paquete: ${review.packagePath}`);
  briefs.forEach((brief) => io.out(`encargo ${brief.axis}: ${brief.path} · ${brief.agent}`));
  if (review.uncommitted > 0) io.out(`aviso: ${review.uncommitted} ficheros sin commitear no entran en la revisión`);
  io.out(`al volver: git worktree remove "${review.worktree}"`);
}

export const reviewBriefVerb: Verb = {
  noun: 'review',
  verb: 'brief',
  summary: 'Deja el worktree, el paquete y el encargo de cada eje de la revisión final o de la re-revisión',
  usage: USAGE,
  options: {
    're-review': { type: 'string' },
    findings: { type: 'string' },
    architecture: { type: 'string' },
    constraints: { type: 'string' },
    base: { type: 'string' },
  },
  positionals: ['PLAN_OR_SPEC'],
  async run(args, io) {
    const options = optionsOf(args);
    const inputs = await briefInputs(options);
    const warn = (message: string) => io.out(`aviso: ${message}`);
    const review = await prepareReview({ plan: options.plan, base: options.base ?? undefined, reReview: options.reReview ?? undefined, warn });
    report(review, await writeBriefs(review, inputs), io);
    return 0;
  },
};
