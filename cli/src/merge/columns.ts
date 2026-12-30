import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DomainError } from '../cli/args.ts';
import { git } from '../git/git.ts';
import { HEADER, LEGACY_HEADER, completeRoadmap } from '../roadmap/columns.ts';

export interface Versions {
  ours: string;
  base: string;
  theirs: string;
}

// git merge-file da el número de conflictos hasta 127; por encima, no ha podido unir.
const MAX_CONFLICTS = 127;

const has = (text: string, header: string) => text.split('\n').some((line) => line.trim() === header);

export const headerOf = (text: string): string => (has(text, HEADER) ? HEADER : LEGACY_HEADER);

export function mixesColumns({ ours, theirs }: Versions): boolean {
  return (has(ours, HEADER) && has(theirs, LEGACY_HEADER)) || (has(ours, LEGACY_HEADER) && has(theirs, HEADER));
}

export const completed = (text: string): string => completeRoadmap(text.split('\n')).join('\n');

// Con las tres versiones de ocho columnas, solo queda en conflicto lo que de verdad cambiaron los dos lados.
export async function mergeCompleted(versions: Versions): Promise<string> {
  const folder = mkdtempSync(join(tmpdir(), 'sdd-columns-'));
  try {
    for (const [name, text] of Object.entries(versions)) writeFileSync(join(folder, name), completed(text));
    const { code, stdout, stderr } = await git(folder, ['merge-file', '-p', '--diff3', 'ours', 'base', 'theirs']);
    if (code > MAX_CONFLICTS) throw new DomainError(`git merge-file ROADMAP.md: ${stderr.trim()}`);
    return stdout;
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
}
