// PreToolUse de Bash: deniega escribir código con un heredoc, o un fichero con un `node -e` con escapes, que en Git Bash
// pierden barras invertidas y rompen escapes.
// Un falso positivo pararía todas las sesiones del repo: lo que no se entiende, pasa.
import { readFileSync } from 'node:fs';

const CODE_FILE = /\.(mjs|js|ts|py)$/;
const INTERPRETERS = new Set(['node', 'python', 'python3', 'py']);
const ASSIGNMENT = /^\w+=/;
const STRING = /[rR]?(['"`])([^'"`\n]+)\1/.source;
const JS_WRITE = /\b(?:writeFileSync|writeFile|appendFileSync|appendFile|createWriteStream)\(\s*/g;
const PY_OPEN = /\bopen\(\s*/g;
const PY_WRITE_MODE = /^\s*,\s*(?:mode\s*=\s*)?[rRbBfF]*['"][^'"]*[wax]/;
const PY_PATH_WRITE = /\bPath\(\s*([rR]?(['"])([^'"\n]+)\2)\s*\)\.write_(?:text|bytes)\(/g;
const PY_VARIABLE_WRITE = /\b([A-Za-z_]\w*)\.write_(?:text|bytes)\(/g;

class UnreadableCommand extends Error {}

function closingQuote(text, from) {
  const end = text.indexOf("'", from);
  if (end < 0) throw new UnreadableCommand();
  return end;
}

function closingParen(text, from) {
  let depth = 1;
  for (let i = from; i < text.length; i++) {
    if (text[i] === '(') depth++;
    if (text[i] === ')' && --depth === 0) return i;
  }
  throw new UnreadableCommand();
}

// Salta lo que abre `$(`: ahí dentro las comillas no cierran las de fuera.
function closingDoubleQuote(text, from) {
  for (let i = from; i < text.length; i++) {
    if (text[i] === '\\') i++;
    else if (text[i] === '"') return i;
    else if (text.startsWith('$(', i)) i = closingParen(text, i + 2);
  }
  throw new UnreadableCommand();
}

function readHeredocBody(text, from, { delimiter, stripTabs }) {
  const lines = [];
  let position = from;
  while (position < text.length) {
    const newline = text.indexOf('\n', position);
    const end = newline < 0 ? text.length : newline;
    const line = text.slice(position, end).replace(/\r$/, '');
    position = end + 1;
    if ((stripTabs ? line.replace(/^\t+/, '') : line) === delimiter) break;
    lines.push(line);
  }
  return { body: lines.join('\n'), position };
}

const newCommand = () => ({ words: [], redirects: [], bodies: [] });

// Lexer mínimo: separa órdenes, palabras, redirecciones y heredocs, sin leer como órdenes ni las comillas ni los cuerpos.
class CommandReader {
  constructor(text) {
    this.text = text;
    this.position = 0;
    this.pipelines = [];
    this.pipeline = [newCommand()];
    this.word = null;
    this.expecting = null;
    this.stripTabs = false;
    this.pending = [];
  }

  get command() {
    return this.pipeline.at(-1);
  }

  endWord() {
    if (this.word === null) return;
    const word = this.word.value;
    if (this.expecting === 'redirect') this.command.redirects.push(word);
    else if (this.expecting === 'heredoc') this.pending.push({ delimiter: word.replaceAll('\\', ''), stripTabs: this.stripTabs, command: this.command });
    else if (this.expecting !== 'skip') this.command.words.push(word);
    this.expecting = null;
    this.word = null;
  }

  append(text) {
    this.word = { value: (this.word?.value ?? '') + text };
  }

  endPipeline() {
    this.endWord();
    this.pipelines.push(this.pipeline);
    this.pipeline = [newCommand()];
  }

  readBodies() {
    for (const heredoc of this.pending) {
      const { body, position } = readHeredocBody(this.text, this.position, heredoc);
      heredoc.command.bodies.push(body);
      this.position = position;
    }
    this.pending = [];
  }

  readLessThan() {
    this.endWord();
    if (this.text.startsWith('<<<', this.position)) {
      this.position += 3;
      this.expecting = 'skip';
    } else if (this.text.startsWith('<<', this.position)) {
      this.stripTabs = this.text[this.position + 2] === '-';
      this.position += this.stripTabs ? 3 : 2;
      this.expecting = 'heredoc';
    } else {
      this.position += 1;
      this.expecting = 'skip';
    }
  }

  readGreaterThan() {
    const isDescriptor = /^\d+$/.test(this.word?.value ?? '');
    if (isDescriptor) this.word = null;
    this.endWord();
    this.position += this.text[this.position + 1] === '>' ? 2 : 1;
    if (this.text[this.position] === '&') {
      this.position += 1;
      this.expecting = 'skip';
    } else {
      this.expecting = 'redirect';
    }
  }

  readQuoted(char) {
    const start = this.position + 1;
    const end = char === "'" ? closingQuote(this.text, start) : closingDoubleQuote(this.text, start);
    this.append(this.text.slice(start, end));
    this.position = end + 1;
  }

  skipComment() {
    const newline = this.text.indexOf('\n', this.position);
    this.position = newline < 0 ? this.text.length : newline;
  }

  readSeparator(char) {
    if (char === '\n') {
      this.endPipeline();
      this.position += 1;
      this.readBodies();
    } else if (char === '|' && this.text[this.position + 1] !== '|') {
      this.endWord();
      this.pipeline.push(newCommand());
      this.position += 1;
    } else {
      this.endPipeline();
      this.position += this.text[this.position + 1] === char ? 2 : 1;
    }
  }

  readAll() {
    while (this.position < this.text.length) this.readNext(this.text[this.position]);
    this.endPipeline();
    return this.pipelines;
  }

  readNext(char) {
    if (char === "'" || char === '"') this.readQuoted(char);
    else if (char === '\\') this.readEscape();
    else if (char === '<') this.readLessThan();
    else if (char === '>') this.readGreaterThan();
    else if ('\n;&|()'.includes(char)) this.readSeparator(char);
    else if (char === ' ' || char === '\t' || char === '\r') this.readBlank();
    else if (char === '#' && this.word === null) this.skipComment();
    else this.readPlain(char);
  }

  readEscape() {
    const escaped = this.text[this.position + 1] ?? '';
    if (escaped !== '\n') this.append(`\\${escaped}`);
    this.position += 2;
  }

  readBlank() {
    this.endWord();
    this.position += 1;
  }

  readPlain(char) {
    this.append(char);
    this.position += 1;
  }
}

// Una variable reasignada o con una expresión detrás no dice qué ruta escribe: da null.
function literalOfVariable(body, name) {
  const anyAssignment = new RegExp(`(?:^|[^\\w.$])${name}\\s*=(?!=)`, 'gm');
  if ((body.match(anyAssignment) ?? []).length !== 1) return null;
  const literal = new RegExp(`(?:^|[^\\w.$])${name}\\s*=\\s*(?:Path\\(\\s*)?${STRING}\\s*\\)?\\s*(?:[;,]|$)`, 'm');
  return body.match(literal)?.[2] ?? null;
}

// La ruta del primer argumento: un literal, o una variable asignada a un literal. Una calculada da null.
function firstArgumentPath(body, from) {
  const rest = body.slice(from);
  const literal = rest.match(new RegExp(`^${STRING}\\s*(?=[,)])`));
  if (literal) return { path: literal[2], after: rest.slice(literal[0].length) };
  const variable = rest.match(/^([A-Za-z_$][\w$]*)\s*(?=[,)])/);
  if (variable) return { path: literalOfVariable(body, variable[1]), after: rest.slice(variable[0].length) };
  return { path: null, after: rest };
}

function writtenPaths(body) {
  const paths = [];
  for (const match of body.matchAll(JS_WRITE)) paths.push(firstArgumentPath(body, match.index + match[0].length).path);
  for (const match of body.matchAll(PY_OPEN)) {
    const { path, after } = firstArgumentPath(body, match.index + match[0].length);
    if (PY_WRITE_MODE.test(after)) paths.push(path);
  }
  for (const match of body.matchAll(PY_PATH_WRITE)) paths.push(match[3]);
  for (const match of body.matchAll(PY_VARIABLE_WRITE)) paths.push(literalOfVariable(body, match[1]));
  return paths;
}

const codePathWritten = (body) => writtenPaths(body).find((path) => path && CODE_FILE.test(path) && !path.includes('${')) ?? null;

function withoutLeadingAssignments(words) {
  const first = words.findIndex((word) => !ASSIGNMENT.test(word));
  return first < 0 ? [] : words.slice(first);
}

const programName = (program) => program.replaceAll('\\', '/').split('/').at(-1).replace(/\.exe$/i, '').toLowerCase();

function readsStdinScript(command) {
  const [program, ...args] = withoutLeadingAssignments(command.words);
  if (!program) return false;
  if (!INTERPRETERS.has(programName(program))) return false;
  return args.every((arg) => arg === '-' || /^-\w$/.test(arg) || (arg.startsWith('--') && arg.includes('=')));
}

function targetOfPipeline(pipeline) {
  const bodies = pipeline.flatMap((command) => command.bodies);
  if (bodies.length === 0) return null;
  for (const command of pipeline) {
    const redirected = command.redirects.find((path) => CODE_FILE.test(path));
    if (redirected) return redirected;
    const teed = command.words[0] === 'tee' ? command.words.find((word) => CODE_FILE.test(word)) : null;
    if (teed) return teed;
  }
  if (!pipeline.some(readsStdinScript)) return null;
  return bodies.map(codePathWritten).find(Boolean) ?? null;
}

export function heredocCodeTarget(commandText) {
  try {
    const pipelines = new CommandReader(commandText).readAll();
    return pipelines.map(targetOfPipeline).find(Boolean) ?? null;
  } catch (error) {
    if (error instanceof UnreadableCommand) return null;
    throw error;
  }
}

// El script de `node -e` o `--eval`; lo que sigue al primer argumento que no es un flag es del script de node.
function evalScript(command) {
  const [program, ...args] = withoutLeadingAssignments(command.words);
  if (!program || programName(program) !== 'node') return null;
  for (const [index, arg] of args.entries()) {
    if (arg === '-e' || arg === '--eval') return args[index + 1] ?? null;
    if (arg.startsWith('--eval=')) return arg.slice('--eval='.length);
    if (!arg.startsWith('-')) return null;
  }
  return null;
}

// Un `node -e` en Git Bash pierde las barras y comillas invertidas del texto que escribe (0220, 0227, 0374).
export function nodeEvalWritesEscapes(commandText) {
  try {
    const scripts = new CommandReader(commandText).readAll().flat().map(evalScript);
    return scripts.some((script) => script !== null && /[`\\]/.test(script) && script.search(JS_WRITE) >= 0);
  } catch (error) {
    if (error instanceof UnreadableCommand) return false;
    throw error;
  }
}

const NODE_EVAL_REASON =
  'Este Bash escribe un fichero con node -e y un script con escapes: en Git Bash pierde barras y comillas invertidas. Escríbelo con la herramienta Edit o con un .mjs del scratchpad.';

function reasonFor(command) {
  const target = heredocCodeTarget(command);
  if (target) return `Este Bash escribe ${target} con un heredoc: en Git Bash pierde barras invertidas y rompe escapes. Escríbelo con la herramienta Write (para un cambio, Edit).`;
  return nodeEvalWritesEscapes(command) ? NODE_EVAL_REASON : null;
}

function denial(reason) {
  return {
    hookSpecificOutput: {
      hookEventName: 'PreToolUse',
      permissionDecision: 'deny',
      permissionDecisionReason: reason,
    },
  };
}

if (import.meta.main) {
  try {
    const reason = reasonFor(JSON.parse(readFileSync(0, 'utf8')).tool_input?.command ?? '');
    if (reason) console.log(JSON.stringify(denial(reason)));
  } catch {
    // Una entrada que no se entiende deja pasar el comando.
  }
}
