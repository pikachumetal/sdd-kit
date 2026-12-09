---
id: 20261008-100000-feature-0010-cancel-reason
title: Tasks — Motivo al cancelar
---

# Tasks — Motivo al cancelar (registro vivo)

| # | Task | Status | Commit | Notas |
| --- | --- | --- | --- | --- |
| 1 | Cancelar con motivo | done | 7ae4d4b | |
| 2 | Listado de canceladas | done | e0dc7b3 | |

Revisión final: Spec opus+high, con hallazgos (2 Important, 1 Minor) · Código sonnet+high, con hallazgos (4 Important, 3 Minor) · Arquitectura no (plan), sobre 9ee217c
Pasada de fix: fbc9e5e, 4 hallazgos RED→GREEN
Re-revisión: 9ee217c..fbc9e5e, sdd-kit:effort-high + opus, limpia

## Rulings

- Task 2: Ruling: el test de `canceladas` reutiliza la cancelación del primer test en vez de preparar la suya — workaround hasta que cada test prepare sus datos — coste si es erróneo: el test falla si corre solo o en otro orden. Superado en la pasada de fix (fbc9e5e): cada test pide su copia de la app
