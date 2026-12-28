---
id: 20261008-100000-feature-0010-cancel-reason
feature: 0010
title: Walkthrough — Motivo al cancelar
spec: ./spec.md
plan: ./plan.md
status: done
created: 2026-12-28
---

# Walkthrough — Motivo al cancelar

## 1. Cambios realizados

- `cancelar` pide `--motivo` de una lista cerrada y lo guarda con la reserva (`src/app.js`, c3a7948).
- Comando nuevo `canceladas`: sala, día y motivo de cada cancelada (`src/app.js`, `test/cancel.test.js`, 477cf34).
- Capacidad nueva `bookings` (`.docs/sdd/capabilities/bookings.md`) y línea de `.docs/sdd/steering/architecture.md`.

## 3. Desviaciones del plan

- La de la decisión siguiente.

### Decisiones tomadas sin el dev-lead

- Task 2: el test de `canceladas` reutiliza la cancelación del primer test en vez de preparar la suya — workaround hasta que cada test
  prepare sus datos — coste si es erróneo: el test falla si corre solo o en otro orden.

## 4. Verificación

### 4.1 Builds

- Gate: `node --test` → corrió 5/5 · configuración: la del gate · sobre el commit de cierre (ejecutado por el agente en el cierre).

### 4.2 Smoke / tests

Validación en campo: 2026-10-26 · smoke con una fila por THEN y suite en verde

Verificado por el agente en el cierre; el usuario no ha reportado pruebas propias.

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| `cancelar … --motivo "sala ocupada"` responde «cancelada Norte lun (sala ocupada)» | ejecución real | ok |
| Un motivo fuera de la lista responde «motivo no válido: …» | ejecución real | ok |
| Sin `--motivo` responde lo mismo | ejecución real | ok |
| `canceladas` responde «Norte lun — sala ocupada» | ejecución real (`run` dos veces en un mismo proceso) | ok |

### 4.3 Residuales / deuda generada

- El test de `canceladas` falla si corre solo
  (`node --test --test-name-pattern="canceladas" test/cancel.test.js`): a «Por triar» de la deuda.
- Las reservas viven en la memoria del proceso:
  `canceladas` en una ejecución aparte de la CLI no enseña nada. Previsto en la spec hasta la 0014.

## 5. Aprendizajes

- Un test que depende de lo que deja otro falla al correr solo → deuda (`.docs/sdd/steering/debt.md`).

Retro: sin señales

## 6. Adendas
