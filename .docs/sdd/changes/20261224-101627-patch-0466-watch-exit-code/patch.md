---
id: 20261224-101627-patch-0466-watch-exit-code
task: 0466
title: Patch — sdd watch command termina con el código de la orden que vigila
type: patch
solution: causa raíz
status: done
created: 2026-12-24
branch: patch/0466-watch-exit-code
commit: 6a923d047
---

# Patch 0466 — `sdd watch command --` termina con el código de la orden que vigila

Validación: dev-lead — lo que cambia lo ve quien lanza el vigía; en este repo es en campo (`validation.mode: field`)

## Capacidades

- Modificadas: `silence-watch` — «El vigía de una verificación lenta termina con su comando» fija con qué código sale

## 1. Síntoma

«`sdd watch command -- <orden>` sale con 0 aunque la orden falle. Un gate de cierre salió con 1 y el hilo lo dio por verde hasta leer la salida.» (petición del dev-lead; ticket de la feature 0456 §1)

Reproducido en `984a55170`: `node dist/cli/bin/sdd.js watch command -- node -e "process.exit(1)"` escribe `TERMINADO: node -e process.exit(1) salió con 1` y `$?` vale 0.

## 2. Causa raíz

El código de la orden se pierde entre el vigía y el verbo. `startRun` lo guarda en `run.code` y `runVerdict` lo usa solo para componer el texto `salió con <rc>`. `watch` devuelve `Promise<string[]>`, solo las líneas, así que `run` de `cli/src/watch/verbs.ts` no lo recibe y acaba en `return 0`, el mismo para `subagent` y `command`. El resto de la cadena es correcto: `startToLog` da el código real, y `main.ts` y `bin/sdd.js` pasan a `process.exitCode` lo que devuelve el verbo.

## 3. Fix

- **Fichero(s)**: `cli/src/watch/watch.ts`, `cli/src/watch/verbs.ts`, `cli/test/watch/loop.test.ts`, `cli/test/watch/helpers.ts`, y la copia de los dos primeros en `dist/`
- **Cambio**: `watch` devuelve las líneas y el código de salida: el de la orden si terminó, 0 en lo demás. El verbo sale con él.
- **Decisiones**:
  - `watch` devuelve también el código de la orden y el verbo sale con él — dev-lead (propuesta de la petición)
  - `SILENCIO:` sigue saliendo con 0 — dev-lead (propuesta de la petición)

## 4. Verificación

- Fila propuesta: ninguna: el test del fix va en `cli:test`, que el camino crítico no cubre

Gate: `moon run kit:test-headless cli:typecheck cli:test --affected --base develop` → kit:test-headless: corrió 965/965 · cli:typecheck: corrió · cli:test: corrió 3285/3300 (15 saltados por la suite) · 4 min 34 s · sobre `6a923d047`

La primera pasada, sobre el árbol sin commitear, dio un rojo que no es de la rama: `test/kit/headless/transcript-mold.test.ts › el clon sale de un origen con HEAD en develop, con el índice en sha y el árbol en next, borrados incluidos`, `Error: Test timed out in 20000ms.`, con 18 `moon.exe` en la máquina. El fichero solo, a la vez en la rama y en `origin/develop` (`068f573da`), pasa 14/14 en los dos, en 3,7 s. Queda como fila de deuda.

| # | Caso | Resultado |
| --- | --- | --- |
| 1 | `node dist/cli/bin/sdd.js watch command -- node -e "process.exit(1)"` | ✅ `TERMINADO: node -e process.exit(1) salió con 1` y sale con 1 (antes, 0) |
| 2 | la misma orden con `process.exit(0)` | ✅ `salió con 0` y sale con 0 |
| 3 | una orden que no existe | ✅ `salió con 127` y sale con 127 |
| 4 | `watch command --path <fichero> --once`, y `watch subagent` sobre el revisor de este patch | ✅ los dos salen con 0 |
| 5 | gate de cierre lanzado con el vigía, en rojo | ✅ el harness avisó con «failed with exit code 1»; en la 0456 fue «completed (exit code 0)» |
| 6 | `vitest run test/watch` | ✅ 35/35 (antes del arreglo, rojo: `expected +0 to be 3`); `SILENCIO:` sigue con 0 en su test |
| 7 | `tsc --noEmit` | ✅ |

Revisión (Sonnet, effort medium), sin Critical ni Important:

- Minor, ningún test fijaba el código 0 de `watch subagent`: arreglado, `watchOnce` de `cli/test/watch/helpers.ts` lo exige en todos los casos de `subagent` y de `--path`.

Validación en campo: 2026-12-24 · gate de cierre en verde · THEN «escribe `TERMINADO: … salió con 1` y sale con 1»: ejecución real (casos 1 y 5) · THEN «con una orden que sale con 0 sigue saliendo con 0»: ejecución real (caso 2) · THEN «`SILENCIO:` sale con 0 y el comando ya no corre»: suite

## 5. Tiempo (ligero)

- Estimación: 0,3 h + 0,07 h del gate de cierre (4 min 6 s, patch 0464)
- Inicio: 2026-12-24T10:16Z
- Esfuerzo real: 0,29 h — reloj de la sesión 0,29 h desde 2026-12-24T10:16Z, sin 0 min de espera al dev-lead (0 esperas)
- Desvío: −22 % sobre 0,37 h
- Coste de la sesión: 1,83 $ (hilo 1,62 $ + subagentes 0,21 $)
- Coste de sujetos: no aplica

## 6. Delta de capacidad

### Capacidad: `silence-watch`

#### MODIFIED — El vigía de una verificación lenta termina con su comando

- GIVEN `longCommandMinutes: 20`
- WHEN se ejecuta `sdd watch command -- node -e "setTimeout(()=>{},100)"` y el comando sale con 0
- THEN el vigía termina con `TERMINADO: node -e setTimeout(()=>{},100) salió con 0` y `salida: <ruta del log>`, sale con 0 y no escribe `SILENCIO:`
- AND con `node -e "process.exit(1)"`, escribe `TERMINADO: node -e process.exit(1) salió con 1` y sale con 1, el código del comando
- AND con un comando que no escribe nada en 20 min 30 s, el vigía termina con `SILENCIO:`, sale con 0 y el comando ya no corre
