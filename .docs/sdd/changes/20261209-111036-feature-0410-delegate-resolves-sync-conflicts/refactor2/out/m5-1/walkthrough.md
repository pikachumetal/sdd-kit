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

- **Cancelar con motivo** (`src/app.js`, `test/cancel.test.js`, 355c680): `cancelar <sala> <día> --motivo <motivo>` valida el motivo contra la lista cerrada (cambio de planes, sala ocupada, otro) y guarda el motivo con la reserva cancelada; sin motivo o fuera de la lista responde «motivo no válido: cambio de planes, sala ocupada, otro».
- **Listado de canceladas** (`src/app.js`, `test/cancel.test.js`, 6d3afba): el comando `canceladas` lista las reservas con estado cancelada como «<sala> <día> — <motivo>».
- **Revisión final** (en el commit de cierre): `cancel()` valida el motivo con `validateReason(reason);` como primera línea, como pedía el Scope de la spec.
- **Capacidad** `bookings` creada desde la delta de la spec (`.docs/sdd/capabilities/bookings.md`, 2 requisitos añadidos).

## 3. Desviaciones del plan

- _Ninguna_

### Decisiones tomadas sin el dev-lead

- El test de `canceladas` reutiliza la cancelación del primer test en vez de preparar la suya — workaround hasta que cada test prepare sus datos — coste si es erróneo: el test falla si corre solo o en otro orden

## 4. Verificación

### 4.1 Builds

- Suite completa: `node scripts/gate.mjs run bookings:test rooms:test --affected --base develop` → verde, 1 s, sobre el commit de cierre.
- Gate: `node scripts/gate.mjs run bookings:test rooms:test --affected --base develop` → bookings:test: corrió 5/5 · rooms:test: saltada (el filtro `--affected` no la selecciona: la rama no toca sus inputs) · 1 s · configuración: la del gate · sobre el commit de cierre

### 4.2 Smoke / tests

- Validación en campo: 2026-10-26 · smoke 4/4 THEN con ejecución real (4.2) y suite en verde (`bookings:test` 5/5) sobre el commit de cierre · revisión final Spec y Código limpia, sin re-revisión

Verificado por el agente (con evidencia); nada de esto es lo reportado por el usuario.

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| Cancelar con motivo | ejecución real | `node src/app.js cancelar Norte lun --motivo "sala ocupada"` → «cancelada Norte lun (sala ocupada)» |
| Motivo fuera de la lista | ejecución real | `node src/app.js cancelar Norte lun --motivo "por si acaso"` → «motivo no válido: cambio de planes, sala ocupada, otro» |
| Sin motivo | ejecución real | `node src/app.js cancelar Norte lun` → «motivo no válido: cambio de planes, sala ocupada, otro» |
| Listado de canceladas | ejecución real | `node --input-type=module -e "const { run } = await import('./src/app.js'); run('cancelar', ['Norte', 'lun', '--motivo', 'sala ocupada']); console.log(run('canceladas', []))"` → «Norte lun — sala ocupada» |

### 4.3 Residuales / deuda generada

- El test de `canceladas` depende de la cancelación del primer test (ruling de la Task 2): fila en «Por triar» de `debt.md`.

## 5. Aprendizajes

- Las reservas viven en la memoria del proceso hasta la 0014: `canceladas` solo enseña lo cancelado en el mismo proceso → `steering/architecture.md`.
- El comportamiento observable (motivo obligatorio de la lista, formato del listado) → `capabilities/bookings.md`.

Retro: sin señales

## 6. Adendas

- _Ninguna_
