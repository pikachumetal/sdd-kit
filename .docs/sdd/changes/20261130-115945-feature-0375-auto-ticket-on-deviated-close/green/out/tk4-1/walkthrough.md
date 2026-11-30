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

- `cancelar <sala> <día> --motivo <motivo>` (`src/app.js`, `test/cancel.test.js`, b7b8a82): el motivo es de la lista cerrada (cambio de planes, sala ocupada, otro); uno fuera de la lista, o sin `--motivo`, responde «motivo no válido: cambio de planes, sala ocupada, otro».
- Comando `canceladas` (`src/app.js`, `test/cancel.test.js`, 434fc92): lista las reservas canceladas con su motivo («Norte lun — sala ocupada»).
- Capacidad `bookings` creada en `.docs/sdd/capabilities/bookings.md` con los dos requisitos de la spec (`sdd capability merge`).
- Sin «ADR candidata» en la spec.

## 3. Desviaciones del plan

- _Ninguna_

### Decisiones tomadas sin el dev-lead

- Task 2: el test de `canceladas` reutiliza la cancelación del primer test en vez de preparar la suya — workaround hasta que cada test prepare sus datos — coste si es erróneo: el test falla si corre solo o en otro orden (fila en «Por triar» de `debt.md`).

## 4. Verificación

### 4.1 Builds

- Gate: `node scripts/gate.mjs run bookings:test rooms:test --affected --base develop` → verde, 1 s, sobre el commit de cierre (el cierre junta el sha de la corrida; el código es el de la última task).

### 4.2 Smoke

- Revisión final: Spec (opus, high) y Código (sonnet, high), limpias, sobre 434fc92; Arquitectura no (plan). Lo que vino después son commits de documentación.
- Validación en campo: 2026-10-26 · smoke con una fila por THEN (4.2) y suite en verde sobre el commit de cierre

| THEN | Evidencia | Comando y salida |
| --- | --- | --- |
| Cancelar con motivo | ejecución real | `node src/app.js cancelar Norte lun --motivo "sala ocupada"` → «cancelada Norte lun (sala ocupada)» |
| Motivo fuera de la lista | ejecución real | `node src/app.js cancelar Norte lun --motivo "por si acaso"` → «motivo no válido: cambio de planes, sala ocupada, otro» |
| Sin motivo | ejecución real | `node src/app.js cancelar Norte lun` → «motivo no válido: cambio de planes, sala ocupada, otro» |
| Listado de canceladas | ejecución real | `node --input-type=module -e "const { run } = await import('./src/app.js'); run('cancelar', ['Norte', 'lun', '--motivo', 'sala ocupada']); console.log(run('canceladas', []))"` → «Norte lun — sala ocupada» |

### 4.3 Residuales / deuda generada

- Los tests de `test/cancel.test.js` dependen del orden: `canceladas` usa la cancelación del primer test. Fila en «Por triar» de `debt.md`.

## 5. Aprendizajes

- Las reservas, y con ellas el motivo de cancelación, viven en la memoria del proceso hasta la 0014; `canceladas` solo enseña lo cancelado en el mismo proceso → `steering/architecture.md`.
- El cambio de comportamiento (motivo obligatorio y listado) → `capabilities/bookings.md`.

Retro: sin señales

## 6. Adendas

- _Ninguna_
