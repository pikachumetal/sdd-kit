---
id: 20261201-111859-feature-0385-prune-slow-tests
feature: 0385
title: Walkthrough — Podar los tests lentos que no están en el camino crítico
spec: ./spec.md
plan: ./spec.md
status: done
created: 2026-12-01
---

# Walkthrough — Podar los tests lentos que no están en el camino crítico

## 1. Cambios realizados

- **Poda** (`3b1673405`): de los 551 ids de `cli:test-slow` fuera de `critical-path.md`, salen 513: 512 tests y el fantasma `testDir`. Se borran 25 ficheros `*.slow.test.ts` enteros y se podan otros 30. La lista de ids está en [`pruned-tests.md`](pruned-tests.md). La poda la hizo un script del scratchpad sobre el AST (el parser de rolldown, que ya traía vitest): quitó los `it`/`test` fuera de la lista, los `describe` vacíos y los ficheros que se quedaban sin tests. El único `it` dentro de un `for` (`merge/registries`) se quitó a mano.
- **Lo muerto que dejó la poda** (`3b1673405` y el commit de cierre): imports y declaraciones, en pasadas de `tsc --noUnusedLocals` hasta 0 en `test/`. También los helpers compartidos sin llamador (`addUnmergedCommit`, `runNext`, `nextId`, `fixturePath`, `rejectPushes`, `localCommit`, `deadPid`, `lockFile`, `kitRoot`), los parámetros que ya nadie pasaba, los `export` sin uso externo y 10 carpetas de `fixtures/task-ids` que solo usaban `ids/next` e `ids/reserve`.
- **Pasada de fix de la revisión final** (en el commit de cierre): vuelven 9 tests que el criterio aprobado mandaba conservar. Cinco son de arnés, tres de pérdida de datos o privacidad, y uno es el de la Confirmación de la ADR 0036. Con la enmienda aprobada, las filas propuestas pasan de 29 a 38.
- **Camino crítico** (`3b1673405` y el commit de cierre): el dev-lead pegó en `critical-path.md` las 38 filas nuevas. La lista pasa de 28 a 66 filas.
- **Dos ajustes para que la lista se lea**: el título del test de rutas de usuario pasa de `(red|green|refactor)` a `(red, green o refactor)`, porque el `|` cortaba la celda. Además, `testFiles` pasa a `tsFilesUnder` en `kit/git-env.slow.test.ts`, porque `vitest list` tomaba la llamada `testFiles(testDir)` por un test (enmienda aprobada).
- **Documentos**:
  - `operations.md` deja de citar tests podados: la regla de `MSYSTEM` y el ejemplo del `pre-receive`, que ahora apunta a `bdcab674f`.
  - `operations.md` lleva los tiempos nuevos de las dos suites y dice que la 0385 «podó» los tests que ya estaban.
  - `debt.md`: sale la fila de `histogram.slow.test.ts`, y las filas que citaban tests podados quedan marcadas.

## 2. Tiempo y coste: estimado vs real

- Tipo: infra/tooling
- Estimación de implementación (del plan): 2h
- Esfuerzo real: 1,10 h — reloj de la sesión 2,43 h desde 2026-12-01T09:57Z, sin 80 min de espera al dev-lead (13 esperas)
- Desviación: −0,9 h (−45 %)
- Causa de la desviación: la poda fichero a fichero que preveía la estimación la hizo un script sobre el AST en minutos; el repaso por criterio fue sobre los 551 títulos, no sobre el código de cada test. Esperas y huecos: 10:00Z 15 min; 10:16Z 1 min; 10:26Z 4 min; 10:43Z 16 min; 10:59Z 4 min; 11:03Z 0 min; 11:04Z 1 min; 11:05Z 1 min; 11:24Z 2 min; 11:45Z 1 min; 11:46Z 26 min; 12:13Z 9 min; 12:22Z 0 min
- Compactación: no
- Modelo del hilo: Opus 5.5, effort no registrado
- Tokens del hilo: 61.065.284 — claude-opus-5-5 61.065.284
- Tokens de subagentes: 19.974.061 en 4 despachos — Revisión adversarial de la spec 0385 claude-sonnet-5-5 216.578 / 1 min; Re-review final 0385 fix pass claude-opus-5-5 1.795.886 / 4 min; Final review — Spec axis claude-opus-5-5 7.220.258 / 8 min; Final review — Code axis claude-sonnet-5-5 10.741.339 / 10 min
- Coste de la sesión: 26,85 $ (hilo 18,86 $ + subagentes 7,98 $)
- Coste de sujetos: no aplica
- Review de spec: 1 revisor (dominio y técnica, sonnet) · hallazgos 10, aceptados 9

## 3. Desviaciones del plan

- Enmienda 2026-12-01, aprobada («1»): renombrar `testFiles` en `kit/git-env.slow.test.ts`, que estaba fuera del Scope. Era la única forma de cumplir el criterio de hecho, por el test fantasma `testDir`.
- Enmienda 2026-12-01, aprobada («1»): recuperar 9 tests podados y proponer sus filas. Los encontró la revisión final: el criterio de la decisión 1 los pedía y la poda se los llevó.
- La spec preveía una fila para `kit/manifests`. Salió en la review de la spec, porque `vitest list` no ve su bloque `claude plugin validate`, que se queda tal cual.
- Las filas las pegó el dev-lead en dos veces. En la segunda pegó la tabla entera de la spec, y el agente quitó las 29 repetidas con un fichero que la persona pidió copiar («dame lo que tiene que haber»).

### Decisiones tomadas sin el dev-lead

- El `it` de `merge/registries` dentro de un `for` se quitó a mano, porque el script solo ve `it`/`test` como sentencia. Si está mal, nada: el id sale del inventario igual.
- Las filas 63 y 64 de `debt.md` se quedan, marcadas, aunque sus tests se borran: su causa (git con carga en los fixtures) sigue en los tests que quedan. Si está mal, quedan dos filas de deuda sin objeto.
- Se borran 10 carpetas de `fixtures/task-ids`, y `tests/task-ids-*.md` las sigue citando como evidencia histórica. Si está mal, hay que recuperar un fixture de git.
- Se borran los exports que la poda dejó sin uso. Los que ya estaban sin uso antes de la rama no se tocan. Si está mal, hay que recuperar un helper de git.
- Los bordes del hotfix y el test «mergiraf está en el PATH» no vuelven, porque el criterio aprobado borra bordes y sin mergiraf el test de `--verified-at` ya falla. Si está mal, queda un aviso menos claro.
- Los tests `it.runIf`/`describe.runIf` de Windows, que `vitest list` no ve, se quedan como están, igual que la decisión 5. Si está mal, hay tests lentos fuera de la lista que el check no ve.
- `sin revisar: commit de cierre — un espacio en session/helpers.ts`: tras la re-revisión entraron los Minor que pidió (ese espacio, dos comentarios borrados, las cifras de la spec) y las 9 filas.

## 4. Verificación

### 4.1 Builds

- Línea base, en un worktree desacoplado en `bdcab674f`: `moon run cli:typecheck cli:test` → cli:typecheck: corrió · cli:test: corrió 2726/2741 · kit:test-headless: saltada (fuera del Scope de la spec), 102 s.
- Gate: `moon run kit:test-headless cli:typecheck cli:test --affected --base develop` → kit:test-headless: corrió 832/832 · cli:typecheck: corrió · cli:test: corrió 2726/2741 (15 saltados) · 188 s · sobre `3b1673405`.
- Tras la pasada de fix, todo en verde:
  - `tsc --noEmit`, y `--noUnusedLocals` en `test/` con 0 avisos.
  - `moon run cli:test-slow --force`: 31/31 ficheros, 88 tests, 178 s.
  - `moon run cli:test-min --force`: 128/128 ficheros, 2.814 tests y 15 saltados, 111 s.

  En una pasada anterior de `cli:test-min` hubo dos rojos y siete workers caídos. Los rojos eran de `word-budget`: `operations.md` y `architecture.md` se pasaban de su tope, y se recortaron. Los workers cayeron en `merge/*.slow` con carga y no se repitieron. Los pre-commit de la pasada de fix y de las filas pasaron en verde.
- Tests de feature: no aplica, porque la rama no añade `*.slow.test.ts`. Los 513 ids borrados están en [`pruned-tests.md`](pruned-tests.md).
- Camino crítico: `node tests/critical-path/check.ts` tras pegar las 66 filas da `lista-tocada: .docs/sdd/steering/critical-path.md`, salida 0, sin ningún `ya-en-base:`, `fuera:` ni `fila-sin-test:`.
- Suites, con `moon run <tarea> --force`, una detrás de otra, en esta máquina:

| Suite | Antes (`bdcab674f`) | Después de la poda (`3b1673405`, 57 tests de la lista) | Con los 9 recuperados (en el commit de cierre) |
| --- | --- | --- | --- |
| `cli:test-slow` | 628 s · 56 ficheros · 635 tests, en verde | 83 s · 30 ficheros · 79 tests, en verde | 178 s · 31 ficheros · 88 tests, en verde |
| `cli:test-min` | 651 s · 153 ficheros · 3.376 tests, 1 rojo | 95 s · 127 ficheros · 2.820 tests, en verde | 111 s · 128 ficheros · 2.829 tests, en verde |

El rojo de antes era `merge/cleanup.slow.test.ts`: un `git push` del fixture que falla con «nonexistent object». Ese test se borra en la poda.

Hay una sola medida por lado. La pasada de 178 s corrió con la máquina más cargada que la de 83 s: las dos feature abiertas a la vez, 0380 y 0384, tenían sus worktrees activos, y en la pasada siguiente cayeron workers por carga. Los 9 tests recuperados son de lectura o de un solo repo. La bajada frente a antes (−72 % a −87 % en `cli:test-slow`, −83 % a −85 % en `cli:test-min`) es mucho mayor que el ruido entre pasadas que anota la deuda: 334 s y 895 s para `cli:test-slow` en el corte de la 3.0.4.

### 4.2 Smoke / tests

Validación en campo: 2026-12-01 · check del camino crítico sin `ya-en-base:` (salida 0) tras pegar las 66 filas · suites 628 → 83/178 s y 651 → 95/111 s, en verde · gate 832/832 y 2726/2741 · revisión final Spec opus+high y Código sonnet+high sobre `3b1673405`, «With fixes»; pasada de fix y re-revisión opus+high de su rango limpia; 1 sin revisar (un espacio, en el commit de cierre)

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| `kit:critical-path` no lista ningún `ya-en-base:` | ejecución real: `node tests/critical-path/check.ts` tras pegar las 66 filas | solo `lista-tocada:`, salida 0 |
| Las suites bajan en verde, con su tiempo antes y después | ejecución real: tabla de 4.1 | en verde, de 628 a 83/178 s y de 651 a 95/111 s |
| Ningún import roto ni helper muerto | ejecución real: `tsc --noEmit` y `--noUnusedLocals` en `test/`, listado de importadores y de exports | 0 errores, 0 huérfanos |

### 4.3 Residuales / deuda generada

- Ninguna fila nueva. El rojo de `cli:test-min` de la medida previa (un `git push` del fixture con «nonexistent object» y la máquina cargada) y los workers caídos con carga van al ticket: son de la familia de las filas 63 y 64 de `debt.md`.

## 5. Aprendizajes

- `vitest list` toma por un test cualquier llamada `testX(...)` dentro de un test: `testFiles(testDir)` salía como el test `testDir`. Va al comentario del porqué en `kit/git-env.slow.test.ts` y al ticket.
- El lector de `critical-path.md` corta las celdas por `|`, así que un título de test con `|` no se puede listar. Va al ticket.
- Podar por títulos se llevó 9 tests que el criterio pedía conservar, y lo cazó la revisión final, no el repaso: el criterio tiene que mirar qué guarda cada test hermano de una fila (el registro de un hook, el alcance de un escaneo), no solo su título. Va al ticket.

Retro: error que cazaría un chequeo → ticket del kit: `tests/critical-path/check.ts` no avisa de filas repetidas en `critical-path.md` (la segunda pegada dejó 29 repetidas y el check pasaba)
Retro: documento o skill desmentido → ticket del kit: la plantilla de `critical-path.md` dice que la persona pega las filas del ✋ en la rama; con 29 y 9 filas largas, la pegada falló dos veces (no llegó, y luego llegó doble), y lo que funcionó fue un fichero completo para copiar encima

## 6. Adendas
