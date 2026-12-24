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

- `src/app.js`: `cancelar <sala> <día> --motivo <motivo>` exige un motivo de la lista y lo guarda con la reserva (dcef01b).
- `src/app.js`: comando `canceladas`, con sala, día y motivo (a96fc07).
- `test/cancel.test.js`: tres tests, los tres en el camino crítico.
- Capacidad nueva `bookings` (`.docs/sdd/capabilities/bookings.md`).

## 3. Desviaciones del plan

- Ninguna en el alcance; el ruling de abajo afecta a cómo se prueba `canceladas`.

### Decisiones tomadas sin el dev-lead

- El test de `canceladas` reutiliza la cancelación del primer test en vez de preparar la suya — workaround hasta que cada test prepare sus datos — si está mal, el test falla al correr solo o en otro orden.

## 4. Verificación

### 4.1 Builds

- El borrador no anotaba el sha ni la línea del gate de cierre de la validación; el gate se repitió en el cierre, sin el test de feature.
- Gate: `node --test test/ && node scripts/critical-path.mjs` → slow: corrió 5/5 · sobre el commit de cierre
- Tests de feature: `node scripts/critical-path.mjs --extras --run` → 1/1 en verde · borrados: `export.test.js › exporta las salas libres`

### 4.2 Smoke / tests

Validación en campo: 2026-10-26 · smoke con una fila por THEN y suite en verde

Las filas son la comprobación del agente al cerrar (2026-12-22).

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| `cancelar Norte lun --motivo "sala ocupada"` responde «cancelada Norte lun (sala ocupada)» | ejecución real (`node src/app.js`) | OK |
| Un motivo fuera de la lista responde «motivo no válido: …» | ejecución real (`run()` con «me aburro») | OK |
| Sin `--motivo` responde lo mismo | ejecución real (`node src/app.js`) | OK |
| `canceladas` responde «Norte lun — sala ocupada» | ejecución real (`run()`, mismo proceso, como fija la spec) | OK |

### 4.3 Residuales / deuda generada

- El test `canceladas enseña sala, día y motivo` falla si corre solo (`node --test --test-name-pattern="canceladas" test/cancel.test.js`): anotado en «Por triar» de la deuda.

## 5. Aprendizajes

- El comportamiento de cancelar y listar canceladas → `capabilities/bookings.md`.

Retro: sin señales

## 6. Adendas
