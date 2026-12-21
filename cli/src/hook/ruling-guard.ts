import { existsSync, readFileSync } from 'node:fs';
import { isAbsolute, join } from 'node:path';
import { rulingLine, rulingPreview, specBeside } from '../tasks/rulings.ts';
import { writeCommand } from '../tasks/verbs.ts';

const LEDGER_HEADER = '# SDD ledger — plan: ';
// Al principio de la línea o tras una comilla: así casa en un heredoc, en echo '…' y en -Value '…', y no en «Final: Ruling:».
const RULING = /(?:^|(['"`]))(?:Task ([\w.]+): )?Ruling(?: R\d+)?:\s*/;
// Las fija el kit y no hay nada que contrastar (decisión 19 de la spec 0428).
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

function ledgerOf(call: ToolCall): { path: string; text: string; plan: string } | null {
  const cwd = call.cwd ?? process.cwd();
  for (const candidate of candidatePaths(call)) {
    const path = nativePath(candidate);
    const absolute = isAbsolute(path) ? path : join(cwd, path);
    if (!existsSync(absolute)) continue;
    const text = readFileSync(absolute, 'utf8');
    const [first] = text.split(/\r?\n/);
    if (first.startsWith(LEDGER_HEADER)) return { path: absolute, text, plan: first.slice(LEDGER_HEADER.length).trim() };
  }
  return null;
}

function rulingOf(line: string): Ruling | null {
  const match = RULING.exec(line.trim());
  if (!match) return null;
  const [found, quote, task] = match;
  const rest = line.trim().slice(match.index + found.length);
  const text = (quote ? rest.split(quote)[0] : rest).trim();
  return text && !FIXED.test(text) ? { task: task ?? null, text } : null;
}

function rulingsIn(text: string): Ruling[] {
  return text
    .split(/\r?\n/)
    .map(rulingOf)
    .filter((ruling): ruling is Ruling => ruling !== null);
}

function newRulings(call: ToolCall, ledgerText: string): Ruling[] {
  const input = call.tool_input ?? {};
  const known = (before: string) => new Set(before.split(/\r?\n/).map((line) => line.trim()));
  if (call.tool_name === 'Edit') {
    const old = known(stringOf(input.old_string));
    return rulingsIn(stringOf(input.new_string).split(/\r?\n/).filter((line) => !old.has(line.trim())).join('\n'));
  }
  if (call.tool_name === 'Write') {
    const old = known(ledgerText);
    return rulingsIn(stringOf(input.content).split(/\r?\n/).filter((line) => !old.has(line.trim())).join('\n'));
  }
  return rulingsIn(stringOf(input.command));
}

// Devuelve el JSON de denegación de PreToolUse, o null para dejar pasar: ante cualquier duda, pasa.
export function rulingGuard(stdin: string): string | null {
  try {
    const call = JSON.parse(stdin) as ToolCall;
    const ledger = ledgerOf(call);
    if (!ledger) return null;
    const [first] = newRulings(call, ledger.text);
    if (!first) return null;
    const cwd = call.cwd ?? process.cwd();
    const planPath = isAbsolute(ledger.plan) ? ledger.plan : join(cwd, ledger.plan);
    const preview = rulingPreview(specBeside(planPath), rulingLine(first.text, first.task), writeCommand(ledger.plan, first.task, first.text));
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
