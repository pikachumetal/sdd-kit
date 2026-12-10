---
id: 20261203-201857-patch-0400-gate-load-timeouts
task: 0400
title: Patch — el gate de cierre no sale rojo por carga
type: patch
solution: causa raíz
status: done
created: 2026-12-03
branch: patch/0400-gate-load-timeouts
commit: 00a840eb6
---

# Patch 0400 — el gate de cierre no sale rojo por carga

Validación: agente, «Perfil delegate» — cambia topes de tests y se mide entero con el gate bajo carga; `validation.mode: field` del proyecto.

## Capacidades

- Ninguna, porque ninguna capacidad describe los topes de los tests de este repo: `closing-suite` describe la suite del cierre de un proyecto, no cuánto espera cada test del kit.

## 1. Síntoma

Fila 0400 del roadmap y fila «Lista» de `debt.md` (tickets de las features 0386 §1, 0392 §1, 0313 §1, 0391 §3 y 0371, y del patch 0394 §2): con otras ramas corriendo su gate en la máquina, `cli:test` da `Error: Test timed out in 5000ms.` en `notices.test.ts` («every file of skills/ is a copy or own», «every skill text is free of source versions»), en `critical-path.test.ts` > `gitBase` y en `session-start-missing.test.ts`; `kit:test-headless`, rojos en `molds.test.ts` (`Test timed out in 120000ms.` en la 0313; `vf6` en la 0371). Solos pasan. Cada cierre paga una pasada roja y su contraste (6 a 25 min).

Medido en este patch, en la rama sin cambios (`bd76d49a0`), con dos copias de `origin/develop` corriendo en bucle `moon run kit:test-headless cli:typecheck cli:test --force` (`.temp/la` y `.temp/lb`, 70–85 procesos `node`, 37–47 `git`) y las dos suites de la rama lanzadas a la vez, como las corre moon en el gate:

| Corrida | `cli:test` | `notices` máx. | `gitBase` máx. | `kit:test-headless` | `molds` máx. |
| --- | --- | --- | --- | --- | --- |
| 1 | 6 rojos: `gitBase` ×3, `notices` ×3, `Test timed out in 5000ms.` | 5.016 ms | 7.344 ms | 886/886 en 531 s | 92.763 ms |
| 2 | 4 rojos: `gitBase` ×3, `notices` ×1 | 5.024 ms | 5.502 ms | 886/886 en 507 s | 89.957 ms |
| 3 | 3 rojos: `gitBase` ×3 | 3.887 ms | 8.266 ms | 3 rojos: `molds` `vf4`, `vf7`, `vf10`, `Test timed out in 120000ms.` | 123.811 ms |

Sin las copias de carga (35 procesos `node` de otras sesiones), los mismos tests: `notices` 2,2–2,6 s, `gitBase` 1,7–2,5 s; 2867/2867. `session-start-missing.test.ts` no pasó de 1.100 ms en ninguna corrida con carga: no se reproduce.

## 2. Causa raíz

Los tests rojos esperan a procesos que lanzan en serie, y en Windows con la CPU saturada cada proceso tarda de 0,5 a 1,5 s en arrancar y acabar (la 0391 midió 480 ms para un `git rev-parse`):

- `critical-path.test.ts` > `gitBase`: cada test llama a `gitBase` (`tests/critical-path/check.ts:196`), que lanza en serie dos `git rev-parse --verify` (`develop` y `origin/develop`, en `mergeBase`), `git merge-base`, `git ls-tree`, `git diff` y `git rev-parse HEAD`, más un `git show` por fichero leído y, en «con develop atrasado», dos `git update-ref` que lanza el test. Son 6 a 8 procesos en los cuatro tests con `develop` (2 en el del repo sin base): 1,7–2,5 s sin carga, hasta 8,3 s con ella.
- `notices.test.ts`: los tres tests que leen el repo llaman a `listSources` (`build/dist.ts:104`), que lanza un `git ls-files --cached --others --exclude-standard` sobre el repo entero; dos de ellos leen después cada `.md` de `skills/` (`seeNoticeWithout` y `versionsInText`): 2,2–2,6 s sin carga, 3,9–5 s con ella, y 13,8 s en una corrida con el fix (§4).
- `molds.test.ts`: cada caso lanza el `subject.mjs` de su batería, que monta el molde con `git init` y sus commits; con `it.concurrent` y `maxConcurrency: 12` corren 12 a la vez, y con carga el más lento pasa de 120 s (123,8 s).

El tope de 5 s de vitest (`testTimeout` por omisión; `cli/vitest.config.ts` no lo cambia) y los 120 s de `molds.test.ts` (`vi.setConfig`, línea 12) se fijaron con la máquina libre; los tests vecinos que lanzan procesos ya llevan el suyo (`dist.test.ts` y `timing.test.ts`, 20 s; `done.test.ts`, 60 s). No es un test roto ni un fallo de git: con tope holgado los mismos tests pasan: con `--test-timeout 60000` en `cli:test` y la misma carga, 2857/2857 en dos corridas, `gitBase` 6,4–6,6 s y `notices` 3,6–5,2 s.

## 3. Fix

- **Fichero(s)**: `cli/vitest.config.ts`, `cli/test/kit/critical-path.test.ts`, `cli/test/kit/notices.test.ts`, `cli/test/kit/headless/molds.test.ts`, `cli/test/kit/headless/mold-commands.test.ts`
- **Cambio**: un suelo de 20 s para todo `cli:test` (`testTimeout` en `cli/vitest.config.ts`, el valor que ya llevan `dist.test.ts` y `timing.test.ts`), y tope propio, con su medida en un comentario, para los que pasan de él: 30 s para el `describe('gitBase')`, unas 3,6 veces su pico (8,3 s); 60 s para `notices.test.ts` (`vi.setConfig`, como `dist.test.ts`), unas 4,3 veces el suyo (13,8 s, medido con el primer valor del fix, 30 s, que solo dejaba 2,2 veces); 240 s para los tests de `molds.test.ts`, el doble de su pico (123,8 s). El `hookTimeout` de `molds` se queda en 120 s: su único `beforeAll` copia `dist/` y no se midió lento. En `mold-commands.test.ts`, la tanda que lanza el `beforeAll` pasa de 100 a 220 s de tope (`spawnSync`, línea 97) y el hook, de 120 a 240 s.
- **Decisiones**:
  - Suelo global de 20 s, además de los topes propios: con el fix de los tres ficheros, una corrida con carga dio timeouts de 5 s en `rulings.test.ts` («says Sin rulings for the plan of a workspace without rulings», 5,0 s) e `interviewer-transcript.test.ts` («un Read sin rango lleva solo la ruta», 5,3 s), y en las copias de carga el de `rulings` falló en 3 pasadas: ir fichero a fichero no cierra la clase — sin el dev-lead (la petición nombra `cli/vitest.config.ts` en el alcance; no cambia nada que vea un usuario del kit). Coste: un test colgado de verdad tarda 20 s en fallar, no 5
  - `mold-commands.test.ts` entra como fix descubierto: el 2026-12-04 dio 7 rojos con carga (`expected null to be 1`), porque el `spawnSync` de la tanda llegó a su tope de 100 s y la mató (`status: null`); la fila ya contaba `mold-commands` entre los rojos de la 0392 — sin el dev-lead (misma clase de fallo, dentro de «los rojos de `kit:test-headless` por carga»)
  - Tope propio por test, sin serializar `kit:test-headless` y `cli:test` en el gate: la carga que los tumba viene de las otras ramas, que serializar dentro de un gate no quita, y alarga cada gate — dev-lead (propuesta de la petición, «Abierto»; serializar solo si el tope no basta, y bastó)
  - `session-start-missing.test.ts` queda fuera: en 8 corridas con carga no pasó de 1.100 ms de 5.000 — sin el dev-lead (no cambia nada que vea un usuario del kit)
  - Fuera de alcance, al ticket: `mold-commands.test.ts` > «un comando que no termina da molde roto al tope y no deja vivo el proceso que lanzó» dio un rojo de aserción (`expected true to be false`) en 1 de 5 corridas con carga, y `kit:test-headless` tarda 473–531 s con carga, por encima del tope de 5 min del gate — sin el dev-lead (la petición acota a los timeouts)

## 4. Verificación

Cada corrida, como en §1: las dos copias de `origin/develop` corriendo en bucle `moon run kit:test-headless cli:typecheck cli:test --force` (57–95 procesos `node`, 20–67 `git`), y `cli:test` y `kit:test-headless` de la rama lanzados a la vez con el reporter JSON (`node measure.mjs`, script del scratchpad de la sesión).

- Fila propuesta: ninguna: el patch no añade tests, solo cambia topes.

| # | Caso | Resultado |
| --- | --- | --- |
| 1 | Línea base, rama sin cambios, 3 corridas con carga | ❌ `cli:test` rojo en 3 de 3 (6, 4 y 3 `Test timed out in 5000ms.` en `gitBase` y `notices`); `kit:test-headless`, 3 rojos de `molds` a 120 s en 1 de 3 (§1) |
| 2 | Medida con topes holgados (`--test-timeout 60000`), 2 corridas con carga | ✅ 2857/2857 en las dos; `gitBase` 6,4–6,6 s, `notices` 3,6–5,2 s, `molds` 84–97 s |
| 3 | Fix de los tres ficheros (`gitBase` 30 s, `notices` 30 s, `molds` 240 s), 2026-12-03, 1 corrida antes de que cayera la sesión | ✅ `cli:test` 2857/2857, `kit:test-headless` 886/886; `notices` 13,8 s: subió su tope a 60 s |
| 4 | El mismo, 2026-12-04, 1 corrida antes de que cayera la sesión | ✅ `cli:test` 2867/2867; ❌ `kit:test-headless` 7 rojos en `mold-commands.test.ts` (`expected null to be 1`: el `spawnSync` de la tanda, matado a los 100 s) → fix descubierto (§3) |
| 5 | Con `mold-commands` a 220/240 s y `notices` a 60 s, 3 corridas | ✅ `notices` y `critical-path` verdes en 3 de 3 (picos 5,3 s y 8,9 s); `kit:test-headless` 886/886 ×3 (`molds` hasta 101,5 s); ❌ en la corrida 2, `Test timed out in 5000ms.` en `rulings.test.ts` e `interviewer-transcript.test.ts` → suelo global (§3) |
| 6 | Fix entero (con el suelo de 20 s), 3 corridas seguidas — criterio de la fila | ✅ `cli:test` 2857/2857 ×3, `kit:test-headless` 886/886 ×3; picos `gitBase` 10,2 s de 30, `notices` 10,1 s de 60, `molds` 118,3 s de 240; el resto de `cli:test`, hasta 10,1 s (`dist.test.ts`, con su tope de 20 s), y por encima de 5 s sin tope propio, que sin el suelo sería rojo, `rulings.test.ts` (5,7 s) |
| 7 | `session-start-missing.test.ts` en las 14 corridas con carga | ✅ máx. 1.874 ms de 5.000: no se reproduce, no se toca |

Gate: `moon run kit:test-headless cli:typecheck cli:test` en `00a840eb6` (sin filtro: cambia el build, `cli/vitest.config.ts`) → cli:typecheck: corrió 1/1 · cli:test: corrió 2867/2867 (15 skipped) · kit:test-headless: corrió 886/886 · 294 s

Validación en campo: 2026-12-04 · fila 6: `notices.test.ts` y `critical-path.test.ts` en verde en 3 de 3 corridas de `cli:test` con dos gates de `origin/develop` en bucle, y `kit:test-headless` 886/886 ×3 · gate de cierre en verde · no probado: la carga de otras ramas reales (dos copias de `develop` en bucle la imitan), ni en la CI de Linux, donde estos topes no se habían quedado cortos.

Revisión (un revisor Sonnet, effort medium, y una re-revisión tras el suelo global y `mold-commands`):

- Important, el tope de `notices` tras el pico de 13,8 s (2,2 veces con 30 s) y §2 atribuía a `listSources` la lectura de los `.md` → corregido: 60 s, y §2 dice qué tests leen qué.
- Minor, el `hookTimeout` de `molds` subía a 240 s sin medida → corregido: vuelve a 120 s.
- Minor, «5 a 8» procesos en §2 frente a «6 a 8» del comentario → corregido.
- Minor, `commit:`, §4 y §5 sin rellenar → se rellenan en el commit de cierre; `commit:` lo escribe el cierre.
- Minor (re-revisión), §4 daba `subject-output-privacy.test.ts` por rojo sin el suelo, y ya lleva 20 s propios → corregido; la fila 5 nombraba mal los topes de `mold-commands` → corregido.
- Minor (re-revisión), el comentario de `cli/moon.yml` sobre «el tope de 5 s» → rechazado: explica por qué `cli:test` usa la mitad de los núcleos, y eso sigue siendo cierto.

Fuera de este patch, al ticket: `kit:test-headless` tardó 450–583 s con esta carga (por encima del tope de 5 min del gate; sola y sin carga, ~60 s), y `mold-commands.test.ts` > «un comando que no termina…» dio un rojo de aserción (`expected true to be false`) en 1 corrida, que no es un tope.

## 5. Tiempo (ligero)

- Estimación: 2 h + 0,08 h del gate de cierre (tope de 5 min, `operations.md`)
- Inicio: 2026-12-03T19:15Z
- Esfuerzo real: 3,17 h — reloj de la sesión 15,02 h desde 2026-12-03T19:27Z, sin 0 min de espera al dev-lead (0 esperas), sin 11,85 h sin actividad (1 hueco)
- Desviación: +52 % (3,17 h frente a 2,08 h). La medida con carga pidió 17 pasadas del gate de unos 9 min cada una (línea base, tope holgado, tres rondas del fix y la del suelo global), y la sesión cayó dos veces a mitad de una ronda, que hubo que repetir; el hueco de 711 min a las 20:37Z es la noche entre las dos sesiones
- Coste de sujetos: no aplica
