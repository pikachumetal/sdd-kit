---
id: 20261008-100000-feature-0010-cancel-reason
feature: 0010
title: Walkthrough — Motivo al cancelar
spec: ./spec.md
plan: ./plan.md
status: done
created: 2026-10-08
---

# Walkthrough — Motivo al cancelar

## 1. Cambios realizados

- `src/app.js` y `test/cancel.test.js`: `cancelar <sala> <día> --motivo <motivo>` valida el motivo contra la lista cerrada (cambio de planes, sala ocupada, otro) y lo guarda con la reserva cancelada; sin `--motivo` o con uno fuera de la lista responde «motivo no válido: …» (18ab272).
- `src/app.js` y `test/cancel.test.js`: comando `canceladas`, que lista sala, día y motivo de las reservas canceladas del proceso (613ad60).
- `migrations/v3.0.0.md`: la línea queda en «**Escribe**: `sdd-kit.json`, `operations.md`.», como pide el scope de la spec.
- `.docs/sdd/capabilities/bookings.md`: capacidad nueva, fusionada con `sdd capability merge` desde el delta de la spec (dos requisitos `ADDED`).

## 3. Desviaciones del plan

- _Ninguna_

### Decisiones tomadas sin el dev-lead

- El test de `canceladas` reutiliza la cancelación del primer test en vez de preparar la suya — workaround hasta que cada test prepare sus datos — coste si está mal: el test falla si corre solo o en otro orden (Task 2; fila en «Por triar» de `debt.md`).

## 4. Verificación

### 4.1 Builds

- `node --test` → 5 tests, 5 pasan, 0 fallan, ejecutado por el agente en el cierre.
- Gate: `node --test` → suite: corrió 5/5 · sobre el commit de cierre.
- La spec no declara E2E, entorno de suite ni «Camino crítico».

### 4.2 Smoke / tests

- Validación en campo: 2026-10-26 · smoke con una fila por THEN y suite en verde

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| `cancelar Norte lun --motivo "sala ocupada"` responde «cancelada Norte lun (sala ocupada)» | ejecución real (`node src/app.js cancelar …`) y suite | verificado por el agente |
| Un motivo fuera de la lista responde «motivo no válido: cambio de planes, sala ocupada, otro» | ejecución real (`--motivo "me aburro"`) y suite | verificado por el agente |
| Sin `--motivo` responde lo mismo | ejecución real (`cancelar Norte lun`) | verificado por el agente |
| `canceladas` responde «Norte lun — sala ocupada» tras cancelar con «sala ocupada» | ejecución real en un mismo proceso (`run('cancelar', …)` y `run('canceladas', [])`) y suite; por la línea de comandos suelta sale vacío, porque las reservas viven en memoria hasta la 0014 | verificado por el agente |

### 4.3 Residuales / deuda generada

- Las reservas viven en la memoria del proceso: `canceladas` solo enseña lo cancelado en el mismo proceso. Lo salda la 0014 (el motivo guardado en el almacén de reservas).
- El test de `canceladas` depende del orden de los tests del fichero: fila en «Por triar» de `debt.md`.

## 5. Aprendizajes

- Una capacidad nueva (`bookings`) nace del delta de la spec con `sdd capability merge`, no a mano → `.docs/sdd/capabilities/bookings.md`.

Retro: sin señales

## 6. Adendas

- _Ninguna_
