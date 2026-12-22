---
id: 20261222-143605-feature-0459-merge-reordered-roadmap
title: Tasks — sdd merge une ROADMAP.md aunque la rama haya reordenado Now
spec: ./spec.md
created: 2026-12-22
---

# Tasks (registro vivo)

- **Spec**: `./spec.md` (lite: sin plan)
- **Rama**: `feature/0459-merge-reordered-roadmap`

## Estado de las tasks

| # | Task | Status | Commit | Notas |
| --- | --- | --- | --- | --- |
| 1 | Perdonar en `Now` el movimiento de una fila que cambió de estado | done | 4407062ba | afectada por enmienda 2026-12-22 → Task 2 |
| 2 | Enmienda 2026-12-22: ordenar siempre, fila duplicada como conflicto y menores de la revisión | done | — | |

## Rulings

- Línea base: el pre-commit del commit de apertura en vez de un worktree aparte — si está mal, un rojo ajeno se vería en el gate de cierre.
- Test lento «la misma celda» repetido: se queda hasta el cierre.
- Fila nueva anclada tras una cerrada: puede perder posición al ordenar.

## Revisión

Revisión final: Spec opus+high, con arreglos (0 críticos, 2 importantes, 2 menores) · Código sonnet+high, con arreglos (0 críticos, 2 importantes, 4 menores) · Arquitectura no (lite), sobre 4407062ba

Pasada de fix: 6a729b84b, 6 hallazgos (4 RED→GREEN)

Re-revisión: 4407062ba..6a729b84b, sdd-kit:effort-high + opus, todo atendido, sin críticos ni importantes nuevos, 1 menor (comentario)
