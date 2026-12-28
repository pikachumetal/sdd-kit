---
kit_version: 3.1.0
lane: feature
id: 20261215-092602-feature-1201-repintado-escribe-solo-cambios
task: 1201
mode: full
date: 2026-12-15
---

# Ticket para el kit — feature 1201: la gate tras el sync destapó un rojo de la pasada de fix y rojos de E2E que no se repiten

## Contexto

- Carril y modo: feature full, perfil delegate, ejecución Native, validación manual
- Skills del kit usadas: sdd-propose, sdd-spec-writing, sdd-grilling, sdd-spec-approval, sdd-spec-review,
  sdd-parallel-agents, sdd-plan-writing, sdd-implement, sdd-implement-native, sdd-worktrees, sdd-tdd, sdd-validate
  (con `review session`), sdd-archive, sdd-retro, sdd-agent-writing
- Proyecto: monorepo de una aplicación web con backend .NET y frontend React, con moon; varias personas
- Modelo del hilo: Opus 5.5
- Modelos de los subagentes: Opus 5.5 y Sonnet 5.5 (revisión de spec, revisión final y re-revisión)
- Coste en reloj: 3,99 h de esfuerzo frente a 12 h estimadas (−67 %), más ~1,5 h de cierre al día siguiente
- Coste en tokens: 143.124.210 del hilo y 9.463.598 de subagentes, 49,33 $ hasta la validación

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. El contraste de un rojo de E2E por tiempo obliga a montar un entorno entero de la base

- **Qué pasó**: tras el sync merge, `frontend:e2e` falló en dos tests distintos en cada pasada roja, siempre por
  tiempo de espera del editor. El fichero, solo, pasaba en la rama. La receta pide, si el error no es de tiempo o de
  recurso, la tarea entera en la rama y en un worktree de la base. Con E2E eso es un worktree con dependencias,
  `env:setup`, API y web propios, y parar el entorno de la rama para no competir. La base dio 34/34 y la rama 34/34;
  tras un segundo sync, otra pasada roja con otros dos tests y la siguiente, 34/34.
- **Fuente**: `skills/sdd-archive/references/merge-recipe.md`, «A red suite»; la deuda del proyecto, fila «No se
  repite» de la 1201 con las cuatro pasadas.
- **Dónde en el kit**: `skills/sdd-archive/references/merge-recipe.md`, «A red suite», punto 3, «No se repite».
- **Por qué el kit no lo evitó**: la regla trata «timeout» como explicación solo después de verde en los dos lados, y
  para E2E el lado de la base es caro. La regla no distingue una batería cuyos rojos cambian de test en cada pasada.
- **Coste**: ~45 min de reloj y una pregunta al dev-lead, sin respaldo en un commit (la deuda del proyecto guarda las
  pasadas).
- **Propuesta**: para un rojo de E2E cuyo error es un tiempo de espera, primero repetir la tarea entera en la rama;
  si sale verde y la pasada roja falló en tests que en la siguiente pasan, abrir la fila de inestable sin montar la
  base, y montarla solo si el mismo test falla dos veces seguidas.
- **Verificada**: sin verificar.
- **Criterio de aceptación**: GIVEN una E2E con un rojo por `Test timeout` en un test que, solo, pasa, WHEN la
  pasada entera siguiente en la rama da verde, THEN el cierre abre la fila «No se repite» y fusiona sin crear un
  worktree de la base.

### 2. El turno de la pasada de fix filtra la gate por los inputs de cada tarea, y un test lee ficheros de otro proyecto

- **Qué pasó**: la pasada de fix quitó a una función del frontend un valor por defecto. Al decidir qué repetir, no
  repetí `backend:test-docbuilder` porque «no toca sus ficheros». Un test de esa tarea, de la lista del camino
  crítico, lee el código del frontend como texto y llamaba a la función sin ese valor. El rojo salió en la gate del
  cierre, tras el sync: `TypeError: <función inyectada> is not a function`.
- **Fuente**: `moon task backend:test-docbuilder` → inputs `apps/backend/**/*`; el arnés del test lee
  `apps/frontend/public/plugins` (un helper de lectura de fuentes del proyecto); `skills/sdd-validate/SKILL.md`, «A
  failure goes back to `sdd-implement`».
- **Dónde en el kit**: `skills/sdd-validate/SKILL.md`, «A failure goes back to `sdd-implement`» («the gate with
  `--base`»), y `skills/sdd-verify`, «Running a gate».
- **Por qué el kit no lo evitó**: la regla delega en los inputs declarados de cada tarea; un test que lee fuentes de
  otro proyecto no está en ellos. La regla existía en su forma y no cubría este caso.
- **Coste**: un rojo en la gate del cierre, un commit de arreglo y otra pasada de docbuilder y del camino crítico,
  ~15 min (respaldo: el commit del arreglo del arnés de docbuilder, en la rama
  de la feature).
- **Propuesta**: cuando la pasada de fix cambia la firma o un valor por defecto de una función, buscar sus llamadas
  en todo el repositorio, también en arneses de test de otros proyectos, y añadir sus tareas al turno.
- **Verificada**: sí — contrastado con `moon task backend:test-docbuilder` (inputs solo del backend) y el arnés que
  lee el frontend.
- **Criterio de aceptación**: GIVEN una pasada de fix que cambia la firma de una función y un test de otra tarea que
  la llama leyendo su fuente, WHEN el turno decide qué gate repetir, THEN la tarea de ese test entra en el turno.

### 3. Un cambio del dev-lead en el checkout del destino para el merge, y el kit solo ofrece esperar

- **Qué pasó**: `sdd merge` respondió `destino sacado` por un cambio de versiones del toolchain sin commitear en el
  checkout de `dev`. El dev-lead dijo que era suyo y que lo tratara como un chore. La regla del proyecto prohíbe
  commitear en `dev`, y meterlo en la rama cambiaba el build y obligaba a repetir la gate.
- **Fuente**: salida de `sdd merge` («destino sacado: el checkout de 'dev' … tiene cambios sin commitear»);
  `skills/sdd-archive/references/merge-recipe.md`, «Its outputs».
- **Dónde en el kit**: `skills/sdd-archive/references/merge-recipe.md`, fila `destino sacado`.
- **Por qué el kit no lo evitó**: la receta solo da «que quien los hizo los suba» o «dejarlo para luego»; no
  dice qué hacer cuando la persona confirma que es suyo y quiere el merge ya.
- **Coste**: una ida y vuelta con el dev-lead, sin respaldo.
- **Propuesta**: con el «es mío» de la persona, que el script fusione en un worktree temporal `merge-<id>` y
  actualice el destino sin tocar los ficheros del checkout, o que la receta describa apartar el cambio como parche y
  devolverlo tras el merge.
- **Verificada**: sin verificar.
- **Criterio de aceptación**: GIVEN el checkout del destino con un cambio de la persona en un fichero que el merge
  no toca, WHEN la persona confirma que es suyo, THEN el merge se hace y el cambio sigue sin commitear en el checkout.

## Lo que hice por iniciativa propia

- Apartar el cambio del checkout de `dev` como parche en el scratchpad, fusionar y devolverlo con `git apply`: funcionó
  y el checkout quedó como estaba.
- Contrastar con la base en el mismo commit que integró el sync, no en el `origin/dev` de ese momento, y parar el
  entorno de la rama mientras corría la base, para que las dos pasadas compitieran igual por la máquina.

## Funcionó, no tocar

- `sdd merge --sync` juntó los registros por id y dejó un solo conflicto, de Markdown, en una capacidad.
- `review session` devolvió el guion ya recorrido y la pasada de fix con sus rulings.

## Menores

- La primera pregunta de opciones tras el rojo de E2E no se entendió («contesté 1 por inercia»): hizo falta otro turno
  en llano — `skills/sdd-archive/references/merge-recipe.md`, «The red report», no pide el párrafo en llano.
- El docs lint del proyecto rechazó una palabra del ticket de rulings que no estaba en su diccionario — no localizado.
