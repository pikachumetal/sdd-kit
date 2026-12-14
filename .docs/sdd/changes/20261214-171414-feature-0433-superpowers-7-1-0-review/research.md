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

¿Qué cambios de superpowers v7.0.2 → v7.1.0 en las rutas que vigila el kit arreglan un fallo que el kit también tiene, y cómo suben los pines sin cambiar lo que carga el agente?

## 2. Objetivos

| Objetivo | Estado | Detalle | Evidencia |
| --- | --- | --- | --- |
| O1 — `upstream-review.md` cubre el 100 % de los ficheros de `git diff --name-only v7.0.2..v7.1.0 -- <ámbito>` | cumple | 21 de 21 ficheros tienen fila, y ninguno queda en «Sin leer». `kit:upstream` no da ninguna línea `sin fila ni «Sin leer»`; sí da las líneas de versión, que se arreglan en la Task 2 | [`evidence/diff-name-only.txt`](evidence/diff-name-only.txt), [`evidence/upstream-task1.txt`](evidence/upstream-task1.txt) |
| O2 — `moon run kit:upstream` sale con 0 y escribe `Fuentes al día` | no medido | se mide en la Task 2 | — |
| O3 — `kit:dist-compare` da `igual` en el 100 % de los ficheros de `dist/` que salen de las 13 copias, y `kit:copies` sale con 0 | no medido | se mide en la Task 2 | — |
| O4 — cada cambio que abre fila cita la línea del kit que conserva el fallo y dónde va su arreglo con saldo ≤ 0 | cumple | 5 filas (R1–R5), cada una con su `fichero:línea` en la columna «Pieza del kit» de [`upstream-review.md`](upstream-review.md) y su saldo en §5. R1 también está medida: el brief de la Task 2 de este plan arrastra §Estimación, §3 y §4 | [`upstream-review.md`](upstream-review.md), [`evidence/last-task-brief.txt`](evidence/last-task-brief.txt) |

## 4. Recomendación

- **Elegida**: subir superpowers a `v7.1.0` e impeccable a `skill-v4.13.15` sin traer texto (O1; O2 y O3 en la Task 2), y abrir cinco filas, R1–R5, por los fallos que el kit también tiene (O4). Ninguna alarga una skill. La de más valor es R1: el brief de la última task de cada plan del kit lleva hoy las secciones de cierre del plan, y el implementador las lee como trabajo suyo.
- **Descartadas**:
  - Traer el `START_HEAD` de `using-git-worktrees`: unas 15 líneas en una skill a 11 palabras de su tope, y sin caso en el kit.
  - Traer el «I think» del porqué de `brainstorming`: el kit pregunta el porqué a propósito, en la pila del dev-lead.
  - Traer la cabecera del plan en el brief: el kit entrega las «Restricciones globales — De código» desde quien despacha.

## 5. Lo que sale

- R1 — `sdd task brief` y `sdd review package`: el brief de la última task se corta en el siguiente encabezado del plan, el paquete lleva el mensaje entero de cada commit y `^{commit}` valida BASE y HEAD → fila por abrir. Brief: **Carril:** patch. **Requisitos:** GIVEN el plan de la 0433, con dos tasks y `## Estimación y esfuerzo` tras la Task 2, WHEN corre `sdd task brief <plan> 2` THEN el brief acaba antes de `## Estimación y esfuerzo`; AND `sdd review package` escribe en «Commits» el cuerpo de cada commit (`git log --format=medium`); AND un BASE que es un árbol da `bad BASE`. **Toca:** `cli/src/tasks/brief.ts` (`PlanScanner`), `cli/src/tasks/package.ts` (`packageBody`), `cli/src/tasks/revision.ts` (`requireRevision`), y `skills/sdd-implement-subagent/SKILL.md:277` («without bash: `git log --oneline`» → `git log`, saldo −1). Origen: superpowers v7.1.0, #2406, #2298, #2620.
- R2 — commits por ruta con `git commit -- <rutas>`, para no meter en el commit de una task lo que otro ya tenía en el índice → fila por abrir. Brief: **Carril:** patch. **Requisitos:** GIVEN un fichero ajeno ya en el índice WHEN se commitea una task en Native o la commitea el implementer THEN el commit lleva solo las rutas de la task. **Toca:** `skills/sdd-implement-native/SKILL.md:258` («staging by path (never `git add -A`, `git add .` or `commit -a`)» → «with `git commit -- <paths>`, never `git add -A` or `commit -a`», saldo −1) y `skills/sdd-implement-subagent/implementer-prompt.md:48` («con `git add` de sus rutas explícitas» → «con `git commit -- <rutas>`», saldo ≤ 0). Origen: superpowers v7.1.0, `brainstorming`, #2473.
- R3 — `sdd-worktrees`, tres arreglos del bloque de órdenes → fila por abrir. Brief: **Carril:** patch. **Requisitos:** GIVEN un repo que solo ignora `.worktrees/` WHEN se comprueba `worktrees/` THEN `check-ignore` da que no está ignorado; AND el ejemplo de creación no asigna `path`; AND `poetry install` solo corre con `poetry.lock` o `[tool.poetry]`. **Toca:** `skills/sdd-worktrees/SKILL.md:92` (`git check-ignore -q "<dir>/"`, −5 palabras), `:103-106` (`worktree_path`, 0) y `:129` (la condición de Poetry, +5); saldo 0. Origen: superpowers v7.1.0, #2515, #1108, #2736.
- R4 — `sdd-debugging`, dos arreglos de texto → fila por abrir. Brief: **Carril:** patch. **Requisitos:** GIVEN `sdd-debugging` WHEN remite a la regla de los tres arreglos fallidos THEN nombra «Phase 4, step 5», que existe; AND `waitFor` de `condition-based-waiting.md` lleva `description = 'condition'`, y sus ejemplos de un argumento compilan. **Toca:** `skills/sdd-debugging/SKILL.md:252` («(see Phase 4.5)» → «(Phase 4, step 5)», saldo 0) y `skills/sdd-debugging/references/condition-based-waiting.md:64` (saldo 0). Origen: superpowers v7.1.0, #2741.
- R5 — `sdd-agent-writing`, el `name` y los límites de tamaño → fila por abrir. Brief: **Carril:** patch. **Requisitos:** GIVEN `sdd-agent-writing` WHEN da la forma del frontmatter THEN el `name` va en minúsculas, igual al directorio, ≤ 64, y el máximo de 1.024 caracteres es de la `description`; AND el tamaño se mide en 20.000 bytes por `SKILL.md` (`kit:skill-size`), no en «<150 words». **Toca:** `skills/sdd-agent-writing/references/discovery.md:12`, `:22`, `:130-135`, `:178-179` y `references/skill-mechanics.md:393-394`. Tiene que quedar con saldo ≤ 0, porque el total de la skill está a 1 palabra de su tope: las tres líneas de tamaño se sustituyen por dos. Origen: superpowers v7.1.0, #2454, #2742.
