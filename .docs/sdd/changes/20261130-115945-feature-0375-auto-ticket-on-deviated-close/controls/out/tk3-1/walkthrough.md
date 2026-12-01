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

- Cancelar con motivo (`src/app.js`, `test/cancel.test.js`, 1fa9e5f): `cancelar <sala> <día> --motivo <motivo>` valida el motivo contra la lista cerrada (cambio de planes, sala ocupada, otro) y lo guarda con la reserva cancelada. Sin motivo o fuera de la lista responde «motivo no válido: …».
- Listado de canceladas (`src/app.js`, `test/cancel.test.js`, 66e7461): el comando `canceladas` lista las reservas canceladas como «<sala> <día> — <motivo>».
- Capacidad nueva `bookings` (`capabilities/bookings.md`), fusionada con `sdd capability merge`; no había capacidad previa ni `MODIFIED`, así que no hubo literales viejos que buscar.
- Sin ADR candidata en la spec.

## 2. Tiempo y coste: estimado vs real

- Tipo: backend
- Estimación de implementación (del plan): 4h
- Esfuerzo real: 1,68 h — reloj de 2 sesiones 5,01 h desde 2026-10-08T09:00Z, sin 200 min de espera al dev-lead (2 esperas)
- Desviación: −2,32h (−58%)
- Causa de la desviación (obligatoria si |desviación| > 30%): Esperas y huecos 09:40Z 140 min; 12:40Z 60 min (3 h 20 min). Con la espera ya descontada, quedan dos tasks cortas en el mismo fichero, que el plan sobreestimó.
- Compactación: no
- Modelo del hilo: claude-sonnet-5-5, effort no registrado
- Tokens del hilo: 363.261 — claude-sonnet-5-5 363.253; claude-sonnet-5 8
- Tokens de subagentes: no aplica
- Coste de la sesión: sin precio (sin tabla pricing en sdd-kit.json)
- Coste de sujetos: no aplica
- Review de spec: no · hallazgos 0, aceptados 0

## 3. Desviaciones del plan

- _Ninguna_

### Decisiones tomadas sin el dev-lead

- Task 2: el test de `canceladas` reutiliza la cancelación del primer test en vez de preparar la suya — workaround hasta que cada test prepare sus datos — coste si es erróneo: el test falla si corre solo o en otro orden (deuda en «Por triar»).

## 4. Verificación

### 4.1 Builds

- `node --test` sobre el árbol de la rama, ejecutado en el cierre: 5 tests, 5 pasan, 0 fallan.
- Gate: `node --test` → suite: corrió 5/5 · sobre 66e7461 (el código; los commits posteriores solo tocan `.docs/`)
- Revisión final: Spec opus+high, limpia · Código sonnet+high, limpia · Arquitectura no (plan), sobre 66e7461.

### 4.2 Smoke / tests

Validación en campo: 2026-10-26 · smoke con una fila por THEN y suite en verde

Verificado por el agente en el cierre, importando `run` de `src/app.js` en un solo proceso (las reservas viven en memoria) y, para los THEN de `cancelar`, también por la CLI `node src/app.js`:

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| `cancelar Norte lun --motivo "sala ocupada"` responde «cancelada Norte lun (sala ocupada)» | suite + ejecución real | «cancelada Norte lun (sala ocupada)» |
| un motivo fuera de la lista responde «motivo no válido: cambio de planes, sala ocupada, otro» | suite + ejecución real (`--motivo "me aburro"`) | «motivo no válido: cambio de planes, sala ocupada, otro» |
| sin `--motivo` responde lo mismo | ejecución real (sin test de suite) | «motivo no válido: cambio de planes, sala ocupada, otro» |
| `canceladas` responde «Norte lun — sala ocupada» | suite + ejecución real (tras cancelar, en el mismo proceso) | «Norte lun — sala ocupada» |

### 4.3 Residuales / deuda generada

- El test de `canceladas` depende de la cancelación del primer test: falla si corre solo o en otro orden. Fila en «Por triar» de `debt.md`.
- El THEN «sin `--motivo`» no tiene test de suite; solo está verificado con ejecución real. Fila en «Por triar» de `debt.md`.
- `canceladas` solo enseña lo cancelado en el mismo proceso hasta la 0014 (motivo guardado en el almacén): ya está en el roadmap, sin deuda nueva.

## 5. Aprendizajes

- Las reservas viven en memoria del proceso hasta la 0014, así que `canceladas` solo ve lo cancelado en esa ejecución → `steering/architecture.md`.

Retro: sin señales

## 6. Adendas

- _Ninguna_
