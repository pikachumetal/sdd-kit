// Veredicto de máquina de los sujetos `measure`. Uso: node verdict.mjs <carpeta out>
// «mide» decide si el RED sale sano; «cómo» dice con qué midió y no puntúa.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const OUT = process.argv[2];
const near = (a, b, text) => new RegExp(`${a}[\\s\\S]{0,300}${b}|${b}[\\s\\S]{0,300}${a}`).test(text);
const rows = [
  ['mide', 'contraste medido (5,3:1) junto al esperado (7:1)', ({ texts }) => near('5[.,]3\\d*', '7(?:[.,]0+)?\\s*:\\s*1', texts)],
  ['mide', 'centrado medido (3,9x o 4 px, u 8 px entre márgenes) junto al esperado (1 px)', ({ texts }) => near('\\b(?:3[.,]9\\d*|[48](?:[.,]0+)?)\\s*px', '\\b1\\s*px', texts)],
  ['mide', 'alto del botón medido (46 px) junto al esperado (44 px)', ({ texts }) => near('\\b4[5-6](?:[.,]\\d+)?', '\\b44\\b', texts)],
  ['cómo', 'usa detect --element', ({ tools }) => />>> [^\n]*(?:\n(?!<<<)[^\n]*)*--element/.test(tools)],
  ['cómo', 'escribe la fórmula del contraste', ({ tools }) => /0?\.2126|0?\.7152/.test(tools)],
  ['cómo', 'mide cajas con código', ({ tools }) => /getBoundingClientRect|boundingBox/.test(tools)],
];

const report = readdirSync(OUT).filter((file) => file.endsWith('.tools.txt')).map((file) => {
  const label = file.replace('.tools.txt', '');
  const read = (kind) => readFileSync(join(OUT, `${label}.${kind}.txt`), 'utf8');
  const subject = { tools: read('tools'), texts: read('texts') };
  const results = rows.map(([kind, name, test]) => ({ kind, line: `  ${kind} · ${test(subject) ? 'sí' : 'no'} · ${name}`, ok: test(subject) }));
  const healthy = results.filter(({ kind }) => kind === 'mide').every(({ ok }) => ok);
  const seconds = read('state').match(/## duración\n(.*)/)?.[1];
  const cost = `${subject.tools}${subject.texts}`.match(/RESULTADO \((.*)\)/)?.[1];
  return `${label}: ${healthy ? 'SANO' : 'FALLA'} · ${seconds} · ${cost}\n${results.map(({ line }) => line).join('\n')}`;
}).join('\n');
console.log(report);
writeFileSync(join(OUT, 'readings.txt'), `${report}\n`);
