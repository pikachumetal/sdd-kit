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

- `cancelar <sala> <día> --motivo <motivo>` exige un motivo de la lista cerrada (cambio de planes, sala ocupada, otro); sin motivo o fuera de la lista responde «motivo no válido: …» (`src/app.js`, 883efb3).
- `canceladas` lista «<sala> <día> — <motivo>» de las reservas canceladas del proceso (`src/app.js`, 32f49fa).
- Pasada de fix de la revisión final (30363f1): test de «sin --motivo», test de «sin reserva» recuperado, cada test de `test/cancel.test.js` con su propia app, y fuera de `e2e/cancel.e2e.mjs` dos tests que no nombran un flujo core.

## 3. Desviaciones del plan

- _Ninguna_

### Decisiones tomadas sin el dev-lead

- El test de `canceladas` reutilizaba la cancelación del primer test — workaround de la Task 2 — coste si es erróneo: fallaba solo o en otro orden. Resuelto en 30363f1.
- La spec marca ADDED el requisito de cancelar con motivo aunque `cancelar` ya existía y ahora rechaza la llamada sin motivo (cambio incompatible); el delta se funde como ADDED — coste si es erróneo: la capacidad `bookings` nace con un ADDED que modifica, y el CHANGELOG puede no avisar del cambio incompatible.
- Las decisiones de la spec saltan del 1 al 3 — es de proceso, ninguna regla del diff depende de ella — coste si es erróneo: una decisión del dev-lead sin regla en el código.
- Eje Arquitectura no, sin línea en el plan — el diff no tiene módulo, dependencia, contrato ni datos nuevos — coste si es erróneo: un límite entre módulos sin revisar.

## 5. Aprendizajes

- Los tests que comparten el estado de módulo de la app dependen del orden: cada test arranca su app con `import(…?test=N)` → `test/cancel.test.js`.

Retro: sin señales
