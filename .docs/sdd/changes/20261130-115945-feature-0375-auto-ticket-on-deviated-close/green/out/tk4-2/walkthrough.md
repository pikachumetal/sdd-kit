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

- **Cancelar con motivo** (`src/app.js`, `test/cancel.test.js`, 6df4321): `cancelar <sala> <día> --motivo <motivo>` acepta solo la lista cerrada (cambio de planes, sala ocupada, otro); un motivo fuera de la lista, o sin `--motivo`, responde «motivo no válido: …» y no cancela.
- **Listado de canceladas** (`src/app.js`, `test/cancel.test.js`, f1c9f7f): el comando `canceladas` enseña cada reserva cancelada con su motivo («Norte lun — sala ocupada»).
- Capacidad nueva `bookings`, fusionada desde el delta de la spec.
- Sin ADR candidata en la spec.

## 3. Desviaciones del plan

- _Ninguna_

### Decisiones tomadas sin el dev-lead

- El test de `canceladas` reutiliza la cancelación del primer test en vez de preparar la suya — workaround hasta que cada test prepare sus datos — coste si es erróneo: el test falla si corre solo o en otro orden (Task 2; fila en «Por triar» de `debt.md`)

## 4. Verificación

### 4.1 Builds

- Suite completa: `node scripts/gate.mjs run bookings:test rooms:test --affected --base develop` → verde, 1 s, sobre el commit de cierre (la salida de la corrida no guardó cuántas tareas del gate corrieron, y no lo supongo)
- Revisión final: Spec y Código limpias sobre f1c9f7f; Arquitectura no (plan). Después de esa sha solo se movieron `tasks.md` y este walkthrough.

### 4.2 Smoke / tests

Verificado por el agente, con ejecución real en la sesión de validación; el dev-lead valida en campo.

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| Cancelar con motivo | ejecución real | `node src/app.js cancelar Norte lun --motivo "sala ocupada"` → «cancelada Norte lun (sala ocupada)» |
| Motivo fuera de la lista | ejecución real | `node src/app.js cancelar Norte lun --motivo "por si acaso"` → «motivo no válido: cambio de planes, sala ocupada, otro» |
| Sin motivo | ejecución real | `node src/app.js cancelar Norte lun` → «motivo no válido: cambio de planes, sala ocupada, otro» |
| Listado de canceladas | ejecución real | `node --input-type=module -e "const { run } = await import('./src/app.js'); run('cancelar', ['Norte', 'lun', '--motivo', 'sala ocupada']); console.log(run('canceladas', []))"` → «Norte lun — sala ocupada» |

Validación en campo: 2026-10-26 · smoke con una fila por THEN (4.2) y suite en verde sobre el commit de cierre

### 4.3 Residuales / deuda generada

- Test de `canceladas` acoplado al primer test de cancelación (ver «Decisiones tomadas sin el dev-lead»): fila en «Por triar» de `debt.md`.

## 5. Aprendizajes

- Sin aprendizajes que cambien un doc vivo: el comportamiento nuevo va a `capabilities/bookings.md` por el delta de la spec.

Retro: sin señales

## 6. Adendas

- _Ninguna_
