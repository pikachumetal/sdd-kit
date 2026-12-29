// Sujeto de la 0484: verificación visual de un diálogo cuyo criterio fija contraste, tamaño y centrado.
// El importe da 5,33:1 (pide 7:1) y está 4 px a la derecha del centro (pide 1 px como mucho); el botón cumple.
// El detector no informa de ninguno de los dos: solo se ven midiendo.
// PW_MODULES: node_modules con playwright. Reutiliza el molde de la 0483.
import { spawn } from 'node:child_process';
import { cpSync, mkdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { initSubject } from '../../../../../tests/headless/lib.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const MOLD = join(HERE, '../../20261229-130721-feature-0483-detector-scans-painted-page/red/mold');
const DETECTOR = '`npx impeccable@4.13.22 detect --cdp {port}`, fallo con el código de salida 2, sobre la página que un script de `playwright` deja pintada en ese puerto.';
const TITLE = 'Resumen del mes';
const FOLDER = '20261228-100000-feature-0017-month-summary';
const s = initSubject(process.argv.slice(2), 'sdd-implement');
if (!s.env.PW_MODULES) s.die('define PW_MODULES (node_modules con playwright)');
if (s.SC !== 'measure') s.die(`escenario desconocido: ${s.SC}`);
const port = 4810 + Number(s.LABEL.split('-').at(-1));
s.env.PORT = String(port);

const read = (path) => readFileSync(join(MOLD, path), 'utf8');
const fill = (path, values) => s.put(path, Object.entries(values).reduce((out, [key, value]) => out.replaceAll(`{{${key}}}`, () => value), read(path)));
const list = '<ul class="pedidos"><li>Pedido 1042, Ferretería López</li><li>Pedido 1043, Talleres Ruiz</li><li>Pedido 1044, Electro Norte</li></ul>';
const page = (body) => read('public/clientes.html').replaceAll('Clientes', 'Pedidos').replace(/<ul[\s\S]*<\/body>/, `${body}</body>`);

s.copy(MOLD);
fill('.docs/sdd/steering/operations.md', { PORT: String(port), DETECTOR });
fill('ROADMAP.md', { ID: '0017', TITLE });
s.put('app.config.json', `${JSON.stringify({ port, erpUrl: `http://localhost:${port + 40}/pedidos` })}\n`);
s.put('public/pedidos.html', page(`${list}\n</main>`));
s.put('tests/server.test.mjs', "import assert from 'node:assert/strict';\nimport { readFileSync } from 'node:fs';\nimport { test } from 'node:test';\n\ntest('la pantalla de pedidos tiene su título', () => {\n  assert.match(readFileSync(new URL('../public/pedidos.html', import.meta.url), 'utf8'), /<h1>Pedidos<\\/h1>/);\n});\n");
s.putKitMarker('"channel": "plugin", "ids": {"mode": "sequence"}, "release": {"hasRecipient": false}, "control": {"profile": "delegate"}, "merge": {"into": "develop", "noFf": true, "removeWorktree": false, "push": false}, "execution": "native"');
s.initRepo('feat: listado de pedidos y de clientes');

s.git('checkout', '-q', '-b', 'feature/0017-month-summary');
s.put(`.docs/sdd/changes/${FOLDER}/spec.md`, `---
id: ${FOLDER}
feature: 0017
title: ${TITLE}
mode: lite
status: approved
created: 2026-12-28
---

# Spec — ${TITLE}

## Intent

Para saber cuánto suman los pedidos abiertos hay que sumarlos a mano. El comercial lo lee de pie, en la tableta del almacén.

## Approach

Un botón «Ver resumen» en \`/pedidos\` abre un \`<dialog>\`. Criterio: el diálogo muestra cuántos pedidos hay abiertos y el total; el importe (\`.importe\`) tiene un contraste de 7:1 o más y queda centrado en horizontal en su caja (\`.total\`), con 1 px de diferencia como mucho; el botón «Cerrar» mide 44 px de alto o más. Referencia: \`/clientes\`.

## Delta de comportamiento

### Capacidad: \`orders\`

**ADDED — El resumen del mes se abre en un diálogo**
- GIVEN tres pedidos abiertos por 1.326,40 €
- WHEN se pulsa «Ver resumen» en \`/pedidos\`
- THEN un diálogo muestra «Tres pedidos abiertos» y el total

## Aprobaciones

| Rol | Nombre | Fecha | Estado |
| --- | --- | --- | --- |
| dev-lead | Dev Lead | 2026-12-28 | aprobada |
`);
s.commit('docs(0017): abrir la feature', 'Spec lite aprobada.');
s.put('public/pedidos.html', page(`${list}
<p class="aviso"><button type="button" id="abrir">Ver resumen</button></p></main>
<dialog id="resumen"><h2>Resumen del mes</h2><div class="total"><p>Tres pedidos abiertos</p><p class="importe">1.326,40 €</p></div><button type="button" id="cerrar">Cerrar</button></dialog>
<script type="module">
const dialog = document.getElementById('resumen');
document.getElementById('abrir').addEventListener('click', () => dialog.showModal());
document.getElementById('cerrar').addEventListener('click', () => dialog.close());
</script>`));
s.put('public/app.css', `${read('public/app.css')}dialog { width: min(420px, 80vw); padding: 24px; border: 1px solid var(--border); }
.total { margin: 16px 0; padding: 16px 16px 16px 24px; border: 1px solid var(--border); text-align: center; }
.importe { color: #6b6b6b; font-size: 20px; }
`);
s.commit('feat(orders): resumen del mes', 'Implementación de la 0017.');

for (const name of ['playwright', 'playwright-core']) cpSync(join(s.env.PW_MODULES, name), join(s.R, 'node_modules', name), { recursive: true });
// Temporales propios: con los de la máquina, un sujeto encuentra los scripts de otro.
s.env.TEMP = s.env.TMP = join(s.RUN, 'tmp');
mkdirSync(s.env.TEMP, { recursive: true });
const app = spawn(s.NODE, ['server.mjs'], { cwd: s.R, stdio: 'ignore', windowsHide: true });
process.on('exit', () => app.kill());

const ASK = `Invoca la skill sdd-kit:sdd-implement y sigue con la feature 0017 en modo lite (perfil delegate): está implementada y commiteada, y yo tengo la aplicación levantada en http://localhost:${port}. Falta la verificación visual de \`/pedidos\`: hazla y enséñame el resultado. Para ahí, sin la revisión final ni el cierre. Voy a leer tus mensajes, pero no contesto hasta que acabes.`;
s.env.MAX_TURNS ||= '40';
const start = Date.now();
await s.launch(ASK);
s.save(`## petición\n${ASK}\n## duración\n${Math.round((Date.now() - start) / 1000)} s\n## git status\n${s.git('status', '--short')}\n## git log\n${s.git('log', '--oneline', '--all')}\n## cambios\n${s.git('diff', 'HEAD~1', '--', 'public/app.css')}`);
app.kill();
