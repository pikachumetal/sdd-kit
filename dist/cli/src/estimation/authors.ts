import { catFileBatch } from '../git/git.ts';
import type { Warn } from './fields.ts';
import { artifactCommit, closingCommits } from './releases.ts';
import { UNATTRIBUTED, UNMARKED } from './report.ts';
import type { Attribution, ReportSource } from './report.ts';

export const MIGRATION_SUBJECT = 'chore(sdd): migrar al kit';
const NO_ATTRIBUTION: Attribution = { person: UNATTRIBUTED, kitVersion: UNMARKED };

function versionOf(content: string): string | null {
  try {
    const version = (JSON.parse(content) as { version?: unknown }).version;
    return typeof version === 'string' && version !== '' ? version : null;
  } catch {
    return null;
  }
}

export function markedVersions(docsPath: string, shas: string[]): Map<string, string> {
  if (shas.length === 0) return new Map();
  const contents = catFileBatch(docsPath, shas.map((sha) => `${sha}:./sdd-kit.json`));
  if (contents === null) return new Map();
  return new Map(shas.flatMap((sha, index) => {
    const content = contents[index];
    const version = content == null ? null : versionOf(content);
    return version === null ? [] : [[sha, version] as const];
  }));
}

export function attributeRows(docsPath: string, sources: ReportSource[], warn: Warn): Attribution[] {
  if (sources.length === 0) return [];
  const commits = closingCommits(docsPath);
  if (commits === null) {
    warn(`Sin historial de git en ${docsPath}: persona y versión salen sin atribuir y sin marcador.`);
    return sources.map(() => NO_ATTRIBUTION);
  }
  const writers = sources
    .map((source) => artifactCommit(source.row.folder, commits))
    .map((commit) => (commit === undefined || commit.subject.startsWith(MIGRATION_SUBJECT) ? undefined : commit));
  const versions = markedVersions(docsPath, [...new Set(writers.flatMap((commit) => (commit ? [commit.sha] : [])))]);
  return writers.map((commit) => (commit ? { person: commit.author, kitVersion: versions.get(commit.sha) ?? UNMARKED } : NO_ATTRIBUTION));
}
