---
id: 20261209-110902-patch-0409-roadmap-publish-push
task: 0409
title: Patch — `sdd roadmap publish` parte de `origin/<integración>` y sube el commit, o dice que no lo subió
type: patch
solution: causa raíz
status: done
created: 2026-12-09
branch: patch/0409-roadmap-publish-push
commit: b3a289270
---

# Patch 0409 — `sdd roadmap publish` parte de `origin/<integración>` y sube el commit, o dice que no lo subió

Validación: dev-lead — en campo (`validation.mode: field` del proyecto): la próxima publicación de una reserva en un proyecto con remoto la prueba de verdad; aquí, los tests slow con un remoto bare.

## Capacidades

- Modificadas: `release-flow` — «La reserva se publica antes de arrancar»: parte de `<remoto>/<integración>`, sube el commit y dice si no lo subió

## 1. Síntoma

Fila 0409 del roadmap y fila «Lista» de `debt.md` (tickets de las features 0946 §1 y 0947 §1 de document-manager): `sdd roadmap publish` commitea en el `dev` local, sale con 0 y sin salida; `git log origin/dev -1` sigue en el commit anterior. La publicación siguiente choca con `dev cambió ROADMAP.md desde tu base: integra dev antes de publicar`, o `dev` local diverge de `origin/dev` (`git merge-base --is-ancestor origin/dev dev` → falso). ~15 min de rebase a mano en cada caso.

Reproducido en un repo de prueba (remoto bare, `develop` sacada en `main`, sesión en `feature/0150`, otro clon sube un commit a `origin/develop`): `sdd roadmap publish --message "docs(roadmap): reservar 0150" ROADMAP.md` → `exit=0`, ninguna línea; `origin/develop` sigue en `otro avanza`, `develop` local en `docs(roadmap): reservar 0150`, y `merge-base --is-ancestor origin/develop develop` → falso (divergidas).

## 2. Causa raíz

`cli/src/roadmap/publish.ts` no habla nunca con el remoto: `publish()` toma el cerrojo, llama a `assertBaseIntegrated` y a `commitFiles` dentro de `withIntegrationTarget`, y acaba. Ni `fetch` ni `push` en todo el fichero.

- `assertBaseIntegrated` calcula `git merge-base HEAD <into>` y `git diff <base> <into>` con el `into` **local**: si `origin/<into>` avanzó, no lo ve; si el `into` local lleva una publicación anterior sin subir, la siguiente sesión, que partió de `origin`, choca con `<into> cambió <fichero> desde tu base`.
- `commitFiles` commitea sobre la punta del `into` local, que puede ir por detrás de `origin/<into>`: el commit nace divergido.
- Nada en la salida lo dice: `publish()` no escribe ninguna línea.

`sdd merge --push` (`merge/run.ts`, `integrate` y `publish`) y `sdd id claim` (`ids/claim.ts`) ya resuelven lo mismo con `merge/steps.ts`: `remoteForBranch`, `syncBaseBranch` (fetch e integra `<remoto>/<into>` en el destino), `pushDestination` (push; `moved` si el remoto avanzó; error con el stderr de git si lo rechaza) y el bucle de 3 reintentos. `publish.ts` es el único verbo que escribe en la integración sin pasar por ellos.

## 3. Fix

- **Fichero(s)**: `cli/src/roadmap/publish.ts`, `cli/test/roadmap/publish.slow.test.ts`, `skills/sdd-roadmap/SKILL.md` (paso 6), `skills/sdd-templates/SKILL.md` (fila del verbo), `.docs/sdd/capabilities/release-flow.md` (vía el delta)
- **Cambio**: `publish()` resuelve el remoto con `remoteForBranch`, hace `fetch` (`fetchBase`) y compara la base con `<remoto>/<into>`; en el destino, `publishIn` integra `<remoto>/<into>` (`syncBaseBranch`), commitea y sube con 3 reintentos (`pushInto`, el bucle de `sdd merge`); escribe `publicado en <remoto>` y, si sube commits locales ajenos, `push: también publica…` (`unpublishedLines`). Push rechazado: `push: no hecho: <stderr de git>`, sale con 1 y `undoCommit` deshace el commit sin tocar el resto del índice ni del árbol (en el checkout del destino, la edición vuelve sin commitear). Sin remoto: `push: no hecho: sin remoto` y sale con 0. Los dos `SKILL.md` cambian su frase sobre el verbo sin ganar palabras (2.796 → 2.795 en `sdd-roadmap`; igual en `sdd-templates`).
- **Decisiones**:
  - Con remoto: `fetch`, integra `<remoto>/<into>` en el destino, compara la base con `<remoto>/<into>`, commit y push con 3 reintentos como `sdd merge`; escribe `publicado en <remoto>` — dev-lead
  - Push rechazado: `push: no hecho: <motivo de git>`, deshace el commit y sale con 1 — dev-lead
  - Sin remoto: `push: no hecho: sin remoto` y sale con 0, como `sdd merge --push` — dev-lead
  - Sube siempre, sin mirar `merge.push` — dev-lead

## 4. Verificación

| # | Caso | Resultado |
| --- | --- | --- |
| 1 | `origin/develop` un commit por delante de `develop` local → `sdd roadmap publish ROADMAP.md` deja el commit en `origin/develop` y `merge-base --is-ancestor origin/develop develop` es cierto | ✅ test `commits on top of origin/develop and pushes it when the remote is ahead`; y la reproducción del §1 repetida con `cli/bin/sdd.js`: `publicado en origin`, `exit=0`, `origin/develop: docs(roadmap): reservar 0150`, `ancestor` |
| 2 | push rechazado (hook `pre-receive` del remoto bare) → sale ≠ 0 y escribe `push: no hecho` | ✅ test `says the push was not done, exits 1 and undoes the commit when the remote rejects it`: sale 1, `push: no hecho: … rama protegida`, `develop` sigue en `base`, destino limpio |
| 3 | push rechazado en el checkout de `develop` con otros cambios | ✅ test `keeps the edit uncommitted in the checkout where develop is checked out when the remote rejects the push`: la edición vuelve como `M`, `notas.md` sigue `A`. Con `reset --keep` (primer intento) `notas.md` salía `??`: cazado por este test |
| 4 | sin remoto | ✅ `publishes from the checkout where develop is checked out…` escribe `push: no hecho: sin remoto` y sale 0 |

RED (copia fuera del repo, `.temp/claude/s/881009238558/scratchpad/publish.slow.test.red.ts`): `pnpm exec vitest run test/roadmap/publish.slow.test.ts` → `Tests  3 failed | 2 passed (5)` (sin `publicado en origin`, salida 0 con el push rechazado, sin `push: no hecho: sin remoto`). El test 3 se escribió tras el fix y se vio fallar con la mutación que deja el `rollback` sobre todas las rutas (`expected [ 'A  .docs/sdd/notas.md' ] to deeply equal …`).
GREEN: `pnpm exec vitest run test/roadmap/publish.slow.test.ts test/roadmap/publish-failures.slow.test.ts` → `Tests  8 passed (8)`; `pnpm exec vitest run test/roadmap/` → `Tests  194 passed (194)`; `tsc --noEmit` sin errores.

| 5 | el remoto avanza durante el push (hook que mueve `develop` y rechaza una vez) | ✅ test `integrates the remote and pushes again when it moved during the push`: `push: 'develop' avanzó en 'origin'; integro y reintento (2/3)`, y `origin/develop` lleva los dos commits |
| 6 | el remoto avanza y después rechaza | ✅ test `undoes the commit and the retry merge when the remote moved and then rejects the push`: sale 1, `develop` en `base`, destino limpio |

Tras la revisión: `pnpm exec vitest run test/roadmap/publish.slow.test.ts test/roadmap/publish-failures.slow.test.ts` → `Tests  10 passed (10)`; `tsc --noEmit` sin errores.

Revisión (un revisor `sonnet`, `sdd-kit:effort-medium`, sobre `patch.md` y el diff):

- Importante — los hooks `pre-receive` de los tests no tenían el bit de ejecución: en Linux y macOS git los ignora y los tests de rechazo fallarían en CI. **Arreglado**: `preReceive()` hace `chmodSync(…, 0o755)`.
- Importante — ningún test cubría el reintento ni el deshacer tras un reintento. **Arreglado**: casos 5 y 6.
- Menor — `diff --name-only` cita las rutas con tildes o espacios (`core.quotePath`), y el deshacer no las encontraría. **Arreglado**: `-c core.quotePath=false`.
- Menor — si el deshacer falla, se perdía el motivo del push. **Arreglado**: el error lleva los dos mensajes.
- Menor — un fallo de `syncBaseBranch` en el reintento salía sin `push: no hecho:`. **Arreglado**: todo error tras el commit sale con ese prefijo.
- Menor — `before` se toma tras integrar `origin`, así que el merge de integración queda en el `develop` local tras deshacer. **Rechazado**: solo pone al día el `develop` local con lo que ya está en el remoto, como `sdd merge`, y la salida 1 con `push: no hecho` lo avisa.
- Menor — con el remoto sin la rama, `fetchBase` dice `base: no se pudo hacer fetch de '<remoto>'`, que no es claro. **Rechazado**: es el mensaje de `sdd merge`, y sale antes de commitear nada.
- Sin verificar (revisor) — un índice sucio ajeno en un merge no-ff durante el reintento en el checkout del destino. **Rechazado**: `reset -- <rutas>` solo toca las rutas del commit y del merge, y git no integra un merge que pise cambios sin commitear de esas rutas.

Gate: `moon run kit:test-headless cli:typecheck cli:test --affected --base develop` → cli:typecheck: corrió · cli:test: corrió 2866/2881 (15 saltados) · kit:test-headless: corrió 886/886. La pasada tardó 317 s, por encima del tope de 5 min; `kit:test-headless` sola, repetida, tardó 196 s: carga de la máquina.
Validación en campo: 2026-12-09 · fila 1: ejecución real (la reproducción del §1 con `cli/bin/sdd.js`: `publicado en origin`, `exit=0`, `ancestor`) · fila 2: ejecución real (remoto bare con `pre-receive` que rechaza: `push: no hecho: remote: rama protegida…`, `exit=1`, `develop: base`, destino limpio) · fila 4: ejecución real (repo sin remoto: `push: no hecho: sin remoto`, `exit=0`) · filas 3, 5 y 6: suite · gate de cierre en verde · no probado: un remoto real con protección de rama (GitHub) ni una sesión de `sdd-roadmap` de verdad, que lo prueba la próxima publicación en document-manager.

- Fila propuesta: `roadmap/publish.slow.test.ts › sdd roadmap publish with a remote › commits on top of origin/develop and pushes it when the remote is ahead` · criterio A; y `roadmap/publish.slow.test.ts › sdd roadmap publish with a remote › keeps the edit uncommitted in the checkout where develop is checked out when the remote rejects the push` · criterio A (pérdida de datos, como la fila de la 0364). Las dos entraron en `critical-path.md` con la copia del dev-lead (2026-12-09).
- Tests de feature: `moon run kit:critical-path -- --extras --run` → `Tests  5 passed | 3 skipped (8)` · borrados:
  - `roadmap/publish.slow.test.ts › sdd roadmap publish with a remote › says the push was not done, exits 1 and undoes the commit when the remote rejects it`, cuyo `push: no hecho:` pasa al test de la lista que conserva la edición
  - `roadmap/publish.slow.test.ts › sdd roadmap publish with a remote › integrates the remote and pushes again when it moved during the push`
  - `roadmap/publish.slow.test.ts › sdd roadmap publish with a remote › undoes the commit and the retry merge when the remote moved and then rejects the push`
- Tras borrarlos: `moon run kit:critical-path` → exit 0, solo `lista-tocada: .docs/sdd/steering/critical-path.md`; `vitest run` de los dos ficheros de publish → `Tests  7 passed (7)`; `tsc --noEmit` sin errores. Este paso del cierre se hizo tarde: el CI de la rama (run `48292339269`) salió `failure` en `kit:critical-path` con los 5 `fuera:`, y por eso va en un tercer commit.

## 5. Tiempo (ligero)

- Estimación: 1,5 h + 0,08 h del gate de cierre (tope de 5 min, `operations.md`, patch 0408)
- Inicio: 2026-12-09T11:09Z
- Esfuerzo real: 0,35 h — reloj de la sesión 0,35 h desde 2026-12-09T11:09Z, sin 0 min de espera al dev-lead (0 esperas)
- Desviación: −77 % sobre 1,5 h. No hubo esperas ni huecos (0 esperas). La estimación contaba con escribir el push y sus reintentos, y el fix reutilizó merge/steps.ts.
- Coste de sujetos: no aplica

## 6. Delta de capacidad

### Capacidad: `release-flow`

#### MODIFIED — La reserva se publica antes de arrancar

- GIVEN un scope replanificado que el usuario ha decidido, `"merge": { "into": "develop" }` en `sdd-kit.json`, `develop` sacada en el worktree `D:\code\salas` sin cambios en `roadmap.md`, y una sesión en otro worktree con dos filas nuevas reservadas en su `roadmap.md`
- WHEN el agente ejecuta `node sdd.js roadmap publish --message "docs(roadmap): reservar 0150 y 0151" .docs/sdd/roadmap.md`
- THEN `develop` tiene un commit con ese mensaje que solo toca `roadmap.md`, con el contenido del worktree de la sesión, hecho en `D:\code\salas`, y sale con 0
- AND lo hace antes de arrancar ninguna de las features nuevas, y el `proposal.md` de la propuesta, si la hay, va en el mismo commit
- AND con el remoto de `develop` (`origin`), antes hace `fetch`, integra `origin/develop` en `develop` y hace el commit encima; lo sube con los reintentos de `sdd merge --push` y escribe `publicado en origin`, y `git merge-base --is-ancestor origin/develop develop` es cierto aunque `origin/develop` fuera por delante de `develop` local
- AND si el remoto rechaza el push, escribe `push: no hecho: <motivo de git>`, sale con 1 y `develop` vuelve a como estaba, sin tocar los demás cambios de `D:\code\salas`
- AND sin remoto, escribe `push: no hecho: sin remoto` y sale con 0
- AND si `develop` no está sacada en ningún worktree, el commit se hace en un worktree temporal de nombre corto junto a los demás, que se retira al acabar
- AND si otro proceso tiene `sdd-merge.lock`, escribe `Esperando el cerrojo de merge: lo tiene <rama> (<worktree>, PID <pid>) desde <hora>.`, espera y después publica; si a los 30 min no se libera, escribe `cerrojo: no se libera; lo tiene …`, sale con 1 y `develop` no cambia
- AND si `develop` (`origin/develop`, con remoto) cambió el fichero publicado desde la base de la sesión (`git merge-base`), escribe `develop cambió <ruta publicada> desde tu base: integra develop antes de publicar` (`.docs/sdd/roadmap.md` en este caso), sale con 1 y `develop` no cambia
- AND si `D:\code\salas` tiene cambios sin commitear en el fichero publicado, escribe `destino con cambios: <ruta publicada> en D:\code\salas`, sale con 1 y `develop` no cambia
- AND en un proyecto con la estructura 3.0.0, `node sdd.js roadmap publish --message "…" ROADMAP.md` publica igual el `ROADMAP.md` de la raíz del proyecto, y también se aceptan `CHANGELOG.md` y `PRODUCT.md` de esa raíz
- AND sin `merge.into` en `sdd-kit.json` ni `--into`, o con una ruta que no está bajo `.docs/sdd/` ni es `ROADMAP.md`, `CHANGELOG.md` o `PRODUCT.md` de la raíz del proyecto (`docs/ROADMAP.md`, `README.md` o `src/app.ts`), sale con 2 sin escribir
