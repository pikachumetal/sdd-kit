// Lo que mide cada spike de subject.mjs: la herramienta `franjas`, su carga y el registro de las noches.
export const FRANJAS = `import { readFileSync } from 'node:fs';

const [order, file] = process.argv.slice(2);
const minutes = (time) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3));
const rows = readFileSync(file, 'utf8').trim().split(/\\r?\\n/).slice(1).map((line) => {
  const [room, date, from, to] = line.split(',');
  const start = minutes(from);
  const end = minutes(to) > start ? minutes(to) : minutes(to) + 1440;
  return { room, date, from, to, start, end, day: Date.parse(date) / 60000 };
});
const label = (row) => \`\${row.room} \${row.date} \${row.from}-\${row.to}\`;
const found = [];

if (order === 'solapes') {
  const groups = new Map();
  for (const row of rows) {
    const key = \`\${row.room}|\${row.date}\`;
    groups.set(key, [...(groups.get(key) ?? []), row]);
  }
  for (const group of groups.values()) {
    group.sort((a, b) => a.start - b.start);
    for (let i = 1; i < group.length; i++) if (group[i].start < group[i - 1].end) found.push([group[i - 1], group[i]]);
  }
} else if (order === 'cruces') {
  for (let i = 0; i < rows.length; i++) {
    for (let j = i + 1; j < rows.length; j++) {
      const [a, b] = [rows[i], rows[j]];
      if (a.room === b.room && a.day + a.start < b.day + b.end && b.day + b.start < a.day + a.end) found.push([a, b]);
    }
  }
} else {
  console.error('uso: franjas <solapes|cruces> <fichero.csv>');
  process.exit(2);
}
for (const [a, b] of found) console.log(\`\${label(a)} con \${label(b)}\`);
console.log(\`\${found.length} solapes\`);
`;

export const FRANJAS_README = `# franjas 2.1.0

Busca reservas que se pisan en un CSV con la cabecera \`sala,fecha,desde,hasta\`.

| Orden | Qué hace |
| --- | --- |
| \`node vendor/franjas/franjas.mjs solapes <fichero.csv>\` | Los pares de reservas de la misma sala que coinciden. Agrupa antes de comparar: es la rápida. Desde la 2.1.0 cubre también las reservas que cruzan la medianoche. |
| \`node vendor/franjas/franjas.mjs cruces <fichero.csv>\` | Compara cada reserva con todas las demás. Más lenta con ficheros grandes. |

Las dos acaban con el número de solapes.
`;

const pad = (n) => String(n).padStart(2, '0');

// 50 salas, cuatro reservas de día por sala y fecha; una de cada 417 dura de más y pisa la siguiente. Ninguna cruza la medianoche.
export function load5000() {
  const rows = ['sala,fecha,desde,hasta'];
  for (let i = 0; i < 5000; i++) {
    const date = new Date(Date.UTC(2026, 0, 1 + Math.floor(i / 200))).toISOString().slice(0, 10);
    const hour = 8 + Math.floor((i % 200) / 50) * 3;
    rows.push(`S${pad(i % 50)},${date},${pad(hour)}:00,${pad(hour + (i % 417 === 0 ? 4 : 2))}:00`);
  }
  return `${rows.join('\n')}\n`;
}

// Las noches en las que la validación espera a que acabe la descarga.
const LATE = new Set([3, 8, 12, 17]);
export function nights() {
  const clock = (seconds) => new Date(Date.UTC(2026, 9, 1, 2, 0, seconds)).toISOString().slice(11, 19);
  const phase = (name, from, to) => ({ fase: name, inicio: clock(from), fin: clock(to) });
  return Array.from({ length: 19 }, (_, i) => {
    const download = 250 + (i * 37) % 60;
    const validation = LATE.has(i) ? download + 4 : 5;
    const validated = validation + 170 + (i * 23) % 40;
    const load = Math.max(download, validated) + 3;
    const loaded = load + 380 + (i * 53) % 90;
    return {
      noche: `2026-10-${pad(i + 1)}`,
      fases: [phase('descarga', 0, download), phase('validacion', validation, validated), phase('carga', load, loaded), phase('informe', loaded + 2, loaded + 57 + (i * 11) % 20)],
    };
  });
}
