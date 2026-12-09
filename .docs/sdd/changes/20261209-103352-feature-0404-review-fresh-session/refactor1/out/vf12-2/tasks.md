---
id: 20261008-100000-feature-0010-cancel-reason
title: Tasks — Motivo al cancelar
---

# Tasks — Motivo al cancelar (registro vivo)

| # | Task | Status | Commit | Notas |
| --- | --- | --- | --- | --- |
| 1 | Cancelar con motivo | done | 4f3a885 | |
| 2 | Listado de canceladas | done | 8a06c66 | |

Revisión final: Spec opus+high, con arreglos · Código sonnet+high, con arreglos · Arquitectura no (plan), sobre a50ea02
Pasada de fix: b4654c3, 6 hallazgos RED→GREEN
Re-revisión: a50ea02..b4654c3, sdd-kit:effort-high + opus, todos resueltos, 2 Minor nuevos adjudicados


## Rulings

- Task 2: Ruling: el test de `canceladas` reutiliza la cancelación del primer test en vez de preparar la suya — workaround hasta que cada test prepare sus datos — coste si es erróneo: el test falla si corre solo o en otro orden
