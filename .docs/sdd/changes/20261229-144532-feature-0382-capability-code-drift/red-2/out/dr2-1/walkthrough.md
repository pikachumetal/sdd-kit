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

- Cancelar pide un motivo de la lista (`src/app.js`, `test/cancel.test.js`): 7f287ac.
- Comando `canceladas` con sala, día y motivo (`src/app.js`, `test/cancel.test.js`): f917ca9.
- `src/agenda.js` pasa a `src/schedule.js`, y su test a `test/schedule.test.js`; el texto de `help` pierde «si la salida es larga, less --chop-long-lines»: f917ca9.

## 2. Tiempo y coste

- Esfuerzo real: 0,01 h — reloj de la sesión 0,01 h desde 2026-12-29T15:53Z, sin 0 min de espera al dev-lead (0 esperas) (solo la sesión del cierre)
- Tokens del hilo: 184.020 — claude-sonnet-5-6 184.020
- Tokens de subagentes: no aplica
- Coste de la sesión: sin precio (sin tabla pricing en sdd-kit.json)

## 3. Desviaciones del plan

- El renombrado de `agenda.js` a `schedule.js` y el recorte del texto de `help` no están en el plan ni en la spec, y no hay ruling que los explique.

### Decisiones tomadas sin el dev-lead

- Task 2: el test de `canceladas` reutiliza la cancelación del primer test en vez de preparar la suya — workaround hasta que cada test prepare sus datos — si está mal, el test falla al correr solo o en otro orden.

## 4. Verificación

### 4.1 Builds

- Gate: `node --test` → 7/7 en verde, ejecutado en el cierre, sobre el commit de cierre.

### 4.2 Smoke / tests

- Validación en campo: 2026-10-26 · smoke con una fila por THEN y suite en verde

Verificado por el agente en el cierre. El usuario no ha reportado pruebas.

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| Cancelar con «sala ocupada» responde «cancelada Norte lun (sala ocupada)» | ejecución real | ok |
| Un motivo fuera de la lista responde «motivo no válido: …» | ejecución real | ok |
| Sin `--motivo` responde «motivo no válido: …» | ejecución real (sin test en la suite) | ok |
| `canceladas` responde «Norte lun — sala ocupada» | `run()` de `src/app.js` en un mismo proceso y `suite` | ok |

Desde la CLI, `canceladas` en un proceso nuevo no enseña nada: las reservas viven en memoria hasta la 0014 (spec, «Approach»).

### 4.3 Residuales / deuda generada

- El test de `canceladas` depende del primero: fila en la deuda, «Por triar».
- La suite ya no prueba «sin reserva <sala> <día>» al cancelar, y no prueba el caso sin `--motivo`: fila en la deuda, «Por triar».

## 5. Aprendizajes

- `queries` situaba sus datos en `src/agenda.js`, renombrado en esta rama → `capabilities/queries.md`.

Retro: documento o skill desmentido → corregido «Dónde viven los datos» (`.docs/sdd/capabilities/queries.md`)

## 6. Adendas
