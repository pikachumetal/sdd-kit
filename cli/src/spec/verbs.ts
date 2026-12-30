import { existsSync } from 'node:fs';
import { requiredOption, text } from '../cli/args.ts';
import type { Io } from '../cli/io.ts';
import type { Verb, VerbArgs } from '../cli/verbs.ts';
import { listMeasured } from './measured.ts';
import { checkProven } from './proven.ts';
import { checkRetired } from './retired.ts';
import { readArtifact, specSizeReport } from './size.ts';
import { baseRef, checkWords } from './words.ts';

const baseUsage = (verb: string) => `uso: sdd spec ${verb} --artifact <spec.md> [--project-root <raíz>] [--base <ref>]`;

function existingArtifact(args: VerbArgs, io: Io): string | null {
  const artifact = requiredOption(args, 'artifact');
  if (existsSync(artifact)) return artifact;
  io.out(`no existe el artefacto: ${artifact}`);
  return null;
}

export const specRetiredVerb: Verb = {
  noun: 'spec',
  verb: 'retired',
  summary: 'Contrasta la tabla «Lo que se retira o cambia de forma» de una spec con git grep',
  usage: 'uso: sdd spec retired --artifact <spec.md> [--project-root <raíz>]',
  options: { artifact: { type: 'string' }, 'project-root': { type: 'string' } },
  async run(args, io) {
    const artifact = existingArtifact(args, io);
    if (artifact === null) return 1;
    const projectRoot = text(args, 'project-root') ?? process.cwd();
    const { lines, code } = await checkRetired(artifact, projectRoot);
    lines.forEach((line) => io.out(line));
    return code;
  },
};

export const specMeasuredVerb: Verb = {
  noun: 'spec',
  verb: 'measured',
  summary: 'Lista las reglas medidas candidatas que toca una spec',
  usage: 'uso: sdd spec measured --artifact <spec.md> [--project-root <raíz>]',
  options: { artifact: { type: 'string' }, 'project-root': { type: 'string' } },
  async run(args, io) {
    const artifact = existingArtifact(args, io);
    if (artifact === null) return 1;
    const { lines, code } = listMeasured(artifact, text(args, 'project-root') ?? process.cwd());
    lines.forEach((line) => io.out(line));
    return code;
  },
};

export const specSizeVerb: Verb = {
  noun: 'spec',
  verb: 'size',
  summary: 'Avisa si una spec pasa del umbral medido y de qué decisiones del ✋ son largas',
  usage: 'uso: sdd spec size --artifact <spec.md>',
  options: { artifact: { type: 'string' } },
  async run(args, io) {
    const markdown = readArtifact(args, io);
    if (markdown === null) return 1;
    specSizeReport(markdown).forEach((line) => io.out(line));
    return 0;
  },
};

type CheckAgainstBase = (artifact: string, projectRoot: string, ref: string) => Promise<{ lines: string[]; code: number }>;

const runAgainstBase = (verb: string, check: CheckAgainstBase): Verb['run'] => async (args, io) => {
  const artifact = existingArtifact(args, io);
  if (artifact === null) return 1;
  const projectRoot = text(args, 'project-root') ?? process.cwd();
  const ref = await baseRef(text(args, 'base'), projectRoot);
  if (ref === null) {
    io.err(`spec ${verb}: sin merge.into en sdd-kit.json; pasa --base <ref>`);
    io.err(baseUsage(verb));
    return 2;
  }
  const { lines, code } = await check(artifact, projectRoot, ref);
  lines.forEach((line) => io.out(line));
  return code;
};

const baseVerb = (verb: string, summary: string, check: CheckAgainstBase): Verb => ({
  noun: 'spec',
  verb,
  summary,
  usage: baseUsage(verb),
  options: { artifact: { type: 'string' }, 'project-root': { type: 'string' }, base: { type: 'string' } },
  run: runAgainstBase(verb, check),
});

export const specWordsVerb = baseVerb('words', 'Contrasta la tabla «Topes de palabras» de una spec con la base', checkWords);

export const specProvenVerb = baseVerb('proven', 'Nombra lo nuevo de una spec que no lleva su salida en «Lo nuevo, ejecutado»', checkProven);
