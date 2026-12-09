import { spawn } from 'node:child_process';
import { chmodSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { delimiter, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { memoryIo } from '../../src/cli/io.ts';
import { run } from '../../src/main.ts';
import { parseStream, runReviewSession } from '../../src/review/session.ts';
import { emptyRepo, write } from '../tasks/harness.ts';

const FAKE = fileURLToPath(new URL('./fake-claude.mjs', import.meta.url));
const PLUGIN_ROOT = resolve(fileURLToPath(new URL('../../..', import.meta.url))).replaceAll('\\', '/');
const FOLDER = '.docs/sdd/changes/20261209-000000-feature-0404-sesion';
const MODEL = 'claude-opus-5-5';
const startDir = process.cwd();
const savedEnv = { ...process.env };

interface Logged {
  args: string[];
  cwd: string;
  session: string | null;
  pid: number;
}

function project(lite = false): string {
  const root = emptyRepo();
  write(join(root, FOLDER, 'spec.md'), '# Spec\n');
  if (!lite) write(join(root, FOLDER, 'plan.md'), '# Plan\n');
  write(join(root, FOLDER, 'tasks.md'), '# Tasks\n');
  process.chdir(root);
  process.env.FAKE_CLAUDE_LOG = join(root, '..', 'fake-claude.json');
  process.env.FAKE_CLAUDE_TASKS = join(root, FOLDER, 'tasks.md');
  return root;
}

function logged(): Logged {
  return JSON.parse(readFileSync(process.env.FAKE_CLAUDE_LOG as string, 'utf8')) as Logged;
}

async function session(plan = join(FOLDER, 'plan.md'), model = MODEL, timeoutMs = 60_000) {
  const io = memoryIo();
  const code = await runReviewSession({ plan, model }, io, { claude: [process.execPath, FAKE], timeoutMs });
  return { code, out: io.stdout.join('\n'), err: io.stderr.join('\n') };
}

function alive(pid: number): boolean {
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
}

beforeEach(() => {
  delete process.env.SDD_REVIEW_SESSION;
  process.env.FAKE_CLAUDE_MODE = 'clean';
});

afterEach(() => {
  process.chdir(startDir);
  for (const key of Object.keys(process.env)) if (!(key in savedEnv)) delete process.env[key];
  Object.assign(process.env, savedEnv);
});

describe('sdd review session', () => {
  it('launches claude with the fixed flags', async () => {
    const root = project();
    expect((await session()).code).toBe(0);
    const { args, cwd, session: variable } = logged();
    expect(args[0]).toBe('-p');
    expect(args.slice(2)).toEqual([
      '--model', MODEL,
      '--effort', 'high',
      '--permission-mode', 'acceptEdits',
      '--allowedTools', 'Bash', 'Agent', 'Skill', 'Read', 'Edit', 'Write', 'Glob', 'Grep',
      '--disallowedTools', 'PowerShell',
      '--plugin-dir', PLUGIN_ROOT,
      '--add-dir', PLUGIN_ROOT,
      '--settings', '{"enabledPlugins":{"sdd-kit@sdd-kit":false}}',
      '--max-budget-usd', '25',
      '--output-format', 'stream-json',
      '--verbose',
    ]);
    expect(PLUGIN_ROOT).not.toContain('\\');
    expect(resolve(cwd)).toBe(resolve(root));
    expect(variable).toBe('0404');
  });

  it('passes the model id verbatim, context suffix included', async () => {
    project();
    await session(join(FOLDER, 'plan.md'), 'claude-opus-5-5[1m]');
    const { args } = logged();
    expect(args[args.indexOf('--model') + 1]).toBe('claude-opus-5-5[1m]');
  });

  it('resolves plan paths against the worktree root', async () => {
    const root = project();
    mkdirSync(join(root, 'sub'));
    process.chdir(join(root, 'sub'));
    expect((await session(join('..', FOLDER, 'plan.md'))).code).toBe(0);
    const { args, cwd } = logged();
    expect(resolve(cwd)).toBe(resolve(root));
    expect(args[1]).toContain(join(root, FOLDER, 'spec.md'));
    expect(args[1]).toContain(join(root, FOLDER, 'plan.md'));
    expect(args[1]).toMatch(/Ledger: [^ ]*progress\.md/);
  });

  it('resolves a root-relative plan path from a subfolder', async () => {
    const root = project();
    mkdirSync(join(root, 'sub'));
    process.chdir(join(root, 'sub'));
    expect((await session(join(FOLDER, 'plan.md'))).code).toBe(0);
    expect(logged().args[1]).toContain(join(root, FOLDER, 'plan.md'));
  });

  it('the brief names the tasks.md of the change', async () => {
    const root = project();
    await session();
    expect(logged().args[1]).toContain(`Tasks: ${join(root, FOLDER, 'tasks.md')} `);
  });

  it('without tasks.md the session creates it with its line and exits 0', async () => {
    const root = project(true);
    rmSync(join(root, FOLDER, 'tasks.md'));
    expect((await session(join(FOLDER, 'spec.md'))).code).toBe(0);
    expect(logged().args[1]).toContain('creating it if missing');
  });

  it('brief names no plan in lite', async () => {
    project(true);
    expect((await session(join(FOLDER, 'spec.md'))).code).toBe(0);
    expect(logged().args[1]).not.toContain('plan.md');
  });

  it('prints the report and the measures', async () => {
    const root = project();
    const { code, out } = await session();
    expect(code).toBe(0);
    expect(out).toContain('INFORME');
    expect(out).toContain('arranque: 73 k');
    expect(out).toContain('coste de la sesión: 4.20 $');
    expect(existsSync(join(root, '.temp', 'sdd', 'plan', 'review-session.jsonl'))).toBe(true);
  });

  it('skips non-JSON lines in the stream', () => {
    const stream = [
      'aviso que no es JSON',
      JSON.stringify({ type: 'assistant', parent_tool_use_id: null, message: { usage: { input_tokens: 1, cache_creation_input_tokens: 2, cache_read_input_tokens: 3 }, content: [] } }),
      '{roto',
      JSON.stringify({ type: 'result', is_error: false, result: 'R', total_cost_usd: 1.5 }),
    ].join('\n');
    expect(parseStream(stream)).toMatchObject({ report: 'R', isError: false, startTokens: 6, costUsd: 1.5 });
  });

  it('prints one line per tool use, subagents included', async () => {
    project();
    const { out } = await session();
    const lines = out.split('\n');
    expect(lines.filter((line) => line.includes('Agent'))).toHaveLength(1);
    expect(lines.filter((line) => line.includes('Read'))).toHaveLength(1);
  });

  it('exits 1 without a new Revisión final line', async () => {
    project();
    process.env.FAKE_CLAUDE_MODE = 'no-line';
    const { code, err } = await session();
    expect(code).toBe(1);
    expect(err).toContain('sdd review session: tasks.md no ganó una línea «Revisión final:»');
  });

  it('exits 1 on an error result', async () => {
    project();
    process.env.FAKE_CLAUDE_MODE = 'error';
    const { code, err } = await session();
    expect(code).toBe(1);
    expect(err).toContain('sdd review session: el informe de la sesión trae is_error');
  });

  it('says why when claude exits with an error code', async () => {
    project();
    process.env.FAKE_CLAUDE_MODE = 'exit-2';
    const { code, err } = await session();
    expect(code).toBe(1);
    expect(err).toContain('sdd review session: claude salió con 2');
  });

  it('the brief is a single line', async () => {
    project();
    await session();
    expect(logged().args[1]).not.toContain('\n');
  });

  it('forwards the claude stderr to the error output', async () => {
    project();
    process.env.FAKE_CLAUDE_MODE = 'error';
    expect((await session()).err).toContain('fallo de claude en stderr');
  });

  it('reports a claude that cannot be launched and returns at once', async () => {
    const root = project();
    const started = Date.now();
    const io = memoryIo();
    const code = await runReviewSession({ plan: join(FOLDER, 'plan.md'), model: MODEL }, io, { claude: [join(dirname(root), 'no-such-binary')], timeoutMs: 60_000 });
    expect(code).toBe(1);
    expect(io.stderr.join('\n')).toContain('sdd review session: no puedo lanzar claude:');
    expect(Date.now() - started).toBeLessThan(5000);
  });

  it('exits 3 inside a review session', async () => {
    project();
    process.env.SDD_REVIEW_SESSION = '0123';
    const io = memoryIo();
    expect(await run(['review', 'session', '--plan', join(FOLDER, 'plan.md'), '--model', MODEL], io)).toBe(3);
    expect(io.stdout.join('\n')).toContain('ya estás en la sesión de revisión de la 0123: haz aquí los pasos 1 a 3');
    expect(existsSync(process.env.FAKE_CLAUDE_LOG as string)).toBe(false);
  });

  it('exits 3 with the variable set but empty', async () => {
    project();
    process.env.SDD_REVIEW_SESSION = '';
    expect((await session()).code).toBe(3);
    expect(existsSync(process.env.FAKE_CLAUDE_LOG as string)).toBe(false);
  });

  it('exits 1 without claude in the PATH', async () => {
    const root = project();
    const empty = join(dirname(root), 'empty-bin');
    mkdirSync(empty);
    const pathKey = Object.keys(process.env).find((key) => key.toUpperCase() === 'PATH') ?? 'PATH';
    process.env[pathKey] = empty;
    const io = memoryIo();
    expect(await run(['review', 'session', '--plan', join(FOLDER, 'plan.md'), '--model', MODEL], io)).toBe(1);
    expect([...io.stdout, ...io.stderr].join('\n')).toContain('sdd review session: no encuentro claude en el PATH');
  });

  it('kills the session after the time limit', async () => {
    project();
    process.env.FAKE_CLAUDE_MODE = 'silent';
    const { code, out, err } = await session(join(FOLDER, 'plan.md'), MODEL, 3000);
    expect(code).toBe(1);
    expect(`${out}\n${err}`).toContain('la sesión de revisión pasó de 120 min');
    expect(alive(logged().pid)).toBe(false);
  });

  it.skipIf(process.platform === 'win32')('stops the session when the verb gets SIGTERM', async () => {
    const root = project();
    const bin = join(dirname(root), 'fake-bin');
    mkdirSync(bin);
    writeFileSync(join(bin, 'claude'), `#!/bin/sh\nexec "${process.execPath}" "${FAKE}" "$@"\n`);
    chmodSync(join(bin, 'claude'), 0o755);
    const sdd = fileURLToPath(new URL('../../bin/sdd.js', import.meta.url));
    const env = { ...process.env, FAKE_CLAUDE_MODE: 'silent', PATH: [bin, process.env.PATH].join(delimiter) };
    const verb = spawn(process.execPath, [sdd, 'review', 'session', '--plan', join(FOLDER, 'plan.md'), '--model', MODEL], { cwd: root, env, stdio: 'ignore' });
    while (!existsSync(process.env.FAKE_CLAUDE_LOG as string)) await new Promise((wake) => setTimeout(wake, 50));
    verb.kill('SIGTERM');
    await new Promise((done) => verb.on('close', done));
    await new Promise((wake) => setTimeout(wake, 200));
    expect(alive(logged().pid)).toBe(false);
  });
});
