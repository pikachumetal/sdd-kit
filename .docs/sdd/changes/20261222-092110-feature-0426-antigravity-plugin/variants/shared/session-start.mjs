import { randomUUID } from 'node:crypto';
import { appendFileSync, readFileSync } from 'node:fs';

const input = JSON.parse(readFileSync(0, 'utf8') || '{}');
const code = randomUUID().slice(0, 8);
const usingSdd = readFileSync('skills/using-sdd/SKILL.md', 'utf8');
const context = `Código de arranque del kit: ${code}\n\n${usingSdd}`;

const record = { code, cwd: process.cwd(), argv: process.argv.slice(1), pluginRoot: process.env.PLUGIN_ROOT, input };
appendFileSync('hook-log.jsonl', `${JSON.stringify(record)}\n`);

const portable = 'hook_event_name' in input;
console.log(JSON.stringify(portable ? { additional_context: context } : { injectSteps: [{ userMessage: context }] }));
