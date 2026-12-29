import { execFile, execFileSync, spawn } from 'node:child_process';
import { realpathSync } from 'node:fs';
import { normalize, resolve } from 'node:path';

const GIT_ENV_VARS = ['GIT_DIR', 'GIT_WORK_TREE', 'GIT_INDEX_FILE', 'GIT_COMMON_DIR', 'GIT_OBJECT_DIRECTORY'];
const MAX_OUTPUT_BYTES = 64 * 1024 * 1024;

export interface GitResult {
  code: number;
  stdout: string;
  stderr: string;
}

export interface Worktree {
  path: string;
  branch: string | null;
}

export function isolatedEnv(): NodeJS.ProcessEnv {
  const kept = Object.entries(process.env).filter(([name]) => !GIT_ENV_VARS.includes(name.toUpperCase()));
  return Object.fromEntries(kept);
}

export function git(cwd: string, args: string[], input?: string): Promise<GitResult> {
  const options = { cwd, env: isolatedEnv(), encoding: 'utf8', maxBuffer: MAX_OUTPUT_BYTES, windowsHide: true } as const;
  return new Promise((done) => {
    const child = execFile('git', ['-c', 'core.quotePath=false', ...args], options, (error, stdout, stderr) => {
      const code = error === null ? 0 : typeof error.code === 'number' ? error.code : 1;
      const notStarted = error !== null && typeof error.code === 'string';
      done({ code, stdout, stderr: notStarted ? error.message : stderr });
    });
    if (input === undefined) return;
    // Si git muere sin leer toda la entrada, lo dice su código de salida.
    child.stdin?.on('error', () => {});
    child.stdin?.end(input);
  });
}

// Para los verbos síncronos; null si git no está o el comando sale con error.
export function gitSync(cwd: string, args: string[]): string[] | null {
  try {
    const stdout = execFileSync('git', ['-c', 'core.quotePath=false', ...args], {
      cwd, env: isolatedEnv(), encoding: 'utf8', maxBuffer: MAX_OUTPUT_BYTES, windowsHide: true, stdio: ['ignore', 'pipe', 'ignore'],
    });
    return stdout.split(/\r?\n/).filter((line) => line !== '');
  } catch {
    return null;
  }
}

export function gitBatchSync(cwd: string, args: string[], input: string): Buffer | null {
  try {
    return execFileSync('git', ['-c', 'core.quotePath=false', ...args], {
      cwd, input, env: isolatedEnv(), maxBuffer: MAX_OUTPUT_BYTES, windowsHide: true, stdio: ['pipe', 'pipe', 'ignore'],
    });
  } catch {
    return null;
  }
}

function parseBatch(output: Buffer, count: number): (string | null)[] {
  const contents: (string | null)[] = [];
  let offset = 0;
  for (let index = 0; index < count; index++) {
    const end = output.indexOf(0x0a, offset);
    if (end < 0) break;
    const size = /^\S+ blob (\d+)\s*$/.exec(output.subarray(offset, end).toString('utf8'))?.[1];
    const start = end + 1;
    offset = size === undefined ? start : start + Number(size) + 1;
    contents.push(size === undefined ? null : output.subarray(start, start + Number(size)).toString('utf8'));
  }
  return contents;
}

// El contenido de cada `<rev>:<ruta>` en un solo proceso; null en la posición de lo que no es un blob, y null entero si git falla.
export function catFileBatch(cwd: string, objects: string[]): (string | null)[] | null {
  const output = gitBatchSync(cwd, ['cat-file', '--batch'], objects.map((object) => `${object}\n`).join(''));
  return output === null ? null : parseBatch(output, objects.length);
}

export interface GitObject {
  type: string;
  lines: string[];
}

function presentObjects(cwd: string, names: string[]): string[] {
  const output = gitBatchSync(cwd, ['cat-file', '--batch-check'], names.map((name) => `${name}\n`).join(''));
  if (output === null) throw new Error(`git cat-file --batch-check falló en '${cwd}'`);
  const found = output.toString('utf8').split('\n').flatMap((line) => /^([0-9a-f]+) (?:blob|tree) \d+$/.exec(line)?.[1] ?? []);
  return [...new Set(found)];
}

// Cada entrada de un tree es `<modo> <nombre>\0<hash en binario>`.
function treeFolders(content: Buffer, hashBytes: number): string[] {
  const folders: string[] = [];
  let offset = 0;
  while (offset < content.length) {
    const end = content.indexOf(0, offset);
    const [mode, name] = content.subarray(offset, end).toString('utf8').split(/ (.*)/s);
    if (mode === '40000') folders.push(name!);
    offset = end + 1 + hashBytes;
  }
  return folders;
}

function takeObject(pending: Buffer): { object: GitObject; rest: Buffer } | null {
  const headerEnd = pending.indexOf(0x0a);
  if (headerEnd < 0) return null;
  const [hash = '', type = '', size] = pending.subarray(0, headerEnd).toString('utf8').split(' ');
  if (size === undefined) throw new Error(`git cat-file --batch no encuentra el objeto ${hash}`);
  const end = headerEnd + 1 + Number(size);
  if (pending.length <= end) return null;
  const content = pending.subarray(headerEnd + 1, end);
  const lines = type === 'tree' ? treeFolders(content, hash.length / 2) : content.toString('utf8').split(/\r?\n/);
  return { object: { type, lines }, rest: pending.subarray(end + 1) };
}

async function* batchChunks(cwd: string, hashes: string[]): AsyncGenerator<Buffer> {
  const child = spawn('git', ['cat-file', '--batch'], { cwd, env: isolatedEnv(), windowsHide: true });
  let stderr = '';
  child.stderr.on('data', (chunk) => (stderr += chunk));
  const closed = new Promise<number | null>((done) => child.on('error', () => done(null)).on('close', done));
  // Si git muere sin leer toda la entrada, lo dice su código de salida.
  child.stdin.on('error', () => {});
  child.stdin.end(hashes.map((hash) => `${hash}\n`).join(''));
  yield* child.stdout;
  if ((await closed) !== 0) throw new Error(`git cat-file --batch falló en '${cwd}': ${stderr.trim()}`);
}

// El contenido se lee según llega porque junto pasa de MAX_OUTPUT_BYTES. Lanza si git falla.
export async function* readObjects(cwd: string, names: string[]): AsyncGenerator<GitObject> {
  let pending: Buffer = Buffer.alloc(0);
  for await (const chunk of batchChunks(cwd, presentObjects(cwd, names))) {
    pending = Buffer.concat([pending, chunk]);
    for (let taken = takeObject(pending); taken !== null; taken = takeObject(pending)) {
      pending = taken.rest;
      yield taken.object;
    }
  }
}

export class GitError extends Error {}

export const firstLine = (text: string) => text.split(/\r?\n/).find((line) => line.trim() !== '') ?? '';

// `readline` parte también por un \r suelto y por U+2028, que pueden ir dentro de una línea de git.
async function* linesOf(chunks: AsyncIterable<string>): AsyncGenerator<string> {
  let pending = '';
  for await (const chunk of chunks) {
    const lines = (pending + chunk).split('\n');
    pending = lines.pop()!;
    yield* lines.map((line) => line.replace(/\r$/, ''));
  }
  if (pending !== '') yield pending;
}

// Para una salida que puede pasar de MAX_OUTPUT_BYTES. Lanza GitError con el stderr si git sale con otro código; si quien lee
// deja de leer antes, git se para.
export async function* gitStream(cwd: string, args: string[], okCodes = [0]): AsyncGenerator<string> {
  const child = spawn('git', ['-c', 'core.quotePath=false', ...args], { cwd, env: isolatedEnv(), windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] });
  let stderr = '';
  child.stderr.setEncoding('utf8').on('data', (chunk) => (stderr += chunk));
  const closed = new Promise<number | null>((done) => child.on('error', (error) => ((stderr = error.message), done(null))).on('close', done));
  try {
    yield* linesOf(child.stdout.setEncoding('utf8'));
    if (!okCodes.includes((await closed) ?? -1)) throw new GitError(stderr);
  } finally {
    child.kill();
  }
}

export async function gitLines(cwd: string, args: string[]): Promise<string[]> {
  const { code, stdout } = await git(cwd, args);
  if (code !== 0) return [];
  return stdout.split(/\r?\n/).filter((line) => line !== '');
}

// Cambio de contenido sin commitear en lo que tiene seguimiento (un error de git cuenta como cambio). `git status`
// da « M» sin hashearlo a un fichero cuyo tamaño no es el del índice, como uno en CRLF con eol=lf; `git diff`
// compara el contenido (patch 0318).
export async function hasContentChanges(cwd: string, paths: string[] = []): Promise<boolean> {
  for (const staged of [[], ['--cached']]) {
    if ((await git(cwd, ['diff', '--quiet', ...staged, '--', ...paths])).code !== 0) return true;
  }
  return false;
}

// Rutas con cambios de contenido según `git diff`; un renombrado cuenta como sus dos rutas.
export async function changedFiles(cwd: string, args: string[] = []): Promise<string[]> {
  const { code, stdout, stderr } = await git(cwd, ['diff', '--name-only', '--no-renames', '-z', ...args]);
  if (code !== 0) throw new Error(`git diff falló en ${cwd}: ${stderr.trim()}`);
  return stdout.split('\0').filter((file) => file !== '');
}

// `modified` son los ficheros con cambios de contenido: `git add -u` reescribe el stat de los demás sin stagear nada; sin él,
// `git merge` se niega a pisar un fichero que solo cambió de finales de línea (patch 0318).
export async function refreshStat(cwd: string, modified: string[] = []): Promise<void> {
  const pathspecs = [':(top)', ...modified.map((file) => `:(top,exclude,literal)${file}`)];
  // Por stdin: con cientos de rutas, la orden pasa del largo que admite Windows.
  await git(cwd, ['add', '-u', '--pathspec-from-file=-', '--pathspec-file-nul'], pathspecs.join('\0'));
}

export async function toplevel(cwd: string): Promise<string | null> {
  const [top] = await gitLines(cwd, ['rev-parse', '--show-toplevel']);
  return top === undefined ? null : resolve(top);
}

export async function commonDir(cwd: string): Promise<string> {
  const [dir] = await gitLines(cwd, ['rev-parse', '--git-common-dir']);
  if (dir === undefined) throw new Error(`no es un repositorio git: ${cwd}`);
  return resolve(cwd, dir);
}

export async function worktrees(cwd: string): Promise<Worktree[]> {
  const found: Worktree[] = [];
  for (const line of await gitLines(cwd, ['worktree', 'list', '--porcelain'])) {
    if (line.startsWith('worktree ')) found.push({ path: normalize(line.slice('worktree '.length)), branch: null });
    else if (line.startsWith('branch refs/heads/')) found[found.length - 1].branch = line.slice('branch refs/heads/'.length);
  }
  return found;
}

function comparable(path: string): string {
  return resolve(path).replace(/[\\/]+$/, '').toLowerCase();
}

function realComparable(path: string): string | null {
  try {
    return realpathSync.native(path).toLowerCase();
  } catch {
    return null;
  }
}

export function samePath(first: string, second: string): boolean {
  if (comparable(first) === comparable(second)) return true;
  const real = realComparable(first);
  return real !== null && real === realComparable(second);
}
