---
kit_version: 3.0.5
lane: patch
id: 20261130-121322-patch-0376-heredoc-guard-node-eval
task: 0376
mode:
date: 2026-11-30
---

# Ticket para el kit — patch 0376: el hook de heredocs para un `node -e` con escapes, con un documento fuera del «Toca»

## Contexto

- Carril y modo: patch (petición cerrada), perfil delegate, validación en campo
- Skills del kit usadas: sdd-propose, sdd-implement, sdd-tdd, sdd-validate, sdd-archive, sdd-feedback
- Proyecto: el propio kit (plugin de Claude Code, CLI en TypeScript, una persona)
- Modelo del hilo: claude-opus-5-5
- Modelos de los subagentes: claude-sonnet-5-5 (un revisor del patch)
- Coste en reloj: 0,23 h frente a 0,58 h estimadas (0,5 h + 0,08 h del gate)
- Coste en tokens: 4.877.374 del hilo y 249.827 de subagentes; 2,41 $

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. El brief del roadmap dejó fuera del «Toca» la línea de `operations.md` que el fix deja desfasada

- **Qué pasó**: el «Toca» de la fila 0376 decía solo «`.claude/hooks/heredoc-guard.mjs` y su test». La línea de
  `operations.md` «El texto con escapes…» decía que el hook cubría solo el heredoc y que la regla quedaba «para lo que
  no ve», con el `node -e` de la 0220 como ejemplo. Con el fix, esa línea mentía. La actualicé fuera del alcance
  declarado, anotado como decisión en `patch.md`. Al ampliarla, el pre-commit la paró por el tope de palabras:
  `mide 20797 y el tope es 20785`. La reescribí más corta que la original.
- **Fuente**: `ROADMAP.md`, brief de la fila 0376 («**Toca:** `.claude/hooks/heredoc-guard.mjs` y su test»);
  `cli/test/kit/word-budget.test.ts` en `moon run cli:test` (Git Bash, pre-commit) →
  `AssertionError: mide 20797 y el tope es 20785`; commit `ba9051815`.
- **Dónde en el kit**: `skills/sdd-roadmap/SKILL.md`, el triaje que escribe el brief («Toca») de una fila de deuda
  cuya evidencia cita una línea de un documento de anclaje.
- **Por qué el kit no lo evitó**: el triaje copió a «Toca» la ruta del código y no la del documento que la fila de deuda
  ya citaba («la regla está en `operations.md`…»).
- **Coste**: ~3 min, un rojo del pre-commit; sin respaldo más allá del commit.
- **Propuesta**: al triar una fila cuya columna de evidencia cita una línea de un documento de anclaje que describe el
  límite que la fila quita, «Toca» nombra también ese documento.
- **Verificada**: sin verificar.
- **Criterio de aceptación**: GIVEN una fila de deuda «la regla está en `operations.md` y el hook solo la cumple para
  X» WHEN `sdd-roadmap` escribe el brief de su fila THEN «Toca» lista el hook, su test y `operations.md`.

## Lo que hice por iniciativa propia

- Probé el hook en vivo en la propia sesión (el `node -e` del ticket, denegado; `node -e "console.log(1)"`, pasa) como
  paso del guion de validación en campo. Funcionó y cuesta dos llamadas.

## Funcionó, no tocar

- El hook de heredocs paró mi propio heredoc al añadir los tests: la regla se cumple sola.
- El revisor único de sonnet del patch: 0,24 $, sin hallazgos importantes y cinco menores contestados en `patch.md`.

## Menores

- Escribí un heredoc para añadir tests a un `.ts` pese a la regla de `operations.md`; el hook lo paró — no localizado
  en el kit (lo cubre el hook del repo).
- `node -p`, `node -pe`, `node -r mod -e` y los envoltorios (`bash -c`, `pnpm exec node`) siguen sin pararse: fuera
  del alcance fijado, contestado en `patch.md` §4 — no localizado.
