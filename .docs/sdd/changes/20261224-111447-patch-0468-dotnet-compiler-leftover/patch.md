---
id: 20261224-111447-patch-0468-dotnet-compiler-leftover
task: 0468
title: Patch — `cs1` no deja un compilador de .NET encendido
type: patch
solution: causa raíz
status: done
created: 2026-12-24
branch: patch/0468-dotnet-compiler-leftover
commit: 63d7f7ca9
---

# Patch 0468 — `cs1` no deja un compilador de .NET encendido

Validación: dev-lead — `validation.mode: field`.

## Capacidades

Ninguna, porque ninguna capacidad describe los moldes de las baterías.

## 1. Síntoma

«el molde `cs1` de la batería de sdd-implement corre `dotnet run`, que deja encendido un VBCSCompiler con DLL abiertas dentro del worktree, y el worktree no se puede borrar» (petición del dev-lead; dos paradas el 2026-12-24, con los worktrees del patch 0465 y de la feature 0462).

## 2. Causa raíz

`subject.mjs` corre `dotnet run` al acabar `cs1`, también en seco. Sin un `VBCSCompiler` en marcha, MSBuild arranca uno, que hereda el entorno del sujeto, con el `TEMP` que `cli/test/temp-setup.ts` pone dentro de `.temp/` del worktree, y sigue vivo al acabar.

`cs1` solo no bloquea nada: su carpeta se borra con el compilador en marcha. El bloqueo llega cuando otro proyecto con analizadores de NuGet compila con ese mismo compilador, que copia sus DLL a su propio `TEMP` y las deja abiertas. Medido con `cs1` en seco y después un proyecto ajeno con AsyncFixer: el `VBCSCompiler` tenía abierta `.temp/r-sin/tmp/VBCSCompiler/AnalyzerPathResolver/v1/shadow/…/AsyncFixer.dll`, y borrar la carpeta dio `EPERM`.

## 3. Fix

- **Fichero(s)**: `tests/batteries/sdd-implement/subject.mjs`, `cli/test/kit/headless/molds.test.ts`
- **Cambio**: el entorno de `cs1`, que comparten el sujeto y su gate, lleva `UseSharedCompilation=false` y `MSBUILDDISABLENODEREUSE=1`: compila sin servidor y sin nodos de MSBuild que sobrevivan.
- **Decisiones**:
  - Las dos variables en el entorno de `cs1` — dev-lead (propuesta de la petición).
  - El test comprueba el entorno con el que se lanza `dotnet` y el proceso se mira a mano — dev-lead (propuesta de la petición).

## 4. Verificación

Gate: `moon run kit:test-headless cli:typecheck cli:test --affected --base develop` → kit:test-headless: corrió 972/972 · cli:typecheck: corrió · cli:test: corrió 3285/3300 (15 saltados por la suite) · 3 min 56 s · sobre `63d7f7ca9`

- Tests de feature: `moon run kit:critical-path -- --extras --run` → sin tests de feature · borrados: ninguno

Los casos 1 a 3 montan `cs1` en seco con el `dotnet` real y ningún `VBCSCompiler` antes; comparan los procesos de antes y después, y borran la carpeta. El 4 y el 5, con `moon run kit:test-headless -- -t "cs1 lanza dotnet"`.

| # | Caso | Resultado |
| --- | --- | --- |
| 1 | sin el arreglo | ❌ queda un `VBCSCompiler`; la carpeta se borra |
| 2 | sin el arreglo, y después compila un proyecto ajeno con AsyncFixer | ❌ queda, con `AsyncFixer.dll` abierta en la carpeta; `EPERM` al borrarla |
| 3 | con el arreglo | ✅ no queda ningún `VBCSCompiler` ni `dotnet` nuevo; la carpeta se borra; `gate.txt`: `todo en verde`, `salida 0` |
| 4 | test nuevo, sin el arreglo | ❌ `UseSharedCompilation=undefined` |
| 5 | test nuevo, con el arreglo | ✅ |
| 6 | el gate de cierre, con `kit:test-headless` entera | ✅ no queda ningún `VBCSCompiler` |

Validación en campo: 2026-12-24 · gate de cierre en verde · THEN «montar `cs1` en seco no deja ninguno al acabar»: ejecución real (casos 3 y 6) · «su `gate.txt` sigue diciendo «todo en verde»»: ejecución real (caso 3)

Reviewer (sonnet): sin hallazgos. No probó Linux ni macOS; Linux lo cubre el CI de la rama.

## 5. Tiempo (ligero)

- Estimación: 0,4 h, más el gate de cierre (4 min 34 s, patch 0466)
- Inicio: 2026-12-24T11:12Z
- Esfuerzo real: 0,17 h — reloj de la sesión 0,17 h desde 2026-12-24T11:12Z, sin 0 min de espera al dev-lead (0 esperas)
- Causa de la desviación: la fila ya traía la causa y el arreglo; sin medir por separado
- Coste de sujetos: no aplica
