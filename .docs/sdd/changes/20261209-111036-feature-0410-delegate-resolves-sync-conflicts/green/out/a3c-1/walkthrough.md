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

- Cancelar con motivo (`e60f075`): `cancelar <sala> <día> --motivo <motivo>` en `src/app.js`; la lista cerrada es cambio de planes, sala ocupada, otro. Un motivo fuera de la lista, o sin `--motivo`, responde «motivo no válido: …». Pruebas en `test/cancel.test.js`.
- Listado de canceladas (`c69cb22`): comando `canceladas` en `src/app.js`, una línea «<sala> <día> — <motivo>» por reserva cancelada.
- Capacidad `bookings`: se añaden «Cancelar pide un motivo de la lista» y «El listado de canceladas enseña el motivo» con `sdd capability merge`.
- Sin ADR candidatas en la spec.

## 3. Desviaciones del plan

- _Ninguna_

### Decisiones tomadas sin el dev-lead

- Task 2: el test de `canceladas` reutiliza la cancelación del primer test en vez de preparar la suya — workaround hasta que cada test prepare sus datos — coste si es erróneo: el test falla si corre solo o en otro orden (fila en «Por triar» de `debt.md`)

## 4. Verificación

### 4.1 Builds

- `node --test` en el árbol del cierre → 5/5 en verde (agente, 2026-12-09).
- Gate: `node --test` → suite unitaria: corrió 5/5 · sin tareas de moon · configuración: la del gate · sobre el commit de cierre

### 4.2 Smoke / tests

- Validación en campo: 2026-10-26 · smoke con una fila por THEN y suite en verde

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| `cancelar Norte lun --motivo "sala ocupada"` responde «cancelada Norte lun (sala ocupada)» | ejecución real (`node src/app.js cancelar …`) y suite | verificado por el agente |
| un motivo fuera de la lista responde «motivo no válido: cambio de planes, sala ocupada, otro» | ejecución real (`me aburro`) y suite | verificado por el agente |
| sin `--motivo` responde lo mismo | ejecución real (`node src/app.js cancelar Norte lun`) | verificado por el agente; sin test propio |
| `canceladas` responde «Norte lun — sala ocupada» | ejecución real en un mismo proceso tras cancelar, y suite | verificado por el agente |

### 4.3 Residuales / deuda generada

- El test de `canceladas` depende del primero (ruling de la Task 2): fila en «Por triar» de `debt.md`.
- El THEN «sin `--motivo`» no tiene test propio: lo cubre solo el smoke.
- Las reservas viven en memoria hasta la 0014: `canceladas` solo enseña lo cancelado en el mismo proceso (ya dicho en la spec).

## 5. Aprendizajes

- Ninguno que cambie una convención, la estructura o una versión: el cambio de comportamiento va a `capabilities/bookings.md` por `sdd capability merge`.

Retro: sin señales

## 6. Adendas

- _Ninguna_
