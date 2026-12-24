---
id: 20261224-094748-patch-0464-stale-dist-fast-fail
task: 0464
title: Patch — El commit con dist/ sin reconstruir se para antes de la suite
type: patch
solution: dev-lead
status: done
created: 2026-12-24
branch: patch/0464-stale-dist-fast-fail
commit: 59e412bb7
---

# Patch 0464 — El commit con `dist/` sin reconstruir se para antes de la suite

Validación: dev-lead — lo que cambia lo ve quien commitea en el repo del kit; en este repo es en campo (`validation.mode: field`)

## Capacidades

- Modificadas: `kit-distribution` — el pre-commit comprueba `dist/` antes de la suite; `cli:test` sigue haciéndolo en la CI

## 1. Síntoma

«si editas cli/src/ o skills/ y no reconstruyes dist/, el pre-commit lo descubre dentro de cli:test, tras unos 2 min de suite. Tiene que parar antes de lanzarla.» (petición del dev-lead; seis tickets cuentan el mismo rojo: 0373, 0374, 0393, 0394, 0442 y 0461)

## 2. Solución fijada

«Está hecho cuando un commit con un fichero de cli/src/ o de skills/ editado y dist/ sin reconstruir se bloquea antes de lanzar cli:test y nombra `moon run kit:build`, y con dist/ al día sigue como hoy.» — dev-lead, 2026-12-24.

Lo que da por existente, comprobado: `.githooks/pre-commit` lanza `cli:test` en todo commit que no es solo de documentos, y la comparación solo vive en `cli/test/kit/dist.test.ts` («dist/ is what the build outputs»).

## 3. Fix

- **Fichero(s)**: `build/dist.ts`, `.githooks/pre-commit`, `cli/test/kit/dist.test.ts`, `cli/test/kit/hooks.slow.test.ts`
- **Cambio**: `node build/dist.ts --check` construye en una carpeta temporal, compara con `dist/` sin tocarlo y sale con 1 con el aviso y las rutas. El pre-commit lo lanza antes de `moon`. `dist.test.ts` usa la misma comparación (`staleFiles`).
- **Decisiones**:
  - Comparar en el pre-commit antes de la suite, con el build en una carpeta temporal; la de `dist.test.ts` se queda para la CI — dev-lead (propuesta de la petición)
  - La corren los commits que no son solo de documentos, merges incluidos — dev-lead (propuesta de la petición)
- **Fuera del alcance escrito**: `hooks.slow.test.ts`, porque su repo de prueba ejecuta el pre-commit real y necesita un `build/dist.ts`

## 4. Verificación

- Fila propuesta: ninguna: el cierre borra el test nuevo del hook. Quedan `staleFiles`, en `cli:test`, y qué commits lanzan la comprobación, en los tests del hook que ya están en el camino crítico
- Tests de feature: `moon run kit:critical-path -- --extras --run` → 1/1 · borrados: `kit/hooks.slow.test.ts › un commit con dist/ sin reconstruir se para antes de la suite, y con dist/ al día pasa` (está en `59e412bb7`)

Gate: `moon run kit:test-headless cli:typecheck cli:test --affected --base develop` → kit:test-headless: corrió 964/964 · cli:typecheck: corrió · cli:test: corrió 3284/3299 (15 saltados por la suite) · 4 min 6 s · sobre `59e412bb7`

| # | Caso | Resultado |
| --- | --- | --- |
| 1 | commit real en este repo con una línea añadida a `cli/src/git/git.ts` y `dist/` sin reconstruir | ✅ exit 1 en 3,1 s, con «ejecuta moon run kit:build» y `dist/cli/src/git/git.ts`; la suite no arranca |
| 2 | `vitest run test/kit/hooks.slow.test.ts`: commit bloqueado con `skills/a/SKILL.md` sin construir, y el mismo commit pasa tras el build y corre la suite | ✅ 18/18 (antes del arreglo, rojo: el commit entraba con código 0) |
| 3 | `vitest run test/kit/dist.test.ts` | ✅ 27/27 (antes, rojo: `staleFiles is not a function`) |
| 4 | `node build/dist.ts --check` con `dist/` al día | ✅ exit 0, entre 2,5 y 3,7 s en tres pasadas (5,6 s la primera) |
| 5 | `tsc --noEmit` | ✅ |
| 6 | el pre-commit con la condición cambiada a `!docsOnly && !isMerge`, y sin `!docsOnly` | ✅ los tests del hook dan rojo en los dos casos |

Validación en campo: 2026-12-24 · gate de cierre en verde · THEN «se bloquea antes de lanzar cli:test y nombra `moon run kit:build`»: ejecución real con `cli/src/` (caso 1) y suite con `skills/` (caso 2) · THEN «con dist/ al día sigue como hoy»: ejecución real, el commit `59e412bb7` pasó la comprobación y corrió la suite · merges: suite

Revisión (Sonnet, effort medium), sin Critical ni Important:

- Minor, ningún test protegía qué commits lanzan la comprobación: arreglado, los tests de documentos, código y merges exigen que corra o que no.
- Minor, el comentario de `staleFiles` culpaba a `autocrlf`, que `.gitattributes` ya evita en `dist/`: arreglado.

## 5. Tiempo (ligero)

- Estimación: 0,6 h + 0,08 h del gate de cierre (4 min 49 s, última medida en `changes/`)
- Inicio: 2026-12-24T09:47Z
- Esfuerzo real: 0,27 h — reloj de la sesión 0,27 h desde 2026-12-24T09:47Z, sin 0 min de espera al dev-lead (0 esperas)
- Desvío: −60 % sobre 0,68 h; causa sin medir (0 esperas y 0 huecos)
- Coste de la sesión: 1,80 $ (hilo 1,56 $ + subagentes 0,24 $)
- Coste de sujetos: no aplica

## 6. Delta de capacidad

### Capacidad: `kit-distribution`

#### MODIFIED — dist/ es lo que sale del build

- GIVEN un commit que cambia `skills/sdd-verify/SKILL.md` sin reconstruir `dist/`
- WHEN corre el pre-commit, o `cli:test` en la CI
- THEN falla con `dist/ no es lo que sale del build: ejecuta moon run kit:build` y la ruta `dist/skills/sdd-verify/SKILL.md`
- AND el pre-commit lo comprueba antes de lanzar la suite, sin tocar `dist/`, en todo commit que no es solo de documentos, merges incluidos
- AND tras `moon run kit:build`, también después de subir la versión en `.claude-plugin/plugin.json`, el mismo commit pasa
- AND un fichero ignorado por git dentro de `skills/` (un `node_modules/`) no entra en `dist/`
