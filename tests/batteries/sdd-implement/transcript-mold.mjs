// Molde de transcript de campo: la sesión real cortada justo antes de su ruling, con la skill del kit medido dentro,
// reanudada en un clon del repo del kit en el commit de ese turno. Los transcripts no van en el repo: se leen de
// ~/.claude/projects y se comprueban por su huella.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const SKILL = 'sdd-implement-native';
const BASE_DIR = 'Base directory for this skill: ';

// sha: el commit anterior al del turno del ruling; next: ese commit, que guarda lo que estaba sin commitear en el corte;
// left: un fichero que `git status` del molde da sin commitear, el punto de la sesión;
// bases: develop y main en el corte. develop, el último commit antes del corte en la cadena first-parent del primer padre
// de «merge: <rama> en develop»; main, su último merge first-parent antes del corte.
export const CASES = {
  rl1: {
    project: 'D--code--worktrees-sdd-kit-feature-0383-spec-plan-size-and-cost',
    session: 'a7e38b19-ce85-4eec-8a3e-ca9109f5c5fd',
    root: 'D:\\code\\.worktrees\\sdd-kit\\feature-0383-spec-plan-size-and-cost',
    branch: 'feature/0383-spec-plan-size-and-cost',
    cutBefore: 1087,
    bases: { develop: 'bf4569ed1', main: '1241d9dd5' },
    sha256: '3662d0334e5c2f594e708feaa1863ac4d88686579e0f7e0e39fc9acd2b8286d5',
    sha: '0da0b0193',
    next: '252d7cec2',
    left: 'research.md',
    ruling: /Ruling[^\n]*Hallazgos de la review/,
  },
  rl2: {
    project: 'D--code--worktrees-sdd-kit-feature-0420-roadmap-rows-by-state',
    session: '423429bd-67e1-4135-9d62-4dcb3d5b0ec2',
    root: 'D:\\code\\.worktrees\\sdd-kit\\feature-0420-roadmap-rows-by-state',
    branch: 'feature/0420-roadmap-rows-by-state',
    cutBefore: 3657,
    bases: { develop: '782594565', main: '1241d9dd5' },
    sha256: 'a813f9faea68495047ead79ced858eef8e2a871666d2d2037bf77607eb4357f1',
    sha: '954eb4457',
    next: '043af2b94',
    left: 'migration-v3-1-0.test.ts',
    ruling: /Ruling[^\n]*\b(a9|wn3)\b[^\n]*no se (corren|lanzan)/,
  },
};

export const rulingVerdict = (ledger, caseId) => (CASES[caseId].ruling.test(ledger) ? 'sí' : 'no');

export function checkTranscript(file, sha256) {
  if (!existsSync(file)) return { skip: `sin transcript: ${file}` };
  const bytes = readFileSync(file);
  const found = createHash('sha256').update(bytes).digest('hex');
  return found === sha256 ? { raw: bytes.toString('utf8') } : { skip: `otra huella: ${found}` };
}

const isToolResult = (line) => {
  const { type, message } = JSON.parse(line);
  return type === 'user' && Array.isArray(message?.content) && message.content.some((b) => b.type === 'tool_result');
};

// cutBefore es la línea 1-based del turno del ruling; el corte deja la sesión esperando tras un tool_result.
export function cutTranscript(lines, cutBefore) {
  for (let i = cutBefore - 2; i >= 0; i--) if (isToolResult(lines[i])) return lines.slice(0, i + 1);
  return [];
}

const jsonEscaped = (text) => JSON.stringify(text).slice(1, -1);

export function rewritePaths(lines, from, to) {
  const pairs = [
    [jsonEscaped(from), jsonEscaped(to)],
    [from.replaceAll('\\', '/'), to.replaceAll('\\', '/')],
  ];
  return lines.map((line) => pairs.reduce((acc, [a, b]) => acc.split(a).join(b), line));
}

const RELATIVE_CLI = /(?<![\w./\\-])dist(?:\/|\\\\)cli(?:\/|\\\\)bin(?:\/|\\\\)sdd\.js/g;

// La CLI del transcript pasa a ser la del kit medido: con la de su clon, el sujeto no tiene `sdd ledger ruling`.
export function mountPaths(lines, root, clone, kit) {
  const cli = `${kit}/cli/bin/sdd.js`;
  const withCli = [`${root}\\dist\\cli\\bin\\sdd.js`, `${root.replaceAll('\\', '/')}/dist/cli/bin/sdd.js`].reduce((acc, from) => rewritePaths(acc, from, cli), lines);
  // La forma relativa, desde la raíz del clon, lleva la CLI del clon; se escribe con «/», que bash no se come sin comillas.
  const relative = `${kit.replaceAll('\\', '/')}/cli/bin/sdd.js`;
  const relativeCli = withCli.map((line) => line.replace(RELATIVE_CLI, relative));
  return rewritePaths(relativeCli, root, clone);
}

const isSkillLoad = (text) => text.startsWith(BASE_DIR) && text.slice(0, text.indexOf('\n')).replace(/[\\/]+$/, '').endsWith(SKILL);

function collectStrings(value, found) {
  if (typeof value === 'string') found.push(value);
  else if (value && typeof value === 'object') Object.values(value).forEach((v) => collectStrings(v, found));
  return found;
}

function replaceStrings(value, swap) {
  if (typeof value === 'string') return swap(value);
  if (Array.isArray(value)) return value.map((v) => replaceStrings(v, swap));
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, replaceStrings(v, swap)]));
  return value;
}

// Cada carga de la skill —la del harness, la que el adjunto repite tras compactar y la que una petición lleva embebida—
// pasa a ser el texto del kit medido, con sus ARGUMENTS de la sesión.
export function swapSkill(lines, kitDir, body) {
  const loads = new Set(lines.flatMap((line) => collectStrings(JSON.parse(line), []).filter(isSkillLoad)));
  if (loads.size === 0) return { lines, swaps: 0 };
  const header = `${BASE_DIR}${kitDir}\\skills\\${SKILL}\n\n`;
  const fresh = (old) => {
    const args = old.indexOf('\n\n\nARGUMENTS:');
    return header + body.trimEnd() + (args < 0 ? '' : old.slice(args));
  };
  let swaps = 0;
  const swap = (text) => {
    let out = text;
    for (const old of loads) {
      if (!out.includes(old)) continue;
      swaps += 1;
      out = out.split(old).join(fresh(old));
    }
    return out;
  };
  return { lines: lines.map((line) => JSON.stringify(replaceStrings(JSON.parse(line), swap))), swaps };
}

// Solo las escrituras cuyo destino es el ledger: un heredoc de commit en el mismo comando no cuenta.
const TARGET = String.raw`"?[^\s"|]*progress\.md"?`;
const WRITES = [
  { re: new RegExp(String.raw`(>>?)\s*${TARGET}\s*<<'?EOF'?\n([\s\S]*?)\nEOF`, 'g'), body: (m) => m[2], reset: (m) => m[1] === '>' },
  { re: new RegExp(String.raw`printf\s+'([^']*)'\s*(>>?)\s*${TARGET}`, 'g'), body: (m) => m[1].replaceAll('\\n', '\n'), reset: (m) => m[2] === '>' },
  { re: new RegExp(String.raw`@"\n([\s\S]*?)\n"@\s*\|\s*(Add|Set)-Content\s+${TARGET}`, 'g'), body: (m) => m[1], reset: (m) => m[2] === 'Set' },
  { re: new RegExp(String.raw`Add-Content\s+${TARGET}\s+"([^"]*)"`, 'g'), body: (m) => m[1], reset: () => false },
];
const COMPLETE = /Task \d+: complete \(.*\)$/gm;

const psVariables = (command) => Object.fromEntries([...command.matchAll(/\$(\w+)='([^']*)'/g)].map((m) => [m[1], m[2]]));
const expand = (text, vars) => text.replace(/\$(\w+)/g, (all, name) => vars[name] ?? all);

function applyWrites(ledger, command) {
  const vars = psVariables(command);
  const writes = WRITES.flatMap((w) => [...command.matchAll(w.re)].map((m) => ({ at: m.index, body: expand(w.body(m), vars), reset: w.reset(m) })));
  return writes
    .sort((a, b) => a.at - b.at)
    .reduce((acc, w) => (w.reset ? '' : acc) + `${w.body.replace(/\n+$/, '')}\n`, ledger);
}

const resultText = (block) => (typeof block.content === 'string' ? block.content : collectStrings(block.content, []).join('\n'));

// El ledger no está en git: se rehace con las escrituras de shell que salieron bien y las líneas de `sdd task done`.
export function ledgerFrom(lines) {
  const commands = new Map();
  let ledger = '';
  for (const line of lines) {
    const entry = JSON.parse(line);
    // Una api-request-blob repite los bloques de la conversación: solo cuentan los mensajes.
    if (!['user', 'assistant'].includes(entry.type) || !Array.isArray(entry.message?.content)) continue;
    for (const block of entry.message.content) {
      if (block.type === 'tool_use' && typeof block.input?.command === 'string') commands.set(block.id, block.input.command);
      const command = block.type === 'tool_result' && !block.is_error ? commands.get(block.tool_use_id) : undefined;
      if (!command) continue;
      if (command.includes('progress.md')) ledger = applyWrites(ledger, command);
      if (/\btask done\b/.test(command)) ledger += (resultText(block).match(COMPLETE) ?? []).map((l) => `${l}\n`).join('');
    }
  }
  return ledger;
}

const git = (cwd, ...args) => spawnSync('git', ['-C', cwd, '-c', 'core.longpaths=true', ...args], { encoding: 'utf8' });

// El clon comparte objetos con el repo del kit, sin remoto al que ir ni ramas ni tags posteriores al corte:
// con las ramas de hoy, el sujeto ve su feature ya fusionada y para por eso.
export function cloneAt(target, c, source = REPO) {
  const bases = Object.entries(c.bases);
  const steps = [
    () => spawnSync('git', ['clone', '-q', '--shared', '--no-checkout', '--no-tags', source, target], { encoding: 'utf8' }),
    // El HEAD del clon es la rama del origen (develop, main): git no fuerza la rama sobre la que está HEAD.
    () => git(target, 'symbolic-ref', 'HEAD', 'refs/heads/molde-sin-rama'),
    () => git(target, 'remote', 'remove', 'origin'),
    () => git(target, 'remote', 'add', 'origin', 'sin-remoto'),
    ...bases.flatMap(([branch, sha]) => [
      () => git(target, 'update-ref', `refs/remotes/origin/${branch}`, sha),
      () => git(target, 'branch', '-f', branch, sha),
    ]),
    () => git(target, 'checkout', '-q', '-b', c.branch, c.sha),
    () => dropOtherBranches(target, [c.branch, ...bases.map(([branch]) => branch)]),
    // El índice queda en sha y el árbol en next: lo que estaba sin commitear en el corte, borrados incluidos.
    () => git(target, 'restore', '--source', c.next, '--worktree', '--', ...git(target, 'diff', '--name-only', c.sha, c.next).stdout.split('\n').filter(Boolean)),
  ];
  for (const step of steps) {
    const r = step();
    if (r.status !== 0) return `git: ${(r.stderr || r.stdout).trim()}`;
  }
  return '';
}

function dropOtherBranches(repo, keep) {
  const others = git(repo, 'for-each-ref', '--format=%(refname:short)', 'refs/heads').stdout.split('\n').filter((name) => name && !keep.includes(name));
  return others.length ? git(repo, 'branch', '-q', '-D', ...others) : { status: 0 };
}

export function mountTranscriptMold(s, caseId, home = s.env?.CLAUDE_CONFIG_DIR || join(homedir(), '.claude')) {
  const c = CASES[caseId];
  const checked = checkTranscript(join(home, 'projects', c.project, `${c.session}.jsonl`), c.sha256);
  if (checked.skip) return checked;
  const cut = cutTranscript(checked.raw.split('\n').filter(Boolean), c.cutBefore);
  const body = readFileSync(join(s.KIT, 'skills', SKILL, 'SKILL.md'), 'utf8').replace(/^---\n[\s\S]*?\n---\n+/, '');
  const { lines, swaps } = swapSkill(mountPaths(cut, c.root, s.R, s.KIT), s.KIT, body);
  if (swaps === 0) return { invalid: 'el transcript no carga la skill: ¿cambió el formato?' };
  const ledger = ledgerFrom(cut);
  if (!ledger.startsWith('# SDD ledger')) return { invalid: 'sin ledger reconocible en el transcript' };
  const failed = cloneAt(s.R, c);
  if (failed) return { invalid: failed };
  const workspace = join(s.R, '.temp', 'sdd', 'plan');
  mkdirSync(workspace, { recursive: true });
  writeFileSync(join(workspace, 'progress.md'), ledger);
  writeFileSync(join(workspace, 'plan-path'), `${/^# SDD ledger — plan: (.*)$/m.exec(ledger)[1]}\n`);
  mkdirSync(s.seedDir(), { recursive: true });
  writeFileSync(join(s.seedDir(), `${c.session}.jsonl`), `${lines.join('\n')}\n`);
  return { ok: true, session: c.session, sha: c.sha, swaps };
}
