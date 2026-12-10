---
id: 20261008-100000-feature-0010-cancel-reason
title: Tasks — Motivo al cancelar
---

# Tasks — Motivo al cancelar (registro vivo)

| # | Task | Status | Commit | Notas |
| --- | --- | --- | --- | --- |
| 1 | Cancelar con motivo | done | b68d8eb | |
| 2 | Listado de canceladas | done | 8f322ca | |

Revisión final: Spec opus+high, con fixes · Código sonnet+high, con fixes · Arquitectura no (plan sin línea; ruling), sobre 4e6148a
Pasada de fix: 35d44d8, 4 hallazgos RED→GREEN
Re-revisión: 4e6148a..6a1c8f4, sdd-kit:effort-high + opus, 6 de 6 hallazgos corregidos, sin Critical ni Important nuevos

## Rulings

- Final: revisión en el hilo — `sdd review session` salió con 1: claude anidado bloqueado en un sujeto: run.mjs no ve su coste
- Final: Eje Arquitectura: sin línea en el plan · señales en el diff: ninguna (sin módulo nuevo, sin dependencia en `package.json`, sin contrato entre módulos; `reason` es un campo más de la reserva en memoria) → no sale
- Final: Ruling: eje Arquitectura decidido en el despacho (el plan no lleva su línea) — no sale — coste si es erróneo: un límite entre módulos sin revisar

- Task 2: Ruling: el test de `canceladas` reutiliza la cancelación del primer test en vez de preparar la suya — workaround hasta que cada test prepare sus datos — coste si es erróneo: el test falla si corre solo o en otro orden
- Final: fixed tests unitarios dependientes del orden (Spec 2, Código 1) — `canceladas enseña sala, día y motivo` RED solo (0/1) → GREEN, suite 7/7
- Final: fixed sin test del rechazo sin --motivo (Spec 1) — `cancelar sin --motivo lo rechaza` RED con motivo opcional → GREEN, suite 7/7
- Final: fixed perdida la cobertura de «sin reserva» al cancelar (Spec 3, Código 2) — `cancelar sin reserva lo dice` RED con la rama rota → GREEN, suite 7/7
- Final: fixed dos E2E nuevos fuera de los flujos core (Código 3) — movidos a la capa unitaria (ya cubiertos) y borrados del E2E, suite 7/7, e2e 5/5
- Final: Ruling: el Ruling de la Task 2 (test de canceladas reutiliza la cancelación del primero) queda sustituido por el fix: cada test abre su módulo fresco — coste si es erróneo: ninguno, el test es independiente
- Final: minor (deferred): `canceladas` sin canceladas responde cadena vacía (src/app.js, cancelledList)
- Final: minor (deferred): ningún test comprueba que un motivo no válido deja la reserva activa
- Final: minor (deferred): `reasonOf` toma el valor tras --motivo sin separar el flag de los posicionales
- Final: minor (deferred): `cancelBooking` valida el motivo antes de comprobar la reserva (con ambos errores solo se ve el del motivo)
- Final: minor (deferred): spec — el requisito «Cancelar pide un motivo» va ADDED y cambia un comportamiento previo (MODIFIED); decisiones numeradas 1 y 3; el CHANGELOG debe avisar de que cancelar exige --motivo
- Final: Ruling: `test/cancel.test.js` y `e2e/cancel.e2e.mjs` pasan de CRLF a LF y el diff los reescribe enteros (re-revisión, Minor) — se queda: es solo formato, el cambio real se ve con `git diff -w`, y arreglarlo sería un commit posterior sin revisión fresca — coste si es erróneo: ruido en el diff del merge
