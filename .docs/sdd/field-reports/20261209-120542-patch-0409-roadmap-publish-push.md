---
kit_version: 3.0.6
lane: patch
id: 20261209-120542-patch-0409-roadmap-publish-push
task: 0409
mode:
date: 2026-12-09
---

# Ticket para el kit — patch 0409: `sdd roadmap publish` parte del remoto y sube el commit, o dice que no lo subió

## Contexto

- Carril y modo: patch de fallo (causa raíz), perfil `delegate`, `validation.mode: field`
- Skills del kit usadas: `sdd-propose`, `sdd-implement` (patch-flow), `sdd-debugging`, `sdd-tdd`, `sdd-agent-writing`, `sdd-validate`, `sdd-archive`, `sdd-feedback`
- Proyecto: el propio kit (CLI en TypeScript con Vitest, skills en Markdown), una persona
- Modelo del hilo: Opus 5.5
- Modelos de los subagentes: un revisor Sonnet 5.5 (`sdd-kit:effort-medium`)
- Coste en reloj: 0,58 h frente a 1,5 h estimadas, más 19 min de espera al dev-lead (1 espera) (`sdd session tokens`, `patch.md` §5)
- Coste en tokens: 5,92 $ (hilo 5,61 $, revisor 0,31 $), más un run de CI de rama de más (~8 min)

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. Con `base: al día`, el cierre se saltó el check del camino crítico y el CI de la rama salió rojo

- **Qué pasó**: tras el commit de cierre, `sdd merge --sync` dijo `base: al día: 'origin/develop' ya está en 'patch/0409-roadmap-publish-push'`. Leí la línea de la receta para ese caso («no sync merge, no second suite») y pasé al push de la rama sin abrir `closing-suite.md`. Su sección «With Camino crítico» corre «before the suite, even one on the sync merge»: los tests de feature, el check y la pregunta de la fila propuesta. El CI de la rama (run 48292339269) salió `failure` en `kit:critical-path` con 5 `fuera:` de los tests nuevos. Hice el paso después: le pregunté al dev-lead por la lista propuesta, que la copió, borré 3 tests y lo puse en un tercer commit (`80c5cc08c`), con su push y otro run de CI (48296735246, `success`).
- **Fuente**: `dist/skills/sdd-archive/references/merge-recipe.md:9` → «`base: al día: …`: there's nothing to integrate: no sync merge, no second suite»; `dist/skills/sdd-archive/references/closing-suite.md:9-17`; `gh run view 48292339269 --log-failed` → `kit:critical-path | fuera: roadmap/publish.slow.test.ts › …` ×5; `git log --oneline` de la rama → tres commits desde la base.
- **Dónde en el kit**: `skills/sdd-archive/references/merge-recipe.md` (la línea `base: al día`) y `skills/sdd-archive/SKILL.md` paso 6, que mandan a `closing-suite.md` solo desde «The suite on the sync merge».
- **Por qué el kit no lo evitó**: la regla existía y no la apliqué. La línea `base: al día` dice «no second suite» y no nombra el camino crítico, que va aparte de la suite y antes de ella: leída sola, parece que no queda nada.
- **Coste**: ~15 min (un run de CI de rama de más, la parada para la lista y un tercer commit fuera de los dos que pide «History»), respaldado por los runs y `80c5cc08c`.
- **Propuesta**: que la línea `base: al día` de `merge-recipe.md` cambie «no second suite» por «no second suite; «With Camino crítico» of `closing-suite.md` still runs», sin otra línea nueva. O mover el check del camino crítico a `sdd-validate`, junto al gate, donde corre una sola vez antes del cierre.
- **Verificada**: sí — contrastado con `merge-recipe.md:9` y `closing-suite.md:11`.
- **Criterio de aceptación**: GIVEN un patch con un `*.slow.test.ts` nuevo fuera de `critical-path.md` y `sdd merge --sync` → `base: al día` WHEN el cierre llega al paso 6 THEN corre `kit:critical-path`, pregunta por la fila propuesta y borra los `fuera:` antes del push de la rama, y el CI de la rama no sale rojo en `kit:critical-path`.

### 2. El rojo del hook `pre-merge-commit` en `sdd merge` no tiene fila en la receta, y lo relancé sin contraste

- **Qué pasó**: `node dist/cli/bin/sdd.js merge --project-root <worktree> --push` (PowerShell) salió con 1 y `cli:test | Tests  3 failed | 2864 passed | 15 skipped (2882)`, seguido de `Commit bloqueado: fallan las comprobaciones del kit.` y `Not committing merge`. Solo vi las últimas 15 líneas, sin el nombre de los tests. `moon run cli:test` en la rama, que ya llevaba la base, dio `2867 passed`. Relancé el merge guardando la salida y pasó (`Fusionado … 972727ec2`, `publicado en origin`). No hice el contraste de «A red suite» (el fichero que falla, solo, en la rama y en la base) antes de fusionar, y los tests que fallaron no quedaron registrados.
- **Fuente**: salida de la orden de arriba; `dist/skills/sdd-archive/references/merge-recipe.md` → `Select-String 'Commit bloqueado|pre-merge-commit'` solo encuentra la línea 50 («Skipped if a `pre-merge-commit` hook already runs it»), sin fila en la tabla de salidas.
- **Dónde en el kit**: `skills/sdd-archive/references/merge-recipe.md`, tabla de salidas del script (la fila `verificación: …` + `base: …` → «A red suite» solo cubre `--verify`), y «A red suite».
- **Por qué el kit no lo evitó**: la tabla no tiene fila para el rojo que deja el hook, y la línea 50 dice que el hook sustituye a `--verify` sin decir que su rojo sigue «A red suite». El paso 6 manda guardar la salida en un fichero antes de filtrarla (`closing-suite.md:3`), pero para la suite del cierre, no para el merge.
- **Coste**: ~3 min y la evidencia perdida: un rojo intermitente de `cli:test` del que no se sabe el fichero (sin respaldo en ningún commit). Si se repite, es el segundo caso de la fila de tests que fallan con la máquina cargada.
- **Propuesta**: en la línea 50, sustituir «Skipped if a `pre-merge-commit` hook already runs it» por «Skipped if a `pre-merge-commit` hook already runs it; its red is «A red suite», with the merge's output saved to a file first», sin fila nueva.
- **Verificada**: sí — contrastado con `merge-recipe.md:50` y la tabla.
- **Criterio de aceptación**: GIVEN un `sdd merge --push` cuyo hook `pre-merge-commit` sale rojo WHEN el agente lee la salida THEN la guarda en un fichero, nombra los tests que fallan y corre cada fichero solo en la rama y en la base antes de relanzar el merge.

## Lo que hice por iniciativa propia

- Rebatí la propuesta de la fila de salir con código distinto de 0 sin remoto: `sdd merge --push` sale con 0 y `push: no hecho: sin remoto`, y un repositorio local daría rojo en cada publicación. El dev-lead eligió la opción recomendada. Funcionó.
- Escribí un test del deshacer en el checkout del destino con un cambio ajeno en el índice, y lo vi fallar con una mutación. Cazó que mi primer `reset --keep` desmarcaba lo que el usuario tenía en el índice. Funcionó: es una de las dos filas nuevas del camino crítico.
- Provoqué con la CLI real los THEN de fallo (remoto bare con `pre-receive` que rechaza, repositorio sin remoto) además del test, como pide la validación para un THEN de fallo.

## Funcionó, no tocar

- La pregunta del carril de un patch con dos propuestas escritas y una mía basada en el código existente: el dev-lead contestó con «1» sin más turnos.
- El reúso de `merge/steps.ts` (`syncBaseBranch`, `remoteMoved`, `unpublishedLines`): el fix quedó en ~70 líneas.

## Menores

- La estimación (1,5 h) casi triplicó el real (0,58 h): contaba con escribir el push y sus reintentos, y se reutilizaron de `sdd merge` — no localizado.
- En el paso 1 de `sdd-propose` no leí `constitution.md`, `operations.md` ni `architecture.md` enteros: fui directo a la fila, los tickets y el código, y `operations.md` lo leí a trozos cuando hizo falta — `skills/sdd-propose/SKILL.md` paso 1.
