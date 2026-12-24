---
id: 20261224-101627-patch-0466-watch-exit-code
task: 0466
title: Patch — sdd watch command termina con el código de la orden que vigila
type: patch
solution: causa raíz
status: done
created: 2026-12-24
branch: patch/0466-watch-exit-code
commit: <hash>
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

## 5. Tiempo (ligero)

- Estimación: 0,3 h + 0,07 h del gate de cierre (4 min 6 s, patch 0464)
- Inicio: 2026-12-24T10:16Z

## 6. Delta de capacidad

### Capacidad: `silence-watch`

#### MODIFIED — El vigía de una verificación lenta termina con su comando

- GIVEN `longCommandMinutes: 20`
- WHEN se ejecuta `sdd watch command -- node -e "setTimeout(()=>{},100)"` y el comando sale con 0
- THEN el vigía termina con `TERMINADO: node -e setTimeout(()=>{},100) salió con 0` y `salida: <ruta del log>`, sale con 0 y no escribe `SILENCIO:`
- AND con `node -e "process.exit(1)"`, escribe `TERMINADO: node -e process.exit(1) salió con 1` y sale con 1, el código del comando
- AND con un comando que no escribe nada en 20 min 30 s, el vigía termina con `SILENCIO:`, sale con 0 y el comando ya no corre
