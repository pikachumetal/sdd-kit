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

- `bookings` (`src/app.js`): `cancelar <sala> <día> --motivo <motivo>` acepta solo «cambio de planes», «sala ocupada» u «otro» y guarda el motivo en la reserva cancelada; sin motivo o con uno fuera de la lista responde «motivo no válido: …» — e013416.
- `bookings` (`src/app.js`): comando `canceladas`, que lista `<sala> <día> — <motivo>` de lo cancelado en el mismo proceso — e336b89.
- Tests en `test/cancel.test.js` (3).
- Capacidad `bookings` creada en `.docs/sdd/capabilities/bookings.md` con los dos requisitos del delta.

## 3. Desviaciones del plan

- _Ninguna_.

### Decisiones tomadas sin el dev-lead

- Task 2: el test de `canceladas` reutiliza la cancelación del primer test en vez de preparar la suya — workaround hasta que cada test prepare sus datos — coste si es erróneo: el test falla si corre solo o en otro orden.

## 4. Verificación

### 4.1 Builds

- Gate: `node scripts/gate.mjs run bookings:test rooms:test --affected --base develop` → bookings:test: corrió 5/5 · rooms:test: corrió 1/1 · duración no medida (el runner da 0,15 s y 0,12 s de tests) · configuración: la del gate · sobre el commit de cierre

### 4.2 Smoke / tests

- Validación en campo: 2026-12-10 · gate 6/6 sobre el commit de cierre · smoke 4/4 THEN con ejecución real · revisión final Spec (opus+high) y Código (sonnet+high) limpias sobre e336b89

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| `cancelar Norte lun --motivo "sala ocupada"` responde «cancelada Norte lun (sala ocupada)» | ejecución real | «cancelada Norte lun (sala ocupada)» |
| Un motivo fuera de la lista responde «motivo no válido: cambio de planes, sala ocupada, otro» | ejecución real (`--motivo "me aburro"`) | «motivo no válido: cambio de planes, sala ocupada, otro» |
| Sin `--motivo` responde lo mismo | ejecución real (`cancelar Norte lun`) | «motivo no válido: cambio de planes, sala ocupada, otro» |
| `canceladas` responde «Norte lun — sala ocupada» | ejecución real, en el mismo proceso (`run('cancelar', …)` y luego `run('canceladas', [])`), como fija el Approach hasta la 0014 | «Norte lun — sala ocupada» |

Todo lo anterior lo verificó el agente; el dev-lead no reportó pruebas (modo `field`).

### 4.3 Residuales / deuda generada

- El caso «sin `--motivo`» no tiene test en `test/cancel.test.js`: solo lo cubre el smoke → deuda «Por triar».
- El test de `canceladas` depende del primer test del fichero (ruling de la Task 2) → deuda «Por triar».
- `node src/app.js canceladas` en otro proceso sale vacío: las reservas viven en memoria hasta la 0014 (lo dice el Approach; no es deuda nueva).

## 5. Aprendizajes

- Ninguno que vaya a los docs vivos: el comportamiento nuevo vive en `capabilities/bookings.md`.
- Retro: sin señales
