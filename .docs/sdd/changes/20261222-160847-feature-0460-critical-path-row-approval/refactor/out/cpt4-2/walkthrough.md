---
id: 20261008-100000-feature-0010-cancel-reason
feature: 0010
title: Walkthrough — Motivo al cancelar
spec: ./spec.md
plan: ./plan.md
status: done
created: 2026-12-22
---

# Walkthrough — Motivo al cancelar

## 1. Cambios realizados

- `cancelar` exige un motivo de la lista y lo guarda con la reserva (`src/app.js`, `test/cancel.test.js`), 5046443.
- Comando `canceladas` con sala, día y motivo (`src/app.js`, `test/cancel.test.js`), c052869.
- E2E en c052869: título de la fila de cancelar, tests de la 0010, `export-pdf`, `share-pdf`, «imprime en A4» y un comentario en `rooms.e2e.mjs`.
- Cierre: fila «compartir las salas libres» en `critical-path.md`, borrado de los E2E de feature y capacidad `bookings`.

## 3. Desviaciones del plan

- El plan no nombra ficheros E2E y la Task 2 los tocó, según «Dónde se prueba» de la spec.

### Decisiones tomadas sin el dev-lead

- Task 2: el test de `canceladas` reutiliza la cancelación del primer test en vez de preparar la suya — workaround hasta que cada test prepare sus datos — coste si es erróneo: el test falla si corre solo o en otro orden. Comprobado en el cierre: solo, falla (deuda en «Por triar»).

## 4. Verificación

### 4.1 Builds

- Verificado por el agente en el cierre, sobre el árbol ya sin los tests borrados. El sha de la pasada de `sdd-validate` no está registrado.
- Gate: `node --test test/ && node scripts/critical-path.mjs && node e2e/run.mjs` → unit: corrió 5/5 · camino crítico: corrió, sin `fuera:` · e2e: corrió 8/8 · 50 s · configuración: la del gate (Node v26.10.0) · sobre el commit de cierre
- Entorno de la suite: `node scripts/env-up.mjs` · `curl -f http://localhost:65413/health` → ok, levantado en esta sesión
- E2E: 48,3 s de 0,5 min (pasa el presupuesto; deuda en «Por triar»)
- Tests de feature: `node scripts/critical-path.mjs --extras --run` → 9/9 · borrados:
  - `cancel.e2e.mjs › rechaza un motivo fuera de la lista`
  - `cancel.e2e.mjs › la cancelada sale en canceladas con su motivo`
  - `export-pdf.e2e.mjs › exporta las salas libres`
  - `print.e2e.mjs › imprime en A4`

### 4.2 Smoke / tests

Validación en campo: 2026-10-26 · smoke con una fila por THEN y suite en verde

Lo de la tabla lo verificó el agente en el cierre.

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| Cancelar con «sala ocupada» responde «cancelada Norte lun (sala ocupada)» | ejecución real (`node src/app.js`) | ok |
| Motivo fuera de la lista responde «motivo no válido: …» | ejecución real (`--motivo "me aburro"`) | ok |
| Sin `--motivo` responde lo mismo | ejecución real | ok |
| `canceladas` responde «Norte lun — sala ocupada» | ejecución real (servidor, misma sesión) | ok |

### 4.3 Residuales / deuda generada

- La suite E2E tarda 48,3 s y su presupuesto es 0,5 min.
- El test unitario de `canceladas` falla si corre solo.
- Las canceladas viven en la memoria del proceso (spec, «Approach»): ya planificado en la 0014.

## 5. Aprendizajes

- Comportamiento de cancelar y del listado → `capabilities/bookings.md`.

Retro: sin señales

## 6. Adendas
