import { describe, it, expect } from 'vitest';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { memoryIo } from '../../src/cli/io.ts';
import { wrapLine } from '../../src/cli/wrap.ts';
import { run } from '../../src/main.ts';
import { listRulings } from '../../src/tasks/rulings.ts';
import { emptyRepo, write } from './harness.ts';

const ledgerText = [
  '# SDD ledger — plan: docs/plan.md',
  'Task 1: complete (commits aaaaaaa..bbbbbbb, review clean)',
  'Task 2: Ruling: el umbral queda en 30 s — el plan decía 20 y el test tarda 24',
  'Task 2: complete (commits bbbbbbb..ccccccc, review clean)',
  'Final: minor (deferred) nombre de variable poco claro en parse()',
  'Final: Ruling: no se renombra Foo — fuera de alcance',
  '',
].join('\n');

function workspaceWithLedger(text: string | null): string {
  const dir = mkdtempSync(join(tmpdir(), 'sdd-rulings-'));
  mkdirSync(dir, { recursive: true });
  if (text !== null) writeFileSync(join(dir, 'progress.md'), text);
  return dir;
}

describe('sdd ledger rulings', () => {
  it('rulings lists rulings and deferred minors in ledger order', () => {
    expect(listRulings(workspaceWithLedger(ledgerText))).toEqual([
      'Task 2: Ruling: el umbral queda en 30 s — el plan decía 20 y el test tarda 24',
      'Final: minor (deferred) nombre de variable poco claro en parse()',
      'Final: Ruling: no se renombra Foo — fuera de alcance',
    ]);
  });

  it('rulings skips table rows of the pre-flight scan', () => {
    const text = [
      '| Task 1 · Task 2 | `parse()` | Ruling: se usa la firma de la Task 1 |',
      'Task 2: Ruling: el umbral queda en 30 s — el plan decía 20 y el test tarda 24',
      '',
    ].join('\n');
    expect(listRulings(workspaceWithLedger(text))).toEqual(['Task 2: Ruling: el umbral queda en 30 s — el plan decía 20 y el test tarda 24']);
  });

  it('wrapLine splits a long ruling at 120 columns with a two-space continuation', () => {
    const long = `Task 3: Ruling: ${'se queda la regla vieja porque el plan no la nombra '.repeat(6).trim()}`;
    const lines = wrapLine(long);
    expect(lines.length).toBeGreaterThan(1);
    expect(lines.filter((line) => line.length > 120)).toEqual([]);
    expect(lines.slice(1).every((line) => /^ {2}\S/.test(line))).toBe(true);
    expect(lines.map((line) => line.trim()).join(' ')).toBe(long);
    expect(wrapLine('Task 1: Ruling: corta')).toEqual(['Task 1: Ruling: corta']);
  });

  it('wrapLine keeps the indent, drops double spaces and never opens a continuation with a Markdown marker', () => {
    expect(wrapLine('  aaa  bbb ccc', 9)).toEqual(['  aaa bbb', '  ccc']);
    expect(wrapLine('aaa bbb - ccc', 7)).toEqual(['aaa', '  bbb -', '  ccc']);
  });

  it('rulings without ledger', () => {
    expect(listRulings(workspaceWithLedger(null))).toEqual([]);
  });
});

// La orden resuelve el repo desde process.cwd(), como hace `-C` en las órdenes que lo aceptan.
async function sddIn(dir: string, args: string[]): Promise<{ code: number; out: string[]; err: string[] }> {
  const previous = process.cwd();
  process.chdir(dir);
  try {
    const io = memoryIo();
    const code = await run(args, io);
    return { code, out: io.stdout, err: io.stderr };
  } finally {
    process.chdir(previous);
  }
}

describe('sdd ledger rulings: the plan workspace', () => {
  it('fails and names the plan when the file has no workspace', async () => {
    const repo = emptyRepo();
    write(join(repo, '.temp', 'sdd', 'plan', 'progress.md'), ledgerText);
    const result = await sddIn(repo, ['ledger', 'rulings', '.temp/sdd/plan/progress.md']);
    expect(result.code).toBe(1);
    expect(result.out).toEqual([]);
    expect(result.err.join('\n')).toContain('no hay workspace para el plan .temp/sdd/plan/progress.md');
  });

  it('says Sin rulings for the plan of a workspace without rulings', async () => {
    const repo = emptyRepo();
    write(join(repo, 'docs', 'plan.md'), '# Plan\n\n## Task 1: x\n');
    expect((await sddIn(repo, ['workspace', 'docs/plan.md'])).code).toBe(0);
    const result = await sddIn(repo, ['ledger', 'rulings', 'docs/plan.md']);
    expect(result).toEqual({ code: 0, out: ['Sin rulings'], err: [] });
  });
});

const RULING_PLAN = 'docs/changes/x/plan.md';
const RULING_SPEC = 'docs/changes/x/spec.md';
const LEDGER = '.temp/sdd/plan/progress.md';
const LEDGER_HEADER = `# SDD ledger — plan: ${RULING_PLAN}\n`;
const DECISIONS_AND_SCOPE = [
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
const FIELD_RULING = 'las A/B de a9 y wn3 se dejan al campo — validación en campo — dos escenarios sin medir';
const CLOSING_WRITE = "Sin anotar. Si no cambia ninguna de las líneas de arriba y no es otra parada de «Rulings, not stalls», anótalo: node '";
const CLOSING_DEVIATION =
  'Si cambia alguna de estas líneas, es un desvío de la spec aprobada, salvo lo que «Deviations and rulings» de sdd-implement deja salir con un ruling: para y pregúntalo.';

async function repoWithPlan(spec: string | null, plan = RULING_PLAN): Promise<string> {
  const repo = emptyRepo();
  write(join(repo, RULING_PLAN), '# Plan\n\n## Task 1: x\n');
  if (spec !== null) write(join(repo, RULING_SPEC), spec);
  expect((await sddIn(repo, ['workspace', plan])).code).toBe(0);
  write(join(repo, LEDGER), LEDGER_HEADER);
  return repo;
}

function ledgerOf(repo: string): string | null {
  const path = join(repo, LEDGER);
  return existsSync(path) ? readFileSync(path, 'utf8') : null;
}

const ruling = (repo: string, ...args: string[]) => sddIn(repo, ['ledger', 'ruling', ...args]);
const closingWrite = (out: string[]): string => out.find((line) => line.startsWith(CLOSING_WRITE)) ?? '';

describe('sdd ledger ruling', () => {
  it('preview prints decisions, scope, the line and the two closing lines without writing', async () => {
    const repo = await repoWithPlan(DECISIONS_AND_SCOPE);
    const before = ledgerOf(repo);
    const result = await ruling(repo, RULING_PLAN, '--task', '4', FIELD_RULING);
    expect(result.code).toBe(0);
    const expected = ['- El umbral es la suma de las secciones que pagan — «sí»', '- Entra: las A/B de a9 y wn3', `Task 4: Ruling: ${FIELD_RULING}`, CLOSING_DEVIATION, CLOSING_WRITE];
    const order = expected.map((text) => result.out.findIndex((line) => line.startsWith(text)));
    expect(order.every((index) => index >= 0)).toBe(true);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
    expect(result.out.at(-1)).toBe(closingWrite(result.out));
    expect(closingWrite(result.out).endsWith(`sdd.js' ledger ruling '${RULING_PLAN}' --task 4 --write '${FIELD_RULING}'`)).toBe(true);
    expect(ledgerOf(repo)).toBe(before);
  });

  it('preview without --task has no --task in the closing line', async () => {
    const repo = await repoWithPlan(DECISIONS_AND_SCOPE);
    const result = await ruling(repo, RULING_PLAN, 'se usa la firma de la Task 1 — x — y');
    expect(result.out).toContain('Ruling: se usa la firma de la Task 1 — x — y');
    expect(closingWrite(result.out)).not.toContain('--task');
    expect(closingWrite(result.out).endsWith(" --write 'se usa la firma de la Task 1 — x — y'")).toBe(true);
  });

  it('an apostrophe becomes ʼ in the line, in the closing command and in the ledger', async () => {
    const repo = await repoWithPlan(DECISIONS_AND_SCOPE);
    const preview = await ruling(repo, RULING_PLAN, "l'umbral — x — y");
    expect(preview.out).toContain('Ruling: lʼumbral — x — y');
    expect(closingWrite(preview.out).endsWith("--write 'lʼumbral — x — y'")).toBe(true);
    await ruling(repo, RULING_PLAN, '--write', "l'umbral — x — y");
    expect(ledgerOf(repo)).toBe(`${LEDGER_HEADER}Ruling: lʼumbral — x — y\n`);
  });

  for (const [shell, args] of [['bash', ['-c']], ['pwsh', ['-NoProfile', '-Command']]] as const) {
    it.runIf(spawnSync(shell, ['--version']).status === 0)(`the closing command pasted in ${shell} writes the same text`, async () => {
      const repo = await repoWithPlan(DECISIONS_AND_SCOPE);
      const text = `usa \`git show\` y $HOME, C:\\tmp\\x y "rápido", l'umbral; echo ‘a’ ‚b‛ — por qué — coste`;
      const closing = closingWrite((await ruling(repo, RULING_PLAN, '--task', '4', text)).out);
      const pasted = spawnSync(shell, [...args, closing.slice(closing.indexOf('node '))], { cwd: repo, encoding: 'utf8' });
      expect(pasted.stderr).toBe('');
      expect(ledgerOf(repo)).toBe(`${LEDGER_HEADER}Task 4: Ruling: ${text.replace(/['‘’‚‛]/g, 'ʼ')}\n`);
    }, 30_000);
  }

  it('spike spec without Scope prints Forma spike', async () => {
    const repo = await repoWithPlan('### Decisiones tomadas con el dev-lead\n\n- d\n\n## Forma spike\n\n- **Pregunta**: x\n\n## Enmiendas\n');
    const result = await ruling(repo, RULING_PLAN, 'r — x — y');
    expect(result.out).toContain('- **Pregunta**: x');
    expect(result.out.join('\n')).not.toContain('la spec no tiene');
  });

  it('preview reads the plan itself when it is the spec', async () => {
    const repo = await repoWithPlan(DECISIONS_AND_SCOPE, RULING_SPEC);
    const result = await ruling(repo, RULING_SPEC, 'r — x — y');
    expect(result.code).toBe(0);
    expect(result.out).toContain('- Entra: las A/B de a9 y wn3');
    expect(result.out).toContain('- El umbral es la suma de las secciones que pagan — «sí»');
  });

  it('plan without spec.md says so before the line', async () => {
    const repo = await repoWithPlan(null);
    const result = await ruling(repo, RULING_PLAN, 'r — x — y');
    const notice = result.out.indexOf('sin spec.md junto al plan: no hay decisiones ni Scope que contrastar');
    expect(notice).toBeGreaterThanOrEqual(0);
    expect(notice).toBeLessThan(result.out.indexOf('Ruling: r — x — y'));
  });

  it('a missing section is said with one line', async () => {
    const repo = await repoWithPlan('## Scope\n\n- Entra: x\n');
    expect((await ruling(repo, RULING_PLAN, 'r — x — y')).out).toContain('la spec no tiene «Decisiones tomadas con el dev-lead»');
    write(join(repo, RULING_SPEC), '### Decisiones tomadas con el dev-lead\n\n- d\n');
    expect((await ruling(repo, RULING_PLAN, 'r — x — y')).out).toContain('la spec no tiene «Scope»');
  });

  it('a heading inside a code fence does not count', async () => {
    const repo = await repoWithPlan('### Decisiones tomadas con el dev-lead\n\n- d\n\n## Approach\n\n```markdown\n## Scope\n\n- Entra: ejemplo\n```\n');
    const result = await ruling(repo, RULING_PLAN, 'r — x — y');
    expect(result.out).toContain('la spec no tiene «Scope»');
    expect(result.out).not.toContain('- Entra: ejemplo');
  });

  it('a code block inside a section is printed as written', async () => {
    const block = ['```text', '## Scope de ejemplo', 'sdd ledger ruling', '```'];
    const repo = await repoWithPlan(`### Decisiones tomadas con el dev-lead\n\n- d\n\n## Scope\n\n- Entra: x\n\n${block.join('\n')}\n\n- y\n`);
    const { out } = await ruling(repo, RULING_PLAN, 'r — x — y');
    expect(out.slice(out.indexOf('- Entra: x'), out.indexOf('- y') + 1)).toEqual(['- Entra: x', '', ...block, '', '- y']);
  });

  it('--write appends the line and says where', async () => {
    const repo = await repoWithPlan(DECISIONS_AND_SCOPE);
    const text = 'el umbral queda en 30 s — el test tarda 24 — una task lenta';
    const result = await ruling(repo, RULING_PLAN, '--task', '4', '--write', text);
    expect(result.code).toBe(0);
    expect(ledgerOf(repo)?.endsWith(`Task 4: Ruling: ${text}\n`)).toBe(true);
    expect(result.out).toHaveLength(1);
    expect(result.out[0].startsWith('anotado en ')).toBe(true);
    expect(result.out[0].endsWith(`progress.md: Task 4: Ruling: ${text}`)).toBe(true);
    expect((await sddIn(repo, ['ledger', 'rulings', RULING_PLAN])).out).toContain(`Task 4: Ruling: ${text}`);
  });

  it('--write on a ledger without a trailing newline starts its own line', async () => {
    const repo = await repoWithPlan(DECISIONS_AND_SCOPE);
    write(join(repo, LEDGER), `${LEDGER_HEADER}Task 1: complete (x)`);
    await ruling(repo, RULING_PLAN, '--write', 'r — x — y');
    expect(ledgerOf(repo)).toBe(`${LEDGER_HEADER}Task 1: complete (x)\nRuling: r — x — y\n`);
    expect((await sddIn(repo, ['ledger', 'rulings', RULING_PLAN])).out).toEqual(['Ruling: r — x — y']);
  });

  it('--write without a ledger exits 1 and creates none', async () => {
    const repo = await repoWithPlan(DECISIONS_AND_SCOPE);
    rmSync(join(repo, LEDGER));
    const result = await ruling(repo, RULING_PLAN, '--write', 'r — x — y');
    expect(result.code).toBe(1);
    expect(result.out).toEqual([]);
    expect(result.err.join('\n')).toContain(`no hay ledger en ${join(repo, LEDGER)}: créalo con la primera línea «# SDD ledger — plan: ${join(repo, RULING_PLAN)}»`);
    expect(ledgerOf(repo)).toBeNull();
  });

  it('without workspace exits 1 with the rulings message', async () => {
    const repo = emptyRepo();
    write(join(repo, RULING_PLAN), '# Plan\n\n## Task 1: x\n');
    for (const flags of [[], ['--write']]) {
      const result = await ruling(repo, RULING_PLAN, ...flags, 'r — x — y');
      expect(result.code).toBe(1);
      expect(result.out).toEqual([]);
      expect(result.err.join('\n')).toContain(`no hay workspace para el plan ${RULING_PLAN}: pasa el plan.md con el que se abrió el workspace`);
    }
    expect(existsSync(join(repo, '.temp'))).toBe(false);
  });

  it('text with a line break exits 2 and writes nothing', async () => {
    const repo = await repoWithPlan(DECISIONS_AND_SCOPE);
    const before = ledgerOf(repo);
    for (const text of ['a\nb', 'a\rb', '']) {
      for (const flags of [[], ['--write']]) {
        const result = await ruling(repo, RULING_PLAN, ...flags, text);
        expect(result.code).toBe(2);
        expect(result.err.join('\n')).toContain('el texto del ruling va en una sola línea y no puede estar vacío');
      }
    }
    expect(ledgerOf(repo)).toBe(before);
  });

  it('invalid --task exits 2 and writes nothing', async () => {
    const repo = await repoWithPlan(DECISIONS_AND_SCOPE);
    for (const flags of [[], ['--write']]) {
      const result = await ruling(repo, RULING_PLAN, ...flags, '--task', 'x!', 'r — x — y');
      expect(result.code).toBe(2);
      expect(result.err.join('\n')).toContain('--task no es un id de task: x!');
    }
    expect(ledgerOf(repo)).toBe(LEDGER_HEADER);
  });

  it('a text starting with a dash goes after --', async () => {
    const repo = await repoWithPlan(DECISIONS_AND_SCOPE);
    expect(closingWrite((await ruling(repo, RULING_PLAN, '--', '-q no se usa — x — y')).out).endsWith(" --write -- '-q no se usa — x — y'")).toBe(true);
    const result = await ruling(repo, RULING_PLAN, '--write', '--', '-q no se usa — x — y');
    expect(result.code).toBe(0);
    expect(ledgerOf(repo)?.endsWith('Ruling: -q no se usa — x — y\n')).toBe(true);
  });
});
