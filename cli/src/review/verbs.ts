import { requiredOption } from '../cli/args.ts';
import type { Verb } from '../cli/verbs.ts';
import { runReviewSession } from './session.ts';

export const reviewSessionVerb: Verb = {
  noun: 'review',
  verb: 'session',
  summary: 'Abre la revisión final de una feature en una sesión nueva de claude -p y mide su arranque y su coste',
  options: { plan: { type: 'string' }, model: { type: 'string' } },
  run: (args, io) => runReviewSession({ plan: requiredOption(args, 'plan'), model: requiredOption(args, 'model') }, io),
};
