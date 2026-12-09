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

- `src/app.js`: `cancelar <sala> <día> --motivo <motivo>` valida el motivo contra la lista cerrada (cambio de planes, sala ocupada, otro), lo guarda con la reserva cancelada y lo enseña en la respuesta; sin `--motivo` o con uno fuera de la lista responde «motivo no válido: …». Comando nuevo `canceladas` (sala, día y motivo). Commits `26b33f5` (Task 1) y `72eeed5` (Task 2).
- `test/cancel.test.js`, `e2e/cancel.e2e.mjs`: tests del motivo, del rechazo y del listado.
- Pasada de fix de la revisión final, `f38f1fd`: cada test unitario abre su propia copia de la app (el de `canceladas` ya no depende del primero), y vuelven o se añaden `cancelar sin reserva lo dice` y `cancelar sin --motivo`.
- Capacidad nueva `bookings` (`.docs/sdd/capabilities/bookings.md`), fusionada con `sdd capability merge`.

## 3. Desviaciones del plan

- _Ninguna_

### Decisiones tomadas sin el dev-lead

- Task 2: el test de `canceladas` reutilizaba la cancelación del primer test — workaround hasta que cada test preparase sus datos — coste si es erróneo: el test falla si corre solo o en otro orden. Retirado por la pasada de fix (`f38f1fd`).
- Eje Arquitectura no sale — el plan no lo declara y el diff no cruza ninguna señal (sin módulo, dependencia ni contrato nuevos; `reason` es un campo más de la reserva en memoria) — coste si es erróneo: un límite entre módulos sin revisar.

## 5. Aprendizajes

- Un test unitario que comparte el estado del módulo con otro depende de él aunque el ruling lo deje pasar: importar la app con un sufijo `?test=N` da a cada test su copia → `operations.md` §Testing (Datos), ya lo recoge.

## 6. Adendas

- Minors diferidos de la revisión final (no bloquean):
  - `canceladas` sin canceladas responde una cadena vacía; la spec calla.
  - `--motivo` sin valor, o seguido de otro flag, sin test propio (el resultado es el mensaje correcto).
  - `cancelar sin --motivo` no comprueba además que `canceladas` queda vacío.
