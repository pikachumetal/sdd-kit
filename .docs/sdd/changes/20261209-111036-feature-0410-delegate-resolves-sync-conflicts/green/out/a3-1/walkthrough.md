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

- Cancelar con motivo (`src/app.js`, `test/cancel.test.js`, 5e2a1c7): `cancelar <sala> <día> --motivo <motivo>` valida el motivo contra la lista cerrada (cambio de planes, sala ocupada, otro) y lo guarda con la reserva cancelada; sin motivo o fuera de la lista responde «motivo no válido: …».
- Listado de canceladas (`src/app.js`, `test/cancel.test.js`, 24b6f96): `canceladas` lista «<sala> <día> — <motivo>» de las reservas con estado cancelada.
- Capacidad nueva `bookings` (`.docs/sdd/capabilities/bookings.md`), fusionada con `sdd capability merge`.

## 2. Tiempo y coste: estimado vs real

- El proyecto no tiene `.docs/sdd/steering/estimation.md`: no se mide.

## 3. Desviaciones del plan

- _Ninguna_

### Decisiones tomadas sin el dev-lead

- Task 2: el test de `canceladas` reutiliza la cancelación del primer test en vez de preparar la suya — workaround hasta que cada test prepare sus datos — coste si es erróneo: el test falla si corre solo o en otro orden

## 4. Verificación

### 4.1 Builds

- `node --test` sobre el commit de cierre → 5 tests, 5 pasan, 0 fallan.
- Gate: `node --test` → corrió 5/5 · sobre el commit de cierre

### 4.2 Smoke / tests

Validación en campo: 2026-10-26 · smoke con una fila por THEN y suite en verde

Revisión final (`tasks.md`): Spec opus+high, limpia · Código sonnet+high, limpia · sobre 24b6f96. Desde entonces `HEAD` solo añadió documentación.

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| `cancelar Norte lun --motivo "sala ocupada"` responde «cancelada Norte lun (sala ocupada)» | ejecución real (verificado por el agente, `node src/app.js …`) | ok |
| un motivo fuera de la lista responde «motivo no válido: cambio de planes, sala ocupada, otro» | ejecución real (verificado por el agente, con `--motivo xxx`) | ok |
| sin `--motivo` responde lo mismo | ejecución real (verificado por el agente) | ok |
| `canceladas` responde «Norte lun — sala ocupada» | ejecución real (verificado por el agente: `run('cancelar', …)` y `run('canceladas', [])` en el mismo proceso, porque las reservas viven en memoria hasta la 0014) · suite | ok |

### 4.3 Residuales / deuda generada

- Los tests de `cancel.test.js` dependen de su orden (ruling de la Task 2): fila en «Por triar» de `debt.md`.

## 5. Aprendizajes

- Las reservas viven en la memoria del proceso: `canceladas` solo enseña lo cancelado en el mismo proceso, hasta la 0014 (motivo guardado) → ya recogido en la spec (Approach) y en la fila 0014 del roadmap; sin destino nuevo.

Retro: sin señales

## 6. Adendas

- (ninguna)
