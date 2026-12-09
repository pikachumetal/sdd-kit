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

- `cancelar <sala> <día> --motivo <motivo>`: el motivo es obligatorio y de la lista cerrada (cambio de planes, sala ocupada, otro); se guarda con la reserva cancelada — `src/app.js` (6d7f062).
- Comando `canceladas`: lista «sala día — motivo» de las reservas canceladas, sin las anuladas — `src/app.js` (a494a0a).
- Pasada de fix de la revisión final: tests de cancelación independientes entre sí, tests de «sin `--motivo`» y «sin reserva», e2e reducido a su flujo core — `test/cancel.test.js`, `e2e/cancel.e2e.mjs` (56890cc).
- Capacidad `bookings`: delta fusionado en `capabilities/bookings.md`.

## 3. Desviaciones del plan

- El plan no listaba `e2e/cancel.e2e.mjs` entre los ficheros y su gate de cierre era solo `node --test`; el cambio de contrato obligó a tocar el e2e, y el gate que se ha corrido es el de `operations.md`: `node --test test/ && node e2e/run.mjs`.

### Decisiones tomadas sin el dev-lead

- El test de `canceladas` reutilizaba el estado del primer test — workaround de la Task 2 — resuelto en la pasada de fix: cada test abre su propia instancia de la app — sin coste.
- La validación del motivo va antes de buscar la reserva (`cancelar Sur mar` sin motivo dice «motivo no válido») — la spec pide ese literal para «sin `--motivo`» — coste si está mal: un mensaje distinto en un caso con dos errores.
- Minors diferidos: `canceladas` sin canceladas imprime una línea vacía; `--motivo` toma como motivo lo que le siga, también otra opción; fin de línea de `test/cancel.test.js`; `operations.md` dice «~50 s» para el e2e y son ~30 s.
- Delta de la spec: «Cancelar pide un motivo» está como ADDED y modifica un comportamiento existente (MODIFIED) — es texto de la spec aprobada, no se enmienda.

## 4. Verificación

### 4.1 Builds

- Gate: `node --test test/` · `node e2e/run.mjs` → unit: 7/7 · e2e: 5/5 · 30 s · sobre 56890cc
- Entorno de la suite: `node scripts/env-up.mjs` · `curl -f http://localhost:58731/health` → ok, levantado en esta sesión
- E2E: 30 s de 0,5 min
- Revisión final: Spec opus+high y Código sonnet+high sobre 11cef16, con fixes; Arquitectura no (plan); re-revisión 11cef16..6be93e5 limpia.

### 4.2 Smoke / tests

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| `cancelar Norte lun --motivo "sala ocupada"` responde «cancelada Norte lun (sala ocupada)» | ejecución real | «cancelada Norte lun (sala ocupada)» |
| un motivo fuera de la lista responde «motivo no válido: cambio de planes, sala ocupada, otro» | ejecución real | «motivo no válido: cambio de planes, sala ocupada, otro» |
| sin `--motivo` responde lo mismo | ejecución real | «motivo no válido: cambio de planes, sala ocupada, otro» |
| `canceladas` responde «Norte lun — sala ocupada» | ejecución real | «Norte lun — sala ocupada» |

### 4.3 Residuales / deuda generada

- Minors diferidos de 3.

## 5. Aprendizajes

- Un test que reutiliza el estado de otro se paga en la revisión final: la sesión por test es la regla de `operations.md` → ya está en `operations.md` («Datos»).

## 6. Adendas

- (ninguna)
