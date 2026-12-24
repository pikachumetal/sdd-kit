import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { rulingPreview } from '../tasks/rulings.ts';

const LEDGER_HEADER = '# SDD ledger — plan: ';
// Al principio de la línea o tras una comilla: así casa en un heredoc, en echo '…' y en -Value '…', y no en «Final: Ruling:».
const RULING = /(?:^|(['"`]))(?:Task ([\w.]+): )?Ruling(?: R\d+)?:\s*/;
// Las fija el kit y no hay nada que contrastar.
const FIXED = /^(compactación|recuperación tras)\b/;
const REASON = 'Los rulings se anotan con sdd ledger ruling, una llamada por ruling; esta es la vista previa del primero:';
const LEDGER_TOKEN = /[^\s'"`;|&<>()]*progress\.md/g;

interface ToolCall {
  tool_name?: string;
  tool_input?: Record<string, unknown>;
  cwd?: string;
}

interface Ruling {
  task: string | null;
  text: string;
  written: string;
}

const stringOf = (value: unknown): string => (typeof value === 'string' ? value : '');

// En Windows, Git Bash escribe D:\x como /d/x.
function nativePath(path: string): string {
  const gitBash = /^\/([a-zA-Z])\/(.*)$/.exec(path);
  return process.platform === 'win32' && gitBash ? `${gitBash[1].toUpperCase()}:/${gitBash[2]}` : path;
}

function candidatePaths(call: ToolCall): string[] {
  const input = call.tool_input ?? {};
  const filePath = stringOf(input.file_path);
  return filePath ? [filePath] : (stringOf(input.command).match(LEDGER_TOKEN) ?? []);
}

function ledgerOf(call: ToolCall): { text: string; plan: string } | null {
  const cwd = call.cwd ?? process.cwd();
  for (const candidate of candidatePaths(call)) {
    const path = resolve(cwd, nativePath(candidate));
    if (!existsSync(path)) continue;
    const text = readFileSync(path, 'utf8');
    const [first] = text.split(/\r?\n/);
    // El plan es relativo a la raíz del repo, y el ledger vive en <raíz>/.temp/sdd/<dir>/progress.md.
    if (first.startsWith(LEDGER_HEADER)) return { text, plan: resolve(path, '../../../..', first.slice(LEDGER_HEADER.length).trim()) };
  }
  return null;
}

// Entre comillas dobles, \" es una comilla del texto.
function quotedText(rest: string, quote: string): string {
  if (quote !== '"') return rest.split(quote)[0];
  return (/^(?:\\.|[^"\\])*/.exec(rest)?.[0] ?? '').replace(/\\"/g, '"');
}

function rulingOf(line: string): Ruling | null {
  const match = RULING.exec(line.trim());
  if (!match) return null;
  const [found, quote, task] = match;
  const rest = line.trim().slice(match.index + found.length);
  const text = (quote ? quotedText(rest, quote) : rest).trim();
  return text && !FIXED.test(text) ? { task: task ?? null, text, written: found.replace(/^['"`]/, '') + text } : null;
}

function rulingsIn(text: string): Ruling[] {
  return text
    .split(/\r?\n/)
    .map(rulingOf)
    .filter((ruling): ruling is Ruling => ruling !== null);
}

function freshLines(after: string, before: string): string {
  const old = new Set(before.split(/\r?\n/).map((line) => line.trim()));
  return after.split(/\r?\n/).filter((line) => !old.has(line.trim())).join('\n');
}

function newRulings(call: ToolCall, ledgerText: string): Ruling[] {
  const input = call.tool_input ?? {};
  if (call.tool_name === 'Edit') return rulingsIn(freshLines(stringOf(input.new_string), stringOf(input.old_string)));
  if (call.tool_name === 'Write') return rulingsIn(freshLines(stringOf(input.content), ledgerText));
  // Un comando que solo busca un ruling ya anotado, como un grep, no lo escribe.
  return rulingsIn(stringOf(input.command)).filter(({ written }) => !ledgerText.includes(written));
}

// Devuelve el JSON de denegación de PreToolUse, o null para dejar pasar: ante cualquier duda, pasa.
export function rulingGuard(stdin: string): string | null {
  try {
    const call = JSON.parse(stdin) as ToolCall;
    const ledger = ledgerOf(call);
    if (!ledger || !existsSync(ledger.plan)) return null;
    const [first] = newRulings(call, ledger.text);
    if (!first) return null;
    const preview = rulingPreview(ledger.plan, first.task, first.text);
    return JSON.stringify({
      hookSpecificOutput: {
        hookEventName: 'PreToolUse',
        permissionDecision: 'deny',
        permissionDecisionReason: [REASON, ...preview].join('\n'),
      },
    });
  } catch {
    return null;
  }
}
