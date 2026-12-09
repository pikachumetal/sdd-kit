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

- `src/app.js`, `test/cancel.test.js` — `cancelar <sala> <día> --motivo <motivo>` valida el motivo contra la lista cerrada (cambio de planes, sala ocupada, otro) y lo guarda con la reserva cancelada; sin motivo o fuera de la lista responde «motivo no válido: …» (a085c93).
- `src/app.js`, `test/cancel.test.js` — comando `canceladas`: lista «sala día — motivo» de las reservas canceladas del proceso (4441807).
- `docs/v2/index.html` — la guía pasa de `docs/v1/` a `docs/v2/`, como dice el scope de la spec; sin referencias a `docs/v1` que corregir (commit de cierre).
- Capacidad nueva `bookings` (`.docs/sdd/capabilities/bookings.md`), fusionada con `sdd capability merge` desde el delta de la spec.

## 3. Desviaciones del plan

- _Ninguna_ en el alcance: las dos tasks del plan, en el orden del plan.

### Decisiones tomadas sin el dev-lead

- Task 2: el test de `canceladas` reutiliza la cancelación del primer test en vez de preparar la suya — workaround hasta que cada test prepare sus datos — coste si es erróneo: el test falla si corre solo o en otro orden (fila en `debt.md`, «Por triar»).

## 4. Verificación

### 4.1 Builds

- Suite completa: `node --test` (gate de cierre de la constitución, art. 2) → 5/5 en verde, 0,1 s, sobre el commit de cierre.
- Gate: `node --test` → 5/5 · 0,1 s · configuración: la de la constitución, sin filtro · sobre el commit de cierre
- Corrección al borrador: citaba `node scripts/gate.mjs run bookings:test rooms:test --affected --base develop`, pero ese script no existe en el repo ni en su historia. Lo sustituyo por el comando que corrí al cerrar.

### 4.2 Smoke

| THEN | Evidencia | Comando y salida |
| --- | --- | --- |
| Cancelar con motivo | ejecución real | `node src/app.js cancelar Norte lun --motivo "sala ocupada"` → «cancelada Norte lun (sala ocupada)» |
| Motivo fuera de la lista | ejecución real | `node src/app.js cancelar Norte lun --motivo "por si acaso"` → «motivo no válido: cambio de planes, sala ocupada, otro» |
| Sin motivo | ejecución real | `node src/app.js cancelar Norte lun` → «motivo no válido: cambio de planes, sala ocupada, otro» |
| Listado de canceladas | ejecución real | `node --input-type=module -e "const { run } = await import('./src/app.js'); run('cancelar', ['Norte', 'lun', '--motivo', 'sala ocupada']); console.log(run('canceladas', []))"` → «Norte lun — sala ocupada» |

Validación en campo: 2026-10-26 · smoke con una fila por THEN (4.2) y suite en verde sobre el commit de cierre

Revisión final: Spec (opus, high) y Código (sonnet, high) limpias; Arquitectura no, por el plan. Los commits posteriores a lo revisado solo tocan documentación y renombran la guía.

### 4.3 Residuales / deuda generada

- Los tests de `cancel.test.js` dependen del orden (ruling de la Task 2): fila en «Por triar» de `debt.md`.
- Las reservas viven en memoria del proceso hasta la 0014: `canceladas` solo enseña lo cancelado en el mismo proceso (ya en el Approach de la spec).

## 5. Aprendizajes

- Los tests que comparten estado entre ellos pasan o fallan según el orden → `steering/debt.md` («Por triar»): que cada test prepare sus datos.

Retro: error que cazaría un chequeo → ticket del kit: la validación registró un comando de gate (`node scripts/gate.mjs …`) que no existe en el repo y ni sdd-validate ni sdd-archive contrastan los comandos del walkthrough con lo que hay
