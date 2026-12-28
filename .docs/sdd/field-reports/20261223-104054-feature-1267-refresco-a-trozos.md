---
kit_version: 3.2.0
lane: feature
id: 20261223-104054-feature-1267-refresco-a-trozos
task: 1267
mode: full
date: 2026-12-23
---

<!-- cspell:ignore commitéalos -->

# Ticket para el kit — feature 1267: la integración de la base se niega por un fichero personal modificado

## Contexto

- Carril y modo: feature full
- Skills del kit usadas: sdd-propose, sdd-spec-writing, sdd-spec-review, sdd-spec-approval, sdd-plan-writing,
  sdd-implement-native, sdd-tdd, sdd-verify, sdd-validate, sdd-archive, sdd-feedback
- Proyecto: aplicación web con frontend, API y un editor de terceros; varias personas y varias sesiones a la vez
- Modelo del hilo: Opus 5.5 y Opus 5.6
- Modelos de los subagentes: Opus 5.6 y Sonnet 5.6
- Coste en reloj: 27,84 h frente a 10 h estimadas
- Coste en tokens: hilo 199.200.141; subagentes 17.182.003 en 8 despachos

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. El lint con tipos sale por primera vez en la gate de cierre

- **Qué pasó**: la gate completa, de 28 min, acabó en rojo solo por un aviso del lint con tipos. El pre-commit del
  proyecto pasa el lint sin tipos, así que ningún commit lo enseñó.
- **Fuente**: el registro de la gate, `28:04` de total y `rojo` en la tarea del frontend; el walkthrough de la feature, §4.1
- **Dónde en el kit**: `skills/sdd-verify/SKILL.md`, «Running a gate», punto 4
- **Por qué el kit no lo evitó**: el punto 4 da por hecho que el lint no está en la gate y que el pre-commit lo comprueba.
  Con una gate que lo incluye y un pre-commit parcial, nadie lo pasa antes.
- **Coste**: una gate en rojo y repetir la tarea entera
- **Propuesta**: antes de lanzar la gate, si una de sus tareas incluye un lint que el pre-commit no pasa igual, correr ese
  lint solo
- **Verificada**: sin verificar
- **Criterio de aceptación**: GIVEN una gate con lint con tipos y un pre-commit sin tipos, WHEN el agente va a lanzar la
  gate, THEN corre antes el lint de la gate, solo

### 2. `sdd merge --sync` se niega por un fichero versionado que la persona tiene modificado

- **Qué pasó**: `node sdd.js merge --sync --project-root .` en Git Bash →
  `base: '<rama>' tiene cambios sin commitear; commitéalos antes de integrar la base`. El único cambio era un fichero de
  preferencias de la persona, que la base no tocaba. Hubo que integrar con `git merge` y juntar a mano el roadmap, que
  `--sync` habría unido por id.
- **Fuente**: la salida de la orden y `git status --short`, con una sola línea
- **Dónde en el kit**: `skills/sdd-archive/references/merge-recipe.md`, «Its outputs», y la orden `merge --sync` de la CLI
- **Por qué el kit no lo evitó**: la tabla atribuye ese mensaje solo a `--verify`, y no hay salida para un cambio que no es
  de la feature
- **Coste**: un conflicto resuelto a mano; tiempo no medido
- **Propuesta**: que `--sync` avise y siga cuando los ficheros modificados no están en el diff de la base, como hace
  `git merge`; y que la tabla nombre también `--sync`
- **Verificada**: sí — `git merge --no-ff --no-commit` integró la misma base sin tocar ese fichero
- **Criterio de aceptación**: GIVEN un worktree con un fichero versionado modificado que la base no cambia, WHEN corre
  `sdd merge --sync`, THEN integra la base, une los registros por id y deja ese fichero como estaba

## Lo que hice por iniciativa propia

- Recorrer el guion otra vez con el código final antes de la gate. Una lectura rara al reabrir resultó ser de otra
  pestaña, y el guion salió con ese aviso.

## Funcionó, no tocar

- El contraste de un rojo con un worktree limpio de la base: separó en minutos un fallo heredado de uno de la rama.
- La revisión final por ejes y su re-revisión: encontraron defectos que la suite no veía.

## Menores

- `sdd ledger rulings` saca también los rulings que otro posterior anuló — `skills/sdd-implement-native/SKILL.md`, «Finish»
- Un paso del guion que pedía esperar a que un botón se activara se leyó como pulsarlo —
  `skills/sdd-validate/references/dev-validation.md`
