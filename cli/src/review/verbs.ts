import { text, UsageError } from '../cli/args.ts';
import type { Io } from '../cli/io.ts';
import type { Verb } from '../cli/verbs.ts';
import { prepareReview, type PreparedReview } from './prepare.ts';

const USAGE = 'uso: sdd review brief <plan.md | spec.md> [--re-review <sha>] [--findings <fichero>] [--architecture "<ruling>"] [--constraints <fichero>] [--base <ref>]';

function report(review: PreparedReview, io: Io): void {
  io.out(`worktree: ${review.worktree}`);
  io.out(`paquete: ${review.packagePath}`);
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
    if (args.positionals.length !== 1) throw new UsageError(USAGE);
    const review = await prepareReview({
      plan: args.positionals[0],
      base: text(args, 'base') ?? undefined,
      reReview: text(args, 're-review') ?? undefined,
    });
    report(review, io);
    return 0;
  },
};
