---
id: 20261214-125350-patch-0429-critical-path-blocks-closing-commit
task: 0429
title: Patch — el commit de cierre no pasa si el camino crítico deja tests `fuera:`
type: patch
solution: ticket
status: done
created: 2026-12-14
branch: patch/0429-critical-path-blocks-closing-commit
commit: 13ad9f8ec
---

# Patch 0429 — el commit de cierre no pasa si el camino crítico deja tests `fuera:`

Validación: agente, «Perfil delegate» (petición del dev-lead) — campo (`validation.mode: field`): es el pre-commit del repo; lo miden su test y un commit real, y el uso real lo cierra vía `sdd-feedback`.

## Capacidades

- Ninguna, porque ninguna capacidad describe el `.githooks/pre-commit` del repo del kit: `closing-suite` describe lo que hace el cierre en un proyecto, y no cambia (`sdd capability index`, 2026-12-14).

## 1. Síntoma

Fila 0429 del roadmap, del triaje del [ticket de la feature 0427](../../field-reports/20261211-174936-feature-0427-now-started-next-pending.md) §2, segundo caso tras el [del patch 0409](../../field-reports/20261209-120542-patch-0409-roadmap-publish-push.md) §1: el patch 0412 movió «Camino crítico» al paso 2 de `sdd-archive`, antes del commit de cierre, y la 0427 se lo saltó igual; la CI de la rama dio 18 `fuera: ids/claim-start.slow.test.ts › …` (commit b0573cb05 y otra CI, ~7 min). En la 0409, 5 `fuera: roadmap/publish.slow.test.ts › …`.

## 2. Solución fijada

Del ticket de la 0427 (criterio de aceptación) y de la fila 0429: «GIVEN una rama con un test de integración nuevo que `critical-path.md` no lista WHEN se hace el commit de cierre THEN el commit se bloquea nombrando el `fuera:` y el paso de `closing-suite.md`». La fila escribe dos opciones: «`kit:critical-path` en el pre-commit cuando el commit toca el `walkthrough.md` o el `patch.md` de una carpeta de `changes/`, o que `sdd merge --check` corra el check del camino crítico que declara `operations.md` y diga `fuera:` antes de escribir nada». Lo que da por existente, comprobado: `.githooks/pre-commit` corre `moon run …` con la lista de checks y `kit:critical-path` existe en `moon.yml` (`tests/critical-path/check.ts`, sale con 1 con una línea `fuera:`).

## 3. Fix

- **Fichero(s)**: `.githooks/pre-commit`, `.githooks/pre-merge-commit`, `cli/test/kit/hooks.slow.test.ts`, `tests/critical-path/check.ts` (comentario de cabecera), `.docs/sdd/steering/operations.md` («Camino crítico»)
- **Cambio**: el pre-commit, cuando el commit lleva el `timing.json` o el `walkthrough.md` de una carpeta de `.docs/sdd/changes/` y no es un merge, corre `moon run kit:critical-path` tras el resto de checks; si sale con otro código que 0, bloquea el commit con las líneas del check y el nombre de «With «Camino crítico»» de `closing-suite.md`.
- **Decisiones**:
  - Del par de la fila, el pre-commit y no `sdd merge --check`: `--check` corre en el paso 0 de `sdd-archive`, antes de que el paso 2 borre los tests de feature, así que ahí el `fuera:` es lo esperado y no puede bloquear; y el `sdd merge` final va tras el push de la rama y su CI, que es el rojo que se quiere evitar — sin el dev-lead (método; perfil delegate)
  - El disparador es el `timing.json` o el `walkthrough.md`, no el `patch.md`: el commit del fix de un patch también lleva `patch.md` («History» de `records.md`), con sus tests de feature aún dentro, y el check lo pararía; `timing.json` solo lo escribe el cierre (`session tokens`, paso 2) — sin el dev-lead (método)
  - En un merge no corre: `.githooks/pre-merge-commit` delega en el pre-commit, y un merge de `develop` en la rama a mitad del trabajo trae carpetas de otras ramas con su `timing.json` mientras la rama aún tiene sus tests de feature. Sin conflictos, `pre-merge-commit` lo avisa con `--merge`, porque git aún no ha escrito `MERGE_HEAD` cuando lo lanza; con conflictos, el `git commit` que lo cierra ve `MERGE_HEAD` — sin el dev-lead (método)
- **No entra**: una línea `sin-base:` sale con 0 en `check.ts` y no bloquea el commit de cierre; `closing-suite.md` ya manda parar con ella, y el criterio de la fila habla de `fuera:`. Un clon sin `develop` ni `origin/develop` no hace cierres en este repo.
  - `skills/sdd-archive/SKILL.md` no cambia: la orden de su paso 2 sigue igual — dev-lead (alcance: «solo si la orden cambia»)

## 4. Verificación

- Fila propuesta: `kit/hooks.slow.test.ts › .githooks/pre-commit y el entorno de git › un commit de cierre con tests fuera del camino crítico se bloquea y nombra el paso del cierre` · criterio Arnés; `kit/hooks.slow.test.ts › .githooks/pre-commit y el entorno de git › un merge sin conflictos que trae el cierre de otra rama no corre el camino crítico` · criterio Arnés
- Tests de feature: `moon run kit:critical-path -- --extras --run` → `Tests  2 passed | 5 skipped (7)` · borrados: ninguno: el dev-lead copió la lista con las dos filas propuestas; el check, después, `lista-tocada:` y exit 0

RED antes del fix (copia en el scratchpad de la sesión): `pnpm exec vitest run test/kit/hooks.slow.test.ts --test-timeout 120000` → `× un commit de cierre con tests fuera del camino crítico se bloquea y nombra el paso del cierre` · `AssertionError: expected +0 not to be +0` (el commit de cierre pasaba). El test del merge nació del hallazgo 1 de la revisión, en RED sobre el primer fix: `fuera: ids/claim-start.slow.test.ts › marca la fila` · `× Task kit:critical-path failed to run.`

| # | Caso | Resultado |
| --- | --- | --- |
| 1 | GIVEN una rama con un test nuevo que `critical-path.md` no lista WHEN se hace el commit de cierre THEN se bloquea nombrando el `fuera:` y el paso de `closing-suite.md` | ✅ test 1 de la fila propuesta: el commit sale con otro código que 0, su salida lleva la línea `fuera:` y «With «Camino crítico»» de `closing-suite.md`, y `HEAD` sigue en `base` |
| 2 | Un merge sin conflictos de una rama que trae su `timing.json` no corre el check | ✅ test 2 de la fila propuesta |
| 3 | `MERGE_HEAD` en un worktree enlazado: con `git merge --no-commit` en curso, `git rev-parse -q --verify MERGE_HEAD` sale con 0; sin merge, con 1 | ✅ humo en un repo del scratchpad, borrado tras medir |
| 4 | `pnpm exec vitest run test/kit/hooks.slow.test.ts --test-timeout 120000` | ✅ `Tests  7 passed (7)`, tras la revisión |

Gate: `moon run kit:test-headless cli:typecheck cli:test --affected --base develop` → cli:test: corrió 3051/3067 (16 saltados) · cli:typecheck: corrió, verde · kit:test-headless: saltada (`--affected`: la rama no toca sus inputs) · 148 s · sobre 13ad9f8ec

Validación en campo: 2026-12-14 · THEN «el commit de cierre se bloquea nombrando el `fuera:` y el paso de `closing-suite.md`»: test 1 · un merge sin conflictos que trae otro cierre no se bloquea: test 2 · `hooks.slow.test.ts` 7/7 · gate de cierre en verde · el commit de cierre de este mismo patch pasa por el hook con dos tests nuevos que `critical-path.md` no listaba · no probado: el cierre de otra rama con tests de feature sin borrar; lo prueba el uso real vía `sdd-feedback`.

Revisión (un revisor `sonnet`, `sdd-kit:effort-medium`): un Important y tres menores.

- Important: en un merge sin conflictos `pre-merge-commit` corre antes de que exista `MERGE_HEAD`, así que el pre-commit corría el check en cada merge de `develop` que trae un `timing.json` y lo bloqueaba con los tests de feature dentro — arreglado: `pre-merge-commit` pasa `--merge`; test 2, RED→GREEN.
- Sin caso negativo en el test — arreglado con el test 2; un commit con solo `patch.md` no lleva test: lo excluye la expresión del disparador, sin rama de código.
- `sin-base:` no bloquea — rechazado: fuera del criterio de la fila, anotado en «No entra».
- «antes» en el comentario de `check.ts` se leía como tiempo — arreglado: «antes del cierre». La frase de `operations.md` queda cierta con el arreglo del Important.

## 5. Tiempo (ligero)

- Estimación: 0,5 h + 0,07 h del gate de cierre (245 s, patch 0401)
- Inicio: 2026-12-14T12:53Z
- Esfuerzo real: 0,31 h — reloj de la sesión 1,21 h desde 2026-12-14T12:53Z, sin 54 min de espera al dev-lead (1 espera)
- Desviación: −46 % frente a 0,57 h (0,5 h + 0,07 h del gate); la espera de 54 min fue la copia de la lista del camino crítico
- Coste de sujetos: no aplica
