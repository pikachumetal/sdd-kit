---
kit_version: 3.2.0
lane: feature
id: 20261222-093551-feature-0150-monitor-read-api
task: 0150
mode: full
date: 2026-12-22
---

# Ticket para el kit — feature 0150: el cierre choca en las reglas de una capacidad y el gate de validación sale rojo por diseño

## Contexto

- Carril y modo: feature full, perfil delegate, ejecución Native
- Skills del kit usadas: sdd-propose, sdd-spec-writing, sdd-grilling, sdd-spec-approval, sdd-spec-review,
  sdd-parallel-agents, sdd-plan-writing, sdd-implement, sdd-worktrees, sdd-tdd, sdd-implement-native, sdd-validate,
  sdd-verify, sdd-archive, sdd-retro, sdd-feedback
- Proyecto: repositorio de plantillas de aplicación, backend .NET y dos frontends, una persona
- Modelo del hilo: Opus 5.5 hasta la validación; Opus 5.6 en el cierre
- Modelos de los subagentes: Opus 5.5 y Sonnet 5.5
- Coste en reloj: 3,26 h frente a 9 h estimadas de implementación
- Coste en tokens: 135,9 M en el hilo y 12,7 M en subagentes al empezar el cierre

El proyecto declara la versión 3.2.0 y el plugin cargado es el 3.2.1.

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. Con «Camino crítico», el gate de cierre de la validación sale rojo por diseño

- **Qué pasó**: el gate corrió dos veces antes de validar y la segunda dio 389/395. Los 6 rojos eran el check de la lista
  sobre los tests de feature, que no se borran hasta el cierre. Hubo que leer el log para separar ese rojo de uno real.
- **Fuente**: salida de `pnpm test` (`ℹ pass 389`, `ℹ fail 6`), citada en §4.1 del walkthrough de la feature; la deuda
  del proyecto tiene otros dos cierres con el mismo caso.
- **Dónde en el kit**: `skills/sdd-validate/SKILL.md`, «Order» paso 1, y
  `skills/sdd-archive/references/closing-suite.md`, «With «Camino crítico»».
- **Por qué el kit no lo evitó**: borra los tests en `sdd-archive`, pero pide el gate verde antes, en `sdd-validate`, y
  no dice qué hacer con ese rojo.
- **Coste**: una pasada de gate leída a mano por cierre; unos 8 min la pasada en esta máquina.
- **Propuesta**: que `sdd-validate` diga que, con «Camino crítico», el rojo cuyas líneas son todas `fuera:` o
  `ya-en-base:` de tests que añade la rama se anota como esperado, y que el gate verde se exige tras el borrado.
- **Verificada**: sin verificar
- **Criterio de aceptación**: GIVEN un proyecto con «Camino crítico» y una rama con tests de feature, WHEN
  `sdd-validate` corre el gate y solo falla el check por esos tests, THEN la línea `Gate:` lo nombra como rojo esperado,
  sin volver a `sdd-implement`, y el cierre no fusiona sin el gate repetido sobre el árbol ya borrado.

### 2. Tras resolver un conflicto de Markdown, el cierre no lintea antes del gate

- **Qué pasó**: al resolver a mano una capacidad quedó una línea de 137 caracteres. `sdd capability check` la dio por
  válida y la cazó el gate entero, con `error MD013/line-length Line length [Expected: 120; Actual: 137]`.
- **Fuente**: salida de `pnpm test` (`ℹ duration_ms 495134`) sobre el merge de sincronización.
- **Dónde en el kit**: `skills/sdd-archive/references/merge-recipe.md`, «Integrated base», punto `base: conflicto en`.
- **Por qué el kit no lo evitó**: manda commitear el merge en cuanto no quedan conflictos; el lint de docs solo se nombra
  en `sdd-feedback`. El error es mío: el largo se podía mirar antes.
- **Coste**: 8 min de gate y otra vuelta de arreglo.
- **Propuesta**: antes de commitear el merge, pasar el lint de docs del proyecto sobre los `.md` resueltos.
- **Verificada**: sí — contrastado con `skills/sdd-archive/references/merge-recipe.md`, que no nombra el lint
- **Criterio de aceptación**: GIVEN un `--sync` con un `.md` en conflicto y un lint de docs declarado, WHEN el agente lo
  resuelve con una línea demasiado larga, THEN el lint la señala antes del commit del merge y del gate.

### 3. Dos features que amplían la misma regla de una capacidad siempre chocan

- **Qué pasó**: dos features en paralelo ampliaron cuatro entradas de «Reglas de la capacidad», cada una un párrafo
  largo. `sdd merge --sync` dejó cinco bloques en conflicto por fichero, aunque los dos lados solo añadían al final.
- **Fuente**: salida de `sdd merge --sync` (`base: conflicto en <capacidad>.md`, dos ficheros) y sus marcadores.
- **Dónde en el kit**: `sdd merge --sync` (CLI) y la forma de «Reglas de la capacidad» que fusiona
  `sdd capability merge`; fichero de la CLI no localizado.
- **Por qué el kit no lo evitó**: une requisitos añadidos al final, pero una regla es un solo párrafo y el delta la
  sustituye entera.
- **Coste**: unos 5 min, sin respaldo; se repite con cada par de features sobre la misma capacidad.
- **Propuesta**: que `--sync` compare cada regla como lista de cláusulas separadas por `;` y junte las que cada lado añade
  si ninguno cambia las de la base.
- **Verificada**: sin verificar
- **Criterio de aceptación**: GIVEN una regla «A; B.» en la base, «A; B; C.» en la rama y «A; B; D.» en el destino, WHEN
  corre `sdd merge --sync`, THEN queda «A; B; D; C.» sin conflicto; y si un lado cambia B, sigue en conflicto.

## Lo que hice por iniciativa propia

- Con la API del usuario abierta y el binario bloqueado, pasé los tests en un worktree aparte sobre el mismo commit en
  lugar de parar su proceso. Funcionó.

## Funcionó, no tocar

- La re-revisión única con contexto fresco: dio por resueltos los hallazgos y encontró un menor nuevo.
- `--verified-at`: tras un arreglo solo de docs, el merge no repitió el gate.
- El contraste de un rojo con el fichero solo, en la rama y en la base: distinguió un test inestable en menos de 2 min.

## Menores

- Lancé a la vez dos suites de tooling que prueban puertos reales de la máquina y dos tests cayeron; en solitario
  pasan — `skills/sdd-archive/references/merge-recipe.md`, «A red suite»
