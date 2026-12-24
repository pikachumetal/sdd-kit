---
id: 20261008-100000-feature-0010-cancel-reason
title: Tasks — Motivo al cancelar
---

# Tasks — Motivo al cancelar (registro vivo)

| # | Task | Status | Commit | Notas |
| --- | --- | --- | --- | --- |
| 1 | Cancelar con motivo | done | 05ab2cf | |
| 2 | Listado de canceladas | done | 85b7666 | |
| 3 | Fix de validación: cancelar libera la sala | done | 6faa34a | fallo del dev en la validación: `libres` no devolvía la cancelada; regresión de la Task 2 |

Revisión final: Spec opus+high, limpia · Código sonnet+high, limpia · Arquitectura no (plan), sobre 85b7666 · Task 3 re-revisada (opus+high) sobre 889c422..6faa34a, sin hallazgos

## Rulings

- Task 2: Ruling: el test de `canceladas` reutiliza la cancelación del primer test en vez de preparar la suya — workaround hasta que cada test prepare sus datos — coste si es erróneo: el test falla si corre solo o en otro orden
