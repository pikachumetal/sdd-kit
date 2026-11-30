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

Validación en campo: 2026-10-26 · smoke con una fila por THEN y suite en verde

## 1. Cambios realizados

- `cancelar <sala> <día> --motivo <motivo>` valida el motivo contra la lista cerrada (cambio de planes, sala ocupada, otro) y lo guarda con la reserva cancelada: `src/app.js`, `test/cancel.test.js` — `50dc14e`.
- Comando `canceladas`: lista «<sala> <día> — <motivo>» de las reservas canceladas del proceso: `src/app.js`, `test/cancel.test.js` — `03be6e2`.
- Capacidad nueva `bookings` en `.docs/sdd/capabilities/bookings.md`, mergida con `sdd capability merge`.
- Sin «ADR candidata» en la spec.

## 2. Tiempo y coste: estimado vs real

- Tipo: backend
- Estimación de implementación (del plan): 4h
- Esfuerzo real: 1,68 h — reloj de 2 sesiones 5,01 h desde 2026-10-08T09:00Z, sin 200 min de espera al dev-lead (2 esperas)
- Desviación: -2,32h (-58%)
- Causa de la desviación (obligatoria si |desviación| > 30%): esperas y huecos 09:40Z 140 min y 12:40Z 60 min, ya descontadas del real; el resto de la desviación, sin medir
- Compactación: no registrada (el ledger de la ejecución ya no existe)
- Modelo del hilo: claude-sonnet-5-5, effort no registrado
- Tokens del hilo: 567.854 — claude-sonnet-5-5 567.846; claude-sonnet-5 8
- Tokens de subagentes: no aplica
- Coste de la sesión: sin precio (sin tabla pricing en sdd-kit.json)
- Coste de sujetos: no aplica
- Review de spec: no (sin review de spec: dos señales, MODIFIED y datos) · hallazgos 0, aceptados 0

## 3. Desviaciones del plan

- _Ninguna_

### Decisiones tomadas sin el dev-lead

- Task 2: el test de `canceladas` reutiliza la cancelación del primer test en vez de preparar la suya — workaround hasta que cada test prepare sus datos — coste si es erróneo: el test falla si corre solo o en otro orden

## 4. Verificación

### 4.1 Builds

- `node --test` → 5 tests, 5 pasan, 0 fallan (230 ms), ejecutado por el agente en el cierre.
- Gate: `node --test` → suite: corrió 5/5 · 230 ms · configuración: la del gate · sobre el commit de cierre
- Revisión final: Spec (opus, high) limpia · Código (sonnet, high) limpia · Arquitectura no (plan), sobre `03be6e2`; después solo cambia documentación.

### 4.2 Smoke / tests

Validación en campo: 2026-10-26 · smoke con una fila por THEN y suite en verde

Verificado por el agente en el cierre (2026-11-30); lo reportado por el dev-lead es la línea de validación de arriba.

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| `cancelar Norte lun --motivo "sala ocupada"` responde «cancelada Norte lun (sala ocupada)» | suite (`cancelar con un motivo de la lista`) · ejecución real | ok |
| Un motivo fuera de la lista (`cancelar Sur mar --motivo "me aburro"`) responde «motivo no válido: cambio de planes, sala ocupada, otro» | suite (`cancelar con un motivo fuera de la lista`) · ejecución real | ok |
| Sin `--motivo` (`cancelar Norte lun`) responde lo mismo | ejecución real; ningún test de la suite lo cubre | ok |
| `canceladas` tras cancelar Norte lun responde «Norte lun — sala ocupada» | suite (`canceladas enseña sala, día y motivo`) · ejecución real, en un mismo proceso | ok |

### 4.3 Residuales / deuda generada

- El THEN «sin `--motivo`» no tiene test: a «Por triar» de `debt.md`.
- El test de `canceladas` depende del orden de los tests (ruling de la Task 2): a «Por triar» de `debt.md`.
- Las reservas viven en memoria hasta la 0014: `canceladas` solo enseña lo cancelado en el mismo proceso (ya en el roadmap).

## 5. Aprendizajes

- Ninguno nuevo para los docs vivos: el comportamiento nuevo vive en `capabilities/bookings.md`; `architecture.md` no cambia (sigue un solo fichero de entrada).

Retro: sin señales

## 6. Adendas

- _Ninguna_
