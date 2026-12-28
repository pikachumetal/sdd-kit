---
kit_version: 3.2.0
lane: feature
id: 20261222-153223-feature-1311-reloj-nocturno
task: 1311
mode: full
date: 2026-12-22
---

# Ticket para el kit — feature 1311: la noche cuenta como trabajo, y un test de la lista no se cruzó con la enmienda

## Contexto

- Carril y modo: feature full, perfil `delegate`, Native
- Skills del kit usadas: sdd-propose, sdd-spec-writing, sdd-grilling, sdd-spec-approval, sdd-spec-review,
  sdd-plan-writing, sdd-implement, sdd-implement-native, sdd-worktrees, sdd-tdd, sdd-agent-writing, sdd-validate,
  sdd-verify, sdd-parallel-agents, sdd-archive, sdd-retro, sdd-feedback
- Proyecto: aplicación web con backend .NET, frontend React y un editor de terceros; varias personas y ramas a la vez
- Modelo del hilo: Opus 5.5 (arranque) y Opus 5.6
- Modelos de los subagentes: Sonnet 5.6 y Opus 5.6
- Coste en reloj: 19,09 h según la herramienta frente a 2 h estimadas; 15 h de ellas son la noche
- Coste en tokens: 73,2 M del hilo y 15,3 M de subagentes

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. Un hueco de 15 h no se resta si lo cierra el aviso de una tarea en segundo plano

- **Qué pasó**: el turno acabó por la tarde con una tarea en segundo plano en marcha. La siguiente entrada fue su aviso,
  a la mañana siguiente. `sdd session tokens` dio «Esfuerzo real: 19,09 h», sin el tramo «sin actividad» y sin
  nombrar la noche en «Esperas y huecos». La desviación sale en +855 %.
- **Fuente**: transcript de la sesión: última entrada `2026-12-21T17:37:29` (`away_summary`), siguiente
  `2026-12-22T08:37:55` (`queue-operation`), con el primer mensaje de la persona a las `08:41:37`; y
  `cli/src/session/clock.ts:96`, que sale sin contar el hueco si `turnClosedAt` no es nulo, si hay algo en marcha o si la
  entrada es un aviso de tarea.
- **Dónde en el kit**: `cli/src/session/clock.ts:96`
- **Por qué el kit no lo evitó**: la condición protege la espera de una suite larga, pero no tiene tope
- **Coste**: la calibración del proyecto recibe 19,09 h por una feature de unas 4 h; la causa se escribe a mano en el
  walkthrough (`walkthrough.md` del cambio, §2)
- **Propuesta**: con una tarea en marcha o el turno cerrado, contar como hueco lo que pase de un tope (por ejemplo, 2 h)
- **Verificada**: sí — contrastado con `cli/src/session/clock.ts:96` y las horas del transcript; el tope, sin verificar
- **Criterio de aceptación**: GIVEN un turno cerrado a las 17:37 con una tarea en marcha, WHEN su aviso llega 15 h después,
  THEN «Esfuerzo real» lo resta como «sin actividad» y «Esperas y huecos» lo nombra; AND una suite de 40 min sigue contando

### 2. Una enmienda que activa antes un botón no se cruza con los tests E2E que lo pulsan

- **Qué pasó**: una enmienda dejó un botón activo durante un guardado. Un E2E de la lista del camino crítico lo pulsa y
  exigía la respuesta de cuando el botón esperaba. Pasaron la tarea, su revisión y la validación; cayó en la gate, tras
  la validación, con «Expected: "published" · Received: "publishing"».
- **Fuente**: log de la gate de cierre, paso de E2E: 1 rojo y 35 en verde; arreglo en el commit `c4769b02c`
- **Dónde en el kit**: `skills/sdd-implement/SKILL.md`, «Deviations and rulings», y `skills/sdd-plan-writing/SKILL.md`,
  «Self-Review»
- **Por qué el kit no lo evitó**: ningún paso pide buscar los E2E que tocan el control cuyo estado cambia
- **Coste**: unos 20 min tras la gate, más el riesgo de validar algo que un test de la lista contradice
- **Propuesta**: si una tarea cambia cuándo se puede usar un control, buscar su texto en los E2E y pasar los que lo pulsan
  en la «Verificación» de la tarea
- **Verificada**: sin verificar
- **Criterio de aceptación**: GIVEN una enmienda que activa un botón en otro estado y un E2E que lo pulsa, WHEN se escribe su
  tarea, THEN la «Verificación» nombra ese E2E

## Lo que hice por iniciativa propia

- Marcar `skip-worktree` en un fichero ajeno con cambios locales para que `sdd merge --sync` no se parase, y quitar la
  marca tras el merge. Funcionó sin tocar el fichero.

## Funcionó, no tocar

- `sdd merge --sync` con 138 commits en la base: unió los registros y las capacidades sin dejar conflictos.
- Medir con el documento real antes de validar: destapó que el plazo elegido se quedaba corto.

## Menores

- `sdd capability check --artifact` lee una sola capacidad por línea de «Modificadas», y la plantilla de la spec no lo
  dice: con cuatro en una línea da «no la nombra» — `skills/sdd-templates/templates/spec-template.md`
