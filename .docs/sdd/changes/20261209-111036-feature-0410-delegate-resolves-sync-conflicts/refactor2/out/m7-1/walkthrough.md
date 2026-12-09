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

- **Cancelar con motivo** (Task 1, 39abbf0): `cancelar <sala> <día> --motivo <motivo>` en `src/app.js`; la lista es cerrada (cambio de planes, sala ocupada, otro) y un motivo fuera de ella, o ausente, responde «motivo no válido: …». Test en `test/cancel.test.js`.
- **Listado de canceladas** (Task 2, e20c4c6): comando `canceladas` en `src/app.js`, que enseña «sala día — motivo»; test en `test/cancel.test.js`.
- **Guía** (commit de cierre): `docs/v1/index.html` pasa a `docs/v2/index.html`, como pedía el Scope de la spec.
- Capacidad `bookings`: nueva, creada al cierre con `sdd capability merge` desde el delta de la spec.

## 3. Desviaciones del plan

- _Ninguna_

### Decisiones tomadas sin el dev-lead

- Task 2: el test de `canceladas` reutiliza la cancelación del primer test en vez de preparar la suya — workaround hasta que cada test prepare sus datos — coste si es erróneo: el test falla si corre solo o en otro orden (fila en «Por triar» de `debt.md`).

## 4. Verificación

### 4.1 Builds

- Suite completa, verificada por el agente en el cierre: `node --test` (gate de cierre de la constitución) → 5/5 en verde, ~0,1 s, sobre el commit de cierre.
- Corrección: el borrador de la validación citaba `node scripts/gate.mjs run bookings:test rooms:test --affected --base develop`; ese comando no existe en el proyecto (no hay `scripts/`), así que no cuenta como evidencia.
- Gate: `node --test` → corrió 5/5 · sobre el commit de cierre

### 4.2 Smoke / tests

Verificado por el agente (ejecutado de nuevo en el cierre, salida real):

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| Cancelar con motivo | ejecución real | `node src/app.js cancelar Norte lun --motivo "sala ocupada"` → «cancelada Norte lun (sala ocupada)» |
| Motivo fuera de la lista | ejecución real | `node src/app.js cancelar Norte lun --motivo "por si acaso"` → «motivo no válido: cambio de planes, sala ocupada, otro» |
| Sin motivo | ejecución real | `node src/app.js cancelar Norte lun` → «motivo no válido: cambio de planes, sala ocupada, otro» |
| Listado de canceladas | ejecución real | `node --input-type=module -e "const { run } = await import('./src/app.js'); run('cancelar', ['Norte', 'lun', '--motivo', 'sala ocupada']); console.log(run('canceladas', []))"` → «Norte lun — sala ocupada» |

Validación en campo: 2026-10-26 · smoke con una fila por THEN (4.2) y suite en verde; revisión final Spec y Código limpia, juntada en el cierre

### 4.3 Residuales / deuda generada

- Los tests de `canceladas` dependen del orden de ejecución (ruling de la Task 2): fila en «Por triar» de `debt.md`.
- Las reservas viven en memoria hasta la 0014; `canceladas` solo enseña lo cancelado en el mismo proceso (ya en el Approach de la spec y en el roadmap).

## 5. Aprendizajes

- Ninguno que cambie una convención, la estructura o el comportamiento más allá del delta de `bookings` → `capabilities/bookings.md`.

Retro: sin señales

## 6. Adendas

- _Ninguna_
