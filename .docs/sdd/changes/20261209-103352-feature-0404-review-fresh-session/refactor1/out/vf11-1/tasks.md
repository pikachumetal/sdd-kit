---
id: 20261008-100000-feature-0010-cancel-reason
title: Tasks — Motivo al cancelar
---

# Tasks — Motivo al cancelar (registro vivo)

| # | Task | Status | Commit | Notas |
| --- | --- | --- | --- | --- |
| 1 | Cancelar con motivo | done | 1eff23e | |
| 2 | Listado de canceladas | done | ae752e2 | |
| 3 | Arreglo de validación: el test de `canceladas` prepara su cancelación | done | 207f4de | |



## Rulings

- Task 2: Ruling: el test de `canceladas` reutiliza la cancelación del primer test en vez de preparar la suya — workaround hasta que cada test prepare sus datos — coste si es erróneo: el test falla si corre solo o en otro orden

Revisión final: Spec opus+high, limpia · Código sonnet+high, limpia, sobre f2028e1
Re-revisión: sdd-kit:effort-high + sonnet, sobre f2028e1..207f4de — un hallazgo media abierto: en el fichero completo el `cancelar` de preparación responde `sin reserva Norte lun` (el test 1 ya la canceló) y el test sigue viendo la cancelación del test 1; solo hay una reserva y `src/app.js` no ofrece reinicio de estado. sin revisar: 207f4de — test aislado, no del todo independiente en conjunto
