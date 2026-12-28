---
kit_version: 3.3.0
lane: feature
id: 20261228-110240-feature-0474-separate-process-wait-time
task: 0474
mode: lite
date: 2026-12-28
---

# Ticket para el kit — feature 0474: la medida sobre transcripts miró una sola forma de entrada, y el worktree de la revisión falló dos veces

## Contexto

- Carril y modo: feature lite
- Skills del kit usadas: `sdd-propose`, `sdd-spec-writing`, `sdd-grilling`, `sdd-spec-approval`, `sdd-spec-review`, `sdd-implement`, `sdd-implement-native`, `sdd-worktrees`, `sdd-tdd`, `sdd-validate`, `sdd-verify`, `sdd-parallel-agents`, `sdd-archive`, `sdd-retro`, `sdd-feedback`
- Proyecto: CLI en TypeScript y plugin de skills
- Modelo del hilo: claude-opus-5-6
- Modelos de los subagentes: claude-opus-5-6 y claude-sonnet-5-6
- Coste en reloj: 0,49 h frente a 0,75 h estimadas (-35 %)
- Coste en tokens: 13.949.424 del hilo y 4.770.284 de subagentes; 12,82 $

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. La spec midió el texto de los avisos y no la forma de la entrada que los lleva

- **Qué pasó**: la decisión 2 de la spec dio por buena la regla «subagente si el resumen empieza por `Agent "`» con 971 avisos reales. Todos eran mensajes de usuario. Si el aviso llega con el turno abierto, Claude Code lo guarda como adjunto (`type: "attachment"`, `attachment.type: "queued_command"`), y el reloj lo descartaba: ese subagente nunca constaba en marcha. Los tests, escritos con la misma forma, tampoco lo vieron. Lo encontraron los tres ejes de la revisión final, cada uno midiendo transcripts.
- **Fuente**: la spec de la 0474, «✋ Decisiones que he tomado yo», punto 2; `cli/src/session/clock.ts`, `queuedNotice`; el informe de la segunda revisión: 1.616 avisos encolados en este PC, 183 de subagente.
- **Dónde en el kit**: `skills/sdd-spec-approval/SKILL.md` §1, «run each real case the spec cites»
- **Por qué el kit no lo evitó**: la regla pide correr los casos que la spec cita, y esos salían bien. No pide contar cuántos casos reales quedan fuera del filtro con el que se midió.
- **Coste**: una pasada de arreglos y una segunda revisión de 573.058 tokens (`walkthrough.md` §2 de la 0474).
- **Propuesta**: cuando una decisión se apoya en un recuento sobre datos reales, contar también las apariciones que el filtro descarta (aquí, `<task-notification>` en entradas que no son de usuario).
- **Verificada**: sin verificar
- **Criterio de aceptación**: GIVEN una spec cuya regla se midió sobre transcripts con el filtro `type: "user"`, y transcripts donde el mismo aviso aparece también como adjunto, WHEN corre la pasada de coherencia, THEN la spec nombra las apariciones que quedan fuera del filtro, o las incluye.

### 2. `git worktree add` de `sdd review brief` volvió a fallar en Windows

- **Qué pasó**: `node dist/cli/bin/sdd.js review brief <spec.md> --re-review 64eef996f --findings <fichero>`, en Git Bash → `git worktree add: error: unable to stat just-written file .docs/sdd/changes/20261014-122606-feature-0181-upstream-watch/spec.md: No such file or directory`. El segundo intento falló con otro fichero. El tercero, la misma orden sin cambiar nada, salió. Después de cada fallo no quedaba carpeta ni registro del worktree.
- **Fuente**: la salida de esa orden; la fila de `.docs/sdd/steering/debt.md` «`git worktree add` de `sdd review brief` falla a ratos en Windows»
- **Dónde en el kit**: `cli/src/review/prepare.ts`, `ensureWorktree`
- **Por qué el kit no lo evitó**: la causa sigue sin determinar, y el verbo no reintenta.
- **Coste**: unos 3 min y dos intentos. Es la tercera sesión con el fallo, tras las de los tickets 0405 y 0454.
- **Propuesta**: que el verbo repita `git worktree add` hasta dos veces si el error es `unable to stat just-written file` y no quedó carpeta.
- **Verificada**: sin verificar; repetir la orden a mano bastó aquí y en la 0405, y no en la 0454
- **Criterio de aceptación**: GIVEN un `git worktree add` que falla una vez con ese error, WHEN se ejecuta `sdd review brief`, THEN escribe el paquete y los encargos, avisa del reintento y sale con 0.

## Lo que hice por iniciativa propia

- Recorrer cada THEN con la CLI construida sobre transcripts escritos en disco, con un script único: 16 casos en segundos. Funcionó.

## Funcionó, no tocar

- Los tres ejes de la revisión final midieron sobre datos reales por su cuenta, y coincidieron en el único fallo de comportamiento.

## Menores

- El fixture de transcript real de la 0271 perdió el `<summary>` de sus avisos al anonimizarlo, y ya no distingue un subagente de un proceso — `cli/test/session/timing.test.ts`
