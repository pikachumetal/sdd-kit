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

- `bookings` — `cancelar <sala> <día> --motivo <motivo>` exige un motivo de la lista cerrada (cambio de planes, sala ocupada, otro) y lo guarda con la reserva cancelada: `src/app.js`, `test/cancel.test.js` (627dbc5).
- `bookings` — comando `canceladas`: lista «<sala> <día> — <motivo>» de lo cancelado en el mismo proceso: `src/app.js`, `test/cancel.test.js` (0db2a52).
- Arreglo de la validación: `test/notice.test.js` cancelaba sin motivo y agotaba sus 200 ms; ahora cancela con «cambio de planes», y `test/cancel.test.js` gana el test del AND «sin `--motivo`» (305facb).

## 3. Desviaciones del plan

- Task 3 añadida en la validación: la puerta de cierre salió 5/6 por un test heredado de `develop` que la 0010 rompía.

### Decisiones tomadas sin el dev-lead

- Task 2: el test de `canceladas` reutiliza la cancelación del primer test en vez de preparar la suya — workaround hasta que cada test prepare sus datos — coste si es erróneo: el test falla si corre solo o en otro orden.
- Task 3: el GREEN cambia el test del aviso, no el código: cancela con «cambio de planes» — el test es anterior a la 0010 y su llamada sin motivo contradice el ADDED aprobado — coste si es erróneo: si el aviso debía salir sin motivo, es una enmienda de la spec.
- Task 3: añado el test del AND «sin `--motivo` responde lo mismo», que no tenía; pasa a la primera porque la conducta es de la Task 1 (regresión, no RED) — coste si es erróneo: ninguno en código.
- Task 3: el rojo de la puerta era de la rama, no de la carga de la máquina: el fichero solo pasa en `develop` (26b845b) en 0,55 ms y falla en la rama — coste si es erróneo: ninguno, el test queda en 0,66 ms.

## 4. Verificación

### 4.1 Builds

- Gate: `node --test` → 5/6 sobre f8109ae: rojo en `test/notice.test.js` (`TimeoutError: el aviso de cancelación no salió en 200 ms`), de la rama: pasa solo en `develop` y falla solo en la rama → Task 3.
- Gate: `node --test` → tras el rojo en f8109ae, arreglo 305facb: `node --test test/notice.test.js test/cancel.test.js` → 5/5 · `node --test` → 7/7 sobre 305facb.
- Revisión final: Spec opus+high, limpia · Código sonnet+high, limpia · sobre 0db2a52. Re-revisión de f8109ae..305facb: sonnet+high, limpia, 1 minor (`plan.md` pasó de CRLF a LF), corregido en el cierre.

### 4.2 Smoke / tests

Verificado por el agente, con ejecución real de la CLI; el dev-lead no ha reportado nada (modo `field`).

- Validación en campo: 2026-12-10 · suite 7/7 sobre 305facb · smoke 4/4 THEN con ejecución real · revisión final Spec y Código sobre 0db2a52, re-revisión del arreglo limpia (1 minor, corregido en el cierre)

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| `cancelar Norte lun --motivo "sala ocupada"` | ejecución real | «cancelada Norte lun (sala ocupada)» |
| motivo fuera de la lista (`--motivo "me aburro"`) | ejecución real | «motivo no válido: cambio de planes, sala ocupada, otro» |
| sin `--motivo` | ejecución real | «motivo no válido: cambio de planes, sala ocupada, otro» |
| `canceladas` tras cancelar, en el mismo proceso | ejecución real | «Norte lun — sala ocupada» |

### 4.3 Residuales / deuda generada

- El test de `canceladas` depende del orden de los tests → `debt.md`, «Por triar».
- Sin revisar: el registro de la validación (walkthrough y `tasks.md`), juntado en el cierre; solo docs.

## 5. Aprendizajes

- Un test heredado que llama a una función cuyo contrato cambia la spec se rompe sin avisar hasta la puerta de cierre: el plan busca en `test/` las llamadas a la función que cambia → `steering/constitution.md` (5).

Retro: error que cazaría un chequeo → regla 5: el plan lista las llamadas en `test/` a la función cuyo contrato cambia (steering/constitution.md)
