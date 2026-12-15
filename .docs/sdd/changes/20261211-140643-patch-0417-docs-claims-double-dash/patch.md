---
id: 20261211-140643-patch-0417-docs-claims-double-dash
task: 0417
title: Patch — docs-claims comprueba lo que sigue a `--` como el comando de dentro
type: patch
solution: causa raíz
status: done
created: 2026-12-11
branch: patch/0417-docs-claims-double-dash
commit: eb1b768c2
---

# Patch 0417 — `docs-claims` comprueba lo que sigue a `--` como el comando de dentro, no como opciones del verbo de fuera

Validación: agente, «carril patch» (fila triada) — campo (`validation.mode: field`): el arreglo es de un test del repo; lo mide el propio `docs-claims.test.ts`, y el uso real lo cierra vía `sdd-feedback`.

## Capacidades

- Modificadas: `cli` — en «Las skills solo nombran verbos que existen», las opciones que siguen a `--` ya no son del verbo de fuera; si lo de dentro es una orden de `sdd`, se comprueba por su verbo.

## 1. Síntoma

[Ticket de la feature 0404](../../field-reports/20261209-155613-feature-0404-review-fresh-session.md) §5: dos rojos de pre-commit, el segundo en el commit de cierre:

```text
AssertionError: --plan en watch command -- node … review session --plan <plan.md de la 0012> …: expected [ 'path', 'worktree', 'once' ] to include 'plan'
```

Las dos veces se salió reescribiendo la frase (~10 min). [Ticket de la feature 0235](../../field-reports/20261028-224742-feature-0235-verify-runs-intersection.md), «Menores»: leía como opciones de `sdd merge` el valor entre comillas de `--verify`; ese caso lo arregló la propia 0235 (el valor entre comillas pasa a `valor`, línea 52), y hoy no se repite.

Reproducido en la base el 2026-12-11: con la línea «REPRO corre `sdd watch command -- node … review session --plan <p> --model <m>`.» añadida a `silence-watch.md`, `npx vitest run test/docs-claims.test.ts` da 1 rojo de 647 con el mismo mensaje (`--plan en watch command -- node … review session --plan <p> --model <m>: expected [ 'path', 'worktree', 'once' ] to include 'plan'`). La línea se quitó tras medir.

## 2. Causa raíz

`claimsIn` (`cli/test/docs-claims.test.ts:51-52`) toma como una sola afirmación todo lo que sigue a `sdd` hasta la comilla invertida, y el `it.each` (línea 83) exige que cada `--opción` de esos tokens sea del verbo de los dos primeros. Nada corta en `--`, el separador que en la CLI termina las opciones del verbo (`watch command` y `task done` pasan lo que le sigue, sin leerlo, al comando que lanzan): las opciones del comando de dentro se cargan al de fuera. Y como la expresión de la línea 51 consume el tramo entero, una orden de `sdd` que va tras `--` (`node … review session --plan …`) nunca se comprueba por su propio verbo.

## 3. Fix

- **Fichero(s)**: `cli/test/docs-claims.test.ts`
- **Cambio**: los tokens de una afirmación se cortan en el primer `--`; lo de antes es la afirmación del verbo de fuera. Lo de después, si es una orden de `sdd` (`sdd`, o `node` con `…` o una ruta a `sdd.js`, seguidos de un sustantivo de la CLI), es otra afirmación, que se comprueba por su verbo; si no, se descarta.
- **Decisiones**:
  - Lo que sigue a `--` sale de la afirmación del verbo de fuera y, si es una orden de `sdd`, se comprueba aparte por su verbo — dev-lead (propuesta de la fila 0417, que el prompt de arranque deja en el perfil `delegate`)
  - Una orden de `sdd` tras `--` se reconoce por `sdd`, o por `node` y `…` o una ruta que acaba en `sdd.js`, seguidos de un sustantivo de la CLI; `node -e …` u otro programa no se comprueba — sin el dev-lead (método del test: no cambia lo que ve ni puede hacer quien usa el kit)

## 4. Verificación

- Fila propuesta: ninguna: el test del fix es de `cli:test` (`docs-claims.test.ts`), fuera del alcance del camino crítico (`cli:test-slow`).
- Tests de feature: `moon run kit:critical-path -- --extras --run` → `sin tests de feature` · borrados: ninguno.

Tests del fix en `cli/test/docs-claims.test.ts`, «a claim stops at --», sobre la fixture `cli/test/fixtures/docs-claims/double-dash.md` (las dos líneas del criterio). Antes, un REFACTOR en verde (646/646): la comprobación del `it.each` pasa a `problems(claim)`, que devuelve la lista de fallos, para poder probarla con la fixture.

| # | Caso | Resultado |
| --- | --- | --- |
| 1 | RED: `cd cli; npx vitest run test/docs-claims.test.ts -t 'stops at'` antes del fix | ❌ 2 de 2, por la razón esperada: `"--plan en watch command -- node … review session --plan <p> --model <m>; admite: path, worktree, once"` (y `--model`); en la línea 2, `--planx` y `--model` atribuidos a `watch command` |
| 2 | GREEN: `cd cli; npx vitest run test/docs-claims.test.ts` tras el fix | ✅ 648/648: la línea 1 no da fallos y la línea 2 da solo `--planx en review session …` |
| 3 | RED del hallazgo del revisor (línea 3 de la fixture, `node "${CLAUDE_PLUGIN_ROOT}/cli/bin/sdd.js" review session --planx …` tras `--`) | ❌ `expected [] to deeply equal [ StringMatching{…} ]`: la ruta entre comillas pasaba a `valor` y la orden se descartaba sin comprobar |
| 4 | GREEN tras el arreglo, `cd cli; npx vitest run test/docs-claims.test.ts` | ✅ 649/649 |
| 5 | `cd cli; npx tsc --noEmit -p .` | ✅ sin salida |
| 6 | copias RED contra el test final (`git diff --no-index`) | solo cambia el código de `claimsIn`; los tres tests, igual |

Revisor único (`sdd-kit:effort-medium`, sonnet), un hallazgo:

- Menor — la ruta entre comillas a `sdd.js` tras `--`, como la escribe el kit, pasaba a `valor` en la línea 52 y `sddOrder` no la reconocía: la orden de dentro quedaba sin comprobar. **Arreglado**: la línea 52 cambia `"…sdd.js"` por `sdd.js` antes de sustituir las demás comillas, con su test (casos 3 y 4). Hoy ninguna línea de `skills/` ni de las capacidades tiene ese patrón.

Gate: `moon run kit:test-headless cli:typecheck cli:test --affected --base develop` → cli:test: corrió 2998/3014 (16 skipped) · cli:typecheck: corrió, verde · kit:test-headless: saltada (`--affected`: la rama solo toca `cli/test/` y `.docs/`) · 144 s

Validación en campo: 2026-12-11 · THEN «corre `sdd watch command -- node … review session --plan <p> --model <m>`» en una capacidad pasa: ejecución real, la línea añadida a `silence-watch.md` deja `docs-claims.test.ts` en 651/651 · THEN «falla con `review session --planx`»: ejecución real, 1 rojo, `--planx en review session --planx <p> --model <m>; admite: plan, model`, y la línea se quitó tras medir · la fixture lo fija en los tests (casos 1-4) · gate de cierre en verde · no probado: un pre-commit real de otra rama que escriba una orden tras `--`; lo prueba el uso real vía `sdd-feedback`.

## 5. Tiempo (ligero)

- Estimación: 0,5 h + 0,08 h del gate de cierre (280 s, patch 0412)
- Inicio: 2026-12-11T14:06Z
- Esfuerzo real: 0,18 h — reloj de la sesión 0,18 h desde 2026-12-11T14:06Z, sin 0 min de espera al dev-lead (0 esperas) (estimado 0,58 h; desviación −69 %: sin esperas ni huecos que la expliquen; la causa raíz salió al leer la línea 52, el fix son 15 líneas de `claimsIn` y la fixture cabe en tres líneas). Coste de la sesión: 2,02 $ (hilo 1,78 $ + subagentes 0,24 $)
- Coste de sujetos: no aplica

## 6. Delta de capacidad

### Capacidad: `cli`

#### MODIFIED — Las skills solo nombran verbos que existen

- GIVEN `skills/**/*.md` y `.docs/sdd/capabilities/*.md`
- WHEN se ejecuta el test de `cli/test/docs-claims.test.ts`
- THEN cada `sdd <sustantivo> <verbo>` (o `sdd merge`, `sdd workspace`) que aparece, con o sin `node "${CLAUDE_PLUGIN_ROOT}/cli/bin/sdd.js"` delante, es un verbo de la CLI, y cada `--opción` que le sigue en la misma línea, hasta un `--` suelto, es una opción de ese verbo; los huecos `<…>` no se analizan
- AND lo que sigue a ese `--`, si es una orden de `sdd` (`sdd`, o `node` con `…` o una ruta a `sdd.js`, y un sustantivo de la CLI), se comprueba igual por su propio verbo: «`sdd watch command -- node … review session --plan <p> --model <m>`» pasa, y con `--planx` falla
- AND falla si esos ficheros nombran un `.ps1` del kit, `hooks/session-start`, `task-start`, `task-done`, `task-brief`, `review-package` o `sdd-workspace` sin `sdd` delante, `cygpath` o `PLAN_FILE`
- AND no mira `.docs/sdd/changes/`, `.docs/sdd/decisions/`, `.docs/sdd/field-reports/`, `changelog.md` ni `tests/*.md`: son eventos y no se reescriben
