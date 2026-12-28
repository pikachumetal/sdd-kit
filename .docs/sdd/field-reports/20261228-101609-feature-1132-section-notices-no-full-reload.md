---
kit_version: 3.3.0
lane: feature
id: 20261228-101609-feature-1132-section-notices-no-full-reload
task: 1132
mode: full
date: 2026-12-28
---

# Ticket para el kit — feature 1132: `sdd session tokens` corta la medida en el merge de la reserva del id

<!-- cspell:ignore reflog -->

## Contexto

- Carril y modo: feature full
- Skills del kit usadas: sdd-propose, sdd-spec-writing, sdd-grilling, sdd-spec-approval, sdd-spec-review, sdd-parallel-agents,
  sdd-plan-writing, sdd-implement, sdd-implement-native, sdd-tdd, sdd-debugging, sdd-verify, sdd-validate, sdd-roadmap,
  sdd-archive, sdd-feedback
- Proyecto: aplicación web con frontend, API y un editor de terceros; varias personas y varias sesiones a la vez
- Kit: la sesión cargó el 3.2.1 y siguió con el 3.3.0 en el cierre. Las rutas de abajo son del 3.3.0
- Modelo del hilo: Opus 5.6
- Modelos de los subagentes: Opus 5.6 y Sonnet 5.6
- Coste en reloj: unas 4,1 h, sin estimación
- Coste en tokens: hilo, unos 65 millones; subagentes, 13.436.785 en 7 despachos

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. Antes de la fusión, `sdd session tokens` toma como final de la rama el merge de `sdd id claim`

- **Qué pasó**: en el cierre, antes de fusionar, `sdd session tokens --path <worktree> --branch <rama> --artifact <carpeta>` dio
  `Esfuerzo real: 0,04 h`, 1.302.997 tokens de hilo y subagentes «no aplica». `timing.json` salió con `"measured": true` y
  `"clockSeconds": 150`. La misma orden, tras fusionar, dio 4,14 h, 65.544.780 tokens de hilo y 7 despachos. El walkthrough se
  fusionó con «no medido» y hubo que corregirlo en otra fusión.
- **Fuente**: las dos salidas de la orden; `git reflog show <rama>`, que enseña el commit de la reserva a las 12:45:29; y
  `git log --first-parent --merges` de la integración, con un merge a las 12:45:50 cuyo segundo padre es ese commit
- **Dónde en el kit**: `cli/src/session/branches.ts`, `lastMerge`, que usa `untilOf` de `cli/src/session/measure.ts`; se lee en
  `skills/sdd-archive/SKILL.md` paso 2, «Real time», que va antes de la fusión
- **Por qué el kit no lo evitó**: `lastMerge` da por merge de la rama el último cuyo segundo padre está en su línea de primer
  padre. El commit de la reserva está en esa línea y ya está fusionado en la integración, así que cumple la condición hasta que
  llega la fusión final. La salida no avisa de que la medida acaba en ese merge
- **Coste**: unos minutos de diagnóstico, un walkthrough fusionado con datos falsos y una segunda fusión
- **Propuesta**: no contar como fusión de la rama el merge que solo trae la reserva: si la rama tiene commits propios
  posteriores al segundo padre del merge, sigue abierta y la medida no lleva final
- **Verificada**: sin verificar; la causa está contrastada con el código y con las horas de git, el arreglo no se ha probado
- **Criterio de aceptación**: GIVEN una rama creada, reservada con `sdd id claim` y con commits posteriores sin fusionar WHEN se
  corre `sdd session tokens` THEN la medida llega hasta la última respuesta de la sesión AND no acaba en la hora del merge de la
  reserva

## Funcionó, no tocar

- `sdd merge --sync` y `sdd merge`: integraron y fusionaron sin conflictos ni pasos a mano.
- `sdd capability merge`: fusionó el delta de dos capacidades a la primera.

## Menores

- Con el API del dev-lead en marcha, la suite unitaria no compila (`error MSB3027`) y nada en la receta de la base integrada
  dice cómo pasarla sin pararle el entorno; se pasó con la salida de compilación en otra carpeta —
  `skills/sdd-archive/references/closing-suite.md`
