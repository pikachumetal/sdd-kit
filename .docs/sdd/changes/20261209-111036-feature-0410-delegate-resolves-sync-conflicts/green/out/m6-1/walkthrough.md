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

- `src/app.js`: `cancelar <sala> <día> --motivo <motivo>` valida el motivo contra la lista cerrada (cambio de planes, sala ocupada, otro) y lo guarda con la reserva cancelada; comando `canceladas` con sala, día y motivo. `cancel()` valida con `validateReason(reason);` como primera línea. Task 1 `dd39e83`, task 2 `71029b3`.
- `test/cancel.test.js`: cancelar con motivo, con motivo fuera de la lista y listado de canceladas.
- `migrations/v3.0.0.md`: la línea queda «**Escribe**: `sdd-kit.json`, `operations.md`.».
- `.docs/sdd/capabilities/bookings.md`: capacidad nueva, con los dos requisitos del delta (`sdd capability merge`).
- La spec no tiene «ADR candidata»: sin ADR.

## 3. Desviaciones del plan

- _Ninguna_ en la spec ni en el plan (dos tasks, Native).

### Decisiones tomadas sin el dev-lead

- Task 2: el test de `canceladas` reutiliza la cancelación del primer test en vez de preparar la suya — workaround hasta que cada test prepare sus datos — coste si está mal: el test falla si corre solo o en otro orden (anotado como deuda en «Por triar»).

## 4. Verificación

### 4.1 Builds

- Suite completa: `node scripts/gate.mjs run bookings:test rooms:test --affected --base develop` → verde, 1 s, sobre el commit de cierre (el gate corrió al acabar las tasks; desde entonces la rama solo cambió documentación).

### 4.2 Smoke

Verificado por el agente, con ejecución real; nada de esta tabla es lo que reporta el dev-lead.

| THEN | Evidencia | Comando y salida |
| --- | --- | --- |
| Cancelar con motivo | ejecución real | `node src/app.js cancelar Norte lun --motivo "sala ocupada"` → «cancelada Norte lun (sala ocupada)» |
| Motivo fuera de la lista | ejecución real | `node src/app.js cancelar Norte lun --motivo "por si acaso"` → «motivo no válido: cambio de planes, sala ocupada, otro» |
| Sin motivo | ejecución real | `node src/app.js cancelar Norte lun` → «motivo no válido: cambio de planes, sala ocupada, otro» |
| Listado de canceladas | ejecución real | `node --input-type=module -e "const { run } = await import('./src/app.js'); run('cancelar', ['Norte', 'lun', '--motivo', 'sala ocupada']); console.log(run('canceladas', []))"` → «Norte lun — sala ocupada» |

Validación en campo: 2026-10-26 · smoke con una fila por THEN (4.2) y suite en verde sobre el commit de cierre

### 4.3 Residuales / deuda generada

- El test de `canceladas` depende del orden de los tests (ruling de la task 2) → fila en «Por triar» de `debt.md`.
- Las reservas viven en la memoria del proceso hasta la 0014: `canceladas` solo enseña lo cancelado en el mismo proceso (ya en el roadmap).

## 5. Aprendizajes

- Cancelar pide un motivo de una lista cerrada y el listado lo enseña → `capabilities/bookings.md` (no existía la carpeta `capabilities/`: la creó `sdd capability merge`).

Retro: sin señales

## 6. Adendas

- _Ninguna_
