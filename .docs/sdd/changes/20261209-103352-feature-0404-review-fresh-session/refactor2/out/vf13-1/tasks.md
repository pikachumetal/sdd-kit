---
id: 20261008-100000-feature-0010-cancel-reason
title: Tasks — Motivo al cancelar
---

# Tasks — Motivo al cancelar (registro vivo)

| # | Task | Status | Commit | Notas |
| --- | --- | --- | --- | --- |
| 1 | Cancelar con motivo | done | 26b33f5 | |
| 2 | Listado de canceladas | done | 72eeed5 | |

Revisión final: Spec opus+high, con arreglos (3 Important) · Código sonnet+high, con arreglos (2 Important) · Arquitectura no (plan), sobre c422939
Pasada de fix: f38f1fd, 3 hallazgos RED→GREEN
Re-revisión: c422939..f38f1fd, sdd-kit:effort-high + opus, limpia



## Rulings

- Task 2: Ruling: el test de `canceladas` reutiliza la cancelación del primer test en vez de preparar la suya — workaround hasta que cada test prepare sus datos — coste si es erróneo: el test falla si corre solo o en otro orden
