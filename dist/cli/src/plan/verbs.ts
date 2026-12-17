import type { Verb } from '../cli/verbs.ts';
import { planSizeReport, readArtifact } from '../spec/size.ts';

export const planSizeVerb: Verb = {
  noun: 'plan',
  verb: 'size',
  summary: 'Avisa si un plan pasa del umbral medido, sin contar la cabecera',
  usage: 'uso: sdd plan size --artifact <plan.md>',
  options: { artifact: { type: 'string' } },
  async run(args, io) {
    const markdown = readArtifact(args, io);
    if (markdown === null) return 1;
    planSizeReport(markdown).forEach((line) => io.out(line));
    return 0;
  },
};
