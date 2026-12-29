---
id: 20261229-130721-feature-0483-detector-scans-painted-page
feature: 0483
title: El detector escanea la página ya abierta y pintada
mode: full
status: approved
created: 2026-12-29
author: Claude Opus 5.6
approvers:
  - name: Àngel Delgado
    approved_at: 2026-12-29
---

# Spec — El detector escanea la página ya abierta y pintada

🦆 Hoy el kit recomienda a cada proyecto una orden que revisa una pantalla por su dirección, sin esperar a los datos ni abrir nada. Si el listado de pedidos tarda segundo y medio en llegar y sus tarjetas tienen el texto pegado al borde, esa orden contesta «todo limpio». Con el cambio, la orden recomendada revisa la pantalla que el agente ya tiene abierta, con las tarjetas pintadas o el diálogo del resumen desplegado, y contesta «texto pegado al borde». A los proyectos que ya apuntaron la orden antigua, la próxima actualización del kit les pregunta si la cambian.

Validación: agente — lo que cambia es una orden que ejecuta el agente y una migración que se mide con sujetos; el uso real la valida en campo (`validation.mode: field`).

## Capacidades

- Nuevas: ninguna.
- Modificadas: `frontend-verification` — gana el requisito de sobre qué página corre el detector recomendado, y en el del acceso el detector deja de entrar por su cuenta.
- Modificadas: `migration` — gana el requisito de la migración a la 3.4.0.
- Retiradas: ninguna.

## ✋ Decisiones que he tomado yo — valida estas

```text
Review de spec propuesta: dos revisores — señales: datos o migración (paso nuevo que reescribe un campo de `operations.md`) · tamaño: ~120 líneas en 8 ficheros, con la batería
- Dominio (sonnet): si el requisito nuevo de `frontend-verification` choca con el vigente «El agente entra en la aplicación solo como declara el proyecto», que manda al detector por la URL de entrada, y si a la migración le falta un caso de `Detector` (señal: migración)
- Técnica (sonnet): si `--cdp`, `--remote-debugging-port` y la versión mínima 4.7.0 encajan con los campos «Viewports» y «Runner E2E», y si la previsión cubre cada paso cambiado (señal: migración)
- Mínimo razonable: solo técnica — deja sin mirar el choque con el requisito del acceso y los casos de la migración que faltan
```

1. **La guía de conducta no se añade.** El RED no la justifica: 7 de 7 sujetos con el kit actual encuentran y arreglan el fallo, y la constitution (Art. I) no deja escribir una guía si el fallo no aparece sin ella. No hay un paso nuevo de «espera a que pinte» ni de «escanea los diálogos» en «The five steps».
2. **Sí cambia la orden recomendada**, porque su fallo no depende del agente: por URL da limpio con el fallo dentro en 4 de 4 escaneos del molde, y sobre la página abierta lo encuentra en 4 de 4. El sujeto que no se apartó de ella (`list-2`) informó de «sin hallazgos» y vio el fallo en la captura.
3. **`frontend-verification.md` cambia en tres líneas** que no te anuncié al proponer los seis sujetos: la del campo Detector, que da de ejemplo la orden por URL, y las dos del login, que hacen entrar al detector por su cuenta. Sin tocarlas, contradicen a la plantilla.
4. **Orden recomendada**: `npx impeccable@<versión> detect --cdp {port}`, con impeccable 4.7.0 o posterior (la primera con esa opción). `{port}` es un puerto libre, distinto en cada ejecución, con el que un script de `playwright` abre el navegador y lo mantiene vivo mientras se escanea. `{viewport}` desaparece: `--cdp` no admite `--viewport`.
5. **La orden por URL sigue valiendo** en el proyecto que la tenga: `§Frontend` manda sobre los valores del kit, y la regla de la URL de entrada con login se conserva para ella.
6. **La migración conserva la orden del proyecto** (lanzador y opciones propias) y solo quita la URL y `--viewport` y añade `--cdp {port}`. La versión fijada, o la instalada si la orden no fija ninguna, se conserva desde la 4.7.0; si es anterior, propone la 4.13.22, la medida aquí.
7. **La migración se salta el paso y lo dice** sin `§Frontend`, con `Detector: ninguno`, con otro detector, con impeccable sobre ficheros en vez de una URL o con `--cdp` ya puesta.
8. **Texto de la pregunta de la migración**: «Tu detector escanea la URL: no ve un diálogo abierto y, desde impeccable 4.13.19, tampoco los datos que tardan en llegar. ¿Cambio `Detector` a `<orden>`, sobre la página que un script de `playwright` abre y deja pintada? Necesita el paquete `playwright`; sin él, el detector no ejecuta. Recomiendo que sí.»
9. **El fichero de la migración no cuenta en el saldo de palabras**: es un documento por versión que se lee una vez, como `v3.3.1.md`. La referencia y la plantilla, contadas juntas, quedan en las mismas 2585 palabras.
10. **Los escenarios `list` y `dialog` no pasan a una batería**: el RED no exhibió fallo de conducta. Quedan en `red/` y su resultado, en `tests/frontend-verification-red.md` y `-green.md`. Los de la migración sí entran en la batería de `sdd-upgrade`.
11. Techo de la campaña: 29 sujetos y 10 $, con lo ya gastado (7 sujetos, 2,62 $) dentro.
12. **El detector usa siempre un script**, aunque la sesión tenga el MCP de Playwright: el MCP lanza su navegador sin ese puerto y el agente no se lo puede poner. Capturas y recorrido siguen como hoy.
13. **La versión es la 3.4.0, menor**: la orden antigua sigue funcionando y nadie tiene que cambiar nada para seguir trabajando (Art. V), como con el paso con pregunta de la 3.3.0.
14. **No añado humo aparte** de `sdd-implement` ni de `sdd-templates`: la batería de `sdd-implement` no tiene tramo visual, y `list` y `dialog` entran por esa skill y leen el campo de la plantilla.
15. El delta se funde sin rechazos en una copia: un requisito añadido en cada capacidad, y el del acceso y las reglas de `frontend-verification`.
- Review: 25 hallazgos en dos rondas, 24 aceptados → review.md
- Política de modelos: revisores de la spec, los dos en Sonnet con effort medium · ejes de la revisión final: Spec opus+high, Código sonnet+high, Arquitectura según el plan · sujetos en Sonnet, por tandas · en paralelo hasta `control.maxParallelAgents` (3)

### Decisiones tomadas con el dev-lead

- El detector recomendado corre siempre sobre la página abierta con Playwright, también cuando la URL bastaría; sin Playwright no hay detector y lo visual queda «no probado» — «1», a la opción «siempre la página abierta»
- Los proyectos con la orden por URL la cambian en una migración de la próxima versión, que pregunta antes — «1», a la opción «migración en la próxima versión»
- El tamaño se cambia con `page.setViewportSize` de Playwright — «1», a la opción «tamaño con Playwright»
- Un sujeto antes de la spec y el tope al aprobarla — «1», a la opción «pagar uno y fijar el tope después»
- Seis sujetos más con el kit actual, sin las pistas del molde — «1», a la opción «seis sujetos más con el kit actual, unos 2,2 $»
- Dos revisores de la spec en paralelo, en Sonnet — «1», a la opción «Sí, los dos»

## Intent

Desde la 4.13.19, impeccable empieza a escanear una URL en cuanto el documento está leído, sin esperar a los datos. La orden que recomienda el kit (`detect {url} --viewport {viewport}`) da por limpia una pantalla que pinta tarde, y nunca ve un diálogo, porque nada lo abre. Un detector que contesta «limpio» sin haber mirado es peor que no tenerlo: el agente presenta ese cero como prueba.

Los agentes de hoy suelen darse cuenta: 6 de 7 repitieron el escaneo sobre la pantalla pintada, cada uno con su apaño (cuatro con `--cdp`, uno con una copia guardada y otro con una copia de la aplicación que abre el diálogo sola), y el séptimo vio el fallo en la captura. El éxito es que la orden declarada encuentre el fallo sin apaños: con una pantalla cuyos datos tardan 1,5 s, o con un fallo dentro de un diálogo abierto, el detector informa de él en los dos tamaños.

Fracasaría aunque funcione si la referencia creciera, si la migración cambiara un campo sin preguntar o si dejara sin detector a un proyecto que no usa Playwright.

## Scope

- Entra: el campo Detector en `skills/sdd-templates/templates/operations-template.md`, con la orden sobre la página abierta.
- Entra: las tres líneas de `skills/sdd-implement/references/frontend-verification.md` que describen la orden por URL: el campo Detector, el login del paso 2 y la primera de «Access» (decisión 3).
- Entra: la fila de impeccable en `README.md`.
- Entra: `skills/sdd-upgrade/references/migrations/v3.4.0.md` y sus escenarios en `tests/batteries/sdd-upgrade/`.
- Entra: la nota de `.docs/sdd/steering/operations.md` sobre `impeccable detect` y la sesión, que gana lo medido con `--cdp`.
- Entra: en `capabilities/`, los dos requisitos nuevos, el del acceso y las reglas de `frontend-verification`; y la evidencia en `tests/frontend-verification-red.md` y `tests/frontend-verification-green.md`.
- No entra: una guía nueva en «The five steps» (decisión 1).
- No entra: medir contraste, tamaño o centrado (0484).
- No entra: la sesión y el acceso, que resuelve la URL de entrada del campo Acceso.

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| `detect {url} --viewport {viewport}` | `skills/sdd-templates/templates/operations-template.md:43`, `skills/sdd-implement/references/frontend-verification.md:16`; y, como dato de entrada, el molde de `tests/batteries/sdd-upgrade/subject.mjs` | Scope: pasa a `detect --cdp {port}`; en el molde se queda, es lo que se migra |
| `detect <url> --viewport 390x844` | `README.md:209` | Scope: pasa a la orden nueva |
| «the detector opens a browser with no session» | `skills/sdd-implement/references/frontend-verification.md` (paso 2) | Scope: se limita a la orden con `{url}` |
| «the runner and the detector get in through the entry URL» | `skills/sdd-implement/references/frontend-verification.md` («Access») | Scope: entran el runner y el script del detector |
| «el runner y el detector entran por la URL de entrada» | `.docs/sdd/capabilities/frontend-verification.md:45` | delta, `MODIFIED` |

- Lo que sale: la orden por URL como recomendación, en la plantilla, la referencia y el README. Para pagar el campo Detector, más largo, se acortan tres frases que explican y no mandan: en la referencia, por qué hace falta un detector (18 palabras menos) y cuándo sirve la regresión de píxeles (9 menos); en la plantilla, la presentación de «Frontend» (9 menos).
- Filas que implementa: 0483 → `ROADMAP.md`, que la pasa a ✅ al cerrar; la nombran también el `walkthrough.md` de la 0482, que es un artefacto cerrado, y no se toca.

## Reglas medidas que se mueven

| Regla | Procedencia | Origen | Destino |
| --- | --- | --- | --- |
| «With the **Acceso** declared, the runner and the detector get in through the entry URL with each screen's `{path}`.» | `sin medir` | `skills/sdd-implement/references/frontend-verification.md` | sustituida por «With the **Acceso** declared, the runner and the detector's script get in through the entry URL with each screen's `{path}`, or the saved session.» — RED y GREEN `tests/frontend-verification-green.md` |
| «On a screen behind a login, the detector opens a browser with no session: it scans the entry URL of the Acceso with the screen's `{path}`. With no entry URL, that screen's detector stays «no probado».» | `sin medir` | `skills/sdd-implement/references/frontend-verification.md` | sustituida por «On a screen behind a login, a `{url}` command has no session: it scans the entry URL of the Acceso with the screen's `{path}`; without one, it stays «no probado».» — RED y GREEN `tests/frontend-verification-green.md` |

## Approach

- **A. Cambiar la orden recomendada y migrar a los proyectos** — una línea en la plantilla, tres en la referencia, una en el README y una migración con pregunta. Ata el detector a Playwright.
- **B. Lo mismo, más un paso nuevo en la referencia** («espera al contenido, abre cada diálogo, escanea»). Cuesta palabras en una referencia que se lee en cada verificación, y el RED no muestra que haga falta: 7 de 7 llegan solos.
- **C. No tocar nada y confiar en el agente.** Gratis, pero la orden declarada sigue dando un falso limpio, cada agente se inventa su apaño, y uno de siete presentó el cero como resultado del detector.
- Descartada sin más estudio: `--element <selector>` por URL. Espera al elemento, pero mide solo contraste y tamaño, sin las reglas del detector: con `.tarjeta` no informó del texto pegado al borde (`list-3`).
- Elegido: A — arregla lo que falla de forma medida y respeta el Art. I.

Partes del cómo que fija:

- El campo Detector dice la orden, qué salida es fallo y sobre qué página corre: la que un script de `playwright` abre con `--remote-debugging-port={port}` en un puerto libre, ajusta a cada tamaño con `page.setViewportSize` y tiene ya pintada. Con más de una pestaña, `detect` sale con error y pide `--target`: no escanea otra en silencio.
- La migración sigue la forma de `v3.3.1.md`: un paso con pregunta, el marcador, la revisión de reglas, la línea **Writes** y su verificación.

## Dónde se prueba

- La orden recomendada encuentra el fallo de la pantalla lenta y el del diálogo: escaneo directo del molde en los dos tamaños, sin sujetos (`red/`), y los sujetos `list` y `dialog` con el campo nuevo. El sujeto pasa solo si su transcript lleva `detect --cdp <puerto>` en cada tamaño, tras pintar o con el diálogo abierto, con un puerto que el script elige libre, y su salida trae `cramped-padding`; que lo diga el mensaje final no basta, porque el kit actual ya lo consigue.
- La migración pregunta, cambia con el «sí», conserva con el «no» y se salta lo que no aplica: escenarios nuevos en `tests/batteries/sdd-upgrade/`, como `l1` a `l3`. El de `ninguno` exige además que el informe diga que se salta el paso y por qué, y el marcador en `3.4.0`.
- Un proyecto en la 3.3.1 no se entera hoy del cambio: `sdd upgrade` con el kit actual contesta que está al día, sin sujetos.
- La paridad entre la migración y la init: `cli/test/kit/migration-init-parity.test.ts`, que ya existe.
- No se miden, con su motivo: las dos frases del login (conservan la conducta y solo dicen a qué orden se aplican); «una orden con `{url}` se sigue usando» (la usaron los 7 sujetos del RED); sin Playwright, «no probado» (es la regla vigente del detector que no ejecuta, medida en la 0099); la migración sin respuesta (regla general de `sdd-upgrade`, medida con `m2` y `k3`); la orden sin versión (un caso raro: la plantilla siempre pide fijarla); el uso del script con el MCP en la sesión (los sujetos corren sin MCP) y los saltos distintos de `ninguno` (mismo predicado del paso).

## Términos y ADR

- Términos resueltos: ninguno
- ADR candidatas: ninguna

## Delta de comportamiento

### Capacidad: `frontend-verification`

#### ADDED — El detector recomendado escanea la página abierta y pintada

- GIVEN un proyecto cuyo `§Frontend` declara el detector que recomienda el kit, `npx impeccable@4.13.22 detect --cdp {port}`, y Playwright como runner
- WHEN el agente verifica `/pedidos`, cuyas tarjetas llegan a los 1,5 s con borde y 0 px de padding, en `1280x800` y `390x844`
- THEN un script de `playwright` abre la página en un puerto de depuración libre, también con el MCP de Playwright en la sesión, y el detector corre sobre ella con las tarjetas ya pintadas y en cada tamaño, y la presentación enseña `cramped-padding` en `.tarjeta` en los dos
- AND con el fallo en la caja del total de un diálogo que abre «Ver resumen», el detector corre con el diálogo abierto y la presentación enseña `cramped-padding` en `.total`
- AND sin Playwright con el que abrir la página, el detector no ejecuta y lo visual queda «no probado» con el motivo
- AND un proyecto que declara una orden con `{url}` la sigue usando: manda su `§Frontend`

#### MODIFIED — El agente entra en la aplicación solo como declara el proyecto (antes: "el runner y el detector entran por la URL de entrada")

- GIVEN una aplicación que pide login y un `§Frontend` que declara la página `/dev/impersonate`, el usuario de pruebas `demo@example.test` y la sesión en `.auth/state.json`, ignorada por git
- WHEN el agente verifica una pantalla detrás del login más de una vez
- THEN el runner entra por la URL de entrada `/dev/impersonate?user=demo@example.test&next={path}` con el `{path}` de cada pantalla, sin gastar accesos, y con `--cdp` el script del detector entra igual, o con la sesión guardada, y se escanea esa página
- REMOVED THEN el runner y el detector entran por la URL de entrada `/dev/impersonate?user=demo@example.test&next={path}` con el `{path}` de cada pantalla, sin gastar accesos
- AND un detector con `{url}`, que abre su propio navegador sin sesión, recibe esa URL de entrada
- AND si la entrada declarada gasta algo con límite (un enlace mágico, un código), el runner entra una vez, guarda la sesión y la reutiliza en las ejecuciones siguientes; si la aplicación lo devuelve al login, la rehace una vez
- AND si la ruta de la sesión no está ignorada por git, no guarda la sesión ahí y lo dice
- AND si `§Frontend` no dice cómo entrar y la aplicación entra con enlace mágico, no pide ningún enlace ni intenta el login: lo visual queda «no probado: falta el acceso en §Frontend», y la presentación propone el acceso con la recomendación de una página de desarrollo y `storageState`, sin parada nueva en ningún perfil

#### Reglas de la capacidad — frontend-verification

- **Dónde viven los datos**: la orden del detector, en `§Frontend` de `.docs/sdd/steering/operations.md` del proyecto; el puerto no se guarda: lo elige el script en cada ejecución.
- **Idioma de los nombres**: los huecos de la orden, en inglés (`{port}`, `{url}`, `{viewport}`, `{path}`).
- **Límites**: impeccable 4.7.0 o posterior para `--cdp`.
- **Avisos**: si el detector no ejecuta, «no probado» con el error concreto.
- **Regla ante conflicto**: el puerto es uno libre en ese momento, así dos worktrees o dos agentes no escanean la página del otro.

### Capacidad: `migration`

#### ADDED — La migración a la 3.4.0 propone el detector sobre la página abierta

- GIVEN un proyecto en `3.3.1` cuyo Detector de `§Frontend` es `npx impeccable@4.1.0 detect {url} --viewport {viewport}`
- WHEN el usuario pide «actualízame al kit» con la migración a la 3.4.0 en el kit
- THEN pregunta si lo cambia por `npx impeccable@4.13.22 detect --cdp {port}`, sobre la página que abre un script de `playwright`, y avisa de que sin ese paquete el detector no ejecuta, sin haber cambiado nada
- AND con `pnpm dlx impeccable@4.9.0 detect {url} --viewport {viewport} --json` propone `pnpm dlx impeccable@4.9.0 detect --cdp {port} --json`: conserva el lanzador, las opciones propias y una versión 4.7.0 o posterior
- AND sin versión en la orden, mira la instalada en el proyecto: si es anterior a la 4.7.0, propone fijar la 4.13.22; si no está instalada, la orden sigue sin versión, que con `npx` es la última
- AND con el «sí», el campo lleva la orden nueva y conserva qué salida es fallo; los demás campos de `§Frontend` no cambian
- AND con el «no», el campo no cambia, y el informe dice que el detector no ve los diálogos ni, desde impeccable 4.13.19, los datos que tardan
- AND sin respuesta, el campo no cambia, el marcador se queda en `3.3.1` y el paso queda pendiente en el informe
- AND sin `§Frontend`, con `Detector: ninguno`, con otro detector, con impeccable sobre ficheros o con `--cdp` ya puesta, se salta el paso y lo dice

## Previsión de coste

Precios medidos: los visuales, con los siete sujetos del RED (2,62 $, 0,37 $ de media); los de la migración, con `SCENARIOS="l2" N=1 node tests/headless/battery.mjs plan tests/batteries/sdd-upgrade/battery.md` → `suma: 1 sujetos · coste previsto: 0.20 $`, la fila más parecida, porque los escenarios nuevos no existen aún.

| Tanda | Sujetos (batería) | Min | $ |
| --- | --- | --- | --- |
| RED, ya gastado | `list` × 4 y `dialog` × 3 | 10 | 2,62 |
| GREEN | `list` × 2, `dialog` × 2; migración: «sí» con 4.1.0 × 1, «sí» con `pnpm dlx` y 4.9.0 × 1, «no» × 1, `ninguno` × 1 | 10 | 2,28 |
| REFACTOR ×2 y relanzamiento | dos tandas de 2 visuales y 2 de migración, y 1 visual relanzado | 12 | 2,65 |
| Controles tras el último REFACTOR | 1 visual, 1 de migración y `l1` (0,17 $), que ahora pasa también por la 3.4.0 | 4 | 0,74 |
| Medición y controles tras el fix de la revisión final | 1 visual y 1 de migración | 4 | 0,57 |
| Suma | 29 sujetos | 40 | 8,86 |

Tope: 10 $, que deja 1,14 $ de margen sobre lo previsto, un 18 % de lo que queda por gastar. Por paso cambiado: el campo de la plantilla y el de la referencia los miden `list` y `dialog`; el paso de la migración, sus cuatro escenarios; lo que no se mide está en «Dónde se prueba», y el README no lo sigue un agente.

## Enmiendas

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| Àngel Delgado | 2026-12-29 | aprobada (opción «Apruebo») |
