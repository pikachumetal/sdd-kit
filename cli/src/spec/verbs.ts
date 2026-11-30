import { existsSync } from 'node:fs';
import { requiredOption } from '../cli/args.ts';
import type { Verb } from '../cli/verbs.ts';
import { checkRetired } from './retired.ts';

export const specRetiredVerb: Verb = {
  noun: 'spec',
  verb: 'retired',
  summary: 'Contrasta la tabla «Lo que se retira o cambia de forma» de una spec con git grep',
  usage: 'uso: sdd spec retired --artifact <spec.md> [--project-root <raíz>]',
  options: { artifact: { type: 'string' }, 'project-root': { type: 'string' } },
  async run(args, io) {
    const artifact = requiredOption(args, 'artifact');
    if (!existsSync(artifact)) {
      io.out(`no existe el artefacto: ${artifact}`);
      return 1;
    }
    const projectRoot = typeof args.values['project-root'] === 'string' ? args.values['project-root'] : process.cwd();
    const { lines, code } = await checkRetired(artifact, projectRoot);
    lines.forEach((line) => io.out(line));
    return code;
  },
};
