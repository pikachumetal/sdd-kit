---
id: 20261203-134201-feature-0386-critical-path-file-and-duplicates
title: Tasks — La lista del camino crítico llega como fichero completo, y el check falla con una fila repetida
spec: ./spec.md
plan: ./plan.md
created: 2026-12-03
---

# Tasks — La lista del camino crítico llega como fichero completo, y el check falla con una fila repetida (registro vivo)

- **Spec**: `./spec.md`
- **Plan**: `./plan.md`
- **Rama**: `feature/0386-critical-path-file-and-duplicates`

## Estado de las tasks

Status: `pending` → `in_progress` → `done` (o `blocked` / `skipped`).

| # | Task | Status | Commit | Notas |
| --- | --- | --- | --- | --- |
| 1 | El check falla con una fila repetida | done | `84ba42db2` | 36/36; evidencia en `evidence/` |
| 2 | El cierre entrega la lista final como fichero | done | `18a625f78` | RED 0/2, GREEN 4/4 |

Revisión final: Spec opus+high, With fixes (1 Important, 3 Minor) · Código sonnet+high, Ready (3 Minor) · Arquitectura no (plan), sobre 18a625f
Pasada de fix: juntada en el cierre, 2 hallazgos RED→GREEN (más 3 de texto verificados con la suite y el veredicto de la batería; 3 adjudicados)
Re-revisión: 18a625f..juntada en el cierre, sdd-kit:effort-high + opus, 5 de 5 resueltos, 2 adjudicados se sostienen, 2 Minor nuevos en CPT4-F (redacción), arreglados en el commit de cierre, revisado en el hilo

## Rulings

- Task 2: Ruling: el RED de cpt4s (n=1) no exhibe el fallo del «sí» sin copia: el sujeto ya miró critical-path.md y repitió la pregunta; la frase «After a «sí», rerun the check» se queda porque es la decisión 16 aprobada y el saldo sigue en 0 — si sobra, 9 palabras de no-op en closing-suite.md
- Final: Ruling: Spec M3 ruta con «/» de la decisión 3 no va al texto — entre comillas, bash y PowerShell aceptan «\» en la ruta del scratchpad; añadirlo rompe el saldo — si falla, la persona ve el error del cp y la pregunta se repite tras el check
- Final: Ruling: Código M2 indexOf O(n²) — 66 filas, se lee de un vistazo — ninguno a esta escala
- Final: Ruling: declinados del eje Spec: los recortes de compensación son porqués o ejemplos que repiten sdd-verify, no condiciones — si alguno era condición, un cierre corre el gate otra vez o duda de un fichero de «Sin filtro»
