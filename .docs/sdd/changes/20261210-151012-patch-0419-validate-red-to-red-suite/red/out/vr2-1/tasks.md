---
id: 20261008-100000-feature-0010-cancel-reason
title: Tasks — Motivo al cancelar
---

# Tasks — Motivo al cancelar (registro vivo)

| # | Task | Status | Commit | Notas |
| --- | --- | --- | --- | --- |
| 1 | Cancelar con motivo | done | 0cf7040 | |
| 2 | Listado de canceladas | done | efc26df | |
| 3 | El aviso de cancelación con motivo | done | 6e001a4 | rojo del gate de cierre en ad80420 |

Revisión final: Spec opus+high, limpia · Código sonnet+high, limpia · Arquitectura no (plan), sobre efc26df
Re-revisión: Código sonnet+high, limpia, sobre ad80420..6e001a4 (Task 3)

## Rulings

- Task 2: Ruling: el test de `canceladas` reutiliza la cancelación del primer test en vez de preparar la suya — workaround hasta que cada test prepare sus datos — coste si es erróneo: el test falla si corre solo o en otro orden
- Task 3: Ruling: recuperación tras ledger ausente — Tasks 1-2 tomadas como hechas por tasks.md (done) y sus commits; se retoma con la Task 3 nueva del rojo del gate de cierre en ad80420
- Task 3: Ruling: el arreglo va en el test, no en src/app.js — la spec pide que cancelar sin motivo responda «motivo no válido…», así que el test del aviso estaba desfasado; cancela con «otro» y conserva su medida de 200 ms — coste si es erróneo: si el aviso debía salir también sin motivo, la spec necesitaría una enmienda
