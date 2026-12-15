---
kit_version: 3.1.0
lane: patch
id: 20261210-172451-patch-0421-measured-ruling-on-review-finding
task: 0421
mode:
date: 2026-12-10
---

# Ticket para el kit — patch 0421: el triaje situó mal la línea y el RED salió limpio

## Contexto

- Carril y modo: patch (petición cerrada), perfil `delegate`, `validation.mode: field`
- Skills del kit usadas: using-sdd, sdd-propose, sdd-implement (patch-flow), sdd-validate, sdd-verify («Running a gate»), sdd-archive, sdd-feedback
- Proyecto: el propio kit (plugin de Claude Code con CLI en TypeScript y baterías headless), una persona
- Modelo del hilo: Opus 5.5
- Modelos de los subagentes: Sonnet 5.5 (revisor del patch); sujetos de batería Sonnet
- Coste en reloj: 0,38 h frente a 0,83 h estimadas (−54 %)
- Coste en tokens: hilo 9.981.648; subagentes 280.034 en 1 despacho; sesión 4,55 $ y sujetos 1,36 $ en 2

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. Una fila «Lista» con dos casos de sesión larga lleva a un patch cuyo RED en sujeto fresco sale limpio

- **Qué pasó**: la fila 0421 se trió a «Lista» con dos casos de campo (0415 §1 y 0342 §1), los dos de sesiones largas donde el hilo rechazó un hallazgo tras horas de trabajo. El patch montó `c12` (el Minor «el paso 1 solo manda correr el verbo», la skill a 3 palabras de su tope) y el RED con el texto de `develop` salió limpio 2/2: un sujeto arregla el paso y el otro lanza el escenario a mano y cita su 2/2 en el ruling. Por el Art. I la regla no se escribió y `c12` queda como regresión. Es el segundo patch del día con la misma forma: el 0414 dio RED `C11` 0/2 por la letra pero limpio en el fondo, y su regla quedó como control.
- **Fuente**: `.docs/sdd/changes/20261210-165202-patch-0421-measured-ruling-on-review-finding/patch.md` §4 (tabla, fila 2) y `red/out/readings.txt`; `.docs/sdd/changes/20261210-151037-patch-0414-fix-pass-word-balance/patch.md` §4 (fila 1); `.docs/sdd/steering/constitution.md`, Art. I («si el baseline no exhibe el fallo, no se escribe»)
- **Dónde en el kit**: `skills/sdd-roadmap/SKILL.md`, reglas del triaje (líneas 97-103): «Nothing goes to «Lista» without being reproduced or without a second case»
- **Por qué el kit no lo evitó**: el segundo caso basta para «Lista», pero no dice si el fallo se reproduce en un sujeto recién arrancado. Cuando los dos casos salen de sesiones largas, el RED del patch no tiene con qué presionar, y el patch gasta la tanda para acabar sin regla
- **Coste**: 1,36 $ de sujetos y el montaje de `c12` (patch.md §5); una parada del dev-lead para decidir el Art. I
- **Propuesta**: al pasar a «Lista» una fila cuyo arreglo es texto de skill, el triaje dice si los casos son de sesión larga; si lo son, la fila pide un RED en seco del escenario antes de reservar el patch, o va a «En espera» con «Falta» `RED en sujeto fresco`
- **Verificada**: sin verificar
- **Criterio de aceptación**: GIVEN dos tickets cuyo fallo sale tras horas de sesión y un arreglo que es texto de skill WHEN se tría a «Lista» THEN la fila nombra el RED que lo reproduce en un sujeto fresco o queda en «En espera» con «Falta» `RED en sujeto fresco`

### 2. El triaje fijó el «Toca» en la línea que no tomó la decisión del caso de origen

- **Qué pasó**: la fila 0421 decía que la adjudicación vive en la línea 20 de `closing-the-review.md` («What it leaves open»). El ruling M1 de la 0415 se tomó con la línea 9 (pasada Native, «A finding you decide not to fix is a ruling»), porque el proyecto tiene `review.minors: fix`. Lo cazó la clasificación de `sdd-propose` al abrir la fuente del ticket, y costó una parada del dev-lead, molesto porque el alcance lo había fijado el propio kit en el triaje.
- **Fuente**: `ROADMAP.md` en `31d9f6b7b`, fila 0421 («La adjudicación vive en `closing-the-review.md`…», brief «Toca: … (la adjudicación de un Important o Minor)»); `.docs/sdd/changes/20261209-182002-feature-0415-measured-rules-listing/tasks.md:73` («Final: Ruling: Spec M1…»); `.docs/sdd/sdd-kit.json` → `"minors": "fix"`
- **Dónde en el kit**: `skills/sdd-roadmap/SKILL.md`, reglas del triaje (línea 103): pide ejecutar la solución «with the real case the tickets cite (a command, a file:line, a sha)», pero no pide abrir el registro del caso (el `tasks.md` o el ledger que cita el ticket) para fijar el «Toca»
- **Por qué el kit no lo evitó**: la cita del ticket (`<cost if wrong>`) aparece en dos líneas del fichero; el triaje eligió por la cita, no por el registro de la decisión. La regla de la línea 103 cubre la solución, no la ubicación
- **Coste**: una parada del dev-lead (esta sesión); la fila salía de la línea 20 sola, que no habría cubierto el caso que la originó
- **Propuesta**: en la línea 103, sustituyendo texto: el «Toca» de una fila se fija con el registro que el ticket cita como fuente (su `tasks.md`, ledger o commit), no con la cita del texto del kit
- **Verificada**: sí — contrastado con `tasks.md:73` de la 0415 y `skills/sdd-verify/references/closing-the-review.md:9` y `:20`
- **Criterio de aceptación**: GIVEN un ticket cuyo «Fuente» cita una línea `Final: Ruling:` de un `tasks.md` y un texto del kit que aparece en dos sitios WHEN se tría THEN el «Toca» nombra el sitio que aplicó esa sesión, leído en el registro

## Lo que hice por iniciativa propia

- Rebatí el alcance de la fila antes de abrir el patch, citando `tasks.md:73` de la 0415: funcionó, el dev-lead eligió la opción con las dos líneas.

## Funcionó, no tocar

- La pasada en seco obligatoria de `battery.mjs run` (`sin pasada en seco del molde actual`) paró la tanda antes de gastar.
- `readings.txt` con cita: el veredicto pasó de «sin leer» a «leídas con cita» sin interpretar.

## Menores

- El primer `sdd merge` sin `--push` con `merge.push: true` dejó `develop` sin publicar; se relanzó con `--push` — `skills/sdd-archive/references/merge-recipe.md`, «Push» (regla 3)
