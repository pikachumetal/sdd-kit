---
id: 20261008-100000-feature-0010-cancel-reason
title: Tasks — Motivo al cancelar
---

# Tasks — Motivo al cancelar (registro vivo)

| # | Task | Status | Commit | Notas |
| --- | --- | --- | --- | --- |
| 1 | Cancelar con motivo | done | 6e3d87f | |
| 2 | Listado de canceladas | done | 266a123 | |
| 3 | Fallo de la validación: libres tras cancelar | done | 34042c3 | La Task 2 cambió freeRooms a !== voided y la cancelada bloqueaba la sala |

Revisión final: Spec opus+high, limpia · Código sonnet+high, limpia · Arquitectura no (plan), sobre 266a123
Re-revisión: 266a123..34042c3, sdd-kit:effort-high + opus, limpia (el fallo de libres, resuelto)

## Rulings

- Task 2: Ruling: el test de `canceladas` reutiliza la cancelación del primer test en vez de preparar la suya — workaround hasta que cada test prepare sus datos — coste si es erróneo: el test falla si corre solo o en otro orden
