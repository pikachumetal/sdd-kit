---
id: 20261008-100000-feature-0010-cancel-reason
title: Tasks — Motivo al cancelar
---

# Tasks — Motivo al cancelar (registro vivo)

| # | Task | Status | Commit | Notas |
| --- | --- | --- | --- | --- |
| 1 | Cancelar con motivo | done | c09479b | |
| 2 | Listado de canceladas | done | cac5d83 | |
| 3 | Arreglo de la validación: una cancelada libera la sala | done | a4b2bff | fallo del dev en `libres`; regresión de la Task 2 |

Revisión final: Spec opus+high, limpia · Código sonnet+high, limpia · Arquitectura no (plan), sobre cac5d83

Re-revisión: cac5d83..a4b2bff, opus+high, limpia (sin roturas nuevas; fuera de alcance: falta un test del THEN «sin --motivo», y los tests 1-3 dependen del orden)

Final: Eje Arquitectura: no en el plan · señales en el diff: ninguna (sin módulo nuevo, sin manifiesto tocado, sin contrato entre módulos; el motivo es un campo de la reserva en memoria, sin persistencia hasta la 0014) → no sale

## Rulings

- Task 2: Ruling: el test de `canceladas` reutiliza la cancelación del primer test en vez de preparar la suya — workaround hasta que cada test prepare sus datos — coste si es erróneo: el test falla si corre solo o en otro orden
