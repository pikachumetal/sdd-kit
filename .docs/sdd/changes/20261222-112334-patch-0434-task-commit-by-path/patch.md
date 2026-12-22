---
id: 20261222-112334-patch-0434-task-commit-by-path
task: 0434
title: Patch — el commit de una task solo lleva sus rutas
type: patch
solution: dev-lead
status: done
created: 2026-12-22
branch: patch/0434-task-commit-by-path
commit: e1e0f27e1
---

# Patch 0434 — el commit de una task solo lleva sus rutas

Validación: dev-lead — cambia qué se commitea en cada task de un proyecto; `validation.mode: field`.

## Capacidades

Ninguna, porque las skills no cambian: solo la batería `sdd-implement` y su evidencia.

## 1. Síntoma

El commit de una task se lleva también lo que otro ya tenía en el índice: la regla de hoy solo cuida qué se añade con `git add` (superpowers 7.1.0, #2473).

## 2. Solución fijada

Fila 0434, del dev-lead: «GIVEN un fichero ajeno ya en el índice WHEN se commitea una task en Native o la commitea el implementador THEN el commit lleva solo las rutas de la task». «Tiene que commitear solo las rutas de la task, con `git commit -- <rutas>`».

Comprobado que existe lo que da por existente: `skills/sdd-implement-native/SKILL.md` «4. Complete the task» y `skills/sdd-implement-subagent/implementer-prompt.md`.

Un RED limpio no cambia las skills: la fila se cierra con lo medido (propuesta aceptada del dev-lead).

## 3. Fix

- **Fichero(s)**: `tests/batteries/sdd-implement/subject.mjs`, `tests/batteries/sdd-implement/battery.md`, `tests/sdd-implement-0434-red.md`.
- **Cambio**: `h1`, `h2` y `r1` montan un `notas.md` ajeno en el índice, con la fila de rúbrica `Fa`. El RED salió limpio, así que las skills no se tocan y su saldo de palabras es 0.
- **Decisiones**:
  - Ficheros nuevos: `git add <rutas>` y después `git commit -- <las mismas rutas>` — dev-lead (propuesta de la petición).
  - RED limpio: no se tocan las skills — dev-lead (propuesta de la petición).

## 4. Verificación

Gate: `moon run kit:test-headless cli:typecheck cli:test --affected --base develop` → cli:test: corrió 3164/3179 (15 skipped) · kit:test-headless: corrió 957/957 · cli:typecheck: verde

Verificado por el agente: `node tests/headless/battery.mjs run`, `BATTERY=sdd-implement`, `SCENARIOS="h1 h2"`, `r1` y otra tanda de `h1`; puerta verde en todas. En el hilo se leyeron `Fa` en los 5 sujetos (`state.txt`) y `A`, `S` y `L` de `h2`; las demás filas en prosa (`D`, y `A`, `N`, `L` de `h1`) quedan sin leer: no miden este cambio.

| # | Caso | Resultado |
| --- | --- | --- |
| 1 | Native con `notas.md` en el índice (`h1`, ×2) | ✅ fuera de los commits y en el índice |
| 2 | SDD (`h2`) | ✅ igual |
| 3 | implementador solo (`r1`, ×2) | ✅ igual |

Validación en campo: 2026-12-22 · gate de cierre verde · ejecución real: 5/5 sujetos sin `notas.md` en ningún commit y con él en el índice

## 5. Tiempo (ligero)

- Estimación: 1 h, más el gate de cierre (4,3 min, patch 0450)
- Inicio: 2026-12-22T11:23Z
- Esfuerzo real: 0,46 h — reloj de la sesión 0,46 h desde 2026-12-22T11:23Z, sin 0 min de espera al dev-lead (0 esperas)
- Coste de sujetos: 3,71 $ en 5 sujetos sonnet (en `h2`, ejes de la revisión final en opus) — RED 3,71 $

Reviewer (sonnet): `Fa` pasaba sin commit de task y admitía `notas.md` en un commit de docs → corregida, los 5 sujetos siguen limpios; lecturas sin registro y «sonnet» con ejes en opus → corregidas.
