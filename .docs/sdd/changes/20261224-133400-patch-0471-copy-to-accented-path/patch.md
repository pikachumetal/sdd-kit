---
id: 20261224-133400-patch-0471-copy-to-accented-path
task: 0471
title: Patch — tres tests copian el kit a una ruta con tilde también con Node 22.18.0 en Windows
type: patch
solution: causa raíz
status: done
created: 2026-12-24
branch: patch/0471-copy-to-accented-path
commit: 440f50989
---

# Patch 0471 — tres tests copian el kit a una ruta con tilde también con Node 22.18.0 en Windows

Validación: dev-lead — `validation.mode: field`.

## Capacidades

Ninguna, porque ninguna capacidad describe cómo copian sus fixtures los tests de la CLI.

## 1. Síntoma

Al preparar el corte de la 3.3.0, `cli:test-min` sobre `fdaa88b92` en Windows: 3 rojos, 3389 en verde y 15 saltados. Los tres con `ENOENT: no such file or directory, open '…\Ana López\sdd-kit\…'`:

- `test/kit/dist.test.ts` › the command of dist/codex-hooks.json answers Codex
- `test/hook/session-start-agy.test.ts` › gives the CLI path of a folder with spaces
- `test/hook/session-start-codex.test.ts` › gives the CLI path of a folder with spaces

## 2. Causa raíz

En Windows, `cpSync` recursivo de Node 22.18.0 decodifica mal un destino con caracteres no ASCII: crea otra carpeta (`Ana LÃ³pez`) y no da error, así que la ruta pedida no existe. Los tres tests, de la 0453 y la 0456, copian ahí el kit para probar una ruta con espacio y tilde.

Evidencia: una sonda fuera del repo copia la misma carpeta a `Ana Lopez` y a `Ana López`. Con Node 26.10.0 llegan las cuatro copias; con Node 22.18.0 falla solo `cpSync` a `Ana López`, y `cp` de `node:fs/promises` copia bien. Lo recogían ya `operations.md` (feature 0143) y un comentario de `cli/test/ids/helpers.ts`.

No salió antes porque `cli:test-min` corre en Windows solo al cortar una release; el gate usa el Node de proto y la CI es Linux. La CLI, sus hooks y el build no usan `cpSync`: el kit instalado no está afectado.

## 3. Fix

- **Fichero(s)**: `cli/test/kit/dist.test.ts`, `cli/test/hook/session-start-agy.test.ts` y `cli/test/hook/session-start-codex.test.ts`
- **Cambio**: los tres tests copian con `await cp(…)` de `node:fs/promises` en vez de `cpSync`. El destino sigue en `Ana López` y las aserciones no cambian.
- **Decisiones**:
  - Copiar con `cp` y hacer el patch dentro del corte — dev-lead («1», 2026-12-24)

## 4. Verificación

Gate: `moon run cli:typecheck cli:test --affected --base develop` → cli:typecheck: corrió, en verde · cli:test: corrió 3288/3303 (15 saltados) · 1 min 1 s de tareas, sobre el árbol del commit del fix

- Tests de feature: `moon run kit:critical-path -- --extras --run` → sin tests de feature · borrados: ninguno

| # | Caso | Resultado |
| --- | --- | --- |
| 1 | los tres ficheros con Node 22.18.0 en Windows, antes | ❌ 3 rojos con `ENOENT` bajo `Ana López`, 74 en verde |
| 2 | los tres ficheros con Node 22.18.0 en Windows, después | ✅ 77 de 77 |
| 3 | los tres ficheros con el Node de proto, después | ✅ 77 de 77 |

Reviewer (sonnet): sin hallazgos Critical ni Important. Minor: otras ocho copias con `cpSync` fallarían si la carpeta temporal llevara tildes → rechazado: sus nombres son ASCII, `cli/test/temp-setup.ts` pone esa carpeta en el `.temp/` del repo y no hay ningún caso.

Validación en campo: 2026-12-24 · gate de cierre verde · los tres ficheros, rojos antes y 77 de 77 después con Node 22.18.0 en Windows

## 5. Tiempo (ligero)

- Estimación: 0,4 h, más el gate de cierre (5 min 54 s, patch 0467)
- Inicio: 2026-12-24T13:34Z
- Esfuerzo real: 0,15 h, aproximado con las marcas de los commits: la sesión trabajó desde el checkout de `develop` y `sdd session tokens` no la mide
- Causa de la desviación: la causa ya estaba reproducida al abrir el patch; sin medir por separado
- Coste de sujetos: no aplica
