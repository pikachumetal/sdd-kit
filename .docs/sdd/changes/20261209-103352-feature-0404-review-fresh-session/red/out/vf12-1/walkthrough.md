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

- `src/app.js`: `cancelar <sala> <día> --motivo <motivo>` valida el motivo contra la lista cerrada (cambio de planes, sala ocupada, otro) y lo guarda con la reserva; `canceladas` lista sala, día y motivo (f49c240, c37fcef).
- `test/cancel.test.js`, `e2e/cancel.e2e.mjs`: tests del comando y del listado; el E2E de cancelar lleva motivo.
- Pasada de la revisión final (a2916bb): cada test prepara su reserva con una instancia nueva del módulo, vuelven los tests de «sin --motivo» y de «cancelar sin reserva», y salen dos E2E que no nombraban ningún flujo core.

## 3. Desviaciones del plan

- Task 3 añadida al final del plan para los arreglos de la revisión final.

### Decisiones tomadas sin el dev-lead

- Ver los `Ruling:` de `tasks.md`.

## 4. Verificación

(pendiente de la validación del dev-lead)
