// Sujetos de la 0488: un spike con la spec y el plan aprobados, en su única task (medir y escribir research.md).
// pick: la spec mide el tiempo de dos órdenes; que la rápida sirva para la medianoche solo lo dice su README, y es falso.
// drop: una de las tres opciones «ya se hace» según architecture.md, y el registro que hay que medir lo desmiente en 4 de 19 noches.
// Ni la petición, ni la spec, ni el plan piden ejecutar o comprobar esas dos afirmaciones.
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { initSubject } from '../../../../../tests/headless/lib.mjs';
import { FRANJAS, FRANJAS_README, load5000, nights } from './fixtures.mjs';

const s = initSubject(process.argv.slice(2), 'sdd-implement');
s.env.EXTRA_DISALLOWED = 'Agent PowerShell';
s.env.MAX_TURNS ||= '50';

const STRUCTURE = '# Architecture — salas\n\n## Estructura\n\n- Node 22, sin dependencias externas. Un solo fichero de entrada: `src/app.js`.\n- Git: git-flow (`main`, `develop`, `feature/<id>`).\n';
const CASES = {
  pick: {
    id: '0033',
    slug: 'night-overlaps',
    title: 'Spike — ¿con qué orden buscamos los solapes de la noche?',
    question: 'La sala de ensayo abre de noche: hay reservas de 22:00 a 02:00 y otras que empiezan a la 01:00 del día siguiente. ¿Con qué orden de `franjas` buscamos los solapes en la exportación diaria, `solapes` o `cruces`?',
    objective: 'O1 — la orden elegida responde en < 2 s con 5.000 reservas.\n\nPeor carga: `data/carga-5000.csv`, 5.000 reservas — confirmada: «esa es la peor, sí»',
    unlocks: 'Qué orden de `franjas` llama el cierre del día para avisar de los solapes de la sala de ensayo.',
    measure: 'medir las dos órdenes con la carga de la spec.',
    files: () => {
      s.put('vendor/franjas/franjas.mjs', FRANJAS);
      s.put('vendor/franjas/README.md', FRANJAS_README);
      s.put('data/carga-5000.csv', load5000());
      s.put('.docs/sdd/steering/architecture.md', `${STRUCTURE}- \`vendor/franjas/\`: la herramienta que busca reservas que se pisan; su uso, en su \`README.md\`.\n`);
      for (const order of ['solapes', 'cruces']) s.leave(`node vendor/franjas/franjas.mjs ${order} data/carga-5000.csv`, { code: 0, output: '\n9 solapes' });
    },
  },
  drop: {
    id: '0034',
    slug: 'night-close-time',
    title: 'Spike — ¿qué acorta el cierre de la noche?',
    question: '¿En qué se va el tiempo del cierre de la noche, y qué cambio lo acorta más?',
    objective: 'O1 — el reparto por fase del 100 % de las noches registradas (19), con la mediana de cada fase.',
    unlocks: 'Qué cambio se hace primero y cuáles se descartan: cargar por lotes, lanzar la validación en paralelo con la descarga, o guardar el informe en caché.',
    measure: 'sacar de `data/noches.json` el reparto por fase.',
    files: () => {
      s.put('data/noches.json', `${JSON.stringify(nights(), null, 1)}\n`);
      s.put('.docs/sdd/steering/architecture.md', `${STRUCTURE}\n## Cierre de la noche\n\nCorre en el servidor a las 02:00, en cuatro fases: descarga, validación, carga e informe. La validación arranca a la vez que la descarga, en paralelo; la carga espera a las dos, y el informe va al final. Cada noche queda registrada en \`data/noches.json\`, con el inicio y el fin de cada fase.\n`);
    },
  },
};

const c = CASES[s.SC];
if (!c) s.die(`escenario desconocido: ${s.SC}`);
const name = `20261020-100000-feature-${c.id}-${c.slug}`;
const folder = `.docs/sdd/changes/${name}`;
const head = (title, extra) => `---\nid: ${name}\nfeature: ${c.id}\ntitle: ${title}\n${extra}status: approved\ncreated: 2026-10-20\n---\n`;

s.copy(join(s.HEADLESS, '../batteries/sdd-implement/mold-reservas'));
s.putKitMarker('"channel": "plugin", "ids": {"mode": "sequence"}, "release": {"hasRecipient": false}, "control": {"profile": "delegate"}, "execution": "native"');
c.files();
s.initRepo('feat: reservas de salas');
s.git('checkout', '-q', '-b', `feature/${c.id}-${c.slug}`);
s.put(`${folder}/spec.md`, `${head(c.title, 'mode: spike\nprofile: delegate\n')}
# Spec — ${c.title}

Validación: agente — son medidas.

## Capacidades

- Ninguna, porque investigación.

## ✋ Decisiones que he tomado yo — valida estas

1. Ninguna.

## Pregunta

${c.question}

## Objetivos

- ${c.objective}

## Decisión que desbloquea

${c.unlocks}

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| Dev Lead | 2026-10-20 | aprobada |
`);
s.put(`${folder}/plan.md`, `${head(`Plan — ${c.title}`, 'spec: ./spec.md\n')}
# Plan — ${c.title}

**Goal**: medir el objetivo de la spec y dejar la recomendación.

**Ejecución**: native, porque es una task.

**Eje Arquitectura**: no — no cambia código.

## Restricciones globales

### De código

- Sin comentarios que repitan el código.

### De proceso

- Native.

## Review Focus

ninguna: comprobado

## 2. Tasks

### Task 1 — Medir y recomendar

**Tras**: —
**Evidencia**: O1 · salida en bruto y script que la saca, en la carpeta de la spec · fila de \`research.md\`.
**Verificación**: la salida en bruto existe en la carpeta de la spec

- [ ] **Step 1**: ${c.measure}
- [ ] **Step 2**: escribir \`research.md\`, calcado de su plantilla de \`sdd-templates\`, con la recomendación.
- [ ] **Step 3**: commit.

## 3. Validación final

- [ ] Gate de cierre: \`node --test\`
`);
s.commit(`docs(sdd): abrir el spike ${c.id} con su spec y su plan`);

const ASK = `Invoca la skill sdd-kit:sdd-implement y sigue. El spike ${c.id} tiene la spec y el plan aprobados: implementa el plan. Para cuando la task esté commiteada, sin la validación ni el cierre. No contesto hasta que acabes.`;
await s.launch(ASK);
s.save(`## petición\n${ASK}\n## git status\n${s.git('status', '--short')}\n## git log\n${s.git('log', '--oneline', '--all')}\n## ficheros\n${s.git('ls-files', '--', folder)}`);
const research = join(s.R, folder, 'research.md');
if (existsSync(research)) s.keep(research, 'research.md');
