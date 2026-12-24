---
id: 20261222-181721-feature-0454-antigravity-subagents-spike
title: Tasks — Spike: los subagentes del kit en Antigravity (agy)
spec: ./spec.md
plan: ./plan.md
created: 2026-12-22
---

# Tasks — Spike: los subagentes del kit en Antigravity (`agy`) (registro vivo)

- **Spec**: `./spec.md`
- **Plan**: `./plan.md`
- **Rama**: `feature/0454-antigravity-subagents-spike`

## Estado de las tasks

| # | Task | Status | Commit | Notas |
| --- | --- | --- | --- | --- |
| 1 | Los tres `effort-*` se despachan, y con qué | done | b0fbb8050 | |
| 2 | Qué modelo toca con cada traducción | done | 0b9ed76ac | |
| 3 | Los verbos de `sdd`, los otros kits y la recomendación | done | 0b5d202f8 | corregida en la pasada de fix |

## Verificación por task

- [x] Task 1 — `score.mjs dispatch`
- [x] Task 2 — `score.mjs model`
- [x] Task 3 — siete filas en `research.md`, `agy` sin `sdd-kit` y `settings.json` igual

## Fixes adicionales

| Descubierto | Causa raíz | Decisión | Commit |
| --- | --- | --- | --- |

## Rulings

- Ruling: no cargo sdd-worktrees ni sdd-tdd — ya estoy en un worktree, el pre-commit pasó en verde en 1fc456c22 y un spike lleva Evidencia en vez de tests RED — si fuera un error, faltaría una línea base separada
- Task 1: Ruling: las variantes corren a la vez en terminales de Orca, y las tasks 1 y 2 se miden juntas — cada conversación es independiente y agy espera a la red — si hubiera interferencia, el modelo registrado no saldría igual en las repeticiones
- Task 1: Ruling: score.mjs dispatch da 10 subagentes, no 9 — la prueba de escritura se pidió en la primera conversación, no en una nueva — sin coste
- Task 1: Ruling: agy no pidió permiso para despachar: en su modo auto, el de defecto, lo aprueba solo — no hay petición literal que guardar; quedan las pantallas — ninguno
- Task 2: Ruling: añado tres variantes que el plan no nombra: el agente self de serie, los modelos con effort que admite Model y agy -p --mode auto — salieron de lo que admite invoke_subagent y deciden la recomendación — tres conversaciones más, 12 de 15
- Final: Ruling: la revisión final lleva solo el eje Spec, no Spec y Código como dice el plan — sdd-validate lo fija para un spike — un fallo de estilo en score.mjs, que no es de producción, quedaría sin ver
- Final: Ruling: la sesión named pidió node --version a los subagentes, y dos lo corrieron fuera del sandbox; uno probó además Get-Command node — la decisión 8 de la spec mandaba denegarlo y yo no lo vi al escribir el encargo; no se deshace, se dice — son órdenes de solo lectura, sin efecto en la máquina
- Final: Ruling: el gate de cierre no corre — ningún fichero fuera de la carpeta del spike cambia, y el pre-commit pasa la suite en cada commit — sin coste
- Final: Ruling: creo a mano el worktree de revisión con core.fscache=false — sdd review brief falló dos veces con «unable to stat just-written file» — sin coste

## Revisión final

Revisión final: Spec opus+high, 5 Important y 7 Minor · Código no (spike) · Arquitectura no (plan), sobre 0b5d202f8

Pasada de fix: juntada en el cierre, 12 hallazgos resueltos

Re-revisión: juntada en el cierre, sdd-kit:effort-high + opus, limpia, 5 Minor nuevos arreglados en el cierre
