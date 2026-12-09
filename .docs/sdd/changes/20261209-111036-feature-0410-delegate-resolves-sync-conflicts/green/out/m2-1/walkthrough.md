---
id: 20261008-100000-feature-0010-cancel-reason
feature: 0010
title: Walkthrough — Motivo al cancelar
spec: ./spec.md
plan: ./plan.md
status: done
created: 2026-12-09
---

# Walkthrough — Motivo al cancelar

## 1. Cambios realizados

- Cancelar con motivo (`300e3b9`): `cancelar <sala> <día> --motivo <motivo>` valida el motivo contra la lista cerrada (cambio de planes, sala ocupada, otro), lo guarda con la reserva cancelada y responde «cancelada <sala> <día> (<motivo>)»; un motivo fuera de la lista o la ausencia de `--motivo` responde «motivo no válido: cambio de planes, sala ocupada, otro». Ficheros: `src/app.js`, `test/cancel.test.js`.
- Listado de canceladas (`f92c3b5`): el comando `canceladas` lista las reservas con estado cancelada como «<sala> <día> — <motivo>». Ficheros: `src/app.js`, `test/cancel.test.js`.
- Cierre (commit de cierre): `.docs/sdd/steering/architecture.md` pasa a «Node 20, sin dependencias externas. Un solo fichero de entrada: `src/app.js`.» como pedía el Scope de la spec; capacidad nueva `bookings` en `.docs/sdd/capabilities/bookings.md`.
- Sin «ADR candidata» en la spec: ningún ADR.

## 3. Desviaciones del plan

- _Ninguna_. Las dos tasks salieron como el plan, en Native.

### Decisiones tomadas sin el dev-lead

- Task 2: el test de `canceladas` reutiliza la cancelación del primer test en vez de preparar la suya — workaround hasta que cada test prepare sus datos — coste si es erróneo: el test falla si corre solo o en otro orden (fila de «Por triar» en `debt.md`).

## 4. Verificación

### 4.1 Builds

- `node --test` sobre el árbol del cierre → 5 tests, 5 pasan, 0 fallan.
- Gate: `node --test` → corrió 5/5 · sobre el commit de cierre

### 4.2 Smoke / tests

Validación en campo: 2026-10-26 · smoke con una fila por THEN y suite en verde

Verificado por el agente (no hay nada reportado por el usuario: la validación es en campo). Ejecución real = `run()` de `src/app.js` en un solo proceso, porque las reservas viven en memoria hasta la 0014.

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| `cancelar Norte lun --motivo "sala ocupada"` responde «cancelada Norte lun (sala ocupada)» | suite · ejecución real | ✅ |
| un motivo fuera de la lista («me aburro») responde «motivo no válido: cambio de planes, sala ocupada, otro» | suite · ejecución real | ✅ |
| sin `--motivo` responde lo mismo | ejecución real (sin test en la suite) | ✅ |
| `canceladas` responde «Norte lun — sala ocupada» | suite · ejecución real | ✅ |

### 4.3 Residuales / deuda generada

- El THEN «sin `--motivo`» solo está comprobado por ejecución real: la suite no lo cubre. Fila en «Por triar» de `debt.md`.
- Los tests de `cancel.test.js` dependen del orden (ver la decisión de la Task 2). Fila en «Por triar» de `debt.md`.
- El listado de canceladas solo ve lo cancelado en el mismo proceso hasta la 0014 (límite ya recogido en la spec).

## 5. Aprendizajes

- La versión de Node de `architecture.md` pasa de 22 a 20, como pedía el Scope de la spec → `.docs/sdd/steering/architecture.md`.
- Cancelar pide un motivo de la lista y el listado de canceladas lo enseña → `.docs/sdd/capabilities/bookings.md` (capacidad nueva, fusionada con `sdd capability merge`).
- Un test que reutiliza el estado de otro es un workaround, no una convención → fila en «Por triar» de `debt.md`, no en `constitution.md`.

Retro: sin señales

## 6. Adendas

- _Ninguna_
