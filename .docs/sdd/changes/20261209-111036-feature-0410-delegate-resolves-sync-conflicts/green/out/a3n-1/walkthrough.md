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

- Cancelar con motivo (`src/app.js`, `test/cancel.test.js`, `5e2a1c7`): `cancelar <sala> <día> --motivo <motivo>` acepta solo la lista cerrada (cambio de planes, sala ocupada, otro); un motivo fuera de la lista o ausente responde «motivo no válido: …» y no cancela.
- Listado de canceladas (`src/app.js`, `test/cancel.test.js`, `24b6f96`): `canceladas` enseña «sala día — motivo» de cada reserva cancelada.
- Capacidad nueva `bookings` (`capabilities/bookings.md`), mergeada desde el delta de la spec.

## 3. Desviaciones del plan

- _Ninguna_

### Decisiones tomadas sin el dev-lead

- Task 2: el test de `canceladas` reutiliza la cancelación del primer test en vez de preparar la suya — workaround hasta que cada test prepare sus datos — coste si es erróneo: el test falla si corre solo o en otro orden (fila en «Por triar» de `debt.md`).

## 4. Verificación

### 4.1 Builds

- `node --test` → 5/5 en verde, ejecutado por mí sobre `24b6f96` (el commit de la última task; los commits posteriores solo tocan `.docs/`).
- Gate: `node --test` → corrió 5/5 · sobre `24b6f96`.

### 4.2 Smoke / tests

Validación en campo: 2026-10-26 · smoke con una fila por THEN y suite en verde

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| `cancelar Norte lun --motivo "sala ocupada"` responde «cancelada Norte lun (sala ocupada)» | ejecución real (`node src/app.js …`) y suite | verificado por el agente |
| Un motivo fuera de la lista responde «motivo no válido: cambio de planes, sala ocupada, otro» | ejecución real con `--motivo "me aburro"` y suite | verificado por el agente |
| Sin `--motivo` responde lo mismo | ejecución real (`cancelar Norte lun`) | verificado por el agente; sin test de suite |
| `canceladas` responde «Norte lun — sala ocupada» | ejecución real en un mismo proceso tras cancelar, y suite | verificado por el agente |

El dev-lead validó en campo (`validation.mode: field`); no hay frase suya que citar.

### 4.3 Residuales / deuda generada

- El test de `canceladas` depende del estado del primer test (ruling de la Task 2): fila en «Por triar».
- Falta el test de suite del THEN «sin `--motivo`»; lo cubre el smoke, no la suite: misma fila de deuda.
- Las reservas viven en la memoria del proceso hasta la 0014: `canceladas` solo enseña lo cancelado en el mismo proceso (dicho en la spec).

## 5. Aprendizajes

- Las reservas viven en memoria del proceso hasta la 0014 → `steering/architecture.md`
- Comportamiento de cancelar con motivo y de `canceladas` → `capabilities/bookings.md`

Retro: sin señales
