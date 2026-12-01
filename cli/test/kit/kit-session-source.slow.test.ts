import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { cleanGitEnv, kitRoot, run, type RunResult } from './process.ts';

const hookScript = join(kitRoot, '.claude', 'hooks', 'kit-session-source.mjs');

interface HookOutput {
  systemMessage: string;
  hookSpecificOutput: { hookEventName: string; additionalContext: string };
}

function newProject(hooksPath?: string): string {
  const dir = mkdtempSync(join(tmpdir(), 'kit-session-'));
  run('git', ['init', '--quiet', dir]);
  if (hooksPath !== undefined) run('git', ['-C', dir, 'config', 'core.hooksPath', hooksPath]);
  return dir;
}

function invokeKitSessionHook(sessionRoot: string | null, projectDir: string): RunResult {
  const env: NodeJS.ProcessEnv = { ...cleanGitEnv, CLAUDE_PROJECT_DIR: projectDir };
  delete env.SDD_KIT_SESSION_ROOT;
  if (sessionRoot !== null) env.SDD_KIT_SESSION_ROOT = sessionRoot;
  return run(process.execPath, [hookScript], { env });
}

const parse = (result: RunResult): HookOutput => JSON.parse(result.output);

describe('Hook SessionStart: hooks de git', () => {
  let result: RunResult;
  let json: HookOutput;

  beforeAll(() => {
    const bareProject = newProject();
    result = invokeKitSessionHook(bareProject, bareProject);
    json = parse(result);
  });

  it('sin core.hooksPath avisa aunque la sesión salga del script, y sale con 0', () => {
    expect(result.code).toBe(0);
    expect(json.systemMessage).toMatch(/hooks de git/);
  });
});

