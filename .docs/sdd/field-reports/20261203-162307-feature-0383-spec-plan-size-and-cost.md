---
kit_version: 3.0.6
lane: feature
id: 20261203-162307-feature-0383-spec-plan-size-and-cost
task: 0383
mode: spike
date: 2026-12-03
---

# Ticket para el kit — feature 0383: spike sobre qué pesa en la spec y el plan, y en qué fase se va el coste

## Contexto

- Carril y modo: feature spike
- Skills del kit usadas: sdd-propose, sdd-spec-writing, sdd-spec-approval, sdd-plan-writing, sdd-implement, sdd-implement-native, sdd-worktrees, sdd-tdd, sdd-validate, sdd-verify, sdd-archive, sdd-retro, sdd-feedback
- Proyecto: el propio kit (plugin de Claude Code, Markdown y CLI en TypeScript), una persona
- Modelo del hilo: Opus 5.5
- Modelos de los subagentes: Opus 5.5 (revisión final, eje Spec, y re-revisión)
- Coste en reloj: 0,82 h frente a 2,5 h estimadas
- Coste en tokens: 27.036.262 del hilo y 5.034.618 de subagentes; 14,78 $

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. Un ruling de la ejecución contradijo una decisión del dev-lead y nadie paró

- **Qué pasó**: el dev-lead eligió el umbral como «la suma de las medianas de las secciones que se pagan». En la Task 2 dejé «Hallazgos de la review» fuera de la suma con un `Ruling:` en el ledger, aunque la propia research le daba el veredicto «paga». La revisión final (eje Spec) lo marcó Important, y hubo que rehacer el umbral en la pasada de fix. Al rehacerlo saqué la cabecera de la spec con un motivo falso, y la re-revisión lo volvió a marcar Important.
- **Fuente**: `tasks.md` de la carpeta del cambio, `## Rulings` (línea «Task 2: Ruling: «Hallazgos de la review» fuera del umbral…» y la nota «Superados por la pasada de fix»); `walkthrough.md` §4.2 y §4.3.
- **Dónde en el kit**: `skills/sdd-implement/SKILL.md`, «Deviations and rulings». La regla existe: aplicar algo distinto de una línea de «Decisiones tomadas con el dev-lead» es una desviación, y un ruling no sirve para eso.
- **Por qué el kit no lo evitó**: la regla existía y no la apliqué. El ruling parecía «método» (quién lee la sección), no «cambio de una decisión». Ningún paso de la Task 2 compara cada ruling con las líneas del dev-lead antes de escribirlo.
- **Coste**: un Important en la revisión final y otro, nuevo, en la re-revisión; un commit de arreglos que quedó sin revisar. La re-revisión costó 2.752.332 tokens (`sdd session tokens`, `walkthrough.md` §2).
- **Propuesta**: en `sdd-implement-native`, «Rulings, not stalls», antes de escribir un `Ruling:`, buscar en «Decisiones tomadas con el dev-lead» de la spec la línea de su tema. Si el ruling cambia lo que esa línea dice, es una desviación y para. La frase sustituye a otra del mismo párrafo, para no alargar la skill.
- **Verificada**: sin verificar
- **Criterio de aceptación**: GIVEN una spec con la línea del dev-lead «umbral = suma de las secciones que pagan» y una research que marca la sección X «paga», WHEN el ejecutor decide dejar X fuera de la suma, THEN para con ✋ como desviación y no escribe un `Ruling:`.

### 2. El plan dio por hecha una capacidad de la CLI sin leerla, y el código quedó muerto

- **Qué pasó**: la decisión 4 del plan decía que un `Read` de `dist/skills/<nombre>/SKILL.md` marca frontera de fase. El script lo implementó, pero `cli/src/session/clock.ts` solo guarda `skill` y `command` de cada llamada, así que esa rama nunca se ejecutaba. Lo cazó la re-revisión; la revisión final lo había dado por arreglado al pedir solo que existiera.
- **Fuente**: `walkthrough.md` §3, tercera línea; enmienda de la decisión 7 en `spec.md`; `cli/src/session/clock.ts`.
- **Dónde en el kit**: `skills/sdd-plan-writing/SKILL.md`. No localizo un paso que pida leer la firma real de una API interna que el plan da por buena.
- **Por qué el kit no lo evitó**: el self-review del plan comprueba la cobertura de la spec, no los supuestos técnicos sobre el código que se reutiliza.
- **Coste**: una enmienda de la spec, una vuelta de arreglos y un hallazgo abierto en la re-revisión; sin cifra aparte («sin respaldo»).
- **Propuesta**: en el self-review de `sdd-plan-writing`, cada decisión técnica que dependa de una función existente cita su `fichero:línea`, leído en esta sesión.
- **Verificada**: sin verificar
- **Criterio de aceptación**: GIVEN un plan cuya decisión depende de un campo que la función reutilizada no devuelve, WHEN se hace el self-review, THEN la decisión no tiene `fichero:línea` que la respalde y el self-review la marca.

## Lo que hice por iniciativa propia

- Contrastar cada tabla del spike con la CLI (`sdd session tokens --json`, y secciones = total del fichero) dentro del propio script, que sale con 1 si no cuadra. Funcionó: cazó un corte en el merge que descuadraba las fases.

## Funcionó, no tocar

- Reutilizar `cli/src/session/` desde un `.mjs` suelto: medir por fase no pidió reescribir el parser de transcripts.
- La re-revisión única de `sdd-verify` cazó lo que la pasada de fix rompió.

## Menores

- `sdd id next --reserve --count 4` pasó de los 120 s del tool y acabó bien en segundo plano; causa sin respaldo — no localizado.
- La decisión 2 de la spec decía que la 0340 no tenía `plan.md`, y sí lo tiene; se corrigió con una enmienda — `skills/sdd-spec-approval/SKILL.md`, pasada de coherencia (no comprueba los datos de la muestra).
