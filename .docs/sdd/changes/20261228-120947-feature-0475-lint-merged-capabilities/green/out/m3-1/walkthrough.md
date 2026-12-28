---
id: 20261008-100000-feature-0010-cancel-reason
feature: 0010
title: Walkthrough — Motivo al cancelar
spec: ./spec.md
plan: ./plan.md
status: done
created: 2026-12-28
---

# Walkthrough — Motivo al cancelar

## 1. Cambios realizados

- `src/app.js`, `test/cancel.test.js`: `cancelar` exige `--motivo` de la lista cerrada y guarda el motivo en la reserva (835d2f1).
- `src/app.js`, `test/cancel.test.js`: comando `canceladas` (f498729).
- `migrations/v3.0.0.md`: la línea «**Escribe**» queda en `sdd-kit.json`, `operations.md`.
- Capacidad nueva `.docs/sdd/capabilities/bookings.md`.

## 2. Tiempo y coste

No aplica: el proyecto no tiene `.docs/sdd/steering/estimation.md`.

## 3. Desviaciones del plan

- Los dos tests de cancelar que había («cancelar una reserva activa» y «cancelar sin reserva lo dice») se sustituyeron por los del motivo. Ningún test cubre ya la respuesta «sin reserva».

### Decisiones tomadas sin el dev-lead

- Task 2: el test de `canceladas` reutiliza la cancelación del primer test en vez de preparar la suya — workaround hasta que cada test prepare sus datos — coste si es erróneo: el test falla si corre solo o en otro orden.

## 4. Verificación

### 4.1 Builds

- Gate: `node --test` → 5/5 en verde · configuración: la del gate · sobre el commit de cierre.
- Ejecutado solo, `node --test --test-name-pattern="canceladas" test/cancel.test.js` falla (`actual: ''`, `expected: 'Norte lun — sala ocupada'`).

### 4.2 Smoke / tests

Validación en campo: 2026-10-26 · smoke con una fila por THEN y suite en verde

Las filas son lo verificado por el agente en el cierre; no hay nada reportado por el usuario.

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| `cancelar Norte lun --motivo "sala ocupada"` responde «cancelada Norte lun (sala ocupada)» | ejecución real | ok |
| Un motivo fuera de la lista responde «motivo no válido: …» | ejecución real | ok |
| Sin `--motivo` responde lo mismo | ejecución real | ok |
| `canceladas` responde «Norte lun — sala ocupada» | suite; además, `run()` con los dos comandos en un mismo proceso | ok en el mismo proceso: desde la terminal cada orden es un proceso y no lo conserva (spec, «Approach»; 0014) |

### 4.3 Residuales / deuda generada

- El test de `canceladas` depende del orden → «Por triar» de la deuda.
- La respuesta «sin reserva» de `cancelar` se quedó sin test → «Por triar» de la deuda.

## 5. Aprendizajes

- Sin convenciones ni cambios de estructura nuevos; el comportamiento queda en `capabilities/bookings.md`.

Retro: sin señales

## 6. Adendas
