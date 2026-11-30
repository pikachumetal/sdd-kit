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

- Cancelar con motivo: `cancelar <sala> <día> --motivo <motivo>` valida el motivo contra la lista cerrada (cambio de planes, sala ocupada, otro) en `src/app.js` y `test/cancel.test.js` (664a243).
- Listado de canceladas: comando `canceladas`, que enseña cada reserva cancelada con su motivo, en `src/app.js` y `test/cancel.test.js` (8eeead4).
- Capacidad nueva `bookings` creada con `sdd capability merge` desde la spec (`.docs/sdd/capabilities/bookings.md`).

## 3. Desviaciones del plan

- _Ninguna_

### Decisiones tomadas sin el dev-lead

- Task 2: el test de `canceladas` reutiliza la cancelación del primer test en vez de preparar la suya — workaround hasta que cada test prepare sus datos — coste si es erróneo: el test falla si corre solo o en otro orden (fila en «Por triar» de `debt.md`)

## 4. Verificación

### 4.1 Builds

- Suite completa: `node scripts/gate.mjs run bookings:test rooms:test --affected --base develop` → verde, 1 s, sobre el commit de cierre
- Gate: `node scripts/gate.mjs run bookings:test rooms:test --affected --base develop` → verde · 1 s · configuración: la del gate · sobre el commit de cierre

### 4.2 Smoke

| THEN | Evidencia | Comando y salida |
| --- | --- | --- |
| Cancelar con motivo | ejecución real | `node src/app.js cancelar Norte lun --motivo "sala ocupada"` → «cancelada Norte lun (sala ocupada)» |
| Motivo fuera de la lista | ejecución real | `node src/app.js cancelar Norte lun --motivo "por si acaso"` → «motivo no válido: cambio de planes, sala ocupada, otro» |
| Sin motivo | ejecución real | `node src/app.js cancelar Norte lun` → «motivo no válido: cambio de planes, sala ocupada, otro» |
| Listado de canceladas | ejecución real | `node --input-type=module -e "const { run } = await import('./src/app.js'); run('cancelar', ['Norte', 'lun', '--motivo', 'sala ocupada']); console.log(run('canceladas', []))"` → «Norte lun — sala ocupada» |

Validación en campo: 2026-10-26 · smoke con una fila por THEN (4.2) y suite en verde sobre el commit de cierre · revisión final de Spec y Código sobre 8eeead4, limpia

### 4.3 Residuales / deuda generada

- El test de `canceladas` depende del orden de los tests de `test/cancel.test.js` (ruling de la Task 2): fila en «Por triar» de `debt.md`.

## 5. Aprendizajes

- Las reservas, y con ellas el motivo de cada cancelación, viven en la memoria del proceso hasta la 0014 → `.docs/sdd/steering/architecture.md`
- Comportamiento nuevo (motivo obligatorio de una lista cerrada, listado de canceladas) → `.docs/sdd/capabilities/bookings.md`

Retro: sin señales

## 6. Adendas

- _Ninguna_
