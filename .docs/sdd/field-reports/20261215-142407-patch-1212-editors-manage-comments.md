---
kit_version: 3.1.0
lane: patch
id: 20261215-142407-patch-1212-editors-manage-comments
task: 1212
mode:
date: 2026-12-15
---

# Ticket para el kit — patch 1212: un rojo de E2E en la gate de cierre no tiene contraste en sdd-validate

## Contexto

- Carril y modo: patch (petición cerrada del dev-lead)
- Skills del kit usadas: sdd-propose, sdd-implement, sdd-tdd, sdd-validate, sdd-archive, sdd-feedback, sdd-upgrade
- Proyecto: API .NET y SPA con editor de documentos embebido, varias personas, monorepo con moon
- Modelo del hilo: claude-opus-5-5
- Modelos de los subagentes: claude-sonnet-5-5 (un revisor del patch)
- Coste en reloj: 0,57 h de esfuerzo frente a 1,6 h estimadas; reloj de la sesión 3,11 h, con 153 min de espera
- Coste en tokens: 18,4 M del hilo y 0,6 M de subagentes, 7,78 $ al medir antes del cierre

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. Un rojo de la gate de cierre en `sdd-validate` no tiene el contraste con la base que sí tiene el cierre

- **Qué pasó**: la gate de cierre dio rojo en un E2E de la lista que el roadmap ya registraba como inestable. `sdd-validate`
  solo prevé que un fallo vuelva a `sdd-implement` como tarea; no dice cómo saber si el rojo es de la rama. El agente paró,
  el dev-lead decidió repasar solo lo fallido, volvió a fallar (con un segundo E2E), y solo una pasada A/B con la línea del
  fix quitada sin commit y vuelta a poner (rojo, verde, verde con el mismo código) mostró que el rojo no seguía a la rama.
- **Fuente**: `patch.md` del cambio, §4, línea `Gate:`; `sdd session tokens` → esperas de 33 y 95 min durante esas tandas
- **Dónde en el kit**: `skills/sdd-validate/SKILL.md`, «A failure goes back to `sdd-implement`»; el contraste existe solo
  en `skills/sdd-archive/references/merge-recipe.md`, «A red suite»
- **Por qué el kit no lo evitó**: el contraste con un worktree de la base está atado al merge de sincronía del cierre; en
  la gate de `sdd-validate` un rojo se da por de la rama
- **Coste**: ~2 h de reloj entre la gate y la decisión, casi todo espera de tandas E2E; la causa (inestabilidad previa)
  está respaldada por la fila del roadmap que cita el mismo síntoma
- **Propuesta**: en `sdd-validate`, un rojo de la gate de cierre en un test que la rama no toca pasa primero por «A red
  suite» (fichero a solas en la rama y en un worktree de la base); solo «pasa sin la rama, rojo en la rama» vuelve a
  `sdd-implement`
- **Verificada**: sin verificar
- **Criterio de aceptación**: GIVEN una rama que no toca `e2e/` ni el código que recorre un E2E, y la gate de cierre en
  rojo en ese E2E · WHEN el agente sigue `sdd-validate` · THEN contrasta el fichero en un worktree de la base antes de
  abrir una tarea o parar, y el mensaje dice el veredicto `base:`

### 2. `sdd-validate` no recuerda los pasos del proyecto que van antes de la gate

- **Qué pasó**: las instrucciones del proyecto piden escribir la nota de novedades antes de la gate de cierre; el agente
  la escribió después, ya en el cierre, y tuvo que pasar aparte la tarea que la valida
- **Fuente**: instrucciones del proyecto (tabla de skills por zona: «Cerrar una feature o un patch (antes de la gate de
  cierre)»); historial de la sesión
- **Dónde en el kit**: `skills/sdd-validate/SKILL.md`, «Order», paso 1
- **Por qué el kit no lo evitó**: el paso 1 remite a la gate de `operations.md` y no a lo que las instrucciones del
  proyecto ponen antes de ella; la regla existía en el proyecto y no la apliqué
- **Coste**: ~5 min y una pasada extra de los tests de la raíz
- **Propuesta**: el paso 1 de `sdd-validate` lee en `AGENTS.md`/`CLAUDE.md` lo que va «antes de la gate de cierre» y lo
  hace primero
- **Verificada**: sin verificar
- **Criterio de aceptación**: GIVEN un proyecto cuyo `AGENTS.md` pide un paso «antes de la gate de cierre» · WHEN
  `sdd-validate` llega al paso 1 · THEN ese paso está hecho y commiteado antes de lanzar la gate

## Lo que hice por iniciativa propia

- Discriminar un rojo inestable con una pasada A/B: quitar sin commit la línea del fix, pasar los tests rojos, volver a
  ponerla y pasarlos otra vez en el mismo entorno. Con el mismo código salió rojo y verde: el patch no los rompía.
  Funcionó y es más barato que un worktree de la base cuando el fix es de una línea.
- Simular `sdd capability merge` y `capability check` sobre una copia de `capabilities/` en el scratchpad antes del
  commit del fix, para validar el delta sin esperar al cierre. Destapó que hacía falta un `MODIFIED` más.

## Funcionó, no tocar

- «A red suite» del cierre: el fichero a solas y la tarea entera en la rama y en la base separaron bien un test
  inestable de Vitest, y la fila de deuda salió con lo que pide.
- `sdd merge` rechazó un merge con conflicto en el roadmap y un segundo `--sync` dejó solo ese fichero por resolver.

## Menores

- `sdd capability check --artifact` antes del merge da error por un `ADDED` que «no está en capabilities»: solo vale
  tras la fusión, y no lo dice — `cli` (`capability check`)
- `sdd roadmap publish` publicó la fila y dejó el árbol local con el roadmap reordenado y modificado; el `merge --ff-only`
  posterior se negó hasta igualarlo a mano — `cli` (`roadmap publish`)
- Tras integrar la base, `backend:test-docbuilder` falló entero porque el contenedor del editor estaba parado; «After
  the sync merge» no pide comprobar que el entorno sigue arriba antes de las suites que lo necesitan —
  `skills/sdd-archive/references/closing-suite.md`
