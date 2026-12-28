import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { basename, dirname, join, relative, resolve } from 'node:path';
import { DomainError } from '../cli/args.ts';
import { readLines, readText } from '../cli/files.ts';
import { docsFolder } from '../cli/layout.ts';
import { linesOf, sectionOf } from '../cli/markdown.ts';
import { launchSpec, resolveCommand, splitCommand } from '../tasks/command.ts';

export interface LintResult {
  passed: boolean;
  lines: string[];
}

const FILES = '{files}';
const MAX_OUTPUT_BYTES = 64 * 1024 * 1024;
const NO_COMMAND = `aviso: «Lint» no tiene una orden «docs:» con ${FILES}: las capacidades se fusionan sin pasar el lint de docs`;

const operationsFile = (root: string): string => join(docsFolder(root), 'steering', 'operations.md');

// Para en el primer `.docs/sdd`: un proyecto sin operations.md no hereda el del repo que lo contiene.
function projectRootOf(artifactPath: string): string | null {
  let folder = dirname(resolve(artifactPath));
  while (!existsSync(docsFolder(folder))) {
    const parent = dirname(folder);
    if (parent === folder) return null;
    folder = parent;
  }
  return existsSync(operationsFile(folder)) ? folder : null;
}

// El valor puede seguir en las líneas de debajo: un proyecto con tope de columnas lo parte.
const LINT_FIELD = /^- \*\*Lint\*\*:(.*(?:\r?\n(?!\s*$|#|- ).*)*)/m;

function lintField(root: string): string {
  const testing = sectionOf(linesOf(readText(operationsFile(root))), (title) => title.includes('Testing')) ?? '';
  return (LINT_FIELD.exec(testing)?.[1] ?? '').replace(/\s+/g, ' ').trim();
}

// Un «ninguno» delante de `docs:` habla del lint de código.
const hasNoDocsLint = (field: string): boolean => /^`?ninguno\b/i.test(/\bdocs: ?(.*)/i.exec(field)?.[1] ?? field);

function docsCommand(field: string): string[] | null {
  const command = /\bdocs: ?`([^`]+)`/i.exec(field)?.[1];
  if (command === undefined) return null;
  const words = splitCommand(command, (operator) => new DomainError(`«Lint» encadena comandos con '${operator}'; hazlo un script del proyecto`));
  return words.includes(FILES) ? words : null;
}

function runLint(root: string, [program, ...words]: string[], files: string[]): { passed: boolean; output: string } {
  const resolved = resolveCommand(/[\\/]/.test(program) ? resolve(root, program) : program);
  if (resolved === null) return { passed: false, output: `no se encuentra '${program}' en el PATH` };
  // Con «/» también en Windows: los lints que aceptan globs leen «\» como escape.
  const paths = files.map((file) => relative(root, resolve(file)).replaceAll('\\', '/'));
  const { file, args, windowsVerbatimArguments } = launchSpec(resolved, words.flatMap((word) => (word === FILES ? paths : [word])));
  const { status, stdout, stderr, error } = spawnSync(file, args, {
    cwd: root, encoding: 'utf8', windowsHide: true, windowsVerbatimArguments, maxBuffer: MAX_OUTPUT_BYTES,
  });
  return { passed: status === 0, output: [stdout, stderr, error?.message].filter(Boolean).join('\n') };
}

const NAMED_LINE = /([^\s/\\:]+\.md):(\d+)/g;

// Tras el rojo la fusión se deshace y el número de línea ya no lleva a nada: se copia su texto.
function namedLines(output: string, files: string[]): string[] {
  return files.flatMap((file) => {
    const name = basename(file);
    const lines = readLines(file);
    const numbers = [...output.matchAll(NAMED_LINE)].filter((match) => match[1] === name).map((match) => Number(match[2]));
    return [...new Set(numbers)].filter((number) => lines[number - 1] !== undefined).map((number) => `${name}:${number}: ${lines[number - 1]}`);
  });
}

export function lintCapabilities(artifactPath: string, files: string[]): LintResult {
  const root = projectRootOf(artifactPath);
  if (root === null || files.length === 0) return { passed: true, lines: [] };
  const field = lintField(root);
  if (field === '' || hasNoDocsLint(field)) return { passed: true, lines: [] };
  const command = docsCommand(field);
  if (command === null) return { passed: true, lines: [NO_COMMAND] };
  const { passed, output } = runLint(root, command, files);
  if (passed) return { passed, lines: [`lint de docs: en verde (${files.map((file) => basename(file)).join(', ')})`] };
  const shown = output.split(/\r?\n/).filter((line) => line.trim() !== '');
  return { passed, lines: [...shown, ...namedLines(output, files)] };
}
