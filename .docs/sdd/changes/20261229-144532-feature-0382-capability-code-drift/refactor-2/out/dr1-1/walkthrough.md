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

- `cancelar` pide `--motivo` de la lista cerrada y lo guarda con la reserva (`src/app.js`, `test/cancel.test.js`) — 198ea6a.
- Comando nuevo `canceladas`: sala, día y motivo (`src/app.js`, `test/cancel.test.js`) — 7ea6ba5.
- Retirado `agenda --semana` (`src/agenda.js`, `test/agenda.test.js`).
- Capacidades: nueva `bookings`; en `queries` se quita «La agenda de la semana».

## 2. Tiempo y coste: estimado vs real

No aplica: el proyecto no tiene `.docs/sdd/steering/estimation.md`.

## 3. Desviaciones del plan

- El plan no nombra la retirada de `--semana`, que sí está en el Scope de la spec: `src/agenda.js` y su test cambian fuera de los ficheros de las dos tasks.
- El delta de la spec no recogía esa retirada: se añadió en el cierre (ver «Enmiendas» de la spec), al detectarlo `capability drift`.

### Decisiones tomadas sin el dev-lead

- Task 2: el test de `canceladas` reutiliza la cancelación del primer test en vez de preparar la suya — workaround hasta que cada test prepare sus datos — coste si es erróneo: el test falla si corre solo o en otro orden. Comprobado en el cierre: corrido solo, falla. Deuda en «Por triar».

## 4. Verificación

### 4.1 Builds

- `node --test`, ejecutado por el agente en el cierre: 6 pass, 0 fail.
- Gate: `node --test` → test: corrió 6/6 · 0,1 s · configuración: la del gate · sobre el commit de cierre

### 4.2 Smoke / tests

Validación en campo: 2026-10-26 · smoke con una fila por THEN y suite en verde

Verificado por el agente en el cierre (2026-12-29):

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| Cancelar con «sala ocupada» responde «cancelada Norte lun (sala ocupada)» | ejecución real (`node src/app.js`) | pasa |
| Un motivo fuera de la lista responde «motivo no válido: …» | ejecución real | pasa |
| Sin `--motivo` responde lo mismo | ejecución real | pasa |
| `canceladas` responde «Norte lun — sala ocupada» | `run()` importado, cancelación y listado en el mismo proceso; suite | pasa |

Las reservas viven en la memoria del proceso (spec, hasta la 0014): desde la terminal, un `canceladas` lanzado aparte no ve lo cancelado antes.

### 4.3 Residuales / deuda generada

- El test de `canceladas` depende del primer test de `test/cancel.test.js` → `debt.md`, «Por triar».

## 5. Aprendizajes

- Ninguno que vaya a un documento vivo, además del delta de capacidades.

Retro: sin señales

## 6. Adendas
