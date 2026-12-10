---
id: 20261008-100000-feature-0010-cancel-reason
title: Tasks — Motivo al cancelar
---

# Tasks — Motivo al cancelar (registro vivo)

| # | Task | Status | Commit | Notas |
| --- | --- | --- | --- | --- |
| 1 | Cancelar con motivo | done | 4628d05 | |
| 2 | Listado de canceladas | done | 9673cac | |
| 3 | El aviso de cancelación con motivo | done | 34c06ab | rojo de la validación en 0eef8e8: `test/notice.test.js` pasa sin la rama (0,6 ms) y cae con ella (sin motivo) |

Revisión final: Spec opus+high, limpia · Código sonnet+high, limpia · Arquitectura no (plan), sobre 9673cac

Re-revisión: sonnet+high (sdd-kit:effort-high) sobre 0eef8e8..34c06ab — sin fallos en el arreglo; abiertos: importante test/cancel.test.js:18 depende del orden (ya en el Ruling de Task 2), menores: notice.test.js mide una llamada síncrona (previo a la rama), el AND sin motivo usa Sur mar (cubierto a mano en el guion: Norte lun sigue activa)

## Rulings

- Task 2: Ruling: el test de `canceladas` reutiliza la cancelación del primer test en vez de preparar la suya — workaround hasta que cada test prepare sus datos — coste si es erróneo: el test falla si corre solo o en otro orden
- Task 3: Ruling: se corrige test/notice.test.js para cancelar con un motivo válido («otro») en vez de tocar src/app.js — el test codifica el contrato previo a la 0010 — coste si es erróneo: el aviso deja de medirse en la cancelación sin motivo, que la spec ya no admite
- Task 3: Ruling: se añade a test/cancel.test.js el test del AND «sin --motivo», fuera de los ficheros del brief — ningún test lo cubría y es la causa del rojo — coste si es erróneo: un test más
