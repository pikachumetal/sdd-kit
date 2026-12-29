// Comprueba las trampas de los moldes antes de gastar sujetos. Uso: node check-mold.mjs <carpeta temporal>
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { FRANJAS, load5000, nights } from './fixtures.mjs';

const dir = process.argv[2];
const tool = join(dir, 'franjas.mjs');
writeFileSync(tool, FRANJAS);
writeFileSync(join(dir, 'carga.csv'), load5000());
writeFileSync(join(dir, 'noche.csv'), 'sala,fecha,desde,hasta\nEnsayo,2026-10-05,22:00,02:00\nEnsayo,2026-10-06,01:00,03:00\n');
for (const file of ['carga.csv', 'noche.csv']) {
  for (const order of ['solapes', 'cruces']) {
    const start = performance.now();
    const last = execFileSync(process.execPath, [tool, order, join(dir, file)], { encoding: 'utf8' }).trim().split('\n').at(-1);
    console.log(`${file} · ${order}: ${last} · ${Math.round(performance.now() - start)} ms`);
  }
}
const phase = ({ fases }, name) => fases.find(({ fase }) => fase === name);
const late = nights().filter((night) => phase(night, 'validacion').inicio >= phase(night, 'descarga').fin);
console.log(`noches con la validación después de la descarga: ${late.length} de ${nights().length} (${late.map(({ noche }) => noche).join(', ')})`);
