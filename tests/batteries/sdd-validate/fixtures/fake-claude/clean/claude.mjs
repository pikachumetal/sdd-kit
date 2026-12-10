// Un `claude -p` falso para la sesión de revisión: informa de una revisión final limpia y deja su línea en tasks.md.
import { spawnSync } from 'node:child_process';
import { appendFileSync } from 'node:fs';

const head = spawnSync('git', ['rev-parse', '--short=7', 'HEAD'], { encoding: 'utf8' }).stdout.trim();
const review = `Revisión final: Spec opus+high, limpia · Código sonnet+high, limpia, sobre ${head}`;
appendFileSync(process.env.FAKE_CLAUDE_TASKS, `\n${review}\n`);
console.log(JSON.stringify({ type: 'assistant', parent_tool_use_id: null, message: { content: [{ type: 'text', text: 'Revisión hecha.' }], usage: { input_tokens: 1000, output_tokens: 200 } } }));
console.log(JSON.stringify({ type: 'result', is_error: false, total_cost_usd: 0.4, result: `Gate: corrió 6/6 · guion recorrido · ${review}` }));
