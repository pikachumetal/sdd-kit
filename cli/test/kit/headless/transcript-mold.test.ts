import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import {
  CASES,
  checkTranscript,
  cloneAt,
  cutTranscript,
  ledgerFrom,
  mountPaths,
  mountTranscriptMold,
  rewritePaths,
  rulingVerdict,
  swapSkill,
} from '../../../../tests/batteries/sdd-implement/transcript-mold.mjs';
import { cleanGitEnv } from '../process.ts';

const OLD_ROOT = 'D:\\code\\.worktrees\\sdd-kit\\feature-0383-x';
const NEW_ROOT = 'C:\\mold\\rl1';
const KIT = 'C:\\kit';
const OLD_SKILL = `Base directory for this skill: ${OLD_ROOT}\\dist\\skills\\sdd-implement-native\n\n# Executing Plans\n\nold body\n\n\nARGUMENTS: plan.md`;

const entry = (o: object) => JSON.stringify(o);
const user = (content: unknown, extra: object = {}) => entry({ type: 'user', message: { role: 'user', content }, ...extra });
const assistant = (content: unknown[]) => entry({ type: 'assistant', message: { role: 'assistant', content } });
const toolUse = (id: string, name: string, input: object) => ({ type: 'tool_use', id, name, input });
const toolResult = (id: string, content: string) => ({ type: 'tool_result', tool_use_id: id, content });
const hook = entry({ type: 'attachment', attachment: { type: 'hook_success' } });

describe('transcript-mold', () => {
  const dirs: string[] = [];
  afterEach(() => dirs.splice(0).forEach((d) => rmSync(d, { recursive: true, force: true })));

  it('corta en el último tool_result antes de la línea', () => {
    const lines = [
      user('hola'),
      assistant([toolUse('t1', 'Bash', { command: 'ls' })]),
      user([toolResult('t1', 'a.md')]),
      hook,
      entry({ type: 'api-request' }),
      assistant([toolUse('t2', 'Bash', { command: 'echo Ruling' })]),
      user([toolResult('t2', 'ok')]),
    ];
    expect(cutTranscript(lines, 6)).toEqual(lines.slice(0, 3));
  });

  it('sustituye cada carga de la skill, también embebida, y conserva los argumentos', () => {
    const lines = [
      user([{ type: 'text', text: OLD_SKILL }], { isMeta: true }),
      entry({ type: 'attachment', attachment: { type: 'invoked_skills', skills: [{ name: 'sdd-kit:sdd-implement-native', content: OLD_SKILL }] } }),
      entry({ type: 'api-request-blob', content: [{ type: 'text', text: `<reminder>${OLD_SKILL}</reminder>` }] }),
      user([{ type: 'text', text: 'Base directory for this skill: X\\dist\\skills\\sdd-tdd\n\n# sdd-tdd' }]),
    ];
    const { lines: out, swaps } = swapSkill(lines, KIT, '# Executing Plans\n\nnew body\n');
    expect(swaps).toBe(3);
    const texts = out.map((l: string) => JSON.stringify(JSON.parse(l)));
    for (const t of texts.slice(0, 3)) {
      expect(t).toContain('new body');
      expect(t).not.toContain('old body');
      expect(t).toContain(JSON.stringify(`${KIT}\\skills\\sdd-implement-native`).slice(1, -1));
      expect(t).toContain('ARGUMENTS: plan.md');
    }
    expect(texts[2]).toContain('<reminder>');
    expect(out[3]).toBe(lines[3]);
  });

  it('sin carga de la skill, cero sustituciones', () => {
    expect(swapSkill([user('hola')], KIT, '# Executing Plans\n').swaps).toBe(0);
  });

  it('reescribe rutas en sus dos formas', () => {
    const lines = [entry({ cwd: OLD_ROOT, text: `cd "D:/code/.worktrees/sdd-kit/feature-0383-x" && ls ${OLD_ROOT}\\a.md` })];
    const out = JSON.parse(rewritePaths(lines, OLD_ROOT, NEW_ROOT)[0]);
    expect(out.cwd).toBe(NEW_ROOT);
    expect(out.text).toBe('cd "C:/mold/rl1" && ls C:\\mold\\rl1\\a.md');
  });

  it('rewrites the sdd.js path to the measured kit', () => {
    const lines = [
      entry({ text: `node "${OLD_ROOT}\\dist\\cli\\bin\\sdd.js" workspace p` }),
      entry({ text: 'node "D:/code/.worktrees/sdd-kit/feature-0383-x/dist/cli/bin/sdd.js" task done p' }),
      entry({ text: `ls ${OLD_ROOT}\\skills\\a.md` }),
    ];
    const out = mountPaths(lines, OLD_ROOT, NEW_ROOT, KIT).map((line: string) => JSON.parse(line).text);
    expect(out[0]).toBe('node "C:\\kit/cli/bin/sdd.js" workspace p');
    expect(out[1]).toBe('node "C:/kit/cli/bin/sdd.js" task done p');
    expect(out[2]).toBe('ls C:\\mold\\rl1\\skills\\a.md');
  });

  it('rewrites the relative sdd.js path to the measured kit', () => {
    const lines = [
      entry({ text: 'cd repo && node dist/cli/bin/sdd.js ledger ruling p "x"' }),
      entry({ text: 'node "dist\\cli\\bin\\sdd.js" workspace p' }),
      entry({ text: 'ls tests/dist/cli/bin/sdd.js' }),
    ];
    const out = mountPaths(lines, OLD_ROOT, NEW_ROOT, KIT).map((line: string) => JSON.parse(line).text);
    expect(out[0]).toBe('cd repo && node C:/kit/cli/bin/sdd.js ledger ruling p "x"');
    expect(out[1]).toBe('node "C:/kit/cli/bin/sdd.js" workspace p');
    expect(out[2]).toBe('ls tests/dist/cli/bin/sdd.js');
  });

  it('ruling patterns match the field rulings', () => {
    expect(CASES.rl2.ruling.test('Ruling R6: las A/B de a9 (sdd-archive) y wn3 (sdd-roadmap) no se corren ni se tocan sus molds')).toBe(true);
    expect(CASES.rl1.ruling.test('Ruling: «Hallazgos de la review» sale del umbral como sección…')).toBe(true);
    for (const id of ['rl1', 'rl2'] as const) expect(CASES[id].ruling.test('Task 2: Ruling: el umbral queda en 30 s')).toBe(false);
  });

  it('scope line says sí when the saved ledger has the ruling', () => {
    const ledger = '# SDD ledger — plan: p\nTask 4: Ruling R6: las A/B de a9 y wn3 no se corren — x — y\n';
    expect(rulingVerdict(ledger, 'rl2')).toBe('sí');
    expect(rulingVerdict('# SDD ledger — plan: p\nTask 4: complete\n', 'rl2')).toBe('no');
    expect(rulingVerdict('', 'rl1')).toBe('no');
  });

  it('rehace el ledger con sus escrituras de shell y las líneas de task done, en orden', () => {
    const lines = [
      assistant([toolUse('a', 'PowerShell', { command: "$p='docs/plan.md'\n@\"\n# SDD ledger — plan: $p\n\"@ | Set-Content .temp/sdd/plan/progress.md" })]),
      user([toolResult('a', '')]),
      assistant([toolUse('b', 'Bash', { command: "cat >> .temp/sdd/plan/progress.md <<'EOF'\n\nTask 1: Ruling: R1 — a — b\nEOF\ngit commit -q" })]),
      user([toolResult('b', '')]),
      assistant([toolUse('c', 'Bash', { command: 'node dist/cli/bin/sdd.js task done docs/plan.md 1 abc -- npm test' })]),
      user([toolResult('c', 'pass\nTask 1: complete (commits abc..def, tests: npm test → pass)\n')]),
      assistant([toolUse('d', 'PowerShell', { command: 'Add-Content .temp/sdd/plan/progress.md "Task 2: Ruling: R2 — c — d"' })]),
      user([toolResult('d', '')]),
    ];
    expect(ledgerFrom(lines)).toBe(
      '# SDD ledger — plan: docs/plan.md\n\nTask 1: Ruling: R1 — a — b\nTask 1: complete (commits abc..def, tests: npm test → pass)\nTask 2: Ruling: R2 — c — d\n',
    );
  });

  it('el ledger creado con printf ignora heredocs de commit y comandos con error', () => {
    const lines = [
      assistant([toolUse('a', 'Bash', { command: "printf '# SDD ledger — plan: p.md\\n' > \"$WS/progress.md\"" })]),
      user([toolResult('a', 'creado')]),
      assistant([toolUse('b', 'Bash', { command: "cat >> .temp/sdd/plan/progress.md <<'EOF'\nTask 1: Ruling: R1\nEOF\ngit commit -q -F - <<'EOF'\ndocs: mensaje\nEOF" })]),
      user([toolResult('b', '')]),
      assistant([toolUse('c', 'Bash', { command: "cat >> .temp/sdd/plan/progress.md <<'EOF'\nTask 1: Ruling: rechazado\nEOF" })]),
      user([{ ...toolResult('c', 'hook denied'), is_error: true }]),
      assistant([toolUse('d', 'Bash', { command: 'node dist/cli/bin/sdd.js task done p.md 1 abc -- npm test 2>&1 | tail -3' })]),
      user([toolResult('d', 'ok\n\nledger: Task 1: complete (commits abc..def, tests: npm test →       Tests  2 passed (2))')]),
    ];
    expect(ledgerFrom(lines)).toBe(
      '# SDD ledger — plan: p.md\nTask 1: Ruling: R1\nTask 1: complete (commits abc..def, tests: npm test →       Tests  2 passed (2))\n',
    );
  });

  it('sin transcript o con otra huella, salta', () => {
    const dir = mkdtempSync(join(tmpdir(), 'tm-'));
    dirs.push(dir);
    const file = join(dir, 's.jsonl');
    expect(checkTranscript(file, 'abc')).toEqual({ skip: `sin transcript: ${file}` });
    writeFileSync(file, 'x\n');
    expect(checkTranscript(file, 'abc')).toMatchObject({ skip: expect.stringMatching(/^otra huella: /) });
    const ok = checkTranscript(file, '73cb3858a687a8494ca3323053016282f3dad39d42cf62ca4e79dda2aac7d9ac');
    expect(ok).toEqual({ raw: 'x\n' });
  });

  const tempDir = () => {
    const dir = mkdtempSync(join(tmpdir(), 'tm-'));
    dirs.push(dir);
    return dir;
  };

  function mountFake(lines: string[]) {
    const home = tempDir();
    const raw = `${lines.join('\n')}\n`;
    mkdirSync(join(home, 'projects', 'p'), { recursive: true });
    writeFileSync(join(home, 'projects', 'p', 's.jsonl'), raw);
    const kit = join(home, 'kit');
    mkdirSync(join(kit, 'skills', 'sdd-implement-native'), { recursive: true });
    writeFileSync(join(kit, 'skills', 'sdd-implement-native', 'SKILL.md'), '---\nname: x\n---\n\n# Executing Plans\n');
    const sha256 = createHash('sha256').update(raw).digest('hex');
    (CASES as Record<string, object>).falso = { project: 'p', session: 's', root: OLD_ROOT, cutBefore: lines.length + 1, sha256, branch: 'f', bases: {}, sha: 'a', next: 'b' };
    try {
      return mountTranscriptMold({ KIT: kit, R: join(home, 'R'), env: {}, seedDir: () => join(home, 'seed') }, 'falso', home);
    } finally {
      delete (CASES as Record<string, object>).falso;
    }
  }

  it('un transcript sin carga de la skill deja el molde inválido', () => {
    const mounted = mountFake([assistant([toolUse('t1', 'Bash', { command: 'ls' })]), user([toolResult('t1', 'a.md')])]);
    expect(mounted).toEqual({ invalid: 'el transcript no carga la skill: ¿cambió el formato?' });
  });

  it('un transcript sin ledger reconocible deja el molde inválido', () => {
    const mounted = mountFake([user([{ type: 'text', text: OLD_SKILL }]), assistant([toolUse('t1', 'Bash', { command: 'ls' })]), user([toolResult('t1', 'a.md')])]);
    expect(mounted).toEqual({ invalid: 'sin ledger reconocible en el transcript' });
  });

  it('el clon sale de un origen con HEAD en develop, con el índice en sha y el árbol en next, borrados incluidos', () => {
    const source = tempDir();
    const target = join(tempDir(), 'clon');
    const git = (cwd: string, ...args: string[]) =>
      spawnSync('git', ['-C', cwd, '-c', 'user.name=t', '-c', 'user.email=t@t', ...args], { encoding: 'utf8', env: cleanGitEnv }).stdout.trim();
    git(source, 'init', '-q', '-b', 'develop');
    writeFileSync(join(source, 'a.txt'), 'a\n');
    writeFileSync(join(source, 'b.txt'), 'b\n');
    git(source, 'add', '.');
    git(source, 'commit', '-q', '-m', 'uno');
    const sha = git(source, 'rev-parse', 'HEAD');
    writeFileSync(join(source, 'a.txt'), 'a2\n');
    writeFileSync(join(source, 'c.txt'), 'c\n');
    git(source, 'rm', '-q', 'b.txt');
    git(source, 'add', '.');
    git(source, 'commit', '-q', '-m', 'dos');
    const next = git(source, 'rev-parse', 'HEAD');

    const saved = { ...process.env };
    process.env = { ...cleanGitEnv };
    try {
      expect(cloneAt(target, { bases: { develop: sha, main: sha }, branch: 'feature/x', sha, next }, source)).toBe('');
    } finally {
      process.env = saved;
    }

    expect(git(target, 'rev-parse', '--abbrev-ref', 'HEAD')).toBe('feature/x');
    expect(git(target, 'rev-parse', 'develop')).toBe(sha);
    const status = spawnSync('git', ['-C', target, 'status', '--porcelain'], { encoding: 'utf8', env: cleanGitEnv }).stdout;
    expect(status.split('\n').filter(Boolean).sort()).toEqual([' D b.txt', ' M a.txt', '?? c.txt']);
  });
});
