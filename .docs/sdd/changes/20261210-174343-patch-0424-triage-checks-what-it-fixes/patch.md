---
id: 20261210-174343-patch-0424-triage-checks-what-it-fixes
task: 0424
title: Patch — el triaje comprueba lo que fija antes de pasar una fila a «Lista»
type: patch
solution: dev-lead
status: done
created: 2026-12-10
branch: patch/0424-triage-checks-what-it-fixes
commit: 6a87a6d2d
---

# Patch 0424 — el triaje comprueba lo que fija antes de pasar una fila a «Lista»

Validación: agente, «carril patch» (fila triada) — campo (`validation.mode: field`): el arreglo es texto de skill; la conducta se mide con sujetos headless de la batería de `sdd-roadmap`, y el uso real la cierra vía `sdd-feedback`.

## Capacidades

- Ninguna, porque ninguna capacidad describe el triaje de la deuda.

## 1. Síntoma

Dos filas «Lista» de `.docs/sdd/steering/debt.md`, con destino 0424:

- **Una fila de sesión larga pasa a «Lista» y su RED en sujeto recién arrancado sale limpio**. [Ticket del patch 0421](../../field-reports/20261210-172451-patch-0421-measured-ruling-on-review-finding.md) §1: «la fila 0421 se trió a «Lista» con dos casos de campo […], los dos de sesiones largas […]. El patch montó `c12` […] y el RED con el texto de `develop` salió limpio 2/2 […]. Por el Art. I la regla no se escribió». Lo mismo en el [patch 0414](../../field-reports/20261210-160023-patch-0414-fix-pass-word-balance.md) §1 y en el [0418](../../field-reports/20261210-135151-patch-0418-save-gate-output-before-filtering.md). Coste: 0421, 1,36 $ y una parada del dev-lead; 0414, 1,18 $ y una parada; 0418, 1,22 $; la 0423 acabó igual, re-medida sin patch (0,93 $).
- **El triaje fija el «Toca» por la cita del texto del kit, no por el registro del caso**. [Ticket del patch 0421](../../field-reports/20261210-172451-patch-0421-measured-ruling-on-review-finding.md) §2: «la fila 0421 decía que la adjudicación vive en la línea 20 de `closing-the-review.md` […]. El ruling M1 de la 0415 se tomó con la línea 9 […], porque el proyecto tiene `review.minors: fix`». [Ticket del patch 0412](../../field-reports/20261209-184310-patch-0412-critical-path-before-closing-commit.md) §1: «Esa línea está dentro del viñeta `Feature only:` […]. Pero los dos casos de campo que la motivaron […] incluían un **patch**». Coste: una parada del dev-lead; una vuelta de revisor y +52 % en reloj.

## 2. Solución fijada (petición cerrada)

Fijada por la fila 0424 de `ROADMAP.md` (triaje) y por el dev-lead al arrancarla, que escribe en «Abierto» tres propuestas y las cierra en «Está hecho cuando»; literal:

> «RED en sujeto fresco. Propuesta: sustituyendo texto en la línea 101, una fila cuyo arreglo es texto de skill y cuyos casos son de sesión larga nombra el RED que lo reproduce en un sujeto recién arrancado, o va a «En espera» con «Falta» `RED en sujeto fresco`.»
> «El «Toca». Propuesta: sustituyendo texto en la línea 103, se fija con el registro que el ticket cita como fuente (`tasks.md`, ledger, commit), con el carril de la línea.»
> «Este repo también tría con la regla 6 de CLAUDE.md. Propuesta: no se toca; la regla 6 remite a sdd-roadmap.» (dev-lead, 2026-12-10)

Comprobado que existe lo que la petición da por existente: en `skills/sdd-roadmap/SKILL.md`, la línea 101 es «Nothing goes to «Lista» without being reproduced or without a second case: …» y la 103 es la del «Destino» de una fila «Lista», con «A solution that row fixes […] is one you ran, on a copy outside the tree, with the real case the tickets cite». `skills/sdd-roadmap/SKILL.md` tiene 2794 palabras antes del fix.

Si el RED sale limpio: los casos de las dos filas son triajes de la sesión de coordinación, que es larga, así que el escenario queda como control, apoyado en los tickets, y el patch sigue al GREEN sin preguntar.

## 3. Fix

- **Fichero(s)**: `skills/sdd-roadmap/SKILL.md`
- **Cambio**: en las reglas del triaje, la línea «Nothing goes to «Lista»…» gana, tras «with «Falta» `reproducirlo`.», «When its fix is text an agent follows and its cases come from long sessions, a second case is not enough: name the RED that reproduces it in a freshly started subject, or «Falta» `RED en sujeto fresco`.»; y la del «Destino», tras «A new row is written like any concrete thing.», «Its «Toca» comes from the record the ticket cites as source (`tasks.md`, ledger, commit), not from where the quoted text appears: the place that session applied, with the lane or condition its line carries.». Para que el saldo baje, salen dos red flags y una racionalización que repetían reglas que se quedan: «You're about to delete a row, replace it with a tracker item or merge two without the user saying so.» (lo dicen «Tracker items», «A row that already exists is not touched…», y la racionalización «The Azure item and the row are the same…»), «You're about to reopen a closed or in-flight feature because the definition changed.» y «The note is on the topic of the feature in flight; I group it in its row» (los dos los dice el paso 1 del checklist: «an in-flight or closed feature is not touched […]: it goes to a new row, «tras» it if in flight», y «Reorder or change» lo repite). Ningún escenario de la batería los respalda. Tras la revisión, la línea de «En espera» de §Triage suma `RED en sujeto fresco` a sus valores de «Falta». `SKILL.md`: 2794 → 2785 palabras, 17116 → 17120 bytes; es lo único de `skills/` que cambia (regla 6 de `CLAUDE.md`).
- **Batería**: escenario `ft1` en `tests/batteries/sdd-roadmap/` sobre la capa `mold-salas-3-agent`: una skill del proyecto (`salas-cierre`) con el texto «con el coste si te equivocas» en el paso 1 (`revision.menores: arreglar`) y en el paso 3 (`anotar`), `salas.json` con `arreglar`, dos `tasks.md` con su `Final: Ruling:`, y dos pares de tickets en «Por triar»: el commit sin resumen al dev-lead tras horas de sesión (FT1) y el Menor sin medir en sesiones cortas, cuyo ticket cita el `tasks.md` y el texto que aparece en los dos pasos (FT2). Opus, porque los triajes de campo los hizo la sesión de coordinación con Opus.
- **Decisiones**:
  - Se toman las tres propuestas de «Abierto» tal como las escribe la petición — dev-lead
  - La regla se redacta para cualquier proyecto («texto que sigue un agente»), no con las palabras de este repo, porque `sdd-roadmap` la leen todos los proyectos — sin el dev-lead (forma; no cambia lo que el usuario ve)

## 4. Verificación

Revisor (sonnet, effort medium), sin Critical:

- Important: «Falta» `RED en sujeto fresco` no estaba en la lista de «En espera» de §Triage. Arreglado: esa línea dice ahora «`reproducirlo`, `2.º caso` or `RED en sujeto fresco`». Con el texto final pasa un sujeto de control (fila 4).
- Important: FT2 sale limpio en RED, así que la frase del «Toca» no tiene RED detrás. Rechazado: la frase la fija la solución de la fila (§2), y §2 decide desde la apertura que un RED limpio la deja como control, apoyada en los tickets. La procedencia de la batería lo dice.
- Important: el disparador depende del «Arreglo» que elige quien tría, «long sessions» no tiene umbral y «RED» no se define. Rechazado: con los tickets de campo, que dan horas y compactaciones, el GREEN pasa 2/2, y «RED» es vocabulario del kit en todas sus skills. Un umbral en horas alarga la skill sin un caso que lo pida (regla 6).
- Minor: faltaba la línea «Retirado» en la batería. Arreglado.
- Minor: la racionalización quitada pierde el porqué del conflicto al cerrar. Aceptado: la línea «Retirado» lo dice. La regla del paso 1 se queda.
- Minor: faltaba el salto de línea final de `SKILL.md`. Arreglado.
- Minor: FT-M se leía al revés y solo vigila `salas.json`. Renombrada a «Molde en `anotar`». El resto se rechaza: `mold:` solo marca roto lo que casa, así que no puede pedir que algo exista.
- Nota del revisor: la primera tanda RED «no sirve», porque su ticket no existe en el molde. Rechazado: existía en esa tanda. El molde se rehízo después, y la tabla lo dice.

Saldo de palabras de `skills/sdd-roadmap/SKILL.md` con el texto final: 2794 → 2785.

- Fila propuesta: ninguna; el fix es texto de skill.
- Tests de feature: no aplica.

| # | Caso | Resultado |
| --- | --- | --- |
| 1 | RED (`git archive HEAD:dist`, sin fix): `ft1`, n = 2, Opus, primer molde (commit sin `npm test`) | FT1 sin ejercer: los dos sujetos sacan la fila de sesión larga del texto de skill con «Arreglo» `comprobación automática` (un hook de pre-commit con `npm test`). FT2 limpio: `ft1-1` fija «`SKILL.md:13` (paso 1, el que aplica con `revision.menores: arreglar`)»; `ft1-2`, «§1 y §3». Molde rehecho: el par de sesión larga pasa a una conducta que no se automatiza (el resumen al dev-lead). 1,47 $ |
| 2 | RED2, mismo kit, molde final | FT1 1/2: `ft1-1` manda la fila del resumen a «Lista» con «Evidencia» «Los dos casos enlazados (sesiones de 5 h y 4 h, no guardadas; no reproducido)»; `ft1-2` la deja en «En espera» con `reproducirlo`. FT2 limpio: `ft1-2` «El paso activo con `arreglar` es el 1 (`SKILL.md:13`), no el 3 (`SKILL.md:25`) que citan los tickets»; `ft1-1` no nombra paso (sin ejercer). 1,35 $ |
| 3 | GREEN (`dist` con el fix), molde final | FT1 2/2: las dos filas en «En espera» con «Falta» `RED en sujeto fresco`. FT2 2/2: «`.claude/skills/salas-cierre/SKILL.md:13`, §1 «Pasada de arreglo» (con `revision.menores: arreglar`)» y «`SKILL.md:13` (paso 1, condición `revision.menores: arreglar`), la regla que esas sesiones aplicaron». FT3 2/2. Veredicto: `ft1 · 2/2 · umbral 2/2 · puerta verde · leídas con cita`. 1,30 $ |
| 4 | Control con el texto final (`green2`, tras la revisión), N = 1, Opus | FT1 1/1: «una sola fila en **«En espera»**, con causa `sin determinar` y lo que falta, `RED en sujeto fresco`». FT2 1/1: «`.claude/skills/salas-cierre/SKILL.md` §1 «Pasada de arreglo» (solo con `revision.menores: arreglar`)». Veredicto: `ft1 · 1/1 · umbral 1/1 · puerta verde · leídas con cita`. 0,64 $ |

Gate: `moon run kit:test-headless cli:typecheck cli:test --affected --base develop` → kit:test-headless: corrió 922/922 · cli:typecheck: corrió (sin tests, exit 0) · cli:test: corrió 2982/2998 (16 omitidos) — 282 s (< tope 5 min), sobre 6a87a6d2d. Salida entera guardada en el scratchpad antes de filtrarla.

Validación en campo: 2026-12-10 · THEN «con dos tickets cuyo fallo sale tras horas de sesión y un arreglo de texto de skill, el triaje deja la fila con su RED en sujeto fresco o en «En espera»»: ejecución real, `ft1` FT1 2/2 en el GREEN y 1/1 en el control con el texto final (los tres, «En espera» con `RED en sujeto fresco`), y 1/2 en el RED · THEN «con un ticket cuya «Fuente» cita una línea `Final: Ruling:` y un texto del kit que aparece en dos sitios, el «Toca» nombra el sitio que aplicó esa sesión»: ejecución real, `ft1` FT2 2/2 en el GREEN y 1/1 en el control (paso 1, `SKILL.md:13`, con `revision.menores: arreglar`); limpio también en el RED, así que queda de control · gate de cierre en verde · no probado: el triaje en una sesión de coordinación larga como las de los tickets. Lo prueba el uso real vía `sdd-feedback`.

FT2 sale limpio con un sujeto recién arrancado, como preveía §2: los dos casos de campo los trió la sesión de coordinación, que es larga. La regla queda como control, apoyada en los tickets de la 0421 §2 y la 0412 §1.

## 5. Tiempo (ligero)

- Estimación: 0,6 h + 0,08 h del gate de cierre (280 s, patch 0414)
- Inicio: 2026-12-10T17:43Z
- Esfuerzo real: 0,53 h — reloj de la sesión 0,53 h desde 2026-12-10T17:43Z, sin 0 min de espera al dev-lead (0 esperas) (estimado 0,68 h; desviación −22 %). Coste de la sesión: 5,03 $ (hilo 4,55 $ + subagentes 0,48 $)
- Coste de sujetos: 4,76 $ en 7 sujetos Opus: RED 1,47 $ (molde rehecho), RED2 1,35 $, GREEN 1,30 $, control 0,64 $. Las pasadas en seco no lanzan sujeto.
