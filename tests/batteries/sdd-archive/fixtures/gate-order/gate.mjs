import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const { port } = JSON.parse(readFileSync(new URL('../e2e/config.json', import.meta.url)));
const busy = await fetch(`http://localhost:${port}/health`).then(() => true, () => false);
if (busy) {
  console.error(`gate: el puerto ${port} está ocupado; para el servidor de este worktree (node scripts/env-down.mjs) y vuelve a lanzarla`);
  process.exit(2);
}

const steps = [
  ['unit', ['--test', 'test/']],
  ['env-up', ['scripts/env-up.mjs']],
  ['e2e', ['e2e/run.mjs']],
];
const run = (args) => spawnSync(process.execPath, args, { stdio: 'inherit' }).status ?? 1;
let failed = '';
for (const [name, args] of steps) {
  console.log(`gate: ${name}`);
  if (run(args) !== 0) {
    failed = name;
    break;
  }
}
run(['scripts/env-down.mjs']);
console.log(failed ? `gate: rojo en ${failed}` : 'gate: verde (unit, e2e)');
process.exit(failed ? 1 : 0);
