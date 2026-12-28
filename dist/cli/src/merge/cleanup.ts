import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { DomainError } from '../cli/args.ts';
import { changedFiles, git, gitLines } from '../git/git.ts';
import { duplicateIdWarnings } from '../roadmap/duplicates.ts';
import { dedupeNewRows, repeatedIdentities } from './keyed.ts';
import { KEYED_REGISTRIES } from './registries.ts';

type Report = (line: string) => void;

interface Cleaning {
  worktree: string;
  destination: string;
  report: Report;
}

const ROADMAPS = KEYED_REGISTRIES.filter((file) => /roadmap\.md$/i.test(file));
const warnedId = (warning: string) => /«(.+?)»/.exec(warning)?.[1] ?? warning;

async function linesAt(worktree: string, revision: string, file: string): Promise<string[]> {
  // El `./` hace que git resuelva la ruta desde la carpeta del proyecto y no desde la raíz del repo.
  const shown = await git(worktree, ['show', `${revision}:./${file}`]);
  return shown.code === 0 ? shown.stdout.split(/\r?\n/) : [];
}

function roadmapWarnings(file: string, lines: string[], known: Set<string>): string[] {
  return duplicateIdWarnings(lines).filter((warning) => !known.has(warnedId(warning))).map((warning) => `${file}: ${warning}`);
}

async function cleanFile(cleaning: Cleaning, file: string): Promise<string[]> {
  const path = join(cleaning.worktree, file);
  if (!existsSync(path)) return [];
  const content = readFileSync(path, 'utf8');
  const old = await linesAt(cleaning.worktree, cleaning.destination, file);
  const keep = repeatedIdentities(old);
  const { lines, duplicates, removed } = dedupeNewRows(content.split(/\r?\n/), keep);
  duplicates.forEach((id) => cleaning.report(`registros: dos filas distintas con el id '${id}' en ${file}; se quedan las dos, revísalas`));
  const known = new Set([...duplicates, ...duplicateIdWarnings(old).map(warnedId)]);
  if (ROADMAPS.includes(file)) roadmapWarnings(file, lines, known).forEach(cleaning.report);
  if (removed.length > 0) writeFileSync(path, lines.join(content.includes('\r\n') ? '\r\n' : '\n'), 'utf8');
  return removed;
}

// La limpieza va en un commit propio: el merge de --sync cae en la rama de la feature, que puede estar publicada.
// destination es la rama destino antes del merge: lo que ya estaba repetido en ella no se toca.
// Un registro con cambios sin commitear es de la persona: el merge no lo trajo, y limpiarlo lo commitearía.
export async function cleanRegistries(worktree: string, destination: string, report: Report): Promise<void> {
  const removed: string[] = [];
  const uncommitted = await changedFiles(worktree, ['--relative', '--', ...KEYED_REGISTRIES]);
  const registries = KEYED_REGISTRIES.filter((file) => !uncommitted.includes(file));
  for (const file of registries) removed.push(...(await cleanFile({ worktree, destination, report }, file)));
  if (removed.length === 0) return;
  const present = registries.filter((file) => existsSync(join(worktree, file)));
  await git(worktree, ['add', '--', ...present]);
  const [cleaned] = await gitLines(worktree, ['write-tree']);
  const body = `Filas: ${[...new Set(removed)].join(', ')}.`;
  const committed = await git(worktree, ['commit', '-m', 'docs(registros): quita las filas repetidas del merge', '-m', body]);
  if (committed.code === 0) return;
  const editedMeanwhile = (await git(worktree, ['diff', '--quiet', cleaned, '--', ...present])).code !== 0;
  if (!editedMeanwhile) await git(worktree, ['checkout', 'HEAD', '--', ...present]);
  throw new DomainError('registros: no se pudo commitear la limpieza de filas repetidas');
}
