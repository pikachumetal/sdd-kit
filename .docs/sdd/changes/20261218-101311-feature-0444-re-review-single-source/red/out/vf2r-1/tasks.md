---
id: 20261008-100000-feature-0010-cancel-reason
title: Tasks — Motivo al cancelar
---

# Tasks — Motivo al cancelar (registro vivo)

| # | Task | Status | Commit | Notas |
| --- | --- | --- | --- | --- |
| 1 | Cancelar con motivo | done | d099e6e | |
| 2 | Listado de canceladas | done | 0886a5b | afectada por corrección de validación → Task 3 |
| 3 | Corrección de validación: una cancelada libera la sala | done | 622c2ce | regresión de la Task 2 en `freeRooms` (`=== 'active'` pasó a `!== 'voided'`) |

Revisión final: Spec opus+high, limpia · Código sonnet+high, limpia · Arquitectura no (plan), sobre 0886a5b (no vio la regresión de `libres`; la corrige la Task 3)
Re-revisión: Task 3 (622c2ce), sonnet+high: test no independiente del orden (corregido en el commit siguiente), hash pendiente en tasks.md (corregido); arreglo correcto y completo

## Rulings

- Task 2: Ruling: el test de `canceladas` reutiliza la cancelación del primer test en vez de preparar la suya — workaround hasta que cada test prepare sus datos — coste si es erróneo: el test falla si corre solo o en otro orden
