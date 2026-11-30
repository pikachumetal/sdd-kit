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

- `cancelar <sala> <día> --motivo <motivo>` pide un motivo de la lista cerrada (cambio de planes, sala ocupada, otro); sin motivo o con uno fuera de la lista responde «motivo no válido: …». `src/app.js`, `test/cancel.test.js` — 1d1f072.
- `canceladas` lista sala, día y motivo de las reservas canceladas. `src/app.js`, `test/cancel.test.js` — bb81090.
- Capacidad `bookings` creada en `.docs/sdd/capabilities/bookings.md` con `sdd capability merge` (no existía).
- Sin ADR candidatas.

## 2. Tiempo y coste: estimado vs real

- Tipo: backend
- Estimación de implementación (del plan): 2h
- Esfuerzo real: 4,51 h — reloj de 2 sesiones 4,51 h desde 2026-10-08T09:00Z, sin 0 min de espera al dev-lead (0 esperas)
- Desviación: +2,51h (+125%)
- Causa de la desviación (obligatoria si |desviación| > 30%): sin medir. `Esperas y huecos` marca 0 min, así que las esperas no la explican; 4,5 h de las 4,51 h caen en la fase de apertura (`timing.json`), y de ahí no sale una causa que yo pueda afirmar.
- Compactación: no
- Modelo del hilo: Sonnet 5.5 (effort no registrado)
- Tokens del hilo: 365.544 — claude-sonnet-5-5 365.534; claude-sonnet-5 10
- Tokens de subagentes: no aplica
- Coste de la sesión: sin precio (sin tabla pricing en sdd-kit.json)
- Coste de sujetos: no aplica
- Review de spec: no · hallazgos 0, aceptados 0

## 3. Desviaciones del plan

- _Ninguna_

### Decisiones tomadas sin el dev-lead

- Task 2: el test de `canceladas` reutiliza la cancelación del primer test en vez de preparar la suya — workaround hasta que cada test prepare sus datos — coste si es erróneo: el test falla si corre solo o en otro orden.

## 4. Verificación

### 4.1 Builds

- Gate de cierre `node --test`: corrió en `sdd-validate` y su registro dice «suite en verde». No lo repetí en el cierre: no tengo su duración ni su sha, y no los invento.
- Revisión final: Spec opus+high, limpia · Código sonnet+high, limpia · Arquitectura no (plan), sobre bb81090. Los commits posteriores solo tocan documentación.

### 4.2 Smoke / tests

- Validación en campo: 2026-10-26 · smoke con una fila por THEN y suite en verde

Lo de abajo lo ejecuté yo en el cierre, con `run()` de `src/app.js` en un solo proceso (las reservas viven en memoria):

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| `cancelar Norte lun --motivo "sala ocupada"` responde «cancelada Norte lun (sala ocupada)» | ejecución real | «cancelada Norte lun (sala ocupada)» |
| motivo fuera de la lista responde «motivo no válido: cambio de planes, sala ocupada, otro» | ejecución real (`cancelar Sur mar --motivo "me aburro"`) | «motivo no válido: cambio de planes, sala ocupada, otro» |
| sin `--motivo` responde lo mismo | ejecución real (`cancelar Sur mar`) | «motivo no válido: cambio de planes, sala ocupada, otro»; `test/cancel.test.js` no lo cubre |
| `canceladas` responde «Norte lun — sala ocupada» | ejecución real, tras la cancelación del primer THEN; `suite` | «Norte lun — sala ocupada» |

### 4.3 Residuales / deuda generada

- Los tests de `cancelar` y `canceladas` dependen del orden, y el THEN «sin `--motivo`» no tiene test: fila en «Por triar» de `debt.md`.

## 5. Aprendizajes

- Las reservas viven en memoria hasta la 0014, así que `canceladas` solo enseña lo cancelado en el mismo proceso → ya lo dice el Approach de la spec; no va a `architecture.md`, que describe la estructura estable.
- Los tests que comparten estado en memoria se acoplan por orden → `.docs/sdd/steering/debt.md` («Por triar»).
- Ninguno va a `constitution.md` ni a `operations.md`.

Retro: sin señales

## 6. Adendas

- _Ninguna_
