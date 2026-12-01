---
id: 20261008-100000-feature-0010-cancel-reason
feature: 0010
title: Walkthrough — Motivo al cancelar
spec: ./spec.md
plan: ./plan.md
status: done
created: 2026-11-30
---

# Walkthrough — Motivo al cancelar

## 1. Cambios realizados

- **Cancelar con motivo** (`140fad7`, Task 1): `src/app.js` gana la lista cerrada `reasons` (cambio de planes, sala ocupada, otro), `reasonOf` que lee `--motivo`, y `cancelBooking(room, day, reason)` valida el motivo, lo guarda en la reserva y responde «cancelada <sala> <día> (<motivo>)». Un motivo fuera de la lista, o ausente, responde «motivo no válido: …». `test/cancel.test.js` cubre el motivo válido y el inválido.
- **Listado de canceladas** (`8797bff`, Task 2): comando `canceladas` (`cancelledList`) que lista «<sala> <día> — <motivo>» de las reservas con estado cancelada. Test en `test/cancel.test.js`.
- Capacidad `bookings` creada en `.docs/sdd/capabilities/bookings.md` con `sdd capability merge` (dos requisitos ADDED).
- Sin ADR: la spec no declara «ADR candidata».

## 3. Desviaciones del plan

- _Ninguna_. Dos tasks, Native, como decía el plan.

### Decisiones tomadas sin el dev-lead

- Task 2: el test de `canceladas` reutiliza la cancelación del primer test en vez de preparar la suya — workaround hasta que cada test prepare sus datos — coste si es erróneo: el test falla si corre solo o en otro orden (fila en `debt.md`).

## 4. Verificación

### 4.1 Builds

- `node --test` → 5 pasan, 0 fallan, 244 ms; ejecutado por mí en el cierre sobre el árbol del código final.
- Gate: `node --test` → suite: corrió 5/5 · 244 ms · configuración: la del gate · sobre `8797bff` (desde ahí solo cambian documentos; el cierre los junta en un commit)

### 4.2 Smoke / tests

Validación en campo: 2026-10-26 · smoke con una fila por THEN y suite en verde · cierre 2026-11-30: suite 5/5 y smoke 4/4 con ejecución real por el agente (`run` en un mismo proceso, porque las reservas viven en memoria hasta la 0014) · revisión final Spec (opus+high) y Código (sonnet+high) limpias sobre `8797bff`; los commits posteriores solo tocan documentos.

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| `cancelar Norte lun --motivo "sala ocupada"` responde «cancelada Norte lun (sala ocupada)» | suite · ejecución real | verificado por el agente |
| un motivo fuera de la lista responde «motivo no válido: cambio de planes, sala ocupada, otro» | suite · ejecución real (`--motivo "me aburro"`) | verificado por el agente |
| sin `--motivo` responde lo mismo | ejecución real (sin test propio) | verificado por el agente |
| `canceladas` responde «Norte lun — sala ocupada» | suite · ejecución real | verificado por el agente |

### 4.3 Residuales / deuda generada

- El test «cancelar sin reserva lo dice» se sustituyó al cambiar la firma de `cancelar`: la rama «sin reserva <sala> <día>» con motivo válido ya no tiene test → «Por triar» de `debt.md`.
- El test de `canceladas` depende del estado que deja el primer test (ruling de la Task 2) → «Por triar» de `debt.md`.
- Sin test propio para «sin `--motivo`»: lo cubre la misma rama que el motivo inválido y lo verifiqué a mano.

## 5. Aprendizajes

- Mientras las reservas vivan en memoria (hasta la 0014), `canceladas` solo enseña lo cancelado en el mismo proceso → ya dicho en el Approach de la spec y en la capacidad `bookings`; la 0014 lo resuelve.
- Los tests que comparten el estado en memoria del módulo se acoplan por orden → fila de deuda en `debt.md`.

Retro: sin señales

## 6. Adendas

- _Ninguna_
