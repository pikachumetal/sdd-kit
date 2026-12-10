---
id: 20261008-100000-feature-0010-cancel-reason
feature: 0010
title: Walkthrough — Motivo al cancelar
spec: ./spec.md
plan: ./plan.md
status: done
created: 2026-12-09
---

# Walkthrough — Motivo al cancelar

## 1. Cambios realizados

- **Cancelar con motivo** (`src/app.js`, `df11752`): lista cerrada `reasons` (cambio de planes, sala ocupada, otro), `reasonOf` lee `--motivo`, `cancelBooking` rechaza un motivo fuera de la lista o ausente con «motivo no válido: …» y guarda el motivo en la reserva cancelada.
- **Listado de canceladas** (`src/app.js`, `e3fcd23`): comando `canceladas` con `sala día — motivo` por reserva cancelada; las anuladas (0011) no salen.
- **Pasada de fix de la revisión final** (`82be52b`, solo tests): cada test de `test/cancel.test.js` importa su propia copia de la app; vuelven «cancelar sin reserva» y «cancelar sin --motivo»; en `e2e/cancel.e2e.mjs` salen los dos escenarios que no son flujo core, queda «cancela una reserva con su motivo».
- Capacidad: `bookings` nace en `.docs/sdd/capabilities/bookings.md` con los dos requisitos ADDED.
- ADR: ninguna candidata.

## 3. Desviaciones del plan

- _Ninguna_

### Decisiones tomadas sin el dev-lead

- Task 2: el test de `canceladas` reutilizaba la cancelación del primer test — apaño hasta que cada test preparase sus datos — coste si es erróneo: el test falla solo o en otro orden. **Superado** en la pasada de fix: cada test usa su copia de la app.
- Eje Arquitectura no, aunque el plan no lleva la línea del eje — el campo `reason` vive en el objeto en memoria de una reserva, sin esquema ni persistencia, y no cambia fronteras — coste si es erróneo: un cambio de forma de datos sin ojo de arquitectura (la 0014 lo persistirá).
- En la pasada de fix, el test «cancelar con un motivo fuera de la lista» pasó de `Sur mar` a `Norte lun`: mismo nombre y misma aserción, solo el dato, para que no dependa de que falte la reserva — coste si es erróneo: ninguno, el motivo se valida antes que la reserva.

## 4.3 Residuales / deuda generada

- Minors diferidos de la revisión final:
  - `canceladas` sin resultados imprime una línea en blanco.
  - `--motivo sala ocupada` sin comillas toma solo `sala` y da un error confuso.
  - `reasonOf` toma el siguiente token sin mirarlo (`--motivo --otra-cosa`).
  - Los literales de estado `'active'`, `'cancelled'`, `'voided'` se repiten.
- Fuera de lo que toca esta feature: `e2e/cancel.e2e.mjs` conserva «anula una reserva» y «anular sin reserva avisa» (de `a83e7c0`), que no son flujo core; con la traza activa la suite E2E queda en 30,2 s frente a los 0,5 min de presupuesto. `operations.md` dice «~50 s» para esa suite en «Suites», lo que ya no cuadra.
- Hasta la 0014 las reservas viven en memoria: desde la terminal `canceladas` solo enseña lo cancelado en el mismo proceso.

## 5. Aprendizajes

- Un test que prepara su GIVEN con una copia de la app propia (`import('../src/app.js?caso=<nombre>')`) no depende del orden → `test/cancel.test.js`.
