---
id: 20261224-120121-patch-0470-spike-re-review-package
task: 0470
title: Patch — la re-revisión de un spike recibe el diff de research.md, tasks.md y out/
type: patch
solution: causa raíz
status: done
created: 2026-12-24
branch: patch/0470-spike-re-review-package
commit: f69683805
---

# Patch 0470 — la re-revisión de un spike recibe el diff de `research.md`, `tasks.md` y `out/`

Validación: dev-lead — lo que cambia lo lee el re-revisor de un spike; en este repo es en campo (`validation.mode: field`)

## Capacidades

- Modificadas: `verification` — «El paquete del revisor final deja fuera los borrados y la carpeta de la feature» dice también qué trae la re-revisión de un spike

## 1. Síntoma

«`sdd review brief --re-review` en un spike deja fuera del paquete el diff de research.md, tasks.md y out/, que es donde está el arreglo. Si el re-revisor no lo nota, se cierra sin revisar.» (petición del dev-lead; tickets de las features 0407 §1, 0426 §2 y 0454 §4)

## 2. Causa raíz

`prepareReview` prepara con el mismo código la revisión final y la re-revisión, y `pathspecs(feature)` (`cli/src/review/prepare.ts`) solo recibe la feature: no sabe cuál de las dos es. En un spike excluye siempre `<carpeta>/*.md`, y `ALWAYS_EXCLUDED` excluye `.docs/sdd/changes/**/out/**`. En la revisión final no se pierde nada, porque el encargo da la ruta de `research.md` y el revisor lo lee entero. En la re-revisión se revisa el cambio, y en un spike el cambio de la pasada de fix está justo en esos ficheros. `request.reReview` ya dice cuál es, pero no llega a `pathspecs()`.

## 3. Fix

- **Fichero(s)**: `cli/src/review/prepare.ts`, su copia en `dist/` y `cli/test/review/prepare.test.ts` (nuevo)
- **Cambio**: `pathspecs()` recibe si es una re-revisión. En la de un spike solo excluye `red/`, `green/` y lo `linguist-generated`; en lo demás, las exclusiones de siempre.
- **Decisiones**:
  - `pathspecs()` sabe si es una re-revisión y, en un spike, no excluye los `.md` de su carpeta ni su `out/`; `red/` y `green/` siguen fuera — dev-lead (propuesta de la petición)
  - `out/` entra entero — dev-lead (propuesta de la petición)

## 4. Verificación

- Fila propuesta: ninguna: el test del fix va en `cli:test`, que el camino crítico no cubre
- Tests de feature: `moon run kit:critical-path -- --extras --run` → sin tests de feature · borrados: ninguno

Gate: `moon run kit:test-headless cli:typecheck cli:test --affected --base develop` → kit:test-headless: corrió 972/972 · cli:typecheck: corrió · cli:test: corrió 3288/3303 (15 saltados por la suite) · 4 min 59 s · sobre el árbol de `f69683805`, antes de commitearlo

| # | Caso | Resultado |
| --- | --- | --- |
| 1 | re-revisión real de la 0407 (`sdd review brief <plan.md> --re-review 516fda05f` en un worktree en `205c22693`) | ✅ el diff trae `context.mjs`, `out/context.md` y `research.md`, los tres que cambió la pasada de fix (antes, solo `context.mjs`); 92.570 bytes |
| 2 | revisión final sobre el mismo commit (`--base 516fda05f`) | ✅ solo `context.mjs`, como antes |
| 3 | `vitest run test/review/prepare.test.ts`: `research.md`, `tasks.md` y `out/tabla.md` en la re-revisión de un spike, sin `red/` ni `green/` | ✅ 3/3 (antes del arreglo, rojo: faltaban los tres) |
| 4 | en el mismo fichero, la revisión final de un spike y la re-revisión de una feature | ✅ sin cambios: verdes antes y después |
| 5 | `tsc --noEmit` | ✅ |

Revisión (Sonnet, effort medium), sin Critical ni Important:

- Minor, si la rama integra la base entre el commit revisado y `HEAD`, entra también el `out/` de otras carpetas: rechazado. Ese merge ya mete en el paquete el resto de lo que trae la base, y un pathspec de exclusión no sabe exceptuar una carpeta.

Validación en campo: 2026-12-24 · gate de cierre en verde · THEN «el diff del paquete trae los tres»: suite (caso 3) y ejecución real con la 0407 (caso 1; su pasada de fix no tocó `tasks.md`) · THEN «el paquete de la revisión final sigue sin ellos»: suite (caso 4) y ejecución real (caso 2)

## 5. Tiempo (ligero)

- Estimación: 0,3 h + 0,08 h del gate de cierre (4 min 34 s, patch 0466)
- Inicio: 2026-12-24T12:01Z
- Esfuerzo real: 0,21 h — reloj de la sesión 0,21 h desde 2026-12-24T12:01Z, sin 0 min de espera al dev-lead (0 esperas)
- Desvío: −45 % sobre 0,38 h; sin esperas ni huecos: el gate, la revisión y el caso real corrieron a la vez
- Coste de la sesión: 2,25 $ (hilo 1,96 $ + subagentes 0,29 $)
- Coste de sujetos: no aplica

## 6. Delta de capacidad

### Capacidad: `verification`

#### MODIFIED — El paquete del revisor final deja fuera los borrados y la carpeta de la feature

- GIVEN una rama que borra `docs/legacy-visual-spec.md` (500 líneas) y cinco fixtures, y trae `spec.md` y `plan.md` en su carpeta de `.docs/sdd/changes/`
- WHEN el hilo prepara el paquete del revisor final
- THEN el paquete no contiene el cuerpo de los ficheros borrados ni, en una feature o un patch, ningún fichero de la carpeta de la feature
- AND lista los borrados por nombre en su sección «Ficheros borrados»
- AND cada eje lo lee en tramos de 400 líneas con `offset` y `limit`, y ningún `Read` devuelve `exceeds maximum allowed tokens (25000)`
- AND en un spike (`mode: spike`) cuya rama añade en su carpeta `steps.mjs`, `research.md` y `out/tabla.md`, el diff contiene `steps.mjs` y no contiene `research.md`, `spec.md`, `plan.md` ni `out/tabla.md`
- AND en la re-revisión de ese spike (`--re-review <sha>`), si la pasada de fix cambia `research.md`, `tasks.md`, `out/tabla.md` y `red/run.md`, el diff contiene los tres primeros y no contiene `red/run.md`
