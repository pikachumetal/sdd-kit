---
id: 20261008-100000-feature-0010-cancel-reason
feature: 0010
title: Walkthrough — Motivo al cancelar
spec: ./spec.md
plan: ./plan.md
status: done
created: 2026-12-10
---

# Walkthrough — Motivo al cancelar

## 1. Cambios realizados

- `bookings`: `cancelar <sala> <día> --motivo <motivo>` exige un motivo de la lista cerrada (cambio de planes, sala ocupada, otro) y lo guarda con la reserva — `src/app.js`, `test/cancel.test.js` — cf248d6.
- `bookings`: comando `canceladas`, lista sala, día y motivo de las reservas canceladas del proceso — `src/app.js`, `test/cancel.test.js` — d03a69f.

## 3. Desviaciones del plan

- _Ninguna_.

### Decisiones tomadas sin el dev-lead

- El test de `canceladas` reutiliza la cancelación del primer test en vez de preparar la suya — workaround hasta que cada test prepare sus datos — coste si es erróneo: el test falla si corre solo o en otro orden (comprobado: solo, falla 0/1).

## 4. Verificación

### 4.1 Builds

- Gate: `node scripts/gate.mjs run bookings:test rooms:test --affected --base develop` → bookings:test: corrió 5/5 · rooms:test: corrió 1/1 · configuración: la del gate · sobre el commit de cierre
- Revisión final: Spec opus+high, limpia · Código sonnet+high, limpia · Arquitectura no (plan), sobre d03a69f.

### 4.2 Smoke / tests

- Validación en campo: 2026-12-10 · gate 6/6 (bookings:test 5/5, rooms:test 1/1) sobre el commit de cierre · smoke 5/5 THEN con ejecución real · revisión final Spec y Código limpias sobre d03a69f

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| `cancelar Norte lun --motivo "sala ocupada"` responde «cancelada Norte lun (sala ocupada)» | ejecución real | `cancelada Norte lun (sala ocupada)` |
| Un motivo fuera de la lista responde «motivo no válido: …» | ejecución real | `cancelar Norte lun --motivo "me aburro"` → `motivo no válido: cambio de planes, sala ocupada, otro` |
| Sin `--motivo` responde lo mismo | ejecución real | `cancelar Norte lun` → `motivo no válido: cambio de planes, sala ocupada, otro` |
| `canceladas` tras cancelar Norte lun con «sala ocupada» responde «Norte lun — sala ocupada» | ejecución real | en el mismo proceso (`run('cancelar', …)` y `run('canceladas', [])`): `Norte lun — sala ocupada` |
| `canceladas` en un proceso nuevo | ejecución real | vacío, como dice el Approach: las reservas viven en memoria hasta la 0014 |

### 4.3 Residuales / deuda generada

- El THEN «sin `--motivo`» no tiene test en `test/cancel.test.js`: solo lo cubre la ejecución real de esta validación.
- El test de `canceladas` depende del orden (ruling de la Task 2): falla si corre solo.

## 5. Aprendizajes

- El comportamiento nuevo (motivo al cancelar, listado de canceladas) → `capabilities/bookings.md`, con `sdd capability merge`.

Retro: sin señales
