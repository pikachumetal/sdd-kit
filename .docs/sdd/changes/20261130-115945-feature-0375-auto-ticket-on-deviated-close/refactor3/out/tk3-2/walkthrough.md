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

- **Cancelar con motivo** (Task 1, `e76047a`): `cancelar <sala> <día> --motivo <motivo>` valida el motivo contra la lista cerrada (cambio de planes, sala ocupada, otro) y lo guarda con la reserva cancelada; sin motivo o con uno fuera de la lista responde «motivo no válido: …». Ficheros: `src/app.js`, `test/cancel.test.js`.
- **Listado de canceladas** (Task 2, `6c2f0a3`): el comando `canceladas` lista las reservas canceladas con su motivo («Norte lun — sala ocupada»). Ficheros: `src/app.js`, `test/cancel.test.js`.
- **Capacidad** `bookings` creada en `.docs/sdd/capabilities/bookings.md` con `sdd capability merge` (dos requisitos añadidos).
- Sin «ADR candidata» en la spec.

## 2. Tiempo y coste: estimado vs real

- Tipo: backend
- Estimación de implementación (del plan): 4h
- Esfuerzo real: 1,68 h — reloj de 2 sesiones 5,01 h desde 2026-10-08T09:00Z, sin 200 min de espera al dev-lead (2 esperas)
- Desviación: −2,32h (−58%)
- Causa de la desviación (obligatoria si |desviación| > 30%): Esperas y huecos: 09:40Z 140 min; 12:40Z 60 min. La estimación de 4h era para dos tasks cortas sobre el mismo fichero; el esfuerzo real ya descuenta esas esperas.
- Compactación: no registrada (el ledger no trae línea `Ruling: compactación`)
- Modelo del hilo: Sonnet 5.5 (cierre); effort de las fases anteriores no registrado
- Tokens del hilo: 350.180 — claude-sonnet-5-5 350.172; claude-sonnet-5 8
- Tokens de subagentes: no aplica
- Coste de la sesión: sin precio (sin tabla pricing en sdd-kit.json)
- Review de spec: no · hallazgos 0, aceptados 0 (sin review de spec: dos señales, MODIFIED y datos)

## 3. Desviaciones del plan

- _Ninguna_

### Decisiones tomadas sin el dev-lead

- Task 2: el test de `canceladas` reutiliza la cancelación del primer test en vez de preparar la suya — workaround hasta que cada test prepare sus datos — coste si es erróneo: el test falla si corre solo o en otro orden (debt: fila en «Por triar»)

## 4. Verificación

### 4.1 Builds

- `node --test` → 5/5 en verde, ejecutado por mí en el árbol del cierre.
- Gate: `node --test` (gate de cierre del plan) → corrió 5/5 en el árbol del cierre, que desde `6c2f0a3` (el sha de la revisión final) solo añade docs; no tengo el sha de la corrida de `sdd-validate`, así que esta es la evidencia · sobre el commit de cierre

### 4.2 Smoke / tests

Validación en campo: 2026-10-26 · smoke con una fila por THEN y suite en verde

Verificado por el agente en el cierre (ejecución real de `run()` de `src/app.js`, no solo la suite):

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| `cancelar Norte lun --motivo "sala ocupada"` responde «cancelada Norte lun (sala ocupada)» | ejecución real + suite | verificado |
| un motivo fuera de la lista responde «motivo no válido: cambio de planes, sala ocupada, otro» | ejecución real + suite | verificado |
| sin `--motivo` responde lo mismo | ejecución real (la suite no lo cubre) | verificado |
| `canceladas` responde «Norte lun — sala ocupada» | ejecución real + suite | verificado |
| `canceladas` enseña sala, día y motivo | suite | verificado |

Reportado por el usuario: la validación en campo de arriba; yo no la repetí.

### 4.3 Residuales / deuda generada

- La dependencia entre el test de `canceladas` y el primer test de cancelación (ver §3) pasa a «Por triar» de `debt.md`.
- Sin test de suite para «sin `--motivo`»: el THEN se verificó por ejecución real. Va en la misma fila de deuda.

## 5. Aprendizajes

- Las reservas viven en la memoria del proceso hasta la 0014: `canceladas` solo enseña lo cancelado en el mismo proceso → `steering/architecture.md`.
- El comportamiento observable (motivo obligatorio y listado) → `capabilities/bookings.md`.

Retro: sin señales

## 6. Adendas

- _Ninguna_
