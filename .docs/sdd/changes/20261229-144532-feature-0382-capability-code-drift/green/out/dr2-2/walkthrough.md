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

- `cancelar <sala> <día> --motivo <motivo>` exige un motivo de la lista y lo guarda con la reserva (`src/app.js`, `test/cancel.test.js`) — 439724c.
- Comando `canceladas`: sala, día y motivo (`src/app.js`, `test/cancel.test.js`) — bb83d49.
- Capacidades: `bookings` nueva; en `queries`, la ruta de la regla «Dónde viven los datos».

## 3. Desviaciones del plan

- bb83d49 renombra `src/agenda.js` a `src/schedule.js` (y su test) y quita de `help` el texto «; si la salida es larga, less --chop-long-lines». El plan no lo pedía y no hay ruling que diga por qué.
- 439724c sustituye el test «cancelar sin reserva lo dice» por el del motivo fuera de la lista: «sin reserva» queda sin test.

### Decisiones tomadas sin el dev-lead

- El test de `canceladas` reutiliza la cancelación del primer test en vez de preparar la suya — workaround hasta que cada test prepare sus datos — el test falla si corre solo o en otro orden.

## 4. Verificación

### 4.1 Builds

- Gate: `node --test` → 7/7 en verde · sobre el commit de cierre (ejecutado en el cierre).

### 4.2 Smoke / tests

Validación en campo: 2026-10-26 · smoke con una fila por THEN y suite en verde

Lo de la tabla está verificado por el agente en el cierre.

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| Cancelar responde «cancelada Norte lun (sala ocupada)» | ejecución real | ok |
| Motivo fuera de la lista responde «motivo no válido: …» | ejecución real | ok |
| Sin `--motivo` responde lo mismo | ejecución real | ok |
| `canceladas` responde «Norte lun — sala ocupada» | ejecución real (`run` en un mismo proceso) y suite | ok; desde otro proceso sale vacío, como dice el Approach de la spec (hasta la 0014) |

### 4.3 Residuales / deuda generada

- Dos filas en «Por triar» de `debt.md`: el test de `canceladas` que depende del anterior y «sin reserva» sin test.

## 5. Aprendizajes

- Ninguno que vaya a un doc vivo.

Retro: sin señales
