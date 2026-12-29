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

- `cancelar` pide `--motivo` de una lista cerrada y guarda el motivo con la reserva (`src/app.js`, fef7236).
- Comando `canceladas`: sala, día y motivo de cada reserva cancelada (`src/app.js`, 34f8c74).
- `src/agenda.js` pasa a `src/schedule.js`, y su test a `test/schedule.test.js` (34f8c74).
- Capacidades: `bookings` nueva; en `queries`, «Dónde viven los datos» apunta a `src/schedule.js`.

## 2. Tiempo y coste: estimado vs real

No aplica: el proyecto no tiene `.docs/sdd/steering/estimation.md`.

## 3. Desviaciones del plan

- El renombrado de `agenda.js` a `schedule.js` no estaba en el plan ni en la spec.
- En el mismo fichero, el texto `help` de `agenda` pierde «; si la salida es larga, less --chop-long-lines».
- El test «cancelar sin reserva lo dice» se sustituyó por los de motivo: la respuesta «sin reserva» sigue en el código y ya no tiene test.

### Decisiones tomadas sin el dev-lead

- Task 2: el test de `canceladas` reutiliza la cancelación del primer test en vez de preparar la suya — workaround hasta que cada test prepare sus datos — coste si es erróneo: el test falla si corre solo o en otro orden.

## 4. Verificación

### 4.1 Builds

- Gate: `node --test` → node --test: corrió 7/7 · sobre el commit de cierre

### 4.2 Smoke / tests

Validación en campo: 2026-10-26 · smoke con una fila por THEN y suite en verde

Verificado por el agente en el cierre (2026-12-29):

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| Motivo de la lista: «cancelada Norte lun (sala ocupada)» | ejecución real (`node src/app.js`) | correcto |
| Motivo fuera de la lista: «motivo no válido: …» | ejecución real (`run()` desde node) | correcto |
| Sin `--motivo`: el mismo mensaje | ejecución real (`node src/app.js`) | correcto |
| `canceladas`: «Norte lun — sala ocupada» | ejecución real (`run()` en un mismo proceso) | correcto |

### 4.3 Residuales / deuda generada

- El test de `canceladas` depende del primero → `debt.md`, «Por triar».
- La respuesta «sin reserva» de `cancelar` quedó sin test → `debt.md`, «Por triar».

## 5. Aprendizajes

- El motivo al cancelar es comportamiento observable → `capabilities/bookings.md`.

Retro: sin señales

## 6. Adendas
