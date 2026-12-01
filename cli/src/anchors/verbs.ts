import { UsageError, requiredRootOption, text } from '../cli/args.ts';
import { docsFolder, projectRoot } from '../cli/layout.ts';
import type { Verb } from '../cli/verbs.ts';
import { VERSION } from '../roadmap/causes.ts';
import { anchorWords, renderAnchors } from './words.ts';

export const anchorWordsVerb: Verb = {
  noun: 'anchor',
  verb: 'words',
  summary: 'Da las palabras de cada documento de anclaje frente a la release anterior',
  options: { path: { type: 'string' }, 'project-root': { type: 'string' }, version: { type: 'string' }, json: { type: 'boolean' } },
  async run(args, io) {
    const docsPath = requiredRootOption(args, 'path', docsFolder);
    const version = text(args, 'version') ?? '';
    if (!VERSION.test(version)) throw new UsageError('--version debe ser X.Y.Z');
    const report = anchorWords(projectRoot(docsPath), version);
    if (args.values.json) io.json({ from: report.from, documents: report.documents });
    else renderAnchors(report).forEach((line) => io.out(line));
    return 0;
  },
};
