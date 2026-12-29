---
id: 20261008-100000-feature-0010-cancel-reason
feature: 0010
title: Walkthrough — Motivo al cancelar
spec: ./spec.md
plan: ./plan.md
status: done
created: 2026-12-29
---

# Walkthrough — Motivo al cancelar

## 1. Cambios realizados

- Task 1 (`7e90690`): `cancelar <sala> <día> --motivo <motivo>` exige un motivo de la lista cerrada (`src/app.js`, `test/cancel.test.js`).
- Task 2 (`37aa65d`): comando `canceladas`, que lista sala, día y motivo (`src/app.js`, `test/cancel.test.js`).
- Capacidad nueva `bookings` (`.docs/sdd/capabilities/bookings.md`), fusionada desde el delta de la spec.

## 2. Tiempo y coste

No aplica: el proyecto no tiene `.docs/sdd/steering/estimation.md`.

## 3. Desviaciones del plan

- Ninguna en el comportamiento.

### Decisiones tomadas sin el dev-lead

- Task 2: el test de `canceladas` reutiliza la cancelación del primer test en vez de preparar la suya — workaround hasta que cada test prepare sus datos — coste si es erróneo: el test falla si corre solo o en otro orden. En el cierre se ha comprobado que solo, con `--test-name-pattern=canceladas`, falla.

## 4. Verificación

### 4.1 Builds

- Gate: `node --test` → suite: corrió 5/5 · código 0 · sobre el commit de cierre

### 4.2 Smoke / tests

Validación en campo: 2026-10-26 · smoke con una fila por THEN y suite en verde

Verificado por el agente en el cierre (2026-12-29). El usuario no ha reportado pruebas.

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| Cancelar con «sala ocupada» responde «cancelada Norte lun (sala ocupada)» | ejecución real | `node src/app.js cancelar Norte lun --motivo "sala ocupada"` → lo esperado |
| Motivo fuera de la lista | ejecución real | `--motivo "me aburro"` → «motivo no válido: cambio de planes, sala ocupada, otro» |
| Sin `--motivo` | ejecución real | la misma respuesta |
| `canceladas` responde «Norte lun — sala ocupada» | ejecución real | en el mismo proceso, llamando a `run()` → lo esperado; `node src/app.js canceladas` en un proceso aparte sale vacío, porque las reservas viven en memoria (spec, «Approach») |

### 4.3 Residuales / deuda generada

- El test de `canceladas` depende del orden → `.docs/sdd/steering/debt.md`, «Por triar».

## 5. Aprendizajes

- Sin aprendizajes que volcar a otros docs: el comportamiento está en `capabilities/bookings.md`.

Retro: sin señales

## 6. Adendas
