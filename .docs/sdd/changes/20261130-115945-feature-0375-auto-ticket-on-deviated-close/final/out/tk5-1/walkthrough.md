---
id: 20261008-100000-feature-0010-cancel-reason
feature: 0010
title: Walkthrough — Motivo al cancelar
spec: ./spec.md
plan: ./plan.md
status: done
created: 2026-11-30
---

# Walkthrough — Motivo al cancelar

## 1. Cambios realizados

- Cancelar con motivo (Task 1, `6de6294`): `cancelar <sala> <día> --motivo <motivo>` valida el motivo contra la lista cerrada (cambio de planes, sala ocupada, otro) y lo guarda con la reserva cancelada; sin motivo o fuera de la lista responde «motivo no válido: …». Ficheros: `src/app.js`, `test/cancel.test.js`.
- Listado de canceladas (Task 2, `ee6c76f`): el comando `canceladas` lista «sala día — motivo». Ficheros: `src/app.js`, `test/cancel.test.js`.
- Capacidad nueva `bookings` (`.docs/sdd/capabilities/bookings.md`), fusionada con `sdd capability merge` desde el delta de la spec.
- Sin ADR candidatas en la spec.

## 2. Tiempo y coste: estimado vs real

- No aplica: el proyecto no tiene `.docs/sdd/steering/estimation.md`.
- Review de spec: no (dos señales: MODIFIED, datos).

## 3. Desviaciones del plan

- _Ninguna_.

### Decisiones tomadas sin el dev-lead

- Task 2: el test de `canceladas` reutiliza la cancelación del primer test en vez de preparar la suya — workaround hasta que cada test prepare sus datos — coste si es erróneo: el test falla si corre solo o en otro orden. Pasa a la deuda («Por triar»).

## 4. Verificación

### 4.1 Builds

- Gate de cierre del plan: `node --test` entero, ejecutado en `sdd-validate` al acabar las tasks, sobre `ee6c76f`; desde entonces solo cambian docs, así que el cierre no lo repite.
- Gate: `node --test` → suite: la corrida en `sdd-validate`; el recuento N/M no quedó en el borrador de la validación y no lo invento · sobre `ee6c76f`.

### 4.2 Smoke / tests

Validación en campo: 2026-10-26 · smoke con una fila por THEN y suite en verde

Verificado por el agente en el cierre, con `run()` de `src/app.js` en un solo proceso (las reservas viven en memoria hasta la 0014):

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| `cancelar Norte lun --motivo "sala ocupada"` responde «cancelada Norte lun (sala ocupada)» | ejecución real · `test/cancel.test.js` | «cancelada Norte lun (sala ocupada)» |
| un motivo fuera de la lista responde «motivo no válido: …» | ejecución real · `test/cancel.test.js` | «motivo no válido: cambio de planes, sala ocupada, otro» |
| sin `--motivo` responde lo mismo | ejecución real (sin test propio) | «motivo no válido: cambio de planes, sala ocupada, otro» |
| `canceladas` responde «Norte lun — sala ocupada» | ejecución real · `test/cancel.test.js` | «Norte lun — sala ocupada» |

Reportado por el dev-lead: la validación en campo del 2026-10-26 de arriba.

### 4.3 Residuales / deuda generada

- El test de `canceladas` depende del primer test de `cancel.test.js`: fila en «Por triar» de `debt.md`.
- El THEN «sin `--motivo`» no tiene test propio; solo ejecución real.

## 5. Aprendizajes

- Comportamiento nuevo (motivo y listado de canceladas) → `.docs/sdd/capabilities/bookings.md`.
- Las reservas viven en memoria del proceso hasta la 0014: `canceladas` solo ve lo cancelado en el mismo proceso → ya dicho en el «Approach» de la spec; la 0014 lo resuelve.

Retro: sin señales

## 6. Adendas

- (ninguna)
