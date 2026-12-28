---
id: 20261228-115157-patch-0478-cleanup-subfolder-registries
task: 0478
title: Patch — `sdd merge` respeta las filas repetidas de la rama destino con el proyecto en una subcarpeta
type: patch
solution: causa raíz
status: done
created: 2026-12-28
branch: patch/0478-cleanup-subfolder-registries
commit: 9f5b92d00
---

# Patch 0478 — `sdd merge` respeta las filas repetidas de la rama destino con el proyecto en una subcarpeta

Validación: dev-lead — `validation.mode: field`.

## Capacidades

- Ninguna, porque el fix devuelve `sdd merge` a lo que ya dice `merge-records`

## 1. Síntoma

Con el proyecto en una subcarpeta (`sub/`), `sdd merge --sync` quita una fila repetida de `CHANGELOG.md` que ya estaba en `develop` (ticket de la feature 0473, §3).

## 2. Causa raíz

`linesAt` (`cli/src/merge/cleanup.ts`) lee el registro de la rama destino con `git show <rev>:<fichero>`. Las rutas de `KEYED_REGISTRIES` son relativas al proyecto, pero git resuelve `<rev>:<ruta>` desde la raíz del repo, sin mirar el directorio actual. Con el proyecto en `sub/`, `git show develop:CHANGELOG.md` falla (`path 'sub/CHANGELOG.md' exists, but not 'CHANGELOG.md'`) y `linesAt` devuelve una lista vacía; si la raíz tiene su propio `CHANGELOG.md`, lee ese.

Sin las líneas de la rama destino, `repeatedIdentities` no da ninguna identidad que conservar y `dedupeNewRows` trata la repetición como recién llegada con el merge.

Evidencia, con la CLI de `dist/` en un repo desechable con dos filas `**0009**` iguales en `develop`: tras `sdd merge --sync` quedan 2 con el proyecto en la raíz y 1 con el proyecto en `sub/`. Desde `sub/`, `git show develop:./CHANGELOG.md` devuelve las dos.

## 3. Fix

- **Fichero(s)**: `cli/src/merge/cleanup.ts` (y su copia de `dist/`) y `cli/test/merge/registries.slow.test.ts`
- **Cambio**: `linesAt` pide `git show <rev>:./<fichero>`, que git resuelve desde la carpeta del proyecto. Con el proyecto en la raíz da lo mismo que antes.
- **Decisiones**:
  - La forma `<rev>:./<fichero>` — ticket

## 4. Verificación

Gate: `moon run cli:typecheck cli:test --affected --base develop` → cli:typecheck: corrió, en verde · cli:test: corrió 3314/3329 (15 saltados) · 51 s, sobre `9f5b92d00`

- Fila propuesta: ninguna: el cierre borra el test
- Tests de feature: `moon run kit:critical-path -- --extras --run` → 1 de 1 · borrados: `merge/registries.slow.test.ts › los registros se unen por id › con el proyecto en una subcarpeta, --sync no toca una fila que ya estaba repetida en develop` (está en `9f5b92d00`)

| # | Caso | Resultado |
| --- | --- | --- |
| 1 | proyecto en `sub/`, dos filas iguales en `develop`, `sdd merge --sync`, antes | ❌ queda una (test en rojo y CLI construida) |
| 2 | el mismo caso, después | ✅ quedan las dos (test en verde y CLI construida) |
| 3 | proyecto en la raíz, con la CLI construida | ✅ quedan las dos, antes y después |
| 4 | `pnpm exec vitest run test/merge/registries.slow.test.ts test/merge/cleanup.slow.test.ts test/merge/sync.slow.test.ts` | ✅ 7 de 7 |

Reviewer (sonnet): sin hallazgos. Fuera del patch encontró dos lecturas de `cli/src/merge/registries.ts` y `cli/src/merge/numbering.ts` con el mismo problema de rutas en una subcarpeta; van al ticket.

Validación en campo: 2026-12-28 · gate de cierre verde · el test del fix, rojo antes y verde después · CLI construida sobre un repo desechable, con el proyecto en `sub/` y en la raíz · no probado: un proyecto real en una subcarpeta

## 5. Tiempo (ligero)

- Estimación: 0,3 h, más el gate de cierre (1 min 16 s, patch 0476)
- Inicio: 2026-12-28T11:51Z
- Esfuerzo real: 0,18 h — reloj de la sesión 0,18 h desde 2026-12-28T11:51Z, sin 0 min de espera al dev-lead (0 esperas)
- Causa de la desviación: sin medir por separado; la propuesta del ticket valió tal cual
- Coste de la sesión: 1,63 $ (hilo 1,19 $ + subagentes 0,45 $), antes del cierre
- Coste de sujetos: no aplica
