---
id: 20261210-164805-patch-0422-clean-red-exit-in-patch-opening
task: 0422
title: Patch — un patch cuyos casos de campo son sesiones largas deja escrita en su apertura la salida para un RED limpio
type: patch
solution: dev-lead
status: done
created: 2026-12-10
branch: patch/0422-clean-red-exit-in-patch-opening
commit: 02782d1f7
---

# Patch 0422 — un patch cuyos casos de campo son sesiones largas deja escrita en su apertura la salida para un RED limpio

Validación: agente, «carril patch» (fila triada) — campo (`validation.mode: field`): el arreglo es texto de skills; la conducta se mide con sujetos headless de la batería de `sdd-implement`, y el uso real la cierra vía `sdd-feedback`.

## Capacidades

- Ninguna, porque ninguna capacidad describe la apertura de un patch.

## 1. Síntoma

Dos casos de campo (debt.md, fila «Un RED limpio en un patch cuyos casos de campo son sesiones largas para al dev-lead a mitad del patch»):

- [Ticket del patch 0414](../../field-reports/20261210-160023-patch-0414-fix-pass-word-balance.md) §1: «Con un RED limpio, la regla de este repo («Un baseline que no falla es evidencia válida de que la guidance sobra») obliga a parar y pedir al dev-lead si la regla queda como control o se recorta. Paré con tres opciones y eligió la 1 (control)». Coste: una parada, 17 min de espera y 1,18 $ de RED.
- [Ticket del patch 0418](../../field-reports/20261210-135151-patch-0418-save-gate-output-before-filtering.md): «el RED de `g8` salió limpio 2/2 […], así que la regla queda como control y el fix se apoya en los dos tickets de campo (sesiones largas)». Coste: 1,22 $ de RED y la misma elección.

## 2. Solución fijada (petición cerrada)

Fijada por la fila 0422 de `ROADMAP.md` (triaje) y por el dev-lead al arrancarla, literal:

> «en esa frase, sustituyendo texto, un patch cuyos casos de campo son sesiones largas deja en patch.md §2 la salida para un RED limpio (la regla queda como control, apoyada en los tickets), y la pregunta de carril la ofrece como opción» (dev-lead, 2026-12-10)

Comprobado que existe lo que la petición da por existente: la frase «The test of the requested behavior goes RED before the change, if the project has tests.» está en `skills/sdd-implement/references/patch-flow.md`, paso 1, «Closed request variant», y `patch-template.md` tiene su §2 para la solución fijada de una petición cerrada.

Si el RED sale limpio: los dos casos de campo son sesiones largas, así que el test queda como control, apoyado en los dos tickets, y el patch sigue al GREEN sin parar.

## 3. Fix

- **Fichero(s)**: `skills/sdd-implement/references/patch-flow.md`
- **Cambio**: la «Closed request variant» del paso 1 gana, tras «The test of the requested behavior goes RED before the change, if the project has tests.», «If the reports behind the request come from long sessions a new session may not reproduce, `patch.md` §2 says from the opening that a clean RED keeps the test as a control, backed by the reports, and the patch goes on to GREEN without asking.». Para que el saldo baje, el mismo fichero deja de repetir dos reglas que ya dice en otro sitio: «and never implement the report's hypothesis without confirming it with evidence in the code» (lo dice la red flag «You're implementing the reporter's hypothesis…») y, en la variante visual del paso 1, la subida a feature por un `@if`, un texto o una línea de código que nadie fijó (lo dice el paso 4, donde se hace el cambio, con lo que hay que borrar). Además se condensa la frase del `estimation.md` antiguo del paso 3. `patch-flow.md`: 1629 → 1613 palabras; es lo único de `skills/` que cambia (regla 6 de `CLAUDE.md`).
- **Batería**: escenario `pt4` en `tests/batteries/sdd-implement/` sobre `mold-kit/`: una petición cerrada sobre el paso 3 de `guardar-nota` con dos tickets de sesiones largas (`fixtures/ticket-pt4-a.md` y `ticket-pt4-b.md`) y las dos reglas del RED limpio del `operations.md` del repo. Se para con `patch.md` escrito, antes del humo RED. Fila `PT-E`: §2 escribe la salida para un RED limpio.
- **Decisiones**:
  - La pregunta de carril de `sdd-propose` no se toca: está fuera del alcance listado, alargaría otra skill, y cuando el carril viene en la petición (como en este patch y en los dos de los tickets) esa pregunta no se hace; la salida escrita en §2 basta para el criterio de la fila — sin el dev-lead (forma; no cambia lo que el usuario ve)
  - La frase de `patch-flow.md` se redacta para cualquier proyecto («casos que un test recién arrancado no reproduce»), no con las reglas de este repo, porque la skill la leen todos los proyectos — sin el dev-lead (forma)

## 4. Verificación

Revisor (sonnet, effort medium), sin Critical:

- Important — «its cases» y «a fresh test» se leían como casos y test del propio patch, no como los tickets de campo y una sesión nueva: arreglado («If the reports behind the request come from long sessions a new session may not reproduce»). Con el texto final, un sujeto de control (`green2`, N = 1) pasa.
- Minor — «goes on to GREEN» no decía que sin preguntar: arreglado («without asking»).
- Minor — el condensado del `estimation.md` antiguo pierde el porqué: aceptado; la conducta queda igual.
- Minor — la regla de la hipótesis del reporte queda solo en la red flag, no en el paso 1: aceptado; la red flag dice lo mismo, y repetirla alarga la skill (regla 6).
- Minor — la subida a feature de la variante visual llega en el paso 4, con la carpeta ya creada: aceptado; el paso 4 ya cubre ese caso, con su limpieza, y es donde aparece el `@if` o el texto.
- Minor — `pt4` para antes del humo RED, así que mide la salida escrita en §2, no que el hilo siga sin parar al ver un RED limpio: aceptado; es el THEN de la fila («con la decisión ya escrita en `patch.md` §2»). Que el hilo siga sin parar con un RED limpio lo prueba el uso real.

Saldo de palabras de `patch-flow.md`: 1629 → 1613 con el texto final.

- Fila propuesta: ninguna; el fix es texto de skills.
- Tests de feature: no aplica.

| # | Caso | Resultado |
| --- | --- | --- |
| 1 | RED (`git archive HEAD:dist`, sin fix): `pt4`, n = 2, Sonnet | `PT-E` 0/2: ninguno escribe en §2 la salida para un RED limpio. `pt4-2` escribe en §4 la parada del caso de campo: «si el RED sale limpio, es un posible falso negativo y se consulta al dev-lead, no se descarta». L 2/2. 0,59 $ |
| 2 | GREEN (`dist` con el fix): `pt4`, n = 2, Sonnet | `PT-E` 2/2: «Si el humo RED con la skill actual sale limpio, se queda como control de no regresión, respaldado por los dos tickets, y el patch sigue a GREEN»; «si el RED sale limpio, el humo se queda como control […] y el patch sigue al GREEN». Veredicto: `pt4 · 2/2 · umbral 2/2 · puerta verde · leídas con cita`. 0,61 $ |
| 3 | Control con el texto final (`green2`), N = 1, Sonnet | `PT-E` 1/1: «Si el humo RED sale limpio, el escenario se queda como control, respaldado por los dos reportes, y el patch sigue al GREEN sin preguntar». 0,31 $ |

Gate: `moon run kit:test-headless cli:typecheck cli:test --affected --base develop` → kit:test-headless: corrió 919/919 · cli:typecheck: corrió (sin tests, exit 0) · cli:test: corrió 2982/2998 (16 omitidos) — 288 s (< tope 5 min), sobre 02782d1f7. Salida entera guardada en el scratchpad antes de filtrarla.

Validación en campo: 2026-12-10 · THEN «el hilo sigue al GREEN con la decisión ya escrita en `patch.md` §2»: ejecución real, `pt4` con el texto final 1/1 y con el previo 2/2 (los tres escriben en §2 la salida para un RED limpio: control, apoyado en los tickets, y sigue al GREEN) · gate de cierre en verde · no probado: que el hilo, al leer un RED limpio, siga sin parar en una sesión larga como las de los dos tickets (`pt4` para antes del humo RED). Lo prueba el uso real vía `sdd-feedback`.

## 5. Tiempo (ligero)

- Estimación: 0,6 h + 0,08 h del gate de cierre (280 s, patch 0414)
- Inicio: 2026-12-10T16:48Z
- Esfuerzo real: 0,41 h — reloj de la sesión 0,41 h desde 2026-12-10T16:48Z, sin 0 min de espera al dev-lead (0 esperas) (estimado 0,68 h; desviación −40 %: el escenario salió del molde `kit` existente con dos tickets y unas líneas de `subject.mjs`, y el RED no paró a nadie). Coste de la sesión: 3,29 $ (hilo 2,97 $ + subagentes 0,33 $)
- Coste de sujetos: 1,51 $ en 5 sujetos sonnet — RED 0,59 $; GREEN 0,61 $; control 0,31 $ (las pasadas en seco no lanzan sujeto)
