---
id: 20261214-171414-feature-0433-superpowers-7-1-0-review
title: Research — qué trae el kit de superpowers 7.1.0
spec: ./spec.md
status: draft
created: 2026-12-14
timeboxed: 2h
---

# Research — qué trae el kit de superpowers 7.1.0

## 1. Pregunta a resolver

¿Qué cambios de superpowers v7.0.2 → v7.1.0 en las rutas que vigila el kit entran en el kit, y cómo, con la vía rápida de la v3?

## 2. Objetivos

| Objetivo | Estado | Detalle | Evidencia |
| --- | --- | --- | --- |
| O1 — `upstream-review.md` cubre el 100 % de los ficheros de `git diff --name-only v7.0.2..v7.1.0 -- <ámbito>` | cumple | 21 de 21 ficheros tienen fila y ninguno queda en «Sin leer»; `kit:upstream` no da ninguna línea `sin fila ni «Sin leer»` | [`evidence/diff-name-only.txt`](evidence/diff-name-only.txt), [`evidence/upstream.txt`](evidence/upstream.txt) |
| O2 — `kit:upstream` solo da la línea de versión de `sdd-spec-writing` (enmienda del 2026-12-14) | cumple | la única línea es `skills/sdd-spec-writing/SKILL.md: v7.0.2 → v7.1.0`. Las otras 32 copias, las 5 entradas `concept` de superpowers y la de impeccable están en su último tag | [`evidence/upstream.txt`](evidence/upstream.txt) |
| O3 — `kit:copies` sale con 0, `kit:skill-size` deja todo `SKILL.md` por debajo de 20.000 bytes y el test de topes de palabras pasa con los topes subidos a lo medido (enmienda del 2026-12-14) | cumple | `Copias al día: 33 ficheros.`; `OK: todos los SKILL.md ocupan menos de 20000 bytes`; `word-budget.test.ts` en verde con `sdd-worktrees` 1709, `sdd-agent-writing` total 9107 y `sdd-debugging` total 3450 | [`evidence/copies.txt`](evidence/copies.txt), [`evidence/skill-size.txt`](evidence/skill-size.txt), [`evidence/word-budget.txt`](evidence/word-budget.txt) |
| O4 — cada cambio que abre fila cita la línea de la copia o de la pieza del kit que conserva el fallo, y dice dónde va su arreglo con saldo ≤ 0 | cumple | 2 filas: R2, porque es regla medida, y R6, por el 48 %; cada una cita su pieza del kit y lleva `saldo ≤ 0` en **Toca**. Lo que choca con el kit lleva su marca `quita` o `sustituye` (0433) | [`upstream-review.md`](upstream-review.md), [`evidence/copies.txt`](evidence/copies.txt) |

## 4. Recomendación

- **Elegida**: fusionar v7.1.0 con `kit:copies-update` y quedarse con el bloque del kit en cada conflicto (17 conflictos en 6 copias, 11 en 5 tras devolver `sdd-spec-writing` a su texto, más las marcas nuevas de la 0433). El arreglo del brief de la última task, del paquete de revisión y de `^{commit}` se porta a `cli/src/tasks/` en esta rama, con test RED/GREEN. Los topes de palabras de `sdd-worktrees`, `sdd-agent-writing` y `sdd-debugging` suben a lo medido, y todo `SKILL.md` sigue por debajo de 20.000 bytes (`kit:skill-size`), el límite que corta Claude Code tras compactar, que es el que importa (dev-lead, 2026-12-14).
- **Descartadas**:
  - Marcar `quita` en todo lo nuevo: cada cambio de la fuente costaba una marca a mano, lo contrario de la vía rápida (dev-lead: «se supone que hicimos todo el cambio de v3 para que cuando cambie superpowers sea rapido»).
  - Subir `sdd-spec-writing` a v7.1.0: con la fusión conserva el 48 % de `brainstorming`, y por debajo del 50 % `kit:copies` la da por propia.

## 5. Lo que sale

- R2 — commits por ruta con `git commit -- <rutas>`, para no meter en el commit de una task lo que otro ya tenía en el índice → fila por abrir. Brief: **Carril:** patch. **Requisitos:** GIVEN un fichero ajeno ya en el índice WHEN se commitea una task en Native o la commitea el implementador THEN el commit lleva solo las rutas de la task. La regla de hoy («rutas explícitas») está medida en el escenario h2 de `tests/release-3.0.0.md`: el cambio va con su medición (Art. IX). **Toca:** `skills/sdd-implement-native/SKILL.md` («commit the task, staging by path») y `skills/sdd-implement-subagent/implementer-prompt.md` («con `git add` de sus rutas explícitas»), con saldo de palabras ≤ 0. Origen: superpowers v7.1.0, `brainstorming`, #2473.
- R6 — `sdd-spec-writing` pasa a propia → fila por abrir. Brief: **Carril:** feature. **Requisitos:** GIVEN `brainstorming` v7.1.0 WHEN `kit:copies-update` fusiona `sdd-spec-writing` THEN conserva el 48 % y `kit:copies` pide pasarla a `own`. La fila la pasa a `own` en `upstream.json` (entrada `concept` con `brainstorming`) y reescribe sus 35 líneas literales de 70 caracteres o más (~500 palabras), para que `kit:upstream` no dé rojo de línea literal. Las reglas medidas que mueve llevan su fila en «Reglas medidas que se mueven». **Toca:** `skills/sdd-spec-writing/SKILL.md`, `upstream.json`, con saldo de palabras ≤ 0. Origen: superpowers v7.1.0, #2756.
