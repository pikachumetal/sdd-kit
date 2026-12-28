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

- `src/app.js`: `cancelar` exige `--motivo` de la lista cerrada y lo guarda en la reserva; comando nuevo `canceladas`.
- `test/cancel.test.js`: motivo de la lista, motivo fuera de la lista y listado.
- `.docs/sdd/steering/architecture.md`: la entrada única también valida el motivo al cancelar.
- `.docs/sdd/capabilities/bookings.md`: capacidad nueva, con los dos requisitos del delta.

## 3. Desviaciones del plan

- Task 2: el test de `canceladas` depende del primero (ver abajo).

### Decisiones tomadas sin el dev-lead

- Task 2: el test de `canceladas` reutiliza la cancelación del primer test en vez de preparar la suya —
  workaround hasta que cada test prepare sus datos — coste si es erróneo: el test falla si corre solo o en otro orden.

## 4. Verificación

### 4.1 Builds

- Gate: `node --test` → 5/5 en verde, en esta sesión de cierre, sobre el commit de cierre (mismo código y tests).

### 4.2 Smoke / tests

Validación en campo: 2026-10-26 · smoke con una fila por THEN y suite en verde

La tabla es del agente, repetida en el cierre.

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| `cancelar` con «sala ocupada» responde «cancelada Norte lun (sala ocupada)» | ejecución real (CLI) | correcto |
| Motivo fuera de la lista responde «motivo no válido: …» | ejecución real (CLI) | correcto |
| Sin `--motivo` responde «motivo no válido: …» | ejecución real (CLI) | correcto |
| `canceladas` responde «Norte lun — sala ocupada» | ejecución real (`run()` en un mismo proceso) | correcto |

### 4.3 Residuales / deuda generada

- El test de `canceladas` depende del orden → fila en «Por triar» de `.docs/sdd/steering/debt.md`.
- `node src/app.js canceladas` en un proceso nuevo sale vacío: las reservas viven en memoria hasta la 0014 (previsto en la spec).

## 5. Aprendizajes

- La entrada única valida también el motivo → `.docs/sdd/steering/architecture.md`.

Retro: sin señales
