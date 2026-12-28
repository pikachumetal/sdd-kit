---
kit_version: 3.0.6
lane: feature
id: 20261209-092715-feature-0114-created-modified-deleted-by
task: 0114
mode: full
date: 2026-12-09
---

# Ticket para el kit — feature 0114: columnas de autor en la entidad base

## Contexto

- Carril y modo: feature full, perfil `delegate`, ejecución native
- Skills del kit usadas: sdd-propose, sdd-spec-writing, sdd-spec-approval, sdd-spec-review, sdd-plan-writing,
  sdd-implement, sdd-implement-native, sdd-worktrees, sdd-tdd, sdd-validate, sdd-verify, sdd-parallel-agents,
  sdd-archive, sdd-retro, sdd-agent-writing, sdd-feedback
- Proyecto: repositorio de templates de aplicación (backend .NET con tres motores de BD y dos frontends), una persona
- Modelo del hilo: claude-opus-5-5
- Modelos de los subagentes: claude-sonnet-5-5 (revisión de spec, eje Código), claude-opus-5-5 (ejes Spec y
  Arquitectura, re-revisión)
- Coste en reloj: 1,42 h de esfuerzo frente a 2,5 h estimadas (-43 %)
- Coste en tokens: hilo 45.918.609; subagentes 4.335.649 en 7 despachos

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. Los tests de feature que la spec manda borrar al cerrar llegan vivos al gate de validación

- **Qué pasó**: la spec declaraba unos tests de integración «de feature, se borran al cerrar». El plan no tenía tarea
  para borrarlos y `sdd-validate` corrió el gate de cierre con ellos dentro. El check del proyecto que solo admite tests
  de su lista de camino crítico lo puso en rojo. Hubo que borrarlos con una regla propia y repetir el gate entero.
- **Fuente**: `tasks.md` del cambio, línea «Validación: Ruling: … borrado en el cierre antes del gate»; `walkthrough.md`
  §4.1, duración del gate «~20 min».
- **Dónde en el kit**: `skills/sdd-plan-writing/SKILL.md` (no crea tarea para lo que la spec marca «se borra al
  cerrar») y `skills/sdd-validate/SKILL.md` paso 1 (el gate corre sin mirarlo). Ninguna de las dos lo nombra: `grep`
  de «camino crítico» en ambas no da resultados.
- **Por qué el kit no lo evitó**: el kit no tiene el concepto de test temporal de feature. La regla solo vivía en la
  spec y en el proyecto.
- **Coste**: una pasada del gate en rojo más la repetición, ~20 min cada una (walkthrough §4.1).
- **Propuesta**: si la spec marca tests «de feature» o «se borran al cerrar», que el plan añada al final un paso para
  borrarlos antes del gate de `sdd-validate`. Ese paso deja el nombre de cada test borrado en 4.1 del walkthrough.
- **Verificada**: sin verificar
- **Criterio de aceptación**: GIVEN una spec con un test marcado «se borra al cerrar» WHEN `sdd-plan-writing` escribe
  el plan THEN su última tarea borra ese test, y el gate de `sdd-validate` corre sin él.

### 2. `sdd task done` registra un solo comando cuando la «Verificación» de la tarea tiene varios

- **Qué pasó**: la Task 2 se verificaba con la suite de BD en tres motores, que son tres invocaciones. `sdd task done …
  -- <comando>` acepta un comando. La línea del ledger dejó constancia de un motor y los otros dos quedaron en un
  ruling.
- **Fuente**: `tasks.md` del cambio, línea «Task 2: Ruling: task done registra solo la pasada sqlite».
- **Dónde en el kit**: `skills/sdd-implement-native/SKILL.md` §«4. Complete the task» y el verbo `task done` de
  `cli/bin/sdd.js`.
- **Por qué el kit no lo evitó**: el contrato da por hecho que la «Verificación» es un solo comando.
- **Coste**: bajo (un ruling), pero la línea del ledger dice menos de lo que corrió.
- **Propuesta**: aceptar varios `--` encadenados en `task done`, o que la línea cite cada comando con su resultado.
- **Verificada**: sin verificar
- **Criterio de aceptación**: GIVEN una tarea con dos comandos de verificación WHEN se ejecuta `sdd task done` con
  los dos THEN corre ambos, y la línea del ledger lista los dos resultados. Si falla uno, no escribe nada.

### 3. La revisión de spec con Sonnet no vio una decisión que contradecía una regla de la propia spec

- **Qué pasó**: una decisión de la spec dejaba sin tocar los procedimientos almacenados, que escriben filas. Los dos
  revisores Sonnet y la segunda ronda la aprobaron. El eje Spec de la revisión final (Opus) vio que esas filas
  conservaban el autor anterior, contra la regla de la spec sobre dónde viven los datos. Arreglarlo tocaba el «No
  entra», así que hubo parada de desviación, enmienda aprobada y pasada de fix en tres motores.
- **Fuente**: `walkthrough.md` §3 primera línea y línea `Retro:` de §5; §2, despachos «Revisión dominio/técnica spec»
  con claude-sonnet-5-5 y «Final review — Spec axis» con claude-opus-5-5.
- **Dónde en el kit**: `skills/sdd-spec-review/SKILL.md`, elección de modelo de los revisores.
- **Por qué el kit no lo evitó**: la revisión de spec busca huecos, no cruza cada decisión con las reglas invariantes
  de la misma spec.
- **Coste**: una parada al dev-lead, una pasada de fix y una re-revisión Opus (738.414 tokens, walkthrough §2). El
  reloj de la pasada va «sin respaldo».
- **Propuesta**: que el brief del revisor de spec pida cruzar cada decisión que excluye algo («no se toca», «queda
  igual») con las reglas invariantes de la spec.
- **Verificada**: sin verificar
- **Criterio de aceptación**: GIVEN una spec con una regla invariante y una decisión que deja fuera un escritor de esos
  datos WHEN corre `sdd-spec-review` THEN algún revisor señala la contradicción.

## Lo que hice por iniciativa propia

- Antes de juntar la historia, comprobé con `git branch -r --contains` y `git rev-list --merges` que el rango no estaba
  publicado ni tenía merges. Funcionó; no lo pide ningún paso.

## Funcionó, no tocar

- La parada por desviación cuando la pasada de fix tocó el «No entra»: se paró, se pidió la enmienda y se anotó.
- La reescritura de los sha citados antes del squash (`records.md` «History»): el rango juntado no dejó referencias
  muertas.
- `sdd merge --sync` seguido de «After the sync merge» de `closing-suite.md`: la base solo traía docs y no se relanzó
  la suite.

## Menores

- El primer script que reescribía los sha falló al buscar texto de varias líneas sin el fin de línea CRLF del fichero —
  `skills/sdd-archive/references/records.md` «History» (no lo menciona).
