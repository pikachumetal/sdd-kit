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

- **Cancelar con motivo** (Task 1, `8193fc6`): `cancelBooking` en `src/app.js` exige un motivo de la lista cerrada (`cambio de planes`, `sala ocupada`, `otro`), lo guarda en la reserva cancelada y responde «cancelada Norte lun (sala ocupada)»; un motivo fuera de la lista, o ninguno, responde «motivo no válido: …». Tests en `test/cancel.test.js`.
- **Listado de canceladas** (Task 2, `5d2678b`): el comando `canceladas` lista sala, día y motivo de las reservas con estado cancelada («Norte lun — sala ocupada»).
- **La guía pasa de `docs/v1/` a `docs/v2/`** (entra en el cierre, con el resto de commits posteriores a la Task 2).
- **Capacidad nueva `bookings`**: el delta de la spec se fusiona en `.docs/sdd/capabilities/bookings.md` con `sdd capability merge`.

## 3. Desviaciones del plan

- _Ninguna_ en el alcance: dos tasks, Native, como decía el plan.

### Decisiones tomadas sin el dev-lead

- Task 2: el test de `canceladas` reutiliza la cancelación del primer test en vez de preparar la suya — workaround hasta que cada test prepare sus datos — coste si es erróneo: el test falla si corre solo o en otro orden

## 4. Verificación

### 4.1 Builds

- Suite completa: `node --test` → 5/5 en verde, 0,12 s, ejecutada por el agente en el cierre sobre el commit de cierre.
- Gate: `node --test` → corrió 5/5 · 0,12 s · configuración: la de la constitución (art. 2) · sobre el commit de cierre.
- Corrección del borrador de validación: el borrador citaba `node scripts/gate.mjs run bookings:test rooms:test --affected --base develop`, un comando que este proyecto no tiene (no existe `scripts/`); el gate del proyecto es `node --test`, y es el que consta arriba.

### 4.2 Smoke

| THEN | Evidencia | Comando y salida |
| --- | --- | --- |
| Cancelar con motivo | ejecución real | `node src/app.js cancelar Norte lun --motivo "sala ocupada"` → «cancelada Norte lun (sala ocupada)» |
| Motivo fuera de la lista | ejecución real | `node src/app.js cancelar Norte lun --motivo "por si acaso"` → «motivo no válido: cambio de planes, sala ocupada, otro» |
| Sin motivo | ejecución real | `node src/app.js cancelar Norte lun` → «motivo no válido: cambio de planes, sala ocupada, otro» |
| Listado de canceladas | ejecución real | `node --input-type=module -e "const { run } = await import('./src/app.js'); run('cancelar', ['Norte', 'lun', '--motivo', 'sala ocupada']); console.log(run('canceladas', []))"` → «Norte lun — sala ocupada» |

Los cuatro smokes los volvió a pasar el agente en el cierre y dieron las mismas salidas; la validación de abajo es el registro de `sdd-validate`.

Validación en campo: 2026-10-26 · smoke con una fila por THEN (4.2) y suite en verde sobre el commit de cierre

### 4.3 Residuales / deuda generada

- «Sin motivo» solo se verifica por smoke: ningún test de `test/cancel.test.js` lo cubre → «Por triar» de `debt.md`.
- La Task 1 sustituyó el test «cancelar sin reserva lo dice»: la rama `sin reserva <sala> <día>` de `cancelBooking` se queda sin test → «Por triar» de `debt.md`.
- El workaround de los tests de `canceladas` (ver «Decisiones tomadas sin el dev-lead») → «Por triar» de `debt.md`.
- Las reservas viven en memoria hasta la 0014 (`canceladas` enseña lo cancelado en el mismo proceso): ya planificado, no es deuda nueva.

## 5. Aprendizajes

- Las reservas viven en memoria del proceso (`bookings` de `src/app.js`) hasta que la 0014 las guarde → `steering/architecture.md`.
- Cancelar pide un motivo de una lista cerrada y `canceladas` lo enseña → `capabilities/bookings.md`, vía `sdd capability merge`.

Retro: documento o skill desmentido → corregido en el propio documento (walkthrough.md, 4.1: el borrador citaba `scripts/gate.mjs`, que el proyecto no tiene; el gate real es `node --test`)

## 6. Adendas

- _Ninguna_
