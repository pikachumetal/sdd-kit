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

Validación en campo: 2026-10-26 · smoke con una fila por THEN y suite en verde

## 1. Cambios realizados

- `cancelar` exige `--motivo` de una lista cerrada y lo guarda en la reserva (`src/app.js`, a1cd6cb).
- Comando `canceladas`: sala, día y motivo de cada cancelada (`src/app.js`, `test/cancel.test.js`, f9bc879).
- `architecture.md`: `src/app.js` también valida el motivo al cancelar.
- Capacidad nueva `bookings`, con los dos requisitos del delta.

## 3. Desviaciones del plan

- Ninguna en el alcance; el ruling de abajo afecta a cómo se prueba el listado.

### Decisiones tomadas sin el dev-lead

- El test de `canceladas` reutiliza la cancelación del primer test en vez de preparar la suya
  — workaround hasta que cada test prepare sus datos
  — coste si está mal: el test falla si corre solo o en otro orden.

## 4. Verificación

### 4.1 Builds

- Gate de `sdd-validate`: el borrador lo da en verde, sin línea `Gate:`, duración ni sha.
- Repetido en el cierre por el agente, sobre el commit de cierre (mismo código):
- Gate: `node --test` → node --test: corrió 5/5 · 0,1 s · configuración: la del gate

### 4.2 Smoke / tests

Verificado por el agente en el cierre (2026-12-28). El smoke llama a `run()` en un solo proceso,
porque las reservas viven en memoria hasta la 0014.

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| `cancelar` con «sala ocupada» responde «cancelada Norte lun (sala ocupada)» | ejecución real (CLI) | pasa |
| Un motivo fuera de la lista responde «motivo no válido: …» | ejecución real (`run()`) | pasa |
| Sin `--motivo` responde lo mismo | ejecución real (`run()`) | pasa |
| `canceladas` responde «Norte lun — sala ocupada» | ejecución real (`run()`) | pasa |

### 4.3 Residuales / deuda generada

- El test de `canceladas` falla si corre solo (comprobado con `--test-name-pattern=canceladas`): en «Por triar».
- En dos procesos de la CLI, `canceladas` no ve lo cancelado: previsto en la spec, lo cubre la 0014.

## 5. Aprendizajes

- El cambio de estructura (validación del motivo en `src/app.js`) → `architecture.md`.

Retro: sin señales

## 6. Adendas
