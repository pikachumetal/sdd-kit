import { existsSync } from 'node:fs';
import { requiredOption, text } from '../cli/args.ts';
import type { Verb } from '../cli/verbs.ts';
import { configuredMergeInto } from '../merge/policy.ts';
import { remoteForBranch } from '../merge/steps.ts';
import { checkRetired } from './retired.ts';
import { checkWords } from './words.ts';

const WORDS_USAGE = 'uso: sdd spec words --artifact <spec.md> [--project-root <raíz>] [--base <ref>]';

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
    const projectRoot = text(args, 'project-root') ?? process.cwd();
    const { lines, code } = await checkRetired(artifact, projectRoot);
    lines.forEach((line) => io.out(line));
    return code;
  },
};

async function baseRef(explicit: string | null, projectRoot: string): Promise<string | null> {
  if (explicit !== null) return explicit;
  const into = configuredMergeInto(projectRoot);
  if (into === null) return null;
  const remote = await remoteForBranch(projectRoot, into);
  return remote === null ? into : `${remote}/${into}`;
}

export const specWordsVerb: Verb = {
  noun: 'spec',
  verb: 'words',
  summary: 'Contrasta la tabla «Topes de palabras» de una spec con la base',
  usage: WORDS_USAGE,
  options: { artifact: { type: 'string' }, 'project-root': { type: 'string' }, base: { type: 'string' } },
  async run(args, io) {
    const artifact = requiredOption(args, 'artifact');
    if (!existsSync(artifact)) {
      io.out(`no existe el artefacto: ${artifact}`);
      return 1;
    }
    const projectRoot = text(args, 'project-root') ?? process.cwd();
    const ref = await baseRef(text(args, 'base'), projectRoot);
    if (ref === null) {
      io.err('spec words: sin merge.into en sdd-kit.json; pasa --base <ref>');
      io.err(WORDS_USAGE);
      return 2;
    }
    const { lines, code } = await checkWords(artifact, projectRoot, ref);
    lines.forEach((line) => io.out(line));
    return code;
  },
};
