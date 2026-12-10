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

- `cancelar <sala> <día> --motivo <motivo>` (`src/app.js`, 35a6283): la lista de motivos es cerrada (cambio de planes, sala ocupada, otro); un motivo fuera de la lista, o la ausencia de `--motivo`, responde «motivo no válido: …» y no toca la reserva.
- Comando `canceladas` (`src/app.js`, dea949f): lista «sala día — motivo» de las reservas canceladas del proceso.
- Pasada de fix de la revisión final (868c8f1): los tests de `test/cancel.test.js` abren cada uno su propia app (`import` con su sufijo), se recuperan los casos «sin motivo» y «sin reserva con motivo válido», y salen de `e2e/cancel.e2e.mjs` los dos tests que ningún flujo core nombra (ya cubiertos en unitario).
- Capacidad `bookings` creada con el delta de la spec (`capabilities/bookings.md`, vía `sdd capability merge`).
- ADR: ninguna candidata.

## 3. Desviaciones del plan

- _Ninguna_.

### Decisiones tomadas sin el dev-lead

- Task 2: el test de `canceladas` reutilizaba la cancelación del primer test en vez de preparar la suya — la revisión final no aceptó el workaround y la pasada de fix lo resolvió (868c8f1) — coste si estaba mal: el test fallaba corrido solo o en otro orden (comprobado en rojo antes del fix).
- Eje Arquitectura no → no sale: sin módulo nuevo, dependencia ni contrato; el campo `reason` va en el array en memoria de `src/app.js` — coste si es erróneo: un contrato de datos sin revisar por el eje.
- Revisión final sin la vigilancia de silencio (`sdd watch subagent`): los ejes fueron en primer plano — coste si es erróneo: un eje colgado no se habría avisado.
