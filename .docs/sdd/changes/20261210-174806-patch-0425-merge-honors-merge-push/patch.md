---
id: 20261210-174806-patch-0425-merge-honors-merge-push
task: 0425
title: Patch — sdd merge publica cuando merge.push es true, sin depender de que el agente pase --push
type: patch
solution: dev-lead
status: done
created: 2026-12-10
branch: patch/0425-merge-honors-merge-push
commit: 6a5f83b43
---

# Patch 0425 — `sdd merge` publica cuando `merge.push` es `true`, sin depender de que el agente pase `--push`

Validación: agente, «carril patch» (fila triada) — campo (`validation.mode: field`): el arreglo es de la CLI y de la receta; lo miden los tests de `cli/test/merge/`, y el uso real lo cierra vía `sdd-feedback`.

## Capacidades

- Modificadas: `closing-merge` — el script del merge, no el agente, aplica `merge.push`; `--no-push` lo anula.

## 1. Síntoma

Tres casos el 2026-12-10 («Menores» de los tickets del [patch 0419](../../field-reports/20261210-154955-patch-0419-validate-red-to-red-suite.md), de la [feature 0416](../../field-reports/20261210-163310-feature-0416-forecast-controls-after-last-edit.md) y del [patch 0421](../../field-reports/20261210-172451-patch-0421-measured-ruling-on-review-finding.md)): con `merge.push: true` y perfil `delegate`, el primer `sdd merge` fusionó en local sin publicar y hubo que relanzarlo con `--push` (~3 min cada vez).

## 2. Solución fijada (petición cerrada)

Fijada por la fila 0425 de `ROADMAP.md` y por el dev-lead al arrancarla, literal:

> «sin `--push`, `sdd merge` toma `merge.push` de sdd-kit.json; con `false` o sin la clave no publica y dice «push: no hecho: `merge.push` no lo autoriza». Los puntos 3 y 4 de la receta se quitan» (dev-lead, 2026-12-10)

Y en la pregunta del carril, la opción 1, elegida por el dev-lead («1», 2026-12-10): además, `--no-push`, que gana a la clave, para el perfil `pair` («presenta el push con el merge y espera», `control-profiles.md`); el punto 1 de la receta pasa a «`pair`: si no confirma el push, `--no-push`».

Comprobado que existe lo que la petición da por existente: `configuredMergePush` en `cli/src/merge/policy.ts` (hoy solo la usa `sdd id claim`, `cli/src/ids/claim.ts:269`), y la sección «Push» de `skills/sdd-archive/references/merge-recipe.md` con sus puntos 1–4. En `cli/src/merge/run.ts`, `options.push` sale solo de `--push` (`verbs.ts`): la CLI nunca lee `merge.push`.

## 3. Fix

- **Fichero(s)**: `cli/src/merge/run.ts`, `cli/src/merge/verbs.ts`, `cli/src/merge/sync.ts`, `cli/test/merge/push-policy.slow.test.ts`, `skills/sdd-archive/references/merge-recipe.md`, `skills/sdd-propose/references/config-lane.md`, `skills/sdd-templates/SKILL.md`
- **Cambio**: `mergeBranch` resuelve el push del merge a `merge.into` una vez, antes de las dos rutas (con y sin `--verify`): `--no-push` no publica; si no, `--push` o `configuredMergePush(...) === true`. `reportMerge` dice «push: no hecho: `merge.push` no lo autoriza» cuando no publica sin `--no-push`. El hotfix sale antes y sigue usando solo `--push`; `--sync` rechaza `--no-push` como ya rechaza `--push`. En la receta, «Push» pierde los puntos 3 y 4 (los aplica el script) y el punto 1 pasa a `--no-push`; `config-lane.md` y la línea de `sdd merge` de `sdd-templates` dejan de decir que solo `--push` publica, que ya no es cierto. Palabras de las tres: 4658 → 4647.
- **Decisiones**:
  - `merge.push` solo cuenta en el merge a `merge.into`; el hotfix sigue publicando solo con `--push` — dev-lead
  - `--no-push` gana a `merge.push` — dev-lead

## 4. Verificación

RED (antes del fix), `pnpm --dir cli exec vitest run test/merge/push-policy.slow.test.ts --test-timeout 120000` → 4/4 en rojo, cada uno por su motivo: con `merge.push: true` el remoto no tiene el merge (`expected false to be true`); con `false` y sin la clave falta la línea (`expected 'Fusionado feature/0001 en develop: …' to contain 'push: no hecho: `merge.push` no lo au…'`); `--no-push` sale con código 2 (opción desconocida).

GREEN: el mismo comando → 4/4. `pnpm --dir cli exec tsc --noEmit -p .` sin errores; `vitest run test/merge test/ids test/cli.test.ts` → 27 ficheros, 163 tests en verde. `moon run kit:build kit:skill-size kit:own` en verde.

Revisor (sonnet, effort medium), sin Critical ni Important:

- Minor — faltaban la ruta con `--verify` y el hotfix con `merge.push: true` sin `--push`: arreglado. `push-policy.slow.test.ts` gana el caso con `--verify`, y `hotfix.slow.test.ts` el de que `main` y la etiqueta no salen al remoto. Los dos pasan con el fix: el primero fallaría sin él, y el segundo guarda que el hotfix siga fuera de la clave. `push-policy` + `hotfix` → 9/9.
- Minor — el delta anidaba comillas invertidas en la frase del mensaje: arreglado, la frase va entre «».
- Minor — con `--no-push` el script no dice nada: rechazado. Solo lo pasa el agente en `pair` cuando la persona no confirmó el push, y el mensaje final del cierre ya dice por qué (`closing-merge`, «Sin autorización…»). Una línea nueva del script sería un literal que nadie fijó.
- Minor — `--push` y `--no-push` juntos no se rechazan: rechazado. Gana `--no-push`, como fija §2, y ningún paso pasa los dos.
- No probados (rechazados por coste): `merge.push: true` sin remoto (la línea «sin remoto» no cambia: `options.push` resuelto a `true` la sigue dando) y `--sync --no-push` (una entrada más en `REFUSED`, como `--push`).

| # | Caso | Resultado |
| --- | --- | --- |
| 1 | `merge.push: true`, un remoto y `sdd merge` sin `--push` con la CLI construida (`dist/cli/bin/sdd.js`) | ✅ exit 0 · `Fusionado feature/0001 en develop: a2e2573` · `publicado en origin` · `develop` del remoto = el local |
| 2 | `merge.push: false`, lo mismo | ✅ exit 0 · `Fusionado feature/0001 en develop: f98039b` · «push: no hecho: `merge.push` no lo autoriza» · el remoto no cambia |

Gate: `moon run kit:test-headless cli:typecheck cli:test --affected --base develop` → cli:typecheck: corrió · cli:test: corrió 2982/2998 (16 saltados) · kit:test-headless: corrió 919/919 · 138 s

Validación en campo: 2026-12-10 · THEN «con `merge.push: true` y un remoto, el cierre que corre `sdd merge` sin `--push` fusiona y publica»: humo con la CLI construida contra un remoto `--bare` real, caso 1 · THEN «con `merge.push: false` no publica y lo dice»: caso 2 · `push-policy.slow.test.ts` 5/5 y `hotfix.slow.test.ts` en verde · gate de cierre en verde · no probado: un cierre real de `sdd-archive` en `delegate` que corre `sdd merge` sin `--push`; lo prueba el merge de este mismo patch y el uso real vía `sdd-feedback`.

- Fila propuesta: `merge/hotfix.slow.test.ts › el hotfix no publica por merge.push › con merge.push true y sin --push, main y la etiqueta quedan en local` · criterio A: si se rompe, `merge.push` publica `main` y la etiqueta sin la frase del dev-lead, que es lo único que lo autoriza. Los cuatro de `push-policy.slow.test.ts` son de feature y el cierre los borra.
- Camino crítico: el dev-lead copió la lista propuesta (2026-12-11); `kit:critical-path` limpio tras la copia.
- Tests de feature: `moon run kit:critical-path -- --extras --run` en verde; borrado `cli/test/merge/push-policy.slow.test.ts` (4 `fuera:`, fichero entero). Gate sobre el árbol borrado: `moon run kit:test-headless cli:typecheck cli:test --affected --base develop` → cli:typecheck: corrió · cli:test: corrió 2982/2998 (16 saltados) · kit:test-headless: corrió 919/919 · 189 s

## 5. Tiempo (ligero)

- Estimación: 0,6 h + 0,08 h del gate de cierre (280 s, patch 0414)
- Inicio: 2026-12-10T17:48Z
- Esfuerzo real: 0,27 h — reloj de la sesión 0,27 h desde 2026-12-10T17:48Z, sin 0 min de espera al dev-lead (0 esperas) (estimado 0,68 h; desviación −60 %: sin esperas ni huecos que la expliquen; el fix fue de 9 líneas en `run.ts`, `verbs.ts` y `sync.ts` sobre `configuredMergePush`, que ya existía, y los tests salieron del `mergeFixture` existente). Coste de la sesión: 3,38 $ (hilo 3,08 $ + subagentes 0,29 $)
- Coste de sujetos: no aplica

## 6. Delta de capacidad

### Capacidad: `closing-merge`

#### MODIFIED — El push del cierre publica la rama destino

- GIVEN un merge del cierre cuyo push ha confirmado una persona o autoriza `merge.push` (perfil `delegate` o `unattended`)
- WHEN el script empuja
- THEN empuja la rama destino por su nombre (`git push <remoto> <destino>`), nunca `HEAD:<destino>`, y al terminar la rama local y la remota apuntan al mismo commit
- AND sin `--push`, el script lee `merge.push` de `sdd-kit.json`: con `true`, publica; con `false` o sin la clave, fusiona en local, no empuja y acaba con «push: no hecho: `merge.push` no lo autoriza»
- AND con `--no-push`, el script fusiona en local y no empuja aunque `merge.push` sea `true`: así sale el merge de `pair` cuyo push la persona no confirmó
- AND si la rama destino no tiene remoto, el script fusiona en local, no empuja y acaba con `push: no hecho: sin remoto`, que el mensaje final del cierre cita
