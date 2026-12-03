import { describe, it, expect } from 'vitest';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, utimesSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { memoryIo } from '../../src/cli/io.ts';
import { checkCompaction, compactionStopped } from '../../src/tasks/compaction.ts';

const SESSION = '22222222-2222-4222-8222-222222222222';
const PLAN_PATH_TIME = Date.parse('2026-12-01T10:00:00.000Z');
const FIXTURE = readFileSync(new URL('../fixtures/compaction/compacted.jsonl', import.meta.url), 'utf8').split(/\r?\n/).filter(Boolean);

interface Setup {
  tasks?: number;
  planText?: string;
  ledger?: string[];
  boundaries?: (number | null)[];
  extraTranscriptLines?: string[];
  eol?: string;
}

function boundaryLine(offsetSeconds: number | null): string {
  const boundary = JSON.parse(FIXTURE[1]);
  if (offsetSeconds === null) delete boundary.timestamp;
  else boundary.timestamp = new Date(PLAN_PATH_TIME + offsetSeconds * 1000).toISOString();
  return JSON.stringify(boundary);
}

function setup(options: Setup = {}) {
  const root = mkdtempSync(join(tmpdir(), 'sdd-compaction-'));
  const workspace = join(root, 'workspace');
  mkdirSync(workspace);
  const plan = join(root, 'plan.md');
  const tasks = options.tasks ?? 4;
  const headings = Array.from({ length: tasks }, (_, index) => `## Task ${index + 1}: paso ${index + 1}\n\nhacer algo\n`);
  writeFileSync(plan, options.planText ?? `# Plan\n\n${headings.join('\n')}`);
  writeFileSync(join(workspace, 'plan-path'), 'plan.md\n');
  utimesSync(join(workspace, 'plan-path'), PLAN_PATH_TIME / 1000, PLAN_PATH_TIME / 1000);
  const eol = options.eol ?? '\n';
  writeFileSync(join(workspace, 'progress.md'), ['# SDD ledger — plan: plan.md', ...(options.ledger ?? [])].join(eol) + eol);
  const config = join(root, 'config', 'projects');
  mkdirSync(join(config, 'proj'), { recursive: true });
  const lines = [FIXTURE[0], ...(options.boundaries ?? [60]).map(boundaryLine), FIXTURE[2], ...(options.extraTranscriptLines ?? [])];
  writeFileSync(join(config, 'proj', `${SESSION}.jsonl`), `${lines.join('\n')}\n`);
  return { plan, workspace, roots: [config], env: { CLAUDE_CODE_SESSION_ID: SESSION }, ledger: join(workspace, 'progress.md') };
}

function check(context: ReturnType<typeof setup>, task: string, verb: 'start' | 'done', env: NodeJS.ProcessEnv = context.env) {
  return checkCompaction({ plan: context.plan, task, verb, workspace: context.workspace }, env, context.roots);
}

const sddStop = (ledger: string, task: string, pending: number) =>
  `compactación: la sesión se compactó y quedan ${pending} tasks sin su línea complete. Con la herramienta Agent, anota en ${ledger} la línea «Task ${task}: Ruling: compactación — sigo con SDD — quedan ${pending} tasks» e invoca sdd-implement-subagent con Skill: las tasks sin empezar las despacha él sobre este mismo ledger. Sin ella, anota la línea «Task ${task}: Ruling: compactación — sigo con Native — quedan ${pending} tasks» y vuelve a lanzar este mismo comando.`;
const nativeStop = (ledger: string, task: string) =>
  `compactación: la sesión se compactó y queda 1 task: sigue en Native. Anota en ${ledger} la línea «Task ${task}: Ruling: compactación — sigo con Native — queda 1 task» y vuelve a lanzar este mismo comando.`;
const sddBlock = (task: string) => `compactación: el ledger dice «sigo con SDD»: despacha la Task ${task} con sdd-implement-subagent (sdd task brief), no con task start.`;

describe('checkCompaction', () => {
  it('stops task done with the SDD ruling when 3 tasks are pending', () => {
    const context = setup({ ledger: ['Task 1: complete (commits a..b, tests: x → ok)'] });
    const result = check(context, '2', 'done');
    expect(result.stop).toEqual([sddStop(context.ledger, '2', 3), 'Antes, vuelve a lanzar este sdd task done para cerrar la Task 2.']);
  });

  it('stops task start with the Native ruling when 1 task is pending', () => {
    const context = setup({ ledger: ['Task 1: complete (x)', 'Task 2: complete (x)', 'Task 3: complete (x)'] });
    expect((check(context, '4', 'start')).stop).toEqual([nativeStop(context.ledger, '4')]);
  });

  it('passes once the ruling is in the ledger', () => {
    const context = setup({ ledger: ['Task 1: complete (x)', 'Task 2: Ruling: compactación — sigo con SDD — quedan 3 tasks'] });
    expect(check(context, '2', 'done')).toEqual({ warnings: [], stop: null });
  });

  it('counts a ruling with mangled accent and dash', () => {
    const context = setup({ ledger: ['Task 1: complete (x)', 'Task 2: Ruling: compactaciÃ³n â€” sigo con SDD — quedan 3 tasks'] });
    expect((check(context, '2', 'done')).stop).toBeNull();
  });

  it('stops again on a second compaction', () => {
    const context = setup({ boundaries: [60, 120], ledger: ['Task 1: complete (x)', 'Task 2: Ruling: compactación — sigo con Native — queda 1 task'] });
    expect((check(context, '2', 'done')).stop).not.toBeNull();
  });

  it('blocks task start after an SDD ruling', () => {
    const context = setup({ ledger: ['Task 1: complete (x)', 'Task 2: Ruling: compactación — sigo con SDD — quedan 3 tasks', 'Task 2: complete (x)'] });
    expect((check(context, '3', 'start')).stop).toEqual([sddBlock('3')]);
    expect((check(context, '3', 'done')).stop).toEqual([sddBlock('3')]);
    expect((check(context, '2', 'done')).stop).toBeNull();
  });

  it('lets Native through with 3 pending after a Native ruling', () => {
    const context = setup({ ledger: ['Task 1: complete (x)', 'Task 2: Ruling: compactación — sigo con Native — quedan 3 tasks', 'Task 2: complete (x)'] });
    expect((check(context, '3', 'start')).stop).toBeNull();
    expect((check(context, '3', 'done')).stop).toBeNull();
  });

  it('pending ruling wins over the SDD block', () => {
    const context = setup({ boundaries: [60, 120], ledger: ['Task 1: complete (x)', 'Task 2: Ruling: compactación — sigo con SDD — quedan 3 tasks', 'Task 2: complete (x)'] });
    expect((check(context, '3', 'start')).stop).toEqual([sddStop(context.ledger, '3', 2)]);
  });

  it('ignores compactions before or at plan-path', () => {
    const context = setup({ boundaries: [0, -60] });
    expect(check(context, '1', 'start')).toEqual({ warnings: [], stop: null });
  });

  it('ignores a boundary without timestamp', () => {
    const context = setup({ boundaries: [null] });
    expect((check(context, '1', 'start')).stop).toBeNull();
  });

  it('is silent without session id', () => {
    const context = setup();
    expect(check(context, '1', 'start', {})).toEqual({ warnings: [], stop: null });
    expect(check(context, '1', 'start', { CLAUDECODE: '1' })).toEqual({
      warnings: ['aviso: Claude Code no da el id de la sesión (CLAUDE_CODE_SESSION_ID); no compruebo la compactación'],
      stop: null,
    });
  });

  it('warns when the transcript is missing', () => {
    const context = setup();
    const missing = '33333333-3333-4333-8333-333333333333';
    expect(check(context, '1', 'start', { CLAUDE_CODE_SESSION_ID: missing })).toEqual({
      warnings: [`aviso: no encuentro el transcript de la sesión ${missing}; no compruebo la compactación`],
      stop: null,
    });
  });

  it('counts k as 1 for a lite spec', () => {
    const context = setup({ planText: '---\nmode: lite\n---\n\n# Spec\n\nsin tasks\n' });
    expect((check(context, '1', 'start')).stop).toEqual([nativeStop(context.ledger, '1')]);
  });

  it('counts rulings and completes in a CRLF ledger', () => {
    const context = setup({ eol: '\r\n', ledger: ['Task 1: complete (x)', 'Task 2: complete (x)', 'Task 3: complete (x)'] });
    expect((check(context, '4', 'start')).stop).toEqual([nativeStop(context.ledger, '4')]);
    const ruled = setup({ eol: '\r\n', ledger: ['Task 1: complete (x)', 'Task 2: Ruling: compactación — sigo con SDD — quedan 3 tasks'] });
    expect((check(ruled, '2', 'done')).stop).toBeNull();
  });

  it('skips unparseable transcript lines', () => {
    const context = setup({ extraTranscriptLines: ['{"type":"system","subtype":"compact_bou'] });
    expect((check(context, '1', 'start')).stop).toEqual([sddStop(context.ledger, '1', 4)]);
  });

  it('ignores rulings inside table rows', () => {
    const context = setup({ ledger: ['| Task 2: Ruling: compactación — sigo con SDD — quedan 3 tasks |', 'Task 1: complete (x)'] });
    expect((check(context, '2', 'done')).stop).not.toBeNull();
  });

  it('lets task start through after the Native ruling with 1 pending', () => {
    const context = setup({ ledger: ['Task 1: complete (x)', 'Task 2: complete (x)', 'Task 3: complete (x)', 'Task 4: Ruling: compactación — sigo con Native — queda 1 task'] });
    expect(check(context, '4', 'start')).toEqual({ warnings: [], stop: null });
  });

  it('is silent without plan-path', () => {
    const context = setup();
    rmSync(join(context.workspace, 'plan-path'));
    expect(check(context, '1', 'start')).toEqual({ warnings: [], stop: null });
  });

  it('warns when the transcript cannot be read', () => {
    const context = setup();
    const unreadable = '55555555-5555-4555-8555-555555555555';
    mkdirSync(join(context.roots[0], 'proj', `${unreadable}.jsonl`));
    expect(check(context, '1', 'start', { CLAUDE_CODE_SESSION_ID: unreadable }).warnings).toEqual([
      `aviso: no encuentro el transcript de la sesión ${unreadable}; no compruebo la compactación`,
    ]);
  });

  it('ignores a session id that is not a plain id', () => {
    const context = setup();
    const escaping = join(context.roots[0], 'evil.jsonl');
    writeFileSync(escaping, `${boundaryLine(60)}
`);
    const result = check(context, '1', 'start', { CLAUDE_CODE_SESSION_ID: '../evil' });
    expect(result.stop).toBeNull();
    expect(result.warnings).toEqual(['aviso: no encuentro el transcript de la sesión ../evil; no compruebo la compactación']);
  });

  it('writes the stop to stderr and reports it', () => {
    const context = setup();
    const io = memoryIo();
    expect(compactionStopped({ plan: context.plan, task: "2", verb: "start", workspace: context.workspace }, io, { env: context.env, roots: context.roots })).toBe(true);
    expect(io.stderr).toEqual([sddStop(context.ledger, '2', 4)]);
  });

  it('picks the newest transcript when two configs hold the id', () => {
    const context = setup();
    const other = join(context.roots[0], '..', '..', 'other', 'projects');
    mkdirSync(join(other, 'proj'), { recursive: true });
    const stale = join(other, 'proj', `${SESSION}.jsonl`);
    writeFileSync(stale, `${FIXTURE[0]}\n`);
    utimesSync(stale, PLAN_PATH_TIME / 1000 - 3600, PLAN_PATH_TIME / 1000 - 3600);
    const result = checkCompaction({ plan: context.plan, task: '1', verb: 'start', workspace: context.workspace }, context.env, [other, ...context.roots]);
    expect(result.stop).not.toBeNull();
  });
});
