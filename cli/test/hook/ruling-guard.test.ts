import { afterEach, describe, it, expect } from 'vitest';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { rulingGuard } from '../../src/hook/ruling-guard.ts';
import { git } from '../tasks/harness.ts';

const PLAN = 'docs/changes/x/plan.md';
const LEDGER = '.temp/sdd/plan/progress.md';
const PREVIOUS = 'Task 1: Ruling: previo — x — y';
const LEDGER_TEXT = `# SDD ledger — plan: ${PLAN}\n${PREVIOUS}\n`;
const SPEC = [
  '## ✋ Decisiones que he tomado yo — valida estas',
  '',
  '### Decisiones tomadas con el dev-lead',
  '',
  '- El umbral es la suma de las secciones que pagan — «sí»',
  '',
  '## Scope',
  '',
  '- Entra: las A/B de a9 y wn3',
  '',
].join('\n');
const FIELD = 'las A/B a9 y wn3 no se corren — validación en campo — sin medida';
const REASON_START = 'Los rulings se anotan con sdd ledger ruling, una llamada por ruling; esta es la vista previa del primero:';

const repos: string[] = [];
afterEach(() => repos.splice(0).forEach((repo) => rmSync(repo, { recursive: true, force: true })));

function repoWithLedger(ledger: string = LEDGER_TEXT): string {
  const repo = mkdtempSync(join(tmpdir(), 'sdd-guard-'));
  repos.push(repo);
  mkdirSync(join(repo, 'docs/changes/x'), { recursive: true });
  writeFileSync(join(repo, PLAN), '# Plan\n\n## Task 1: x\n');
  writeFileSync(join(repo, 'docs/changes/x/spec.md'), SPEC);
  mkdirSync(join(repo, '.temp/sdd/plan'), { recursive: true });
  writeFileSync(join(repo, LEDGER), ledger);
  return repo;
}

function guard(repo: string, toolName: string, toolInput: Record<string, string>): string | null {
  return rulingGuard(JSON.stringify({ tool_name: toolName, tool_input: toolInput, cwd: repo }));
}

function reasonOf(output: string | null): string {
  expect(output).not.toBeNull();
  const parsed = JSON.parse(output as string);
  expect(parsed.hookSpecificOutput.hookEventName).toBe('PreToolUse');
  expect(parsed.hookSpecificOutput.permissionDecision).toBe('deny');
  return parsed.hookSpecificOutput.permissionDecisionReason as string;
}

const heredoc = (line: string) => `cat >> ${LEDGER} <<'EOF'\n${line}\nEOF`;

describe('sdd hook ruling-guard', () => {
  it('denies a Bash heredoc that appends a ruling and shows the preview', () => {
    const reason = reasonOf(guard(repoWithLedger(), 'Bash', { command: heredoc(`Task 4: Ruling R7: ${FIELD}`) }));
    expect(reason.startsWith(REASON_START)).toBe(true);
    expect(reason).toContain('- Entra: las A/B de a9 y wn3');
    expect(reason).toContain(`Task 4: Ruling: ${FIELD}`);
    expect(reason.split('\n').at(-1)).toMatch(/^Sin anotar\. .* --task 4 --write '/);
    expect(reason).toContain(`--task 4 --write '${FIELD}'`);
  });

  it('denies printf, echo and tee too', () => {
    const line = `Task 4: Ruling: ${FIELD}`;
    for (const command of [
      `printf '%s\\n' '${line}' >> ${LEDGER}`,
      `echo "${line}" >> ${LEDGER}`,
      `echo '${line}' | tee -a ${LEDGER}`,
    ]) {
      expect(reasonOf(guard(repoWithLedger(), 'Bash', { command }))).toContain(`--task 4 --write '${FIELD}'`);
    }
  });

  it('denies PowerShell Add-Content', () => {
    const reason = reasonOf(guard(repoWithLedger(), 'PowerShell', { command: `Add-Content -Path ${LEDGER} -Value 'Ruling: x — y — z'` }));
    expect(reason).toContain('Ruling: x — y — z');
    expect(reason).not.toContain('--task');
  });

  it('denies an Edit that adds a ruling line', () => {
    const repo = repoWithLedger();
    const file_path = join(repo, LEDGER);
    const added = guard(repo, 'Edit', { file_path, old_string: PREVIOUS, new_string: `${PREVIOUS}\nTask 2: Ruling: nuevo — a — b` });
    expect(reasonOf(added)).toContain("--task 2 --write 'nuevo — a — b'");
    expect(guard(repo, 'Edit', { file_path, old_string: PREVIOUS, new_string: `${PREVIOUS}\nTask 1: complete (x)` })).toBeNull();
  });

  it('denies a Write that adds a ruling the file lacks', () => {
    const repo = repoWithLedger();
    const file_path = join(repo, LEDGER);
    expect(reasonOf(guard(repo, 'Write', { file_path, content: `${LEDGER_TEXT}Ruling: otro — a — b\n` }))).toContain('Ruling: otro — a — b');
    expect(guard(repo, 'Write', { file_path, content: LEDGER_TEXT })).toBeNull();
  });

  it("lets the kit's fixed rulings pass", () => {
    for (const line of [
      'Task 1: Ruling: compactación — sigo con Native — quedan 3 tasks',
      'Task 2: Ruling: recuperación tras corte por cuota — x',
      'Final: Ruling: x',
    ]) {
      expect(guard(repoWithLedger(), 'Bash', { command: heredoc(line) })).toBeNull();
    }
  });

  it('from a subfolder shows the spec and a --write command that works there', () => {
    const repo = repoWithLedger();
    git(repo, 'init', '-q', '-b', 'main');
    writeFileSync(join(repo, '.temp/sdd/plan/plan-path'), `${PLAN}\n`);
    const cwd = join(repo, 'docs/changes');
    const command = `echo 'Ruling: x — y — z' >> ../../${LEDGER}`;
    const reason = reasonOf(rulingGuard(JSON.stringify({ tool_name: 'Bash', tool_input: { command }, cwd })));
    expect(reason).toContain('- Entra: las A/B de a9 y wn3');
    expect(reason).toContain(`ledger ruling '${join(repo, PLAN)}' --write 'x — y — z'`);
    const args = /anótalo: node (.*)$/m.exec(reason)![1].match(/'[^']*'|\S+/g)!.map((arg) => arg.replace(/^'|'$/g, ''));
    expect(spawnSync(process.execPath, args, { cwd, encoding: 'utf8' }).stderr).toBe('');
    expect(readFileSync(join(repo, LEDGER), 'utf8')).toBe(`${LEDGER_TEXT}Ruling: x — y — z\n`);
  });

  it('turns an apostrophe into ʼ', () => {
    const reason = reasonOf(guard(repoWithLedger(), 'Bash', { command: `echo "Ruling: l'umbral — y — z" >> ${LEDGER}` }));
    expect(reason).toContain("--write 'lʼumbral — y — z'");
  });

  it('keeps the whole text after an escaped double quote', () => {
    const reason = reasonOf(guard(repoWithLedger(), 'Bash', { command: `echo "Ruling: usa \\"rápido\\" — y — z" >> ${LEDGER}` }));
    expect(reason).toContain('Ruling: usa "rápido" — y — z');
  });

  it('ends a text opened by a backtick at its backtick', () => {
    const reason = reasonOf(guard(repoWithLedger(), 'Bash', { command: `echo "ver \`Ruling: x — y — z\` aquí" >> ${LEDGER}` }));
    expect(reason).toContain("--write 'x — y — z'");
  });

  it('lets pass a command that only names a ruling the ledger already has', () => {
    for (const command of [`grep "Ruling: previo" ${LEDGER}`, `grep -n '${PREVIOUS}' ${LEDGER}`]) {
      expect(guard(repoWithLedger(), 'Bash', { command })).toBeNull();
    }
  });

  it('lets pass when the plan of the ledger does not exist', () => {
    const ledger = '# SDD ledger — plan: docs/otro/plan.md\n';
    expect(guard(repoWithLedger(ledger), 'Bash', { command: heredoc('Ruling: x — y — z') })).toBeNull();
  });

  it('lets pass when in doubt', () => {
    expect(rulingGuard('no es json')).toBeNull();
    expect(guard(repoWithLedger('sin cabecera\n'), 'Bash', { command: heredoc('Ruling: x — y — z') })).toBeNull();
    expect(guard(repoWithLedger(), 'Bash', { command: `echo 'Ruling: x — y — z' >> .temp/sdd/otro/progress.md` })).toBeNull();
    expect(guard(repoWithLedger(), 'Bash', { command: `cat ${LEDGER}` })).toBeNull();
  });

  it.runIf(process.platform === 'win32')('reads a Git Bash path on Windows', () => {
    const repo = repoWithLedger();
    const absolute = join(repo, LEDGER).replace(/\\/g, '/');
    const gitBash = `/${absolute[0].toLowerCase()}${absolute.slice(2)}`;
    expect(reasonOf(guard(repo, 'Bash', { command: `echo 'Ruling: x — y — z' >> ${gitBash}` }))).toContain('Ruling: x — y — z');
  });

  it('hooks.json carries the four PreToolUse handlers', () => {
    const hooksJson = fileURLToPath(new URL('../../../hooks/hooks.json', import.meta.url));
    const handlers = JSON.parse(readFileSync(hooksJson, 'utf8')).hooks.PreToolUse as Array<{
      matcher: string;
      hooks: Array<{ if: string; command: string; args: string[] }>;
    }>;
    const seen = handlers.map(({ matcher, hooks: [hook] }) => [matcher, hook.if, hook.command, hook.args.join(' ')]);
    const args = '${CLAUDE_PLUGIN_ROOT}/cli/bin/sdd.js hook ruling-guard';
    expect(seen).toEqual([
      ['Bash', 'Bash(*progress.md*)', 'node', args],
      ['PowerShell', 'PowerShell(*progress.md*)', 'node', args],
      ['Edit', 'Edit(**/progress.md)', 'node', args],
      ['Write', 'Write(**/progress.md)', 'node', args],
    ]);
  });
});
