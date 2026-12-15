---
kit_version: 3.1.0
lane: feature
id: 20261215-144442-feature-1213-geometria-rejilla-partida
task: 1213
mode: lite
date: 2026-12-15
---

# Ticket para el kit — feature 1213: el cierre por `sdd review session` tarda más de una hora con una gate de 10 min

## Contexto

- Carril y modo: feature lite, con una enmienda a mitad de cierre
- Skills del kit usadas: sdd-propose, sdd-spec-writing, sdd-grilling, sdd-spec-approval, sdd-spec-review,
  sdd-implement, sdd-implement-native, sdd-worktrees, sdd-tdd, sdd-validate, sdd-feedback
- Proyecto: monorepo .NET y React, varias personas, gate de cierre con E2E
- Modelo del hilo: claude-opus-5-5
- Modelos de los subagentes: revisores de spec sonnet; sesión de cierre `claude -p` con claude-opus-5-5 (ejes Spec opus
  y Código sonnet)
- Coste en reloj: dos pasadas de cierre, la primera de unos 100 min; la segunda aún en curso al escribir
- Coste en tokens: no medido; la primera sesión de cierre informó `coste de la sesión: 8.66 $`

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. El cierre por sesión aparte tarda más de una hora aunque la gate dure 10 min

- **Qué pasó**: `sdd-validate` abre el cierre con `sdd review session`, una sesión `claude -p` nueva que corre la gate, el
  guion y la revisión final. La gate del proyecto tardó 10 min, pero la sesión entera tardó unos 100 min y 8,66 $:
  rehace desde cero el contexto que el hilo ya tenía, escribe y recorre una sonda en el editor real y diagnostica los
  rojos. Las dos features anteriores cerradas con 3.1.0 en el mismo proyecto dan 79 y 69 min en la fase `revision` de
  su `timing.json`. El dev-lead lo vio al esperar este cierre: «un cierre no puede llevar 2 horas».
- **Fuente**: `.docs/sdd/sdd-kit.json:2` → `"version": "3.1.0"`; `skills/sdd-validate/SKILL.md:15` (3.1.0) contiene
  `review session` y el mismo fichero de 3.0.6 no lo contiene (`grep -c` → `0`); el log de la gate de la sesión →
  `root:gate (running for 600s)` y fin; el log de la sesión de cierre → `coste de la sesión: 8.66 $`; el `timing.json`
  de dos features del proyecto → `revision 79min(exec 65)` y `revision 69min(exec 60)`.
- **Dónde en el kit**: `skills/sdd-validate/SKILL.md`, «Order», «Before step 1»; `cli` `review session`.
- **Por qué el kit no lo evitó**: el paso hace de la sesión aparte el camino por defecto en toda feature, también en
  lite, y el cierre en el hilo solo entra si la sesión sale con 1. No hay clave de configuración para elegirlo.
- **Coste**: unos 90 min de reloj de más sobre la gate en esta feature, y 60-70 min en cada una de las dos anteriores;
  8,66 $ la primera pasada de esta.
- **Propuesta**: que el cierre por defecto vuelva al hilo: la gate en segundo plano con `watch command`, y mientras
  corre, el guion y la revisión final en el hilo (los ejes, despachados desde él). La sesión aparte solo con una clave
  (`validation.reviewSession: true`) o cuando el hilo está cerca de compactarse.
- **Verificada**: sin verificar.
- **Criterio de aceptación**: GIVEN una feature lite con la gate del proyecto de 10 min y `sdd-kit.json` sin clave de
  sesión · WHEN el hilo llega a `sdd-validate` · THEN no se lanza `sdd review session`, la gate corre en segundo plano y
  la revisión final sale del hilo, y el cierre hasta el guion de validación cabe en unos 30 min.

### 2. La confirmación de la sesión de cierre se pidió con cifras inventadas

- **Qué pasó**: la regla del usuario obliga a confirmar antes de paralelizar. El hilo pidió la confirmación diciendo
  «gate de 30-40 min» y «4-6 $» sin leer ningún log. La gate tardó 10 min y la sesión costó 8,66 $. El dev-lead aprobó
  con esas cifras.
- **Fuente**: el log de la gate (`running for 600s`); el log de la sesión (`coste de la sesión: 8.66 $`); la
  conversación.
- **Dónde en el kit**: `skills/sdd-validate/SKILL.md`, «Before step 1», la frase de la confirmación en `delegate`.
- **Por qué el kit no lo evitó**: el paso dice cuándo hace falta la confirmación, pero no de dónde salen las cifras que
  la acompañan. Error mío: estimé sin medir.
- **Coste**: una decisión del dev-lead tomada con datos falsos; la discusión posterior, unos 20 min.
- **Propuesta**: que la confirmación cite la duración de la gate del último `timing.json` o del último log de gate del
  proyecto, y el coste de la última sesión de cierre si existe, o «sin medir».
- **Verificada**: sin verificar.
- **Criterio de aceptación**: GIVEN un proyecto con un `timing.json` previo · WHEN el hilo pide confirmar la sesión de
  cierre · THEN el mensaje cita la duración medida de la gate y el coste medido, con su fuente, o «sin medir».

### 3. Tras un turno de fix, el hilo relanzó la sesión de cierre entera sin volver a preguntar

- **Qué pasó**: el guion de la primera sesión falló, entró una enmienda con su task, y el hilo relanzó `sdd review
  session` completa (gate, guion y revisión) dando por buena la confirmación anterior.
- **Fuente**: la conversación; el log de la segunda sesión empieza a las 14:16 y la primera había acabado sin
  `Revisión final:` en `tasks.md`.
- **Dónde en el kit**: `skills/sdd-validate/SKILL.md`, «A failure goes back to `sdd-implement`».
- **Por qué el kit no lo evitó**: la sección dice qué corre cada turno, pero no si un turno reabre la sesión aparte ni si
  la confirmación de paralelizar se repite.
- **Coste**: una segunda sesión de cierre en curso al escribir; sin respaldo hasta que acabe.
- **Propuesta**: que un turno de fix corra lo que dice esa sección en el hilo, sin otra sesión aparte, y que cualquier
  despacho nuevo vuelva a pedir la confirmación con sus cifras.
- **Verificada**: sin verificar.
- **Criterio de aceptación**: GIVEN una sesión de cierre que devolvió un guion en rojo · WHEN el arreglo se commitea ·
  THEN el hilo pasa los tests del arreglo, la gate con `--base` y los pasos del guion que toca, sin lanzar `review
  session`.

## Lo que hice por iniciativa propia

- Comparé la fase `revision` de los `timing.json` de las features cerradas desde la migración a 3.1.0 para separar lo de
  esta feature de lo que hace el kit. Funcionó: mostró que el coste venía de antes.

## Funcionó, no tocar

- El recorrido del guion en el editor real encontró un fallo que los unitarios no veían, y la enmienda lo arregló en la
  misma rama.
- `sdd capability merge` sobre una copia detectó al momento que el delta se fusionaba bien.

## Menores

- En Git Bash, `git show origin/dev:<ruta>` falla por la conversión de rutas de MSYS si no se exporta
  `MSYS_NO_PATHCONV=1` — no localizado
