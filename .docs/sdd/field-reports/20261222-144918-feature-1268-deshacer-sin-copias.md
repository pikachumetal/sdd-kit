---
kit_version: 3.2.0
lane: feature
id: 20261222-144918-feature-1268-deshacer-sin-copias
task: 1268
mode: full
date: 2026-12-22
---

# Ticket para el kit — feature 1268: una enmienda que amplía no reestima, y un guion que no se recorrió tal cual

## Contexto

- Carril y modo: feature full, perfil `delegate`, Native
- Skills del kit usadas: sdd-propose, sdd-spec-writing, sdd-grilling, sdd-spec-approval, sdd-spec-review,
  sdd-parallel-agents, sdd-plan-writing, sdd-implement, sdd-implement-native, sdd-tdd, sdd-agent-writing, sdd-validate,
  sdd-verify, sdd-debugging, sdd-archive, sdd-feedback
- Proyecto: aplicación web con backend .NET y frontend React, parches de texto sobre un motor de terceros; varias
  personas y varias ramas abiertas a la vez
- Modelo del hilo: Opus 5.5 y Opus 5.6
- Modelos de los subagentes: Opus 5.6 y Sonnet 5.6
- Coste en reloj: 8,71 h frente a 1,5 h de implementación estimadas
- Coste en tokens: hilo 80.213.174; subagentes 20.295.150 en 8 despachos

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. Una enmienda que amplía el alcance deja la estimación de la spec original

- **Qué pasó**: la medida desmintió la causa de la spec, el dev-lead aprobó ampliar con una tarea nueva sobre el motor de
  terceros, y la estimación siguió en 1,5 h y «3 tasks». El cierre dio +481 %, una cifra que no calibra nada.
- **Fuente**: «Estimación y esfuerzo» y «Enmiendas» de la spec; `sdd session tokens` → `Esfuerzo real: 8,71 h`.
- **Dónde en el kit**: `skills/sdd-implement/SKILL.md`, «Deviations and rulings», y `references/control-profiles.md`
  («Deviation») de `sdd-propose`.
- **Por qué el kit no lo evitó**: pide corregir la spec, su línea de «Enmiendas» y una tarea nueva; no nombra la estimación.
- **Coste**: ninguno en reloj; una fila del registro de estimación sin valor. El reparto de las horas, sin respaldo.
- **Propuesta**: una enmienda que añade una tarea añade también su estimación, junto a la original, y el cierre compara con la
  suma.
- **Verificada**: sin verificar.
- **Criterio de aceptación**: GIVEN una spec aprobada con 1,5 h y 3 tasks, WHEN se aprueba una enmienda que añade una task,
  THEN «Estimación y esfuerzo» lleva la línea de la enmienda con sus horas AND la desviación del walkthrough se calcula sobre
  la suma.

### 2. El guion presentado no era el que se recorrió

- **Qué pasó**: el recorrido automático movía el cursor antes del paso que se validaba, y el guion no lo decía; tampoco
  decía que la tecla de deshacer se pulsa una sola vez. El dev-lead dio el paso por fallido. No era un fallo del cambio: se
  descartó repitiendo el paso con y sin el parche.
- **Fuente**: la sesión; «4.2 Smoke / tests» del walkthrough.
- **Dónde en el kit**: `skills/sdd-validate/references/dev-validation.md`, la fila «Run the exact steps the person will type».
- **Por qué el kit no lo evitó**: la regla existía y no la apliqué del todo: escribí el guion después del recorrido, y nada
  pide comparar los dos.
- **Coste**: una vuelta de validación; minutos sin respaldo.
- **Propuesta**: escribir el guion antes, recorrerlo paso a paso desde ese texto y, antes de presentarlo, casar cada acción del
  recorrido con un paso. Una acción sin paso se añade al guion o se quita del recorrido.
- **Verificada**: sin verificar.
- **Criterio de aceptación**: GIVEN un recorrido con una acción que el guion no lleva, WHEN la sesión va a presentar el guion,
  THEN el guion gana ese paso o el recorrido se repite sin él.

### 3. `sdd merge --sync` se para por un fichero ajeno que la base no toca

- **Qué pasó**: un fichero de configuración versionado, que cambia una herramienta del usuario, estaba modificado sin ser del
  cambio. `node …/sdd.js merge --sync --project-root "<worktree>"`, en Git Bash, contestó: `base: '<rama>' tiene cambios sin
  commitear` y pidió un commit antes de seguir. Ese commit publicaba algo ajeno, y descartar el cambio lo perdía.
- **Fuente**: salida del comando en la sesión; `git status --short`.
- **Dónde en el kit**: `sdd merge --sync` y `skills/sdd-archive/references/merge-recipe.md`, «Its outputs», cuya salida es
  `commit them`.
- **Por qué el kit no lo evitó**: no distingue un cambio de la feature de uno ajeno que la base no toca.
- **Coste**: unos minutos, sin respaldo; el riesgo es commitear lo ajeno.
- **Propuesta**: si ningún fichero sin commitear está en el diff de la base, integrar y nombrarlos en la salida; si alguno lo
  está, pararse como hoy.
- **Verificada**: sí — con el fichero marcado con `git update-index --skip-worktree`, el mismo comando integró la base y el
  fichero quedó con la misma huella.
- **Criterio de aceptación**: GIVEN un fichero versionado modificado que la base no cambia, WHEN corre `sdd merge --sync`, THEN
  integra la base, el fichero sigue modificado y la salida lo nombra.

## Lo que hice por iniciativa propia

- Marcar el fichero ajeno con `--skip-worktree` solo mientras duraban los dos merges, comprobar su huella y quitar la marca.
- Mirar si el supuesto del parche seguía valiendo para lo que trajo la base, aunque git no diera conflicto.

## Funcionó, no tocar

- El eje de Arquitectura de la revisión final encontró un caso que ni las pruebas ni los otros dos ejes veían.
- La parada por desviación de la spec evitó construir sobre una causa equivocada.

## Menores

- La suite de unitarios dio un rojo con otras pruebas a la vez y pasó sola: la fila de `sdd-verify` sobre correr la gate no
  avisa de no lanzar nada pesado en paralelo — `skills/sdd-verify/SKILL.md`, «Running a gate»
