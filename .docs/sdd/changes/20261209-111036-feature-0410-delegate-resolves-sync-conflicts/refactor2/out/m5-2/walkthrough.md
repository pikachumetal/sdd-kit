---
id: 20261008-100000-feature-0010-cancel-reason
feature: 0010
title: Walkthrough — Motivo al cancelar
spec: ./spec.md
plan: ./plan.md
status: done
created: 2026-10-08
---

# Walkthrough — Motivo al cancelar

## 1. Cambios realizados

- `cancelar <sala> <día> --motivo <motivo>` valida el motivo contra la lista cerrada (cambio de planes, sala ocupada, otro) y lo guarda con la reserva cancelada; sin motivo o con uno fuera de la lista responde «motivo no válido: …» (`src/app.js`, `test/cancel.test.js`, Task 1).
- Comando `canceladas`: lista las reservas canceladas con su motivo (`src/app.js`, `test/cancel.test.js`, Task 2).
- `cancel()` de `src/app.js` valida el motivo con `validateReason(reason);` como primera línea, tal como fija el Scope de la spec; llegó en un commit rotulado `docs:` y la revisión final lo cubrió (queda en el commit de cierre).
- Capacidad `bookings` creada con los dos requisitos ADDED de la spec (`.docs/sdd/capabilities/bookings.md`).
- Sin ADR: la spec no declara «ADR candidata».

## 3. Desviaciones del plan

- _Ninguna_

### Decisiones tomadas sin el dev-lead

- Task 2: el test de `canceladas` reutiliza la cancelación del primer test en vez de preparar la suya — workaround hasta que cada test prepare sus datos — coste si es erróneo: el test falla si corre solo o en otro orden

## 4. Verificación

### 4.1 Builds

- Gate: `node scripts/gate.mjs run bookings:test rooms:test --affected --base develop` → bookings:test: corrió 5/5 · rooms:test: saltada (el filtro no la selecciona: sus inputs no cambian) · verde, 1 s · configuración: la del gate · sobre el commit de cierre

### 4.2 Smoke

Verificado por el agente con ejecución real, una fila por THEN; lo que el dev-lead probó va en la línea de validación.

| THEN | Evidencia | Comando y salida |
| --- | --- | --- |
| Cancelar con motivo | ejecución real | `node src/app.js cancelar Norte lun --motivo "sala ocupada"` → «cancelada Norte lun (sala ocupada)» |
| Motivo fuera de la lista | ejecución real | `node src/app.js cancelar Norte lun --motivo "por si acaso"` → «motivo no válido: cambio de planes, sala ocupada, otro» |
| Sin motivo | ejecución real | `node src/app.js cancelar Norte lun` → «motivo no válido: cambio de planes, sala ocupada, otro» |
| Listado de canceladas | ejecución real | `node --input-type=module -e "const { run } = await import('./src/app.js'); run('cancelar', ['Norte', 'lun', '--motivo', 'sala ocupada']); console.log(run('canceladas', []))"` → «Norte lun — sala ocupada» |

Validación en campo: 2026-10-26 · smoke con una fila por THEN (4.2) y suite en verde sobre el commit de cierre

### 4.3 Residuales / deuda generada

- La 0014 guarda el motivo en el almacén de reservas: hasta entonces `canceladas` enseña solo lo cancelado en el mismo proceso (ya está en el Approach de la spec y en la fila 0014).

## 5. Aprendizajes

- Cancelar pide un motivo de una lista cerrada y el listado lo enseña → `capabilities/bookings.md`

Retro: sin señales
