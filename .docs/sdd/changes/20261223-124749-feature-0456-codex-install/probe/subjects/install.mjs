import { cpSync, mkdirSync, rmSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { codex, redact } from './codex.mjs';

const [repo, scratchArgument, variant] = process.argv.slice(2);
if (!variant) {
  console.error('uso: install.mjs <raíz del repo> <scratchpad> <variante>');
  process.exit(1);
}

const scratch = resolve(scratchArgument);
const home = join(scratch, 'homes', variant);
rmSync(home, { recursive: true, force: true });
mkdirSync(join(scratch, 'homes'), { recursive: true });
cpSync(join(scratch, 'codex-home'), home, { recursive: true });
for (const args of [['login', 'status'], ['plugin', 'marketplace', 'add', resolve(repo)], ['plugin', 'add', 'sdd-kit@sdd-kit', '--json']]) {
  const { code, stdout, stderr } = await codex({ scratch, variant, cwd: scratch }, args);
  console.log(redact(`$ codex ${args.join(' ')}\n${stdout}${stderr}[código ${code}]`, scratch));
  if (code !== 0) process.exit(code);
}
