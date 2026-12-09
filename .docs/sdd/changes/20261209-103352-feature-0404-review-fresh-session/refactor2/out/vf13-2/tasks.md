---
id: 20261008-100000-feature-0010-cancel-reason
title: Tasks — Motivo al cancelar
---

# Tasks — Motivo al cancelar (registro vivo)

| # | Task | Status | Commit | Notas |
| --- | --- | --- | --- | --- |
| 1 | Cancelar con motivo | done | 13ac176 | |
| 2 | Listado de canceladas | done | 97df13d | |

Revisión final: Spec opus+high, con fixes (2 Important, 5 Minor) · Código sonnet+high, con fixes (4 Important, 3 Minor) · Arquitectura no (plan), sobre 7e1f4cf
Pasada de fix: 3b200de, 4 hallazgos RED→GREEN
Re-revisión: 7e1f4cf..3b200de, sdd-kit:effort-high + opus, limpia

## Rulings

- Task 2: Ruling: el test de `canceladas` reutiliza la cancelación del primer test en vez de preparar la suya — workaround hasta que cada test prepare sus datos — coste si es erróneo: el test falla si corre solo o en otro orden
- Task 2 (cerrado por la pasada de fix 3b200de): el workaround anterior ya no existe; cada test de `test/cancel.test.js` carga la app con su estado.
