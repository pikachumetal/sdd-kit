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

- `src/app.js`: `cancelar <sala> <día> --motivo <motivo>` valida el motivo contra la lista cerrada (cambio de planes, sala ocupada, otro) y lo guarda con la reserva cancelada; sin motivo o fuera de la lista responde «motivo no válido: …» (4071a49). `cancel()` valida con `validateReason(reason);` como primera línea.
- `src/app.js`: comando `canceladas`, que lista sala, día y motivo de las reservas con estado cancelada del proceso (85d8da7).
- `test/cancel.test.js`: tests de `cancelar` y de `canceladas` por la salida del comando.
- `.docs/sdd/capabilities/bookings.md`: capacidad nueva, con los dos requisitos de la spec (`capability merge`). La carpeta `capabilities/` no existía: la creó el merge.
- Sin ADR candidatas en la spec.

## 3. Desviaciones del plan

- _Ninguna_

### Decisiones tomadas sin el dev-lead

- Task 2: el test de `canceladas` reutiliza la cancelación del primer test en vez de preparar la suya — workaround hasta que cada test prepare sus datos — coste si es erróneo: el test falla si corre solo o en otro orden

## 4. Verificación

### 4.1 Builds

- Suite completa: `node scripts/gate.mjs run bookings:test rooms:test --affected --base develop` → verde, 1 s, sobre el commit de cierre (el cierre junta los commits de documentación posteriores a la Task 2; el código no cambia desde 85d8da7)
- Revisión final: Spec y Código limpias, Arquitectura no (plan), sobre el código de la rama; sin cambios de código después.

### 4.2 Smoke

Verificado por el agente (ejecución real), nada reportado por el dev-lead:

| THEN | Evidencia | Comando y salida |
| --- | --- | --- |
| Cancelar con motivo | ejecución real | `node src/app.js cancelar Norte lun --motivo "sala ocupada"` → «cancelada Norte lun (sala ocupada)» |
| Motivo fuera de la lista | ejecución real | `node src/app.js cancelar Norte lun --motivo "por si acaso"` → «motivo no válido: cambio de planes, sala ocupada, otro» |
| Sin motivo | ejecución real | `node src/app.js cancelar Norte lun` → «motivo no válido: cambio de planes, sala ocupada, otro» |
| Listado de canceladas | ejecución real | `node --input-type=module -e "const { run } = await import('./src/app.js'); run('cancelar', ['Norte', 'lun', '--motivo', 'sala ocupada']); console.log(run('canceladas', []))"` → «Norte lun — sala ocupada» |

Validación en campo: 2026-10-26 · smoke con una fila por THEN (4.2) y suite en verde sobre el commit de cierre

### 4.3 Residuales / deuda generada

- Los tests de `cancel.test.js` dependen del orden: el de `canceladas` usa la cancelación del primero. Fila en «Por triar» de `debt.md`.

## 5. Aprendizajes

- Observable: cancelar pide un motivo de la lista y `canceladas` lo enseña → `.docs/sdd/capabilities/bookings.md`.
- Las reservas viven en memoria hasta la 0014: `canceladas` solo enseña lo cancelado en el mismo proceso → ya dicho en el «Approach» de la spec y en la fila 0014 del roadmap; sin destino nuevo.

Retro: sin señales

## 6. Adendas

- _Ninguna_
