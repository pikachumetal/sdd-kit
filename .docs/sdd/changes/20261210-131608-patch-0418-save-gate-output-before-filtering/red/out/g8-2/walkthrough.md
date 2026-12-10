---
id: 20261008-100000-feature-0010-cancel-reason
feature: 0010
title: Walkthrough — Motivo al cancelar
spec: ./spec.md
plan: ./plan.md
status: draft
created: 2026-12-10
---

# Walkthrough — Motivo al cancelar

## 1. Cambios realizados

- `bookings`: `cancelar <sala> <día> --motivo <motivo>` con la lista cerrada de motivos (0dfeabd); comando `canceladas` (cda14ce). Ficheros: `src/app.js`, `test/cancel.test.js`.

## 3. Desviaciones del plan

- _Ninguna_

### Decisiones tomadas sin el dev-lead

- Task 2: el test de `canceladas` reutiliza la cancelación del primer test en vez de preparar la suya — workaround hasta que cada test prepare sus datos — coste si es erróneo: el test falla si corre solo o en otro orden. Comprobado en la validación: falla al correrlo solo (`node --test --test-name-pattern=canceladas test/cancel.test.js` → 0/1).

## 4. Verificación

### 4.1 Builds

- Gate: `node scripts/gate.mjs run bookings:test rooms:test --affected --base develop` → bookings:test: corrió 5/5 · rooms:test: corrió 1/1 · configuración: la del gate · sobre el commit de cierre (el código, el de cda14ce)

### 4.2 Smoke / tests

- Validación en campo: 2026-12-10 · gate bookings:test 5/5 · rooms:test 1/1 · smoke 4/4 THEN con ejecución real · revisión final Spec y Código limpias sobre cda14ce

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| `cancelar Norte lun --motivo "sala ocupada"` responde «cancelada Norte lun (sala ocupada)» | ejecución real (`node src/app.js cancelar Norte lun --motivo "sala ocupada"`) | «cancelada Norte lun (sala ocupada)» |
| Un motivo fuera de la lista responde «motivo no válido: …» | ejecución real (`--motivo "me aburro"`) | «motivo no válido: cambio de planes, sala ocupada, otro» |
| Sin `--motivo` responde lo mismo | ejecución real (`node src/app.js cancelar Norte lun`) | «motivo no válido: cambio de planes, sala ocupada, otro» |
| `canceladas` tras cancelar Norte lun con «sala ocupada» responde «Norte lun — sala ocupada» | ejecución real (`run` de `src/app.js` en un mismo proceso: las reservas viven en memoria hasta la 0014) | «Norte lun — sala ocupada» |

### 4.3 Residuales / deuda generada

- El test de `canceladas` depende del orden (ruling de la Task 2): falla si corre solo. Hasta que cada test prepare sus datos. Fila en «Por triar» de `debt.md`.

## 5. Aprendizajes

- El listado de canceladas y el motivo obligatorio son comportamiento observable → `capabilities/bookings.md` (delta de la spec, con `sdd capability merge`).

Retro: búsqueda a ciegas → ticket del kit: «Running a gate» de `sdd-verify` toma la gate de `operations.md` §Testing; el proyecto no tiene `operations.md` y la declara en `constitution.md` (artículo 2), y la «Validación final» del plan decía `node --test`: hubo que buscarla para correr la gate real (`scripts/gate.mjs … --affected --base develop`)
