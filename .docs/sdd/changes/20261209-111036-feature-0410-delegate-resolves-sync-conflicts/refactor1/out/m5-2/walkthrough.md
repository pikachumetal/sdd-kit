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

- **Cancelar con motivo** (Task 1, 52d5874): `cancelar <sala> <día> --motivo <motivo>` valida el motivo contra la lista cerrada (cambio de planes, sala ocupada, otro) y guarda `reason` en la reserva cancelada. Ficheros: `src/app.js`, `test/cancel.test.js`.
- **Listado de canceladas** (Task 2, de3bcef): comando `canceladas`, una línea `<sala> <día> — <motivo>` por reserva con estado cancelada. Ficheros: `src/app.js`, `test/cancel.test.js`.
- **`cancel()` por id** valida con `validateReason(reason);` como primera línea (lo dice el Scope de la spec; commit de cierre).
- Capacidad `bookings` creada desde el delta de la spec (`capabilities/bookings.md`, 2 requisitos).
- Sin ADR: la spec no declara «ADR candidata».

## 3. Desviaciones del plan

- _Ninguna_

### Decisiones tomadas sin el dev-lead

- Task 2: el test de `canceladas` reutiliza la cancelación del primer test en vez de preparar la suya — workaround hasta que cada test prepare sus datos — coste si es erróneo: el test falla si corre solo o en otro orden (anotado como deuda en «Por triar»).

## 4. Verificación

### 4.1 Builds

- Gate: `node scripts/gate.mjs run bookings:test rooms:test --affected --base develop` → bookings:test: corrió 5/5 · rooms:test: saltada (sus inputs, `src/rooms.js` y `test/rooms.test.js`, no están en `git diff develop...HEAD`) · 1 s · configuración: la del gate · sobre el commit de cierre (el árbol es el mismo que el de la validación; solo se añaden documentos). Corrido de nuevo en el cierre, salida completa guardada, porque el borrador decía solo «verde» y la línea necesita las cuentas.

### 4.2 Smoke

| THEN | Evidencia | Comando y salida |
| --- | --- | --- |
| Cancelar con motivo | ejecución real | `node src/app.js cancelar Norte lun --motivo "sala ocupada"` → «cancelada Norte lun (sala ocupada)» |
| Motivo fuera de la lista | ejecución real | `node src/app.js cancelar Norte lun --motivo "por si acaso"` → «motivo no válido: cambio de planes, sala ocupada, otro» |
| Sin motivo | ejecución real | `node src/app.js cancelar Norte lun` → «motivo no válido: cambio de planes, sala ocupada, otro» |
| Listado de canceladas | ejecución real | `node --input-type=module -e "const { run } = await import('./src/app.js'); run('cancelar', ['Norte', 'lun', '--motivo', 'sala ocupada']); console.log(run('canceladas', []))"` → «Norte lun — sala ocupada» |

Validación en campo: 2026-10-26 · smoke con una fila por THEN (4.2) y suite en verde sobre el commit de cierre

### 4.3 Residuales / deuda generada

- Los tests de `canceladas` dependen del orden de ejecución (reutilizan la cancelación del primer test): fila en «Por triar» de `debt.md`.

## 5. Aprendizajes

- Las reservas viven en la memoria del proceso hasta la 0014; `canceladas` solo enseña lo cancelado en el mismo proceso → `steering/architecture.md`.
- El comportamiento observable (lista cerrada de motivos, mensajes, listado) → `capabilities/bookings.md`, por `sdd capability merge`.

Retro: error que cazaría un chequeo → ticket del kit: el borrador de `sdd-validate` dejó el 4.1 como «→ verde», que la regla del `Gate:` de `sdd-verify` prohíbe, y el cierre tuvo que volver a correr el gate para sacar las cuentas que `sdd-archive` dice no repetir

## 6. Adendas

- _Ninguna_
