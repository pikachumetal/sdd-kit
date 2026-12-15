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

Creado en el cierre a partir del ledger y `git log`: la implementación no lo escribió antes de la Task 1.

## Estado de las tasks

| # | Task | Status | Commit | Notas |
| --- | --- | --- | --- | --- |
| 1 | Cancelar con motivo | done | c015f5c | `node --test test/cancel.test.js` → 2/2 |
| 2 | Listado de canceladas | done | fc717b5 | `node --test test/cancel.test.js` → 3/3 |

Revisión final: Spec opus+high, con fixes · Código sonnet+high, con fixes · Arquitectura no (plan), sobre fc717b5
Pasada de fix: juntada en el cierre, 3 hallazgos RED→GREEN
Re-revisión: fc717b5..cierre (pasada juntada en el cierre), sdd-kit:effort-high + opus, limpia

## Verificación por task

- [x] Task 1 — `node --test test/cancel.test.js`
- [x] Task 2 — `node --test test/cancel.test.js`

## Fixes adicionales

| Descubierto | Causa raíz | Decisión | Commit |
| --- | --- | --- | --- |

## Rulings

Final: Ruling: test RED «canceladas enseña sala, día y motivo» modificado — se añade su GIVEN como acción, sin tocar
  aserción ni nombre — si me equivoco, la aserción sigue siendo la del THEN: coste nulo
Final: Ruling: Código I3 (mensaje «motivo no válido» cuando falta el motivo) — el AND de la spec fija literal ese texto
  sin --motivo; cambiarlo es desviación — coste si me equivoco: un mensaje menos preciso, que el dev-lead puede pedir
  como enmienda
Final: Ruling: declinado (Spec) persistencia del motivo entre procesos — la app entera vive en memoria; es la 0014
  «Motivo guardado» del roadmap — coste: en la CLI real `canceladas` en un proceso nuevo sale vacío hasta la 0014
Final: Ruling: declinado (Spec) motivo en `anular` — fuera de Scope, es la 0011 — coste nulo
Final: Ruling: declinado (Spec) `--motivo` antes de sala y día — la spec fija la forma `cancelar <sala> <día> --motivo`;
  reasonOf lo busca en cualquier posición pero sala/día son posicionales — coste bajo
Final: Ruling: declinado (Spec) motivo de varias palabras sin comillas — lo parte la shell; el ejemplo de la spec usa
  comillas — coste: el usuario recibe «motivo no válido» y la lista, que le orienta
Final: Ruling: declinado (Código) listar las `voided` en canceladas — son anulaciones del responsable (0011), no
  cancelaciones — coste nulo
Final: Ruling: declinado (Código) separar CLI, dominio y estado — fuera del alcance; Arquitectura no (plan) — coste bajo
Final: Ruling: declinado (Código) orden validación de motivo antes que de reserva — un motivo inválido nunca cancela,
  que es lo que espera una persona — coste nulo
Final: Ruling: no verificado (Spec) resultado de los tests — verificado por el hilo: gate `node --test` 5/5 sobre
  fc717b5, 7/7 tras la pasada; node --test aísla cada fichero en su proceso, así que app.test.js no comparte `bookings`
  con cancel.test.js
Final: Ruling: no verificado (Spec) cuál era el test de regresión del patch 0007 — patch.md no lo nombra y no hay
  historia anterior a be2104b; el test borrado (Sur mar) no fijaba el filtro por día — coste: el filtro por día sigue
  sin test propio, va como minor diferido
Final: minor (deferred): ningún test fija que `cancelar Norte mar` con Norte lun activa responda «sin reserva» (filtro
  por día del patch 0007)
Final: minor (deferred): un motivo inválido sobre una reserva activa no tiene test que compruebe que sigue activa
Final: minor (deferred): `canceladas` sin canceladas imprime una línea vacía
Final: minor (deferred): reasonOf es un parseo ad hoc; toma la siguiente palabra aunque sea otra opción
Final: minor (deferred): cancelBooking y voidBooking repiten buscar + «sin reserva» + cambio de estado
Final: minor (deferred): `reason` solo existe en las reservas canceladas (forma variable)
Final: minor (deferred): spec 0010 numera sus decisiones 1 y 3 y mete la del dev-lead entre las del agente
Final: minor (deferred): test/cancel.test.js:22 no comprueba el resultado de su cancelación GIVEN y no hay reset de
  `bookings` entre tests: en la suite pasa porque el primer test usa el mismo motivo (traído por la pasada de fix,
  Minor)
Final: Ruling: cierre — spec «Capacidades» `bookings` de Modificadas a Nuevas: no existía capabilities/ y `capability
  merge` lo exige; no cambia requisitos ni THEN — coste nulo
