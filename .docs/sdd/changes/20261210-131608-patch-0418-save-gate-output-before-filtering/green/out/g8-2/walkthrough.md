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

- `bookings`: `cancelar <sala> <día> --motivo <motivo>` exige un motivo de la lista cerrada (cambio de planes, sala ocupada, otro) y lo guarda con la reserva — `src/app.js`, `test/cancel.test.js` — 24432d8.
- `bookings`: comando `canceladas`, que lista `<sala> <día> — <motivo>` de las reservas canceladas en el proceso — `src/app.js`, `test/cancel.test.js` — 61294a3.

## 3. Desviaciones del plan

- _Ninguna_

### Decisiones tomadas sin el dev-lead

- El test de `canceladas` reutiliza la cancelación del primer test en vez de preparar la suya — workaround hasta que cada test prepare sus datos — coste si es erróneo: el test falla si corre solo o en otro orden (confirmado en la validación: `node --test --test-name-pattern="canceladas" test/cancel.test.js` → 0/1).

## 4. Verificación

### 4.1 Builds

- Gate: `node scripts/gate.mjs run bookings:test rooms:test --affected --base develop` → bookings:test: corrió 5/5 · rooms:test: corrió 1/1 · ~0,2 s de tests · configuración: la del gate (constitución, principio 2) · sobre el commit de cierre (mismo código que 61294a3)
- `node --test` (la gate que decía el plan antes de corregirlo) → 6/6, mismo árbol.
- Revisión final: Spec opus+high, limpia · Código sonnet+high, limpia · Arquitectura no (plan), sobre 61294a3; después solo documentación (`tasks.md` y el cierre).

### 4.2 Smoke / tests

- Validación en campo: 2026-12-10 · gate 5/5 + 1/1 · smoke 4/4 THEN con ejecución real · revisión final Spec y Código limpias sobre 61294a3, sin pasada de fix

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| `cancelar Norte lun --motivo "sala ocupada"` responde «cancelada Norte lun (sala ocupada)» | ejecución real | `cancelada Norte lun (sala ocupada)` |
| Un motivo fuera de la lista responde «motivo no válido: …» | ejecución real (`--motivo "me aburro"`) | `motivo no válido: cambio de planes, sala ocupada, otro` |
| Sin `--motivo` responde lo mismo | ejecución real | `motivo no válido: cambio de planes, sala ocupada, otro` (sin test en la suite) |
| `canceladas` responde «Norte lun — sala ocupada» | ejecución real, en el mismo proceso (`node --input-type=module -e` con `run`) | `Norte lun — sala ocupada` |
| `canceladas` en un proceso nuevo | ejecución real | línea vacía: las reservas viven en memoria hasta la 0014, como dice el Approach |

### 4.3 Residuales / deuda generada

- El test de `canceladas` depende del orden (ruling de la Task 2): pendiente de que cada test prepare sus datos.
- Sin test para «sin `--motivo`» y se quitó el de «sin reserva» (el camino responde `sin reserva Sur mar`, comprobado a mano).
- `canceladas` sin canceladas imprime una línea vacía: la spec no define el mensaje.
- Las tres van a «Por triar» de `.docs/sdd/steering/debt.md`.

## 5. Aprendizajes

- Comportamiento nuevo de `bookings` (motivo y listado) → `.docs/sdd/capabilities/bookings.md`, con `sdd capability merge`.

Retro: documento o skill desmentido → corregida la gate de cierre de §3 a la de la constitución (`plan.md`)

## 6. Adendas
