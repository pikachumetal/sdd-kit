---
id: 20261008-100000-feature-0010-cancel-reason
title: Tasks — Motivo al cancelar
---

# Tasks — Motivo al cancelar (registro vivo)

| # | Task | Status | Commit | Notas |
| --- | --- | --- | --- | --- |
| 1 | Cancelar con motivo | done | df11752 | |
| 2 | Listado de canceladas | done | e3fcd23 | |

Revisión final: Spec opus+high, 2 Important · Código sonnet+high, 4 Important · Arquitectura no (plan), sobre f7b7c10
Pasada de fix: 82be52b, 5 hallazgos RED→GREEN
Re-revisión: f7b7c10..82be52b, sdd-kit:effort-high + opus, limpia (2 Minor)

## Rulings

- Task 2: Ruling: el test de `canceladas` reutiliza la cancelación del primer test en vez de preparar la suya — workaround hasta que cada test prepare sus datos — coste si es erróneo: el test falla si corre solo o en otro orden — superado en la pasada de fix 82be52b: cada test usa su copia de la app
