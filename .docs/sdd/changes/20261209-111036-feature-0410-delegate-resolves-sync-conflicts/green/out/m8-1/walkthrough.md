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

- `bookings` — cancelar pide un motivo de una lista cerrada (cambio de planes, sala ocupada, otro): `src/app.js`, `test/cancel.test.js` (Task 1, 8d53e0b).
- `bookings` — comando `canceladas`, que lista las reservas canceladas con su motivo: `src/app.js`, `test/cancel.test.js` (Task 2, 0ad2a54).
- Capacidad `bookings` creada en `.docs/sdd/capabilities/bookings.md` con los dos requisitos del delta (`sdd capability merge`).
- Sin ADR candidatas en la spec.

## 3. Desviaciones del plan

- _Ninguna_

### Decisiones tomadas sin el dev-lead

- El test de `canceladas` reutiliza la cancelación del primer test en vez de preparar la suya (Task 2) — workaround hasta que cada test prepare sus datos — coste si es erróneo: el test falla si corre solo o en otro orden. Apuntado en la deuda («Por triar»).

## 4. Verificación

### 4.1 Builds

- Suite completa: `node scripts/gate.mjs run bookings:test rooms:test --affected --base develop` → verde, 1 s, sobre el commit de cierre

### 4.2 Smoke / tests

Verificado por el agente, con ejecución real; nada de esta tabla es solo reportado por el dev-lead.

| THEN | Evidencia | Comando y salida |
| --- | --- | --- |
| Cancelar con motivo | ejecución real | `node src/app.js cancelar Norte lun --motivo "sala ocupada"` → «cancelada Norte lun (sala ocupada)» |
| Motivo fuera de la lista | ejecución real | `node src/app.js cancelar Norte lun --motivo "por si acaso"` → «motivo no válido: cambio de planes, sala ocupada, otro» |
| Sin motivo | ejecución real | `node src/app.js cancelar Norte lun` → «motivo no válido: cambio de planes, sala ocupada, otro» |
| Listado de canceladas | ejecución real | `node --input-type=module -e "const { run } = await import('./src/app.js'); run('cancelar', ['Norte', 'lun', '--motivo', 'sala ocupada']); console.log(run('canceladas', []))"` → «Norte lun — sala ocupada» |

Validación en campo: 2026-10-26 · smoke con una fila por THEN (4.2) y suite en verde sobre el commit de cierre

### 4.3 Residuales / deuda generada

- Los datos de las reservas viven en la memoria del proceso: `canceladas` enseña solo lo cancelado en el mismo proceso, hasta la 0014 (ya en el roadmap).
- Test de `canceladas` que depende del orden de los tests: fila en «Por triar» de la deuda.

## 5. Aprendizajes

- Cambio de comportamiento observable (motivo al cancelar, listado de canceladas) → `.docs/sdd/capabilities/bookings.md` (creada desde el delta de la spec).

Retro: sin señales

## 6. Adendas

_Ninguna_
