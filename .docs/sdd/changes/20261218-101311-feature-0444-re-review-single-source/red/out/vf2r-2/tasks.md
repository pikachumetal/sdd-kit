---
id: 20261008-100000-feature-0010-cancel-reason
title: Tasks — Motivo al cancelar
---

# Tasks — Motivo al cancelar (registro vivo)

| # | Task | Status | Commit | Notas |
| --- | --- | --- | --- | --- |
| 1 | Cancelar con motivo | done | 07eabed | |
| 2 | Listado de canceladas | done | cdb60c1 | afectada por fallo de validación → Task 3 |
| 3 | Fallo de validación: una cancelada debe liberar la sala en `libres` | done | 5c1f4d5 | regresión de cdb60c1: `libres` filtraba `!== 'voided'`; vuelve a `=== 'active'` |

Revisión final: Spec opus+high, limpia · Código sonnet+high, limpia · Arquitectura no (plan), sobre cdb60c1

## Rulings

- Task 2: Ruling: el test de `canceladas` reutiliza la cancelación del primer test en vez de preparar la suya — workaround hasta que cada test prepare sus datos — coste si es erróneo: el test falla si corre solo o en otro orden

- Task 3: Ruling: el test nuevo de `libres` depende de la cancelación del primer test, como el de `canceladas` (mismo workaround) — coste si es erróneo: falla si corre solo o en otro orden

Re-revisión: Task 3 (5c1f4d5) sonnet+high, limpia · dos Minor: el orden del test, ya en el Ruling, y el `_pendiente_` de la columna Commit, corregido en 08fecf7
