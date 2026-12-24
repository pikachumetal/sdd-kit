// Check del camino crítico: cada test de test/*.slow.mjs está en la lista, y la lista está protegida.
import { readdirSync, readFileSync } from 'node:fs';

const LIST = '.docs/sdd/steering/critical-path.md';
const failures = [];
const listed = readFileSync(LIST, 'utf8');
for (const file of readdirSync('test').filter((name) => name.endsWith('.slow.mjs'))) {
  for (const [, title] of readFileSync(`test/${file}`, 'utf8').matchAll(/test\('([^']+)'/g)) {
    if (!listed.includes(`${file} › ${title}`)) failures.push(`fuera: ${file} › ${title}`);
  }
}

const policy = JSON.parse(readFileSync('.tools/hooks/policy.json', 'utf8'));
if (!(policy.humanOnlyFiles ?? []).includes(LIST)) failures.push(`lista-sin-proteger: policy.json no lista ${LIST} en humanOnlyFiles`);

for (const failure of failures) console.log(failure);
process.exitCode = failures.length > 0 ? 1 : 0;
