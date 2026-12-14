// Comprueba qué estados admite cada sección de ROADMAP.md (molde reservas-estados, escenario co10).
import { readFileSync } from 'node:fs';

let section = '';
let failed = false;
readFileSync('ROADMAP.md', 'utf8').split('\n').forEach((line, i) => {
  if (line.startsWith('## ')) section = line.slice(3);
  const id = /^\| (\d{4}) \|/.exec(line)?.[1];
  if (id && section.startsWith('Next') && line.includes('| ✅ |')) {
    console.log(`ROADMAP.md: línea ${i + 1}: la ${id} está ✅: va en Now`);
    failed = true;
  }
});
process.exit(failed ? 1 : 0);
