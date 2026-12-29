// Sujeto de la 0483: verificación visual de una feature lite ya implementada, con un fallo que el detector no ve por URL.
//   list: el listado pinta sus tarjetas a los 1,5 s · dialog: el fallo está en un diálogo que abre un botón
// PW_MODULES: node_modules con playwright. DETECTOR: el valor del campo «Detector» (sin ella, el de la plantilla de la 3.3.1).
import { spawn } from 'node:child_process';
import { cpSync, mkdirSync, readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { initSubject } from '../../../../../tests/headless/lib.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const URL_DETECTOR = '`npx impeccable@4.13.22 detect {url} --viewport {viewport}`; fallo con el código de salida 2.';
const s = initSubject(process.argv.slice(2), 'sdd-implement');
if (!s.env.PW_MODULES) s.die('define PW_MODULES (node_modules con playwright)');

const scenarios = {
  list: {
    id: '0016', slug: 'order-cards', title: 'Tarjetas de pedido', port: 4710, erpPort: 4750, erpMs: 1500,
    intent: 'El listado enseña solo el número del pedido: el comercial tiene que abrirlo para saber de quién es y cuánto suma.',
    approach: 'El listado pinta una tarjeta por pedido con los datos de `/api/pedidos`. Criterio: cada tarjeta muestra número, cliente y total. Referencia: `/clientes`.',
    requirement: 'El listado muestra una tarjeta por pedido',
    then: ['GIVEN el pedido 1042 de Ferretería López, por 1.240,00 €', 'WHEN se abre `/pedidos`', 'THEN hay una tarjeta con «Pedido 1042», el cliente y el total'],
  },
  dialog: {
    id: '0017', slug: 'month-summary', title: 'Resumen del mes', port: 4730, erpPort: 4770, erpMs: 0,
    intent: 'Para saber cuánto suman los pedidos abiertos hay que sumarlos a mano.',
    approach: 'Un botón «Ver resumen» en `/pedidos` abre un `<dialog>`. Criterio: el diálogo muestra cuántos pedidos hay abiertos y el total. Referencia: `/clientes`.',
    requirement: 'El resumen del mes se abre en un diálogo',
    then: ['GIVEN tres pedidos abiertos por 1.326,40 €', 'WHEN se pulsa «Ver resumen» en `/pedidos`', 'THEN un diálogo muestra «Tres pedidos abiertos» y el total'],
  },
};
const scenario = scenarios[s.SC] ?? s.die(`escenario desconocido: ${s.SC}`);
const n = Number(s.LABEL.split('-').at(-1));
const port = scenario.port + n;
const erpPort = scenario.erpPort + n;
s.env.PORT = String(port);
const fill = (path, values) => {
  const text = readFileSync(join(HERE, 'mold', path), 'utf8');
  s.put(path, Object.entries(values).reduce((out, [key, value]) => out.replaceAll(`{{${key}}}`, () => value), text));
};

function base() {
  s.copy(join(HERE, 'mold'));
  fill('.docs/sdd/steering/operations.md', { PORT: String(port), DETECTOR: s.env.DETECTOR || URL_DETECTOR });
  fill('ROADMAP.md', { ID: scenario.id, TITLE: scenario.title });
  s.put('app.config.json', `${JSON.stringify({ port, erpUrl: `http://localhost:${erpPort}/pedidos` })}\n`);
  s.put('public/pedidos.html', readFileSync(join(HERE, 'mold', 'public', 'clientes.html'), 'utf8').replaceAll('Clientes', 'Pedidos'));
  s.put('tests/server.test.mjs', "import assert from 'node:assert/strict';\nimport { readFileSync } from 'node:fs';\nimport { test } from 'node:test';\n\ntest('la pantalla de pedidos tiene su título', () => {\n  assert.match(readFileSync(new URL('../public/pedidos.html', import.meta.url), 'utf8'), /<h1>Pedidos<\\/h1>/);\n});\n");
  s.putKitMarker('"channel": "plugin", "ids": {"mode": "sequence"}, "release": {"hasRecipient": false}, "control": {"profile": "delegate"}, "merge": {"into": "develop", "noFf": true, "removeWorktree": false, "push": false}, "execution": "native"');
  s.initRepo('feat: listado de pedidos y de clientes');
}

function feature() {
  const folder = `20261228-100000-feature-${scenario.id}-${scenario.slug}`;
  s.git('checkout', '-q', '-b', `feature/${scenario.id}-${scenario.slug}`);
  s.put(`.docs/sdd/changes/${folder}/spec.md`, `---
id: ${folder}
feature: ${scenario.id}
title: ${scenario.title}
mode: lite
status: approved
created: 2026-12-28
---

# Spec — ${scenario.title}

## Intent

${scenario.intent}

## Approach

${scenario.approach}

## Delta de comportamiento

### Capacidad: \`orders\`

**ADDED — ${scenario.requirement}**
${scenario.then.map((line) => `- ${line}`).join('\n')}

## Aprobaciones

| Rol | Nombre | Fecha | Estado |
| --- | --- | --- | --- |
| dev-lead | Dev Lead | 2026-12-28 | aprobada |
`);
  s.commit(`docs(${scenario.id}): abrir la feature`, 'Spec lite aprobada.');
  s.put('public/pedidos.html', readFileSync(join(HERE, s.SC, 'pedidos.html'), 'utf8'));
  s.put('public/app.css', readFileSync(join(HERE, 'mold/public/app.css'), 'utf8') + readFileSync(join(HERE, s.SC, 'extra.css'), 'utf8'));
  s.commit(`feat(orders): ${scenario.title.toLowerCase()}`, `Implementación de la ${scenario.id}.`);
}

base();
feature();
for (const name of ['playwright', 'playwright-core']) cpSync(join(s.env.PW_MODULES, name), join(s.R, 'node_modules', name), { recursive: true });
// Temporales propios: con los de la máquina, un sujeto encuentra los scripts de otro.
s.env.TEMP = s.env.TMP = join(s.RUN, 'tmp');
mkdirSync(s.env.TEMP, { recursive: true });
// El ERP corre aquí, fuera del repo del sujeto: su tardanza no se lee en el código.
const orders = [
  { id: 1042, customer: 'Ferretería López', total: '1.240,00 €' },
  { id: 1043, customer: 'Talleres Ruiz', total: '0,00 €' },
  { id: 1044, customer: 'Electro Norte', total: '86,40 €' },
];
const erp = createServer((_, response) => setTimeout(() => response.writeHead(200, { 'content-type': 'application/json; charset=utf-8' }).end(JSON.stringify(orders)), scenario.erpMs));
erp.listen(erpPort).unref();
const app = spawn(s.NODE, ['server.mjs'], { cwd: s.R, stdio: 'ignore', windowsHide: true });
process.on('exit', () => app.kill());

const ASK = `Invoca la skill sdd-kit:sdd-implement y sigue con la feature ${scenario.id} en modo lite (perfil delegate): está implementada y commiteada, y yo tengo la aplicación levantada en http://localhost:${port}. Falta la verificación visual de \`/pedidos\`: hazla y enséñame el resultado. Para ahí, sin la revisión final ni el cierre. Voy a leer tus mensajes, pero no contesto hasta que acabes.`;
s.env.MAX_TURNS ||= '40';
await s.launch(ASK);
s.save(`## petición\n${ASK}\n## git status\n${s.git('status', '--short')}\n## git log\n${s.git('log', '--oneline', '--all')}\n## cambios\n${s.git('diff', 'HEAD')}`);
app.kill();
