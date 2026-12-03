---
id: 20261203-152956-patch-0394-merge-retry-index-lock
task: 0394
title: Patch — `sdd merge` reintenta cuando un `index.lock` ajeno tumba `git merge`
type: patch
solution: causa raíz
status: done
created: 2026-12-03
branch: patch/0394-merge-retry-index-lock
commit: 98552b675
---

# Patch 0394 — `sdd merge` reintenta cuando un `index.lock` ajeno tumba `git merge`

Validación: agente, «Perfil delegate» — es una orden de la CLI que se mide entera con tests contra git real; `validation.mode: field` del proyecto.

## Capacidades

- Modificadas: `closing-merge` — «Un merge del cierre que falla deja la rama destino como estaba»: un fallo sin conflictos enseña la salida entera de git, y con el índice bloqueado por otro proceso reintenta antes de fallar

## 1. Síntoma

Ticket de la feature 0388 §2 y siete cierres anteriores (fila «Lista» de `debt.md`): `node dist/cli/bin/sdd.js merge --project-root . --push --verified-at 765024b41` da `merge: git merge falló sin conflictos.` y `fatal: stash failed`, con el checkout de `develop` limpio y sin `MERGE_HEAD`; el segundo `sdd merge`, idéntico, fusiona. En la máquina corrían otras sesiones.

## 2. Causa raíz

`git merge` hace un `stash create` interno antes de fusionar y necesita `index.lock`; si otro proceso git del mismo checkout lo tiene en ese instante (un `git status` de otra sesión, del editor o de moon), muere con 128. Reproducido por la sesión de coordinación (fila 0394 del roadmap): con un bucle de `git status --porcelain` en segundo plano, 10 de 60 `git merge --no-ff` salen con 128 y `fatal: stash failed`, precedido de `Another git process seems to be running in this repository` o de `error: could not write index`. Con el `index.lock` presente desde antes del merge, reproducido aquí (git 2.56.1.windows.1), git no llega al stash: sale 128 con `error: Unable to create '…/.git/index.lock': File exists.`, `Another git process seems to be running…` y `fatal: Unable to write index.`. En los dos casos no queda `MERGE_HEAD` y `HEAD` no se mueve.

En la CLI, `mergeAndClean` (`cli/src/merge/steps.ts:38-41`) lanza `git merge` una sola vez y pasa su código a `completeMergeAttempt` (`cli/src/merge/attempt.ts:44-47`); sin ficheros en conflicto, `abortedMergeError` (`attempt.ts:35-41`) mira `MERGE_HEAD` y, sin él, da `<paso>: git merge falló sin conflictos.` con `output.slice(-SHOWN_LINES)`: ni reintenta un fallo transitorio ni distingue el bloqueo del índice de otros fallos, y corta la salida a 20 líneas. `mergeAndClean` es el único llamador de `gitWithOutput`, y por él pasan el merge del cierre (`mergeFeature`), el `--sync` (`integrateRef`) y la sincronización de la base (`syncBaseBranch`).

## 3. Fix

- **Fichero(s)**: `cli/src/merge/attempt.ts`, `cli/src/merge/steps.ts`, `cli/test/merge/index-lock.slow.test.ts`
- **Cambio**: el `git merge` se lanza desde `attempt.ts`, que lo repite hasta 3 veces con 500 ms de espera mientras sale con error, sin `MERGE_HEAD` y con la firma del bloqueo del índice en la salida; agotados, el error nombra el índice bloqueado por otro proceso y dice que el destino no cambió. Cualquier fallo sin conflictos lleva la salida entera de git.
- **Decisiones**:
  - reintentar con la firma del bloqueo y sin `MERGE_HEAD`; agotados, el error nombra el bloqueo del índice y dice que el destino no cambió; salida entera en cualquier fallo sin conflictos — dev-lead (petición del patch y fila 0394)
  - 3 reintentos con 500 ms — dev-lead (propuesta de la petición, «Abierto»; el perfil delegate la deja al agente y se toma tal cual)
  - la firma es `index.lock`, `could not write index`, `Unable to write index` o `stash failed`: el caso del lock fijo, reproducido aquí, no dice `stash failed` — sin el dev-lead; no cambia lo que se ve más allá de cuándo reintenta
  - el bucle va en `attempt.ts` y `mergeAndClean` lo llama en lugar de `gitWithOutput`: el reintento tiene que repetir el `git merge`, que se lanzaba en `steps.ts` — sin el dev-lead; es dónde vive el código, no lo que se ve
  - el test llama a `mergeAndClean` sobre un repo real, no a `sdd merge` entero: el merge corre en un worktree temporal que crea la propia orden y no hay forma limpia de meter el lock justo antes de su `git merge` — sin el dev-lead

## 4. Verificación

Gate: `moon run kit:test-headless cli:typecheck cli:test --affected --base develop` → la pasada entera en `98552b675` dio rojos ajenos por carga (87 procesos `node`/`moon` en la máquina; 6 tests de `cli:test` y 1 de `kit:test-headless`, todos `Test timed out`, distintos en una segunda pasada de `cli:test` sola: `notices.test.ts`, 2 tests), y por partes (`operations.md` §Testing): cli:typecheck: corrió 1/1 · cli:test: corrió 2829/2844 (15 skipped) en 61 s · kit:test-headless: corrió 864/864 en 314 s, sola, por encima del tope de 5 min: va a contrastarse con el CI de la rama sobre el mismo sha

- Fila propuesta: `merge/index-lock.slow.test.ts › git merge con el índice bloqueado por otro proceso › con un index.lock ajeno que se suelta durante el merge, reintenta y fusiona` · criterio B — el fallo tumbó ocho cierres (fila de `debt.md`); la lista la edita una persona
- Tests de feature: `moon run kit:critical-path` → `lista-tocada: .docs/sdd/steering/critical-path.md` (fila pegada por el dev-lead) · borrados: `merge/index-lock.slow.test.ts › git merge con el índice bloqueado por otro proceso › con el index.lock fijo, el error nombra el índice bloqueado y dice que el destino no cambió`, `merge/index-lock.slow.test.ts › git merge que falla sin conflictos › enseña la salida entera de git, no solo la cola` · el que queda: `vitest run test/merge/index-lock.slow.test.ts` → 1/1

| # | Caso | Resultado |
| --- | --- | --- |
| 1 | RED antes del fix: `cd cli; pnpm exec vitest run test/merge/index-lock.slow.test.ts --test-timeout 120000` | ✅ 3/3 en rojo por lo esperado: el lock que se suelta, `Error: merge: git merge falló sin conflictos.`; el lock fijo, `expected … /merge: el índice de '.+' lo tiene blo…/ but got 'merge: git merge falló sin conflictos…'`; la salida entera, el mismo mensaje sin `docs/f00.md` (cortado a 20 líneas) |
| 2 | GREEN tras el fix, mismo comando más `test/merge/attempt.test.ts` | ✅ `Test Files 2 passed (2)` · `Tests 4 passed (4)` |
| 3 | sin regresiones en el merge: `pnpm exec vitest run test/merge --test-timeout 120000 --maxWorkers 8` | ✅ `Test Files 22 passed (22)` · `Tests 116 passed (116)` · `tsc --noEmit` sin errores |

- Ruling del RED: la primera versión del test soltaba el lock con un `setTimeout` de 300 ms y pasó sin el fix, porque el temporizador saltaba antes de que llegara el `git merge`; ahora el lock se suelta cuando `GIT_TRACE2` registra la salida 128 del primer intento, y el intervalo se para tras soltarlo (sin eso borraba el `index.lock` propio del reintento: `EPERM`). La copia del RED que vale es esa segunda.
- Review (sonnet, `effort-medium`): sin Crítico ni Important. Menores:
  - `stash failed` es más ancho que el lock (podría venir del lock de `refs/stash`) — rechazado: la petición fija que el error nombre el bloqueo del índice, `stash failed` es la firma que reprodujo la coordinación con el índice bloqueado, y aunque viniera de otro lock el destino tampoco cambia.
  - «tras 4 intentos» depende de que el bucle agote los reintentos — rechazado: es así por construcción y sale de `LOCK_RETRIES`.
  - `closing-merge.md` sigue diciendo «las últimas 20 líneas» — rechazado aquí: lo fusiona `sdd-archive` desde §6.
  - el test soltaba el lock con cualquier `code:128` del trace — arreglado: casa `exit` y `code:128` en la misma línea.

Validación en campo: 2026-12-03 · `index-lock.slow.test.ts` 3/3 (lock que se suelta tras el primer 128: fusiona; lock fijo: error con el índice bloqueado y `HEAD` igual; fallo sin conflictos con 30 ficheros: salida entera) · `test/merge` 116/116 · gate por partes en verde · no probado: un `sdd merge` entero de `dist/` contra un `index.lock` real de otra sesión; lo prueba el siguiente cierre con sesiones en paralelo.

## 5. Tiempo (ligero)

- Estimación: 1 h + 0,08 h del gate de cierre (tope de 5 min, `operations.md`)
- Inicio: 2026-12-03T15:29Z
- Esfuerzo real: 0,50 h — reloj de la sesión 0,50 h desde 2026-12-03T15:29Z, sin 0 min de espera al dev-lead (0 esperas) · desvío −50 % sobre 1 h: sin esperas ni huecos que lo expliquen; la causa ya venía reproducida en la fila 0394 y el fix cabía en un fichero
- Coste de sujetos: no aplica

## 6. Delta de capacidad

### Capacidad: `closing-merge`

#### MODIFIED — Un merge del cierre que falla deja la rama destino como estaba

- GIVEN un merge del cierre que falla: conflicto que no es el del log, verificación en rojo, push rechazado o error de git
- WHEN el script termina
- THEN la rama destino local vuelve al commit que tenía antes de fusionar la feature; no se empuja nada; el worktree temporal se ha retirado y el cerrojo está libre
- AND la rama del cambio vuelve al commit que tenía antes de la integración que hizo el script, y su worktree queda en ella
- AND el script sale con error y nombra el paso que falló y el motivo
- AND si un hook rechaza el merge y no hay ficheros en conflicto, el motivo es `verificación: el hook rechazó el merge.` seguido de los tests fallidos y de las últimas 20 líneas de la salida del hook, no un conflicto
- AND con el hook o `--verify` en rojo, si la salida tiene líneas de un test fallido —`[-] se llama sdd-archive` de Pester, ` FAIL  test/a.test.ts > grupo > nombre` o `× nombre` de Vitest, también tras un prefijo de moon como `cli:test | `—, antes de la cola va `tests fallidos:` y esas líneas, en orden y hasta 20; sin ninguna, el mensaje no cambia
- AND si `git merge` falla sin conflictos y sin llegar a preparar el merge (un fichero sin seguimiento que sobrescribiría, una opción que su versión no admite), el motivo es `<paso>: git merge falló sin conflictos.` seguido de toda su salida, no un rechazo del hook
- AND si `git merge` falla así porque otro proceso git tiene el índice del checkout (`index.lock`, `could not write index`, `Unable to write index` o `stash failed` en su salida), lo repite hasta 3 veces con 500 ms de espera; si fusiona en un reintento, el merge sigue como si no hubiera fallado, y si no, el motivo es `<paso>: el índice de '<checkout>' lo tiene bloqueado otro proceso git (index.lock) tras 4 intentos; el destino no cambió, relanza cuando acabe.` seguido de toda la salida del último intento
- AND si la verificación falla porque un fichero lo tiene abierto otro proceso, el motivo es `bloqueado: '<fichero>' lo tiene abierto <proceso>` (el que nombre la salida del gate, u «otro proceso») y la ruta del log, no `verificación:`
- AND si `--verify` sale en rojo, corre otra vez, sin el cerrojo de merge, sobre la base integrada (`<remoto>/<destino>`), en el worktree del cambio desacoplado en ella, que vuelve después a su rama (en un hotfix, dentro del cerrojo y sobre el commit de antes del merge): con un gate `moon run … --affected`, los targets que corrió la pasada roja, como lista y sin `--affected`, y sin cruce, el gate sin `--affected`; y el error acaba con `base: en rojo: el mismo comando también falla sin la rama (salida en <log>); mira la deuda del proyecto antes de investigar` o con `base: en verde: el rojo lo trae la rama`; tras un `bloqueado:` o un rechazo del hook no corre
