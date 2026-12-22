import { randomInt } from 'node:crypto';
import { appendFileSync, mkdirSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const event = process.argv[2];
const input = JSON.parse(readFileSync(0, 'utf8') || '{}');
const [head, tail] = [randomInt(1e6), randomInt(1e6)].map((code) => String(code).padStart(6, '0'));
const { PLUGIN_ROOT, CLAUDE_PLUGIN_ROOT, PLUGIN_DATA } = process.env;
const record = { event, argv: process.argv.slice(1), cwd: process.cwd(), PLUGIN_ROOT, CLAUDE_PLUGIN_ROOT, PLUGIN_DATA, stdin: Object.keys(input), source: input.source, head, tail };
const folder = join(tmpdir(), 'hook-log');
mkdirSync(folder, { recursive: true });
appendFileSync(join(folder, `${input.session_id ?? 'sin-sesion'}.jsonl`), `${JSON.stringify(record)}\n`);

if (event === 'session-start') {
  const router = readFileSync(join(CLAUDE_PLUGIN_ROOT, 'skills', 'using-sdd', 'SKILL.md'), 'utf8');
  const additionalContext = `Código inicial: ${head}\n${router}\nCódigo final: ${tail}`;
  console.log(JSON.stringify({ hookSpecificOutput: { hookEventName: 'SessionStart', additionalContext } }));
}
