import { copyFileSync, existsSync, mkdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, relative, resolve, sep } from 'node:path';
import { sortRoadmap } from './sort.ts';
import { DomainError, UsageError } from '../cli/args.ts';
import type { Io } from '../cli/io.ts';
import { git, gitLines, hasContentChanges, samePath, toplevel } from '../git/git.ts';
import { runGit, withIntegrationTarget, withMergeLock } from '../merge/integration.ts';
import { ROOT_DOCUMENTS } from '../cli/layout.ts';
import { fetchBase, remoteForBranch, remoteMoved, syncBaseBranch, unpublishedCommits, unpublishedLines, type BaseSync } from '../merge/steps.ts';

const DOCS_DIR = '.docs/sdd';
const PUSH_ATTEMPTS = 3;
const NOT_PUSHED = 'push: no hecho: ';

interface Where {
  into: string;
  remote: string;
}

export interface PublishOptions {
  projectRoot: string;
  files: string[];
  message: string;
  into: string;
  lockTimeoutMinutes: number;
}

function docsRelativePath(projectRoot: string, file: string): string {
  const fromRoot = relative(projectRoot, resolve(projectRoot, file)).split(sep).join('/');
  if (ROOT_DOCUMENTS.includes(fromRoot)) return fromRoot;
  const inside = relative(join(projectRoot, DOCS_DIR), resolve(projectRoot, file)).split(sep);
  if (inside[0] === '..' || inside[0] === '' || /^[a-z]:$/i.test(inside[0])) {
    throw new UsageError(`el fichero '${file}' no está bajo ${DOCS_DIR}/ ni es ${ROOT_DOCUMENTS.join(', ')} de la raíz`);
  }
  return `${DOCS_DIR}/${inside.join('/')}`;
}

// Con remoto se compara con `<remoto>/<into>`: el `into` local puede ir por detrás o llevar publicaciones sin subir.
async function assertBaseIntegrated({ projectRoot, files, into }: PublishOptions, baseRef: string): Promise<void> {
  const [base] = await gitLines(projectRoot, ['merge-base', 'HEAD', baseRef]);
  if (base === undefined) throw new DomainError(`no hay base común entre HEAD y ${into}`);
  for (const file of files) {
    const { code, stderr } = await git(projectRoot, ['diff', '--quiet', base, baseRef, '--', file]);
    if (code === 1) throw new DomainError(`${into} cambió ${file} desde tu base: integra ${into} antes de publicar`);
    if (code !== 0) throw new DomainError(`git diff falló en '${projectRoot}': ${stderr.trim()}`);
  }
}

async function hasChanges(target: string, file: string): Promise<boolean> {
  const { code, stdout, stderr } = await git(target, ['status', '--porcelain', '--', file]);
  if (code !== 0) throw new DomainError(`git status falló en '${target}': ${stderr.trim()}`);
  return stdout.startsWith('??') || hasContentChanges(target, [file]);
}

async function assertTargetClean(target: string, files: string[]): Promise<void> {
  for (const file of files) {
    if (await hasChanges(target, file)) throw new DomainError(`destino con cambios: ${file} en ${target}`);
  }
}

// Origen y destino son el mismo árbol: se publica solo lo nombrado, y un fallo nunca toca la edición del usuario.
async function commitInPlace(target: string, files: string[], message: string): Promise<void> {
  for (const file of files) {
    if (!(await hasChanges(target, file))) throw new DomainError(`sin cambios que publicar: ${file} en ${target}`);
  }
  try {
    await runGit(target, ['add', '--', ...files]);
    await runGit(target, ['commit', '-m', message, '--', ...files]);
  } catch (error) {
    await git(target, ['reset', '-q', '--', ...files]);
    throw error;
  }
}

async function isTracked(target: string, file: string): Promise<boolean> {
  return (await git(target, ['cat-file', '-e', `HEAD:${file}`])).code === 0;
}

async function rollback(target: string, files: string[]): Promise<void> {
  for (const file of files) {
    if (await isTracked(target, file)) await git(target, ['checkout', 'HEAD', '--', file]);
    else {
      await git(target, ['rm', '-f', '--cached', '--ignore-unmatch', '--', file]);
      rmSync(join(target, file), { force: true });
    }
  }
}

async function pathsInRepository(projectRoot: string, files: string[]): Promise<string[]> {
  const top = await toplevel(projectRoot);
  if (top === null) throw new DomainError(`'${projectRoot}' no es un repositorio git.`);
  const prefix = relative(realpathSync.native(top), projectRoot).split(sep).join('/');
  return prefix === '' ? files : files.map((file) => `${prefix}/${file}`);
}

interface Committed {
  files: string[];
  inPlace: boolean;
}

async function commitFiles(target: string, options: PublishOptions): Promise<Committed> {
  const { projectRoot, files, message } = options;
  const targetFiles = await pathsInRepository(projectRoot, files);
  if (samePath(target, (await toplevel(projectRoot))!)) {
    await commitInPlace(target, targetFiles, message);
    return { files: targetFiles, inPlace: true };
  }
  await assertTargetClean(target, targetFiles);
  try {
    targetFiles.forEach((targetFile, index) => {
      mkdirSync(dirname(join(target, targetFile)), { recursive: true });
      copyFileSync(join(projectRoot, files[index]!), join(target, targetFile));
    });
    await runGit(target, ['add', '--', ...targetFiles]);
    await runGit(target, ['commit', '-m', message, '--', ...targetFiles]);
  } catch (error) {
    await rollback(target, targetFiles);
    throw error;
  }
  return { files: targetFiles, inPlace: false };
}

async function pushOnce(target: string, { into, remote }: Where): Promise<'pushed' | 'moved'> {
  const pushed = await git(target, ['push', remote, `refs/heads/${into}:refs/heads/${into}`]);
  if (pushed.code === 0) return 'pushed';
  if (await remoteMoved(target, remote, into)) return 'moved';
  throw new DomainError(`${NOT_PUSHED}${(pushed.stderr || pushed.stdout).trim()}`);
}

// Los mismos reintentos que `sdd merge --push`: si el remoto avanzó, se integra y se vuelve a subir.
async function pushInto(target: string, where: Where, io: Io): Promise<void> {
  for (let attempt = 1; (await pushOnce(target, where)) === 'moved'; attempt++) {
    if (attempt === PUSH_ATTEMPTS) {
      throw new DomainError(`${NOT_PUSHED}'${where.into}' sigue moviéndose en '${where.remote}' tras ${PUSH_ATTEMPTS} intentos; relanza la publicación en un rato`);
    }
    io.out(`push: '${where.into}' avanzó en '${where.remote}'; integro y reintento (${attempt + 1}/${PUSH_ATTEMPTS})`);
    await syncBaseBranch(target, where, io.out);
  }
}

// Solo vuelven las rutas del commit y de las integraciones del reintento: el resto del índice y del árbol del destino
// no se toca, y en el checkout del destino la edición publicada vuelve sin commitear.
async function undoCommit(target: string, before: string, { files, inPlace }: Committed): Promise<void> {
  const changed = await gitLines(target, ['-c', 'core.quotePath=false', 'diff', '--name-only', before, 'HEAD']);
  await runGit(target, ['reset', '-q', '--soft', before]);
  await runGit(target, ['reset', '-q', '--', ...changed]);
  await rollback(target, inPlace ? changed.filter((file) => !files.includes(file)) : changed);
}

async function publishIn(target: string, job: PublishOptions, base: BaseSync, io: Io): Promise<void> {
  const unpublished = await unpublishedCommits(target, base.remote, base.into);
  await syncBaseBranch(target, base, io.out);
  const before = await runGit(target, ['rev-parse', 'HEAD']);
  const committed = await commitFiles(target, job);
  if (base.remote === null) return io.out('push: no hecho: sin remoto');
  try {
    await pushInto(target, { into: base.into, remote: base.remote }, io);
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    const notPushed = reason.startsWith(NOT_PUSHED) ? reason : `${NOT_PUSHED}${reason}`;
    await undoCommit(target, before, committed).catch((undo: Error) => {
      throw new DomainError(`${notPushed}\nno se pudo deshacer el commit en '${target}': ${undo.message}`);
    });
    throw new DomainError(notPushed);
  }
  unpublishedLines(base.into, 'esta publicación', unpublished).forEach((line) => io.out(line));
  io.out(`publicado en ${base.remote}`);
}

export function resolveProjectRoot(path: string): string {
  if (!existsSync(path)) throw new DomainError(`No existe la ruta de proyecto '${path}'.`);
  return realpathSync.native(resolve(path));
}

// Antes de commitear, el ROADMAP.md publicado se ordena en sitio, así el commit y el árbol coinciden.
function sortRoadmaps(projectRoot: string, files: string[]): void {
  for (const file of files) {
    if (basename(file) !== 'ROADMAP.md') continue;
    const full = join(projectRoot, file);
    const before = readFileSync(full, 'utf8');
    const sorted = sortRoadmap(before.split('\n')).join('\n');
    if (sorted !== before) writeFileSync(full, sorted);
  }
}

export async function publish(options: PublishOptions, io: Io): Promise<void> {
  const { projectRoot } = options;
  const files = options.files.map((file) => docsRelativePath(projectRoot, file));
  const missing = files.find((file) => !existsSync(join(projectRoot, file)));
  if (missing !== undefined) throw new DomainError(`No existe '${missing}' en '${projectRoot}'.`);
  const job = { ...options, files };
  const [branch = ''] = await gitLines(projectRoot, ['branch', '--show-current']);
  await withMergeLock(projectRoot, { branch, io, minutes: options.lockTimeoutMinutes }, async () => {
    sortRoadmaps(projectRoot, files);
    const base = { into: options.into, remote: await remoteForBranch(projectRoot, options.into) };
    await assertBaseIntegrated(job, await fetchBase(projectRoot, base));
    await withIntegrationTarget(projectRoot, options.into, (target) => publishIn(target, job, base, io));
  });
}
