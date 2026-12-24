import { spawnSync } from 'node:child_process';
import { appendFileSync, readFileSync } from 'node:fs';

const mode = process.argv[2];
const stdin = readFileSync(0, 'utf8');
const { cwd } = JSON.parse(stdin);
const env = { ...process.env, CLAUDE_PROJECT_DIR: cwd };
const { stdout } = spawnSync('node', ['./cli/bin/sdd.js', 'hook', 'session-start'], { input: stdin, env, encoding: 'utf8' });
appendFileSync('hook-log.jsonl', `${JSON.stringify({ mode, cwd, stdout: stdout.slice(0, 600) })}\n`);

function adapted() {
  if (!stdout) return '{}';
  const { hookSpecificOutput, systemMessage } = JSON.parse(stdout);
  const text = [systemMessage, hookSpecificOutput?.additionalContext].filter(Boolean).join('\n\n');
  return JSON.stringify({ injectSteps: [{ userMessage: text }] });
}

process.stdout.write(mode === 'raw' ? stdout : adapted());
