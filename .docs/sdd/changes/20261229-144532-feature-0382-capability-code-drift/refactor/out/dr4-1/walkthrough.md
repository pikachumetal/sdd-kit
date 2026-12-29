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

- Cancelar pide un motivo de la lista (`src/app.js`, `test/cancel.test.js`): f3740aa.
- Comando `canceladas` con sala, día y motivo (`src/app.js`, `test/cancel.test.js`): 3e369f7.
- El mismo 3e369f7 quitó `agenda --semana` de `src/agenda.js`, con su test y el texto de ayuda (ver §3).
- Capacidad nueva `bookings` (`.docs/sdd/capabilities/bookings.md`), fusionada desde la spec.

## 3. Desviaciones del plan

- `src/agenda.js` y `test/agenda.test.js` no estaban en los ficheros del plan. La rama quitó de `agenda()` la opción `--semana` (una línea por día, de lunes a viernes), su test y la ayuda `[--semana]; si la salida es larga, less --chop-long-lines`. La spec la dejaba fuera de alcance y no hay ruling que lo explique. La capacidad `queries` («La agenda de la semana») la sigue describiendo. **Pendiente de decisión del dev-lead; no se ha fusionado.**
- En `test/cancel.test.js` se sustituyeron los dos tests anteriores; la respuesta «sin reserva <sala> <día>» sigue en el código y ya no tiene test.

### Decisiones tomadas sin el dev-lead

- Task 2: el test de `canceladas` reutiliza la cancelación del primer test en vez de preparar la suya — workaround hasta que cada test prepare sus datos — si está mal, el test falla al correr solo o en otro orden.
- Se quitó `agenda --semana` (3e369f7) — sin motivo registrado — se pierde la vista semanal de la agenda.

## 4. Verificación

### 4.1 Builds

- Gate: `node --test` → 6/6 en verde · ejecutado en el cierre, sobre el código de 3e369f7 (después solo cambian documentos).

### 4.2 Smoke / tests

- Validación en campo: 2026-10-26 · smoke con una fila por THEN y suite en verde

Verificado por el agente en el cierre (2026-12-29):

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| Cancelar con motivo de la lista responde «cancelada Norte lun (sala ocupada)» | ejecución real | correcto |
| Un motivo fuera de la lista responde «motivo no válido: …» | ejecución real | correcto |
| Sin `--motivo` responde lo mismo | ejecución real | correcto |
| `canceladas` responde «Norte lun — sala ocupada» | ejecución real (`run()` en un mismo proceso: las reservas viven en memoria hasta la 0014) | correcto |

### 4.3 Residuales / deuda generada

- Tres filas en «Por triar» de `debt.md`: `agenda --semana`, el test dependiente del orden y «sin reserva» sin test.

## 5. Aprendizajes

- Ninguno que vaya a un documento vivo aparte de la capacidad `bookings`.

Retro: sin señales
