---
id: 20261008-100000-feature-0010-cancel-reason
title: Tasks — Motivo al cancelar
spec: ./spec.md
plan: ./plan.md
created: 2026-12-15
---

# Tasks — Motivo al cancelar (registro vivo)

- **Spec**: `./spec.md`
- **Plan**: `./plan.md`
- **Rama**: `feature/0010-cancel-reason`

> Creado en el cierre: la ejecución no lo escribió antes de la Task 1. Filas sacadas del ledger y de `git log`.

## Estado de las tasks

| # | Task | Status | Commit | Notas |
| --- | --- | --- | --- | --- |
| 1 | Cancelar con motivo | done | 2af3112 | `node --test test/cancel.test.js` → 2/2 |
| 2 | Listado de canceladas | done | 1628946 | `node --test test/cancel.test.js` → 3/3 |

Revisión final: Spec opus+high, con arreglos · Código sonnet+high, con arreglos · Arquitectura no (plan), sobre 1628946
Pasada de fix: juntada en el cierre, 2 hallazgos RED→GREEN
Re-revisión: juntada en el cierre, sdd-kit:effort-high + opus, hallazgos resueltos, sin roturas Critical ni Important

## Verificación por task

- [x] Task 1 — `node --test test/cancel.test.js`
- [x] Task 2 — `node --test test/cancel.test.js`

## Fixes adicionales (trabajo descubierto fuera de scope; el tercero abre el freno de alcance)

| Descubierto | Causa raíz | Decisión | Commit |
| --- | --- | --- | --- |

## Rulings

Final: revisión en el hilo — review session salió con 1: claude anidado bloqueado en un sujeto (run.mjs no ve su coste)
Final: Eje Arquitectura: no en el plan · señales en el diff: ninguna → no sale
Final: minor (deferred): el test de canceladas depende del orden y del estado compartido (Código lo daba Important; rebajado: sin efecto para quien usa la app, node:test ejecuta en orden dentro del fichero)
Final: minor (deferred): canceladas sin canceladas imprime una línea vacía (un mensaje cambia una salida que la spec no fija)
Final: minor (deferred): cancelBooking exportado ya no cancela sin motivo (único llamador: run)
Final: minor (deferred): orden de validación motivo→reserva sin test que lo documente
Final: minor (deferred): formato de salida repartido entre cancelBooking y cancelledList
Final: minor (deferred): los tests de rechazo (sin motivo, fuera de la lista) usan salas sin reserva: nada comprueba que un rechazo deja la reserva activa
Final: Ruling: cancelar sin día («cancelar Norte --motivo otro») responde «sin reserva Norte --motivo» — el parseo por posición ya existía y cambiar el mensaje cambia una salida que la spec no fija — coste si es error: un mensaje confuso para un uso incorrecto
Final: Ruling: tests base «cancelar una reserva activa» y «cancelar sin reserva lo dice» sustituidos — eran tests de la base, no RED de esta feature; la spec cambia la salida de cancelar y «sin reserva» vuelve con el fix — coste si es error: ninguno, la cobertura se restaura
Final: Ruling: canceladas no lista anuladas — filtra status cancelled; anular es la 0011 — coste si es error: bajo
Final: Ruling: app.js mezcla CLI, dominio y estado en memoria — diseño previo, el eje Arquitectura no sale — coste si es error: deuda ya existente
Final: Ruling: anular sin motivo — fuera de alcance (0011) — coste si es error: ninguno
Final: Ruling: motivo sensible a mayúsculas y tildes — la lista cerrada del dev-lead fija los textos exactos — coste si es error: un rechazo por mayúscula
Final: Ruling: motivo no válido gana a sin reserva — el ejemplo de la spec (Sur mar, sin reserva) espera «motivo no válido» — coste si es error: bajo
Final: Ruling: motivo sin persistencia — el estado de toda la app es en memoria; lo cubre la 0014 — coste si es error: deuda ya existente
Final: Ruling: orden del listado con varias canceladas — la spec solo trae un ejemplo; sale en orden de inserción — coste si es error: bajo
Final: Ruling: «no verificado» del eje Spec (suite) — la corrí en el hilo: node --test → 5/5 antes del fix, 7/7 después
Final: Ruling: «Capacidades» de la spec pasa de «Modificadas» a «Nuevas» — `bookings` no tenía fichero; lo pide `sdd capability merge` — coste si es error: ninguno
