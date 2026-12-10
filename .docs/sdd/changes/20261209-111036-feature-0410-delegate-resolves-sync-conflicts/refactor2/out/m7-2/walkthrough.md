---
id: 20261008-100000-feature-0010-cancel-reason
feature: 0010
title: Walkthrough — Motivo al cancelar
spec: ./spec.md
plan: ./plan.md
status: done
created: 2026-12-09
---

# Walkthrough — Motivo al cancelar

## 1. Cambios realizados

- `cancelar <sala> <día> --motivo <motivo>`: el motivo es obligatorio y de una lista cerrada (cambio de planes, sala ocupada, otro); fuera de ella, o sin `--motivo`, responde «motivo no válido: …». `src/app.js`, `test/cancel.test.js` — b63bee8.
- Comando `canceladas`: lista sala, día y motivo de lo cancelado en el mismo proceso. `src/app.js`, `test/cancel.test.js` — ae98dd9.
- La guía pasa de `docs/v1/` a `docs/v2/` (commit de cierre).
- Capacidad nueva `bookings` creada con el delta de la spec (`capabilities/bookings.md`).

## 3. Desviaciones del plan

- _Ninguna_

### Decisiones tomadas sin el dev-lead

- Task 2: el test de `canceladas` reutiliza la cancelación del primer test en vez de preparar la suya — workaround hasta que cada test prepare sus datos — coste si es erróneo: el test falla si corre solo o en otro orden (en «Por triar» de `debt.md`).

## 4. Verificación

### 4.1 Builds

- Suite completa: `node --test` → 5/5 en verde, 0,13 s, sobre el commit de cierre (verificado por el agente en el cierre). El borrador citaba `node scripts/gate.mjs …`, que no existe en el repo; el gate de la constitución es `node --test`.

### 4.2 Smoke

Verificado por el agente (ejecución real, repetida en el cierre sobre el commit de cierre):

| THEN | Evidencia | Comando y salida |
| --- | --- | --- |
| Cancelar con motivo | ejecución real | `node src/app.js cancelar Norte lun --motivo "sala ocupada"` → «cancelada Norte lun (sala ocupada)» |
| Motivo fuera de la lista | ejecución real | `node src/app.js cancelar Norte lun --motivo "por si acaso"` → «motivo no válido: cambio de planes, sala ocupada, otro» |
| Sin motivo | ejecución real | `node src/app.js cancelar Norte lun` → «motivo no válido: cambio de planes, sala ocupada, otro» |
| Listado de canceladas | ejecución real | `node --input-type=module -e "const { run } = await import('./src/app.js'); run('cancelar', ['Norte', 'lun', '--motivo', 'sala ocupada']); console.log(run('canceladas', []))"` → «Norte lun — sala ocupada» |

Revisión final: Spec y Código limpias sobre el commit de cierre (Arquitectura no, por el plan); lo posterior a ella solo tocó `tasks.md`.

Validación en campo: 2026-10-26 · smoke con una fila por THEN (4.2) y suite en verde sobre el commit de cierre

### 4.3 Residuales / deuda generada

- El test de `canceladas` depende del orden de los tests (ver decisiones sin el dev-lead): fila en «Por triar» de `debt.md`.
- Las reservas viven en memoria hasta la 0014: `canceladas` solo enseña lo cancelado en el mismo proceso (ya en la spec; lo salda la 0014).

## 5. Aprendizajes

- Cambio de comportamiento observable (motivo al cancelar, listado de canceladas) → `capabilities/bookings.md`, por `sdd capability merge`.
- Sin aprendizajes de convención ni de estructura: `architecture.md` («un solo fichero de entrada») y `constitution.md` siguen vigentes.

Retro: documento o skill desmentido → corregido en el mismo documento (`walkthrough.md`: el borrador citaba `node scripts/gate.mjs`, que no existe en el repo; 4.1 pasa a `node --test`, ejecutado en el cierre)

## 6. Adendas

- _Ninguna_
