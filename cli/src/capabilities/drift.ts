import { git, GitError, gitStream } from '../git/git.ts';
import { capabilityFiles } from './files.ts';
import { isNotCapability, readCapability, sectionTitle, type Capability } from './sections.ts';

export type Name = { kind: 'option' | 'order' | 'file' | 'class'; name: string };
export type Mention = Name & { file: string; line: number; title: string; rule: boolean };
export type Removal = { path: string; commit: string | null; date: string | null; deleted: boolean };
export type Notice = Pick<Mention, 'file' | 'line' | 'title' | 'rule'> & { names: (Removal & { name: string })[] };

const FILE = /^[\p{L}\p{N}_./-]+\.(?!json$)[a-z]\w{0,5}$/iu;
const CLASS = /^[A-Z]\w*[a-z][A-Z]\w*$/;
const OPTION = /(?<![\w-])--[a-z][A-Za-z\d-]+/g;
const ORDER = /^[a-z][\w-]*(?: [a-z][\w-]*)+(?![^\s])/;

const TEST_FOLDER = /(?:^|\/)(?:tests?|e2e|__tests__|fixtures|[^/]+\.tests?)\//i;
const TEST_FILE = /(?:^|\/)(?:test_[^/]*|[^/]*(?:\.test|\.spec|Test|Tests|_test)\.[^/]+)$/;

const CODE = ['.', ':(exclude)*.md', ':(exclude)*.json', ':(exclude)*.lock', ':(exclude)*lock.yaml', ':(exclude,glob)**/.docs/**', ':(exclude,glob)**/dist/**'];
// Los prefijos y los filtros se fijan porque la configuración de git de cada persona los puede cambiar.
export const PATCH = ['-p', '-U0', '--inter-hunk-context=0', '--no-renames', '--no-ext-diff', '--no-textconv', '--no-color', '--src-prefix=a/', '--dst-prefix=b/'];
export const GREP = ['-I', '-z', '-E', '--no-line-number', '--no-column', '--no-color'];

const baseName = (path: string) => path.slice(path.lastIndexOf('/') + 1);
const stem = (path: string) => baseName(path).replace(/\..*$/, '');
const isFileName = ({ kind }: Name) => kind === 'file' || kind === 'class';
const fileKey = ({ kind, name }: Name) => (kind === 'file' ? baseName(name) : name);

export function isTestPath(path: string): boolean {
  return TEST_FOLDER.test(path) || TEST_FILE.test(path);
}

export function namesIn(span: string): Name[] {
  const text = span.trim();
  const names: Name[] = [...text.matchAll(OPTION)].map(([name]) => ({ kind: 'option', name }));
  const order = ORDER.exec(text)?.[0];
  if (order !== undefined) names.push({ kind: 'order', name: order });
  else if (FILE.test(text)) names.push({ kind: 'file', name: text });
  else if (CLASS.test(text)) names.push({ kind: 'class', name: text });
  return names;
}

export function mentionsOf({ fileName, lines }: Capability): Mention[] {
  const mentions: Mention[] = [];
  let section: string | null = null;
  let title: string | null = null;
  let seen = new Set<string>();
  const enter = (next: string | null) => {
    title = next;
    seen = new Set();
  };
  lines.forEach((text, index) => {
    const heading = sectionTitle(text);
    if (heading !== null) {
      section = heading;
      enter(null);
    }
    const rule = section === 'Reglas de la capacidad';
    const entry = (rule ? /^- \*\*(.+?)\*\*/ : /^### (.+)$/).exec(text)?.[1];
    if (entry !== undefined) enter(entry.trim());
    if (title === null) return;
    for (const name of [...text.matchAll(/`([^`]+)`/g)].flatMap(([, span]) => namesIn(span))) {
      if (seen.has(name.name)) continue;
      seen.add(name.name);
      mentions.push({ ...name, file: fileName, line: index + 1, title, rule });
    }
  });
  return mentions;
}

const wholeWord = (word: string) => new RegExp(`(?<![\\p{L}\\p{N}_-])${word}(?![\\p{L}\\p{N}_-])`, 'u');

const isOption = (word: string) => word.startsWith('--');
// parseArgs y yargs declaran `--out` como clave de un objeto, sin guiones: `out: { type: 'string' }`.
const declaredOption = (option: string) => `['"]?${option.slice(2)}['"]?[ \t]*:[ \t]*[{]`;

function inCode(word: string): RegExp {
  const whole = wholeWord(word);
  return isOption(word) ? new RegExp(`${whole.source}|(?<![\\p{L}\\p{N}_-])${declaredOption(word)}`, 'u') : whole;
}

// `lines` va del cambio más reciente al más antiguo: de cada nombre queda el primero que llega.
export async function readRemovals(lines: AsyncIterable<string>, names: Name[], found: Map<string, Removal>): Promise<void> {
  const files = names.filter(isFileName).map((name) => ({ key: fileKey(name), name: name.name }));
  const texts = new Map(names.filter((name) => !isFileName(name) && !found.has(name.name)).map(({ name }) => [name, inCode(name)]));
  let change: Omit<Removal, 'path' | 'deleted'> = { commit: null, date: null };
  let path = '';
  let inHunk = false;
  const record = (name: string, deleted: boolean) => {
    if (!found.has(name)) found.set(name, { path, ...change, deleted });
  };
  for await (const line of lines) {
    inHunk = line.startsWith('@@') || (inHunk && /^[-+\\]/.test(line));
    if (!inHunk) {
      const commit = /^commit (\S+) (\S+)$/.exec(line);
      if (commit) change = { commit: commit[1], date: commit[2] };
      // Sin renombrados las dos rutas de la cabecera son la misma, y un binario o un fichero vacío no trae otra.
      else if (line.startsWith('diff --git a/')) path = line.slice('diff --git a/'.length, 'diff --git '.length + (line.length - 'diff --git '.length - 1) / 2);
      else if (line.startsWith('deleted file mode')) files.filter(({ key }) => key === baseName(path) || key === stem(path)).forEach(({ name }) => record(name, true));
    } else if (line.startsWith('-') && !isTestPath(path)) {
      for (const [name, pattern] of texts) {
        if (!line.includes(name.replace(/^--/, '')) || !pattern.test(line.slice(1))) continue;
        record(name, false);
        texts.delete(name);
      }
    }
  }
}

async function gitOutput(cwd: string, args: string[]): Promise<string> {
  const { code, stdout, stderr } = await git(cwd, args);
  if (code !== 0) throw new GitError(stderr);
  return stdout;
}

async function wordsInCode(top: string, words: Set<string>): Promise<Set<string>> {
  const pending = new Map([...words].map((word) => [word, inCode(word)]));
  const alive = new Set<string>();
  if (!pending.size) return alive;
  // Una sola expresión: con varios `-e`, git busca cada uno hasta el final del fichero en cada línea.
  const anyWord = [...words].flatMap((word) => (isOption(word) ? [word, declaredOption(word)] : [word])).join('|');
  for await (const line of gitStream(top, ['grep', ...GREP, '-e', anyWord, '--', ...CODE], [0, 1])) {
    const [path, text = ''] = line.split('\0');
    if (isTestPath(path)) continue;
    for (const [word, pattern] of pending) {
      if (!pattern.test(text)) continue;
      alive.add(word);
      pending.delete(word);
    }
    if (!pending.size) break;
  }
  return alive;
}

async function fileNames(top: string): Promise<Set<string>> {
  const list = async (...args: string[]) => (await gitOutput(top, ['ls-files', '-z', ...args, '--', ...CODE])).split('\0');
  const deleted = new Set(await list('--deleted'));
  return new Set((await list()).filter((path) => !deleted.has(path)).flatMap((path) => [baseName(path), stem(path)]));
}

async function missingToday(top: string, candidates: Mention[]): Promise<Mention[]> {
  const wordsOf = ({ name }: Mention) => name.split(' ');
  const [files, words] = await Promise.all([
    fileNames(top),
    wordsInCode(top, new Set(candidates.filter((mention) => !isFileName(mention)).flatMap(wordsOf))),
  ]);
  return candidates.filter((mention) => (isFileName(mention) ? !files.has(fileKey(mention)) : wordsOf(mention).some((word) => !words.has(word))));
}

function noticesOf(mentions: Mention[], removals: Map<string, Removal>): Notice[] {
  const notices = new Map<string, Notice>();
  for (const { file, line, title, rule, name } of mentions) {
    const key = JSON.stringify([file, title, rule]);
    if (!notices.has(key)) notices.set(key, { file, line, title, rule, names: [] });
    notices.get(key)!.names.push({ name, ...removals.get(name)! });
  }
  return [...notices.values()];
}

export async function capabilityDrift(sddPath: string, base: string | null): Promise<{ count: number; notices: Notice[]; shallow: boolean }> {
  const capabilities = capabilityFiles(sddPath).map(readCapability).filter(({ lines }) => !isNotCapability(lines));
  const count = capabilities.length;
  if (!count) return { count, notices: [], shallow: false };
  const top = (await gitOutput(sddPath, ['rev-parse', '--show-toplevel'])).trim();
  const from = base === null ? null : (await gitOutput(top, ['rev-parse', '--verify', '--end-of-options', `${base}^{commit}`])).trim();
  const shallow = (await gitOutput(top, ['rev-parse', '--is-shallow-repository'])).trim() === 'true';
  const mentions = capabilities.flatMap(mentionsOf);
  const removals = new Map<string, Removal>();
  await readRemovals(gitStream(top, ['diff', 'HEAD', ...PATCH, '--', ...CODE]), mentions, removals);
  const range = from === null ? 'HEAD' : `${from}..HEAD`;
  await readRemovals(gitStream(top, ['log', range, '--no-merges', '--format=commit %h %cs', ...PATCH, '--', ...CODE]), mentions, removals);
  const missing = await missingToday(top, mentions.filter(({ name }) => removals.has(name)));
  return { count, notices: noticesOf(missing, removals), shallow };
}

function nameLine({ name, path, commit, date, deleted }: Notice['names'][number]): string {
  const when = commit === null ? 'sin commitear' : `en ${commit} (${date})`;
  return `  ${name}: estaba en ${path}, ${deleted ? 'borrado' : 'quitado'} ${when}`;
}

export function driftLines(notices: Notice[], count: number): string[] {
  if (!notices.length) return [`Sin divergencias: ${count} capacidades`];
  return notices.flatMap(({ file, line, title, rule, names }) => [`${file}:${line} · ${rule ? 'regla ' : ''}«${title}»`, ...names.map(nameLine)]);
}

export function driftJson(notices: Notice[]): unknown {
  return notices.map(({ names, ...where }) => ({ ...where, names: names.map(({ name, path, commit, date }) => ({ name, path, commit, date })) }));
}
