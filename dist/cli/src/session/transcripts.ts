import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { homedir } from 'node:os';
import { join, resolve } from 'node:path';
import { compare } from '../cli/records.ts';

function homeConfigDirs(): string[] {
  const home = homedir();
  try {
    return readdirSync(home, { withFileTypes: true })
      .filter((entry) => entry.isDirectory() && /^\.claude(-.*)?$/i.test(entry.name))
      .map((entry) => join(home, entry.name));
  } catch {
    return [];
  }
}

function uniqueByPath(paths: string[]): string[] {
  const comparable = (path: string) => (process.platform === 'win32' ? path.toLowerCase() : path);
  const byKey = new Map(paths.map((path) => [comparable(path), path]));
  return [...byKey.entries()].sort(([first], [second]) => compare(first, second)).map(([, path]) => path);
}

// Con dos cuentas (CLAUDE_CONFIG_DIR en ~/.claude-<cuenta>), las sesiones de un worktree quedan repartidas entre configuraciones.
export function defaultProjectsRoots(): string[] {
  const fromEnv = process.env.CLAUDE_CONFIG_DIR ? [process.env.CLAUDE_CONFIG_DIR] : [];
  const configs = [...fromEnv, ...homeConfigDirs()].map((config) => resolve(config));
  return uniqueByPath(configs).map((config) => join(config, 'projects'));
}

export function transcriptFolders(worktreePath: string, roots: string[]): string[] {
  const name = worktreePath.replace(/[^A-Za-z0-9]/g, '-');
  return roots.map((root) => join(root, name)).filter((folder) => existsSync(folder));
}

const SESSION_ID = /^[A-Za-z0-9-]+$/;

function allFolders(roots: string[]): string[] {
  return roots.filter((root) => existsSync(root)).flatMap((root) => readdirSync(root).map((folder) => join(root, folder)));
}

function newestFile(folders: string[], name: string): string | null {
  const found = folders.map((folder) => join(folder, name)).filter((path) => existsSync(path));
  const dated = found.map((path) => ({ path, time: statSync(path).mtimeMs }));
  return dated.reduce<{ path: string; time: number } | null>((newest, file) => (newest === null || file.time > newest.time ? file : newest), null)?.path ?? null;
}

// Las carpetas del worktree primero: barrer todas las de todas las configuraciones tarda segundos.
export function readSessionTranscript(session: string, roots: string[]): string | null {
  if (!SESSION_ID.test(session)) return null;
  const name = `${session}.jsonl`;
  const path = newestFile(transcriptFolders(process.cwd(), roots), name) ?? newestFile(allFolders(roots), name);
  try {
    return path === null ? null : readFileSync(path, 'utf8');
  } catch {
    return null;
  }
}

// Formato de Claude Code sin contrato: si cambia el subtipo, la parada de la compactación deja de saltar sin aviso.
function boundaryTime(line: string): number[] {
  if (!line.includes('compact_boundary')) return [];
  try {
    const entry = JSON.parse(line);
    if (entry?.type !== 'system' || entry.subtype !== 'compact_boundary') return [];
    const time = Date.parse(String(entry.timestamp));
    return Number.isFinite(time) ? [time] : [];
  } catch {
    return [];
  }
}

// Una línea a medio escribir (sesión viva) no parsea y no cuenta.
export function compactionTimes(text: string): number[] {
  return text.split(/\r?\n/).flatMap(boundaryTime);
}
