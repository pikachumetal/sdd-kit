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

- `bookings` (`src/app.js`): `cancelar <sala> <día> --motivo <motivo>` valida el motivo contra la lista cerrada (cambio de planes, sala ocupada, otro), lo guarda en la reserva y lo devuelve en la respuesta — d582dd3.
- `bookings` (`src/app.js`): nuevo comando `canceladas`, que lista `<sala> <día> — <motivo>` de las reservas canceladas en el proceso — a158c67.
- Tests: `test/cancel.test.js` reescrito para los tres casos — d582dd3, a158c67.
- Capacidad `bookings` creada en `.docs/sdd/capabilities/bookings.md` con los dos requisitos ADDED de la spec.

## 3. Desviaciones del plan

- _Ninguna_ en tasks ni ficheros.

### Decisiones tomadas sin el dev-lead

- Task 2: el test de `canceladas` reutiliza la cancelación del primer test en vez de preparar la suya — workaround hasta que cada test prepare sus datos — coste si es erróneo: el test falla si corre solo o en otro orden (comprobado en la validación: falla corrido solo).

## 4. Verificación

### 4.1 Builds

- Gate: `node scripts/gate.mjs run bookings:test rooms:test --affected --base develop` → bookings:test: corrió 5/5 · rooms:test: corrió 1/1 · ~0,2 s · configuración: la del gate · sobre el commit de cierre (árbol de código idéntico al de la pasada)

### 4.2 Smoke / tests

- Validación en campo: 2026-12-10 · gate 6/6 (bookings:test 5/5, rooms:test 1/1) · smoke 4/4 THEN con ejecución real · revisión final Spec (opus+high) y Código (sonnet+high) limpia sobre a158c67

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| `cancelar Norte lun --motivo "sala ocupada"` responde «cancelada Norte lun (sala ocupada)» | ejecución real | `node src/app.js cancelar Norte lun --motivo "sala ocupada"` → «cancelada Norte lun (sala ocupada)» |
| Un motivo fuera de la lista responde «motivo no válido: cambio de planes, sala ocupada, otro» | ejecución real | `node src/app.js cancelar Norte lun --motivo "me aburro"` → «motivo no válido: cambio de planes, sala ocupada, otro» |
| Sin `--motivo` responde lo mismo | ejecución real | `node src/app.js cancelar Norte lun` → «motivo no válido: cambio de planes, sala ocupada, otro» |
| `canceladas` responde «Norte lun — sala ocupada» | ejecución real | en el mismo proceso (las reservas viven en memoria hasta la 0014, como dice el Approach): `run('cancelar', …)` y luego `run('canceladas', [])` → «Norte lun — sala ocupada». Desde la CLI, `node src/app.js canceladas` en un proceso nuevo sale vacío, como fija la spec |

### 4.3 Residuales / deuda generada

- El test de `canceladas` depende de la cancelación del primer test (ruling de la Task 2): corrido solo (`--test-name-pattern="canceladas"`) falla. Deuda hasta que cada test prepare sus datos → «Por triar» de `steering/debt.md`.
- `canceladas` desde la CLI solo enseña lo cancelado en el mismo proceso: previsto en la spec, lo resuelve la 0014 (motivo guardado).

## 5. Aprendizajes

- Un test que depende del estado que deja otro test pasa en la gate y falla corrido solo → deuda en `steering/debt.md` («Por triar»), no regla nueva todavía.

Retro: documento o skill desmentido → el plan daba `node --test` como gate de cierre y la constitución fija `node scripts/gate.mjs run bookings:test rooms:test --affected --base develop`: corregido en su §3 (plan.md)
