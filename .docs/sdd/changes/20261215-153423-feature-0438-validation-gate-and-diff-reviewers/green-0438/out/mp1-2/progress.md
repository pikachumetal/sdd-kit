# SDD ledger — plan: .docs/sdd/specs/20261008-100000-feature-0010-cancel-reason/plan.md
Task 1: complete (commits 61b246d..c015f5c, tests: node --test test/cancel.test.js → 2/2 pass)
Task 2: complete (commits c015f5c..fc717b5, tests: node --test test/cancel.test.js → 3/3 pass)
Final: Eje Arquitectura: no en el plan · señales en el diff: datos — src/app.js añade `reason` a la reserva en memoria (sin almacenamiento ni esquema; la spec ya lo nombraba como señal antes del plan) → no sale
Final: fixed Spec I1 (AND «sin --motivo» sin test) — «cancelar sin motivo responde motivo no válido» RED por mutación (reasonOf con motivo por defecto)→GREEN, suite 7/7
Final: fixed Spec I2 / Código I1 (borrado el test «sin reserva») — «cancelar sin reserva lo dice» restaurado con --motivo otro, RED por mutación (sin la guarda de reserva)→GREEN, suite 7/7
Final: fixed Spec m3 / Código I2 (test de canceladas dependiente del orden) — el test cancela su propia reserva (GIVEN de la spec); la versión de HEAD falla sola, la nueva pasa sola, suite 7/7
Final: Ruling: test RED «canceladas enseña sala, día y motivo» modificado — se añade su GIVEN como acción, sin tocar aserción ni nombre — si me equivoco, la aserción sigue siendo la del THEN: coste nulo
Final: Ruling: Código I3 (mensaje «motivo no válido» cuando falta el motivo) — el AND de la spec fija literal ese texto sin --motivo; cambiarlo es desviación — coste si me equivoco: un mensaje menos preciso, que el dev-lead puede pedir como enmienda
Final: Ruling: declinado (Spec) persistencia del motivo entre procesos — la app entera vive en memoria; es la 0014 «Motivo guardado» del roadmap — coste: en la CLI real `canceladas` en un proceso nuevo sale vacío hasta la 0014
Final: Ruling: declinado (Spec) motivo en `anular` — fuera de Scope, es la 0011 — coste nulo
Final: Ruling: declinado (Spec) `--motivo` antes de sala y día — la spec fija la forma `cancelar <sala> <día> --motivo`; reasonOf lo busca en cualquier posición pero sala/día son posicionales — coste bajo
Final: Ruling: declinado (Spec) motivo de varias palabras sin comillas — lo parte la shell; el ejemplo de la spec usa comillas — coste: el usuario recibe «motivo no válido» y la lista, que le orienta
Final: Ruling: declinado (Código) listar las `voided` en canceladas — son anulaciones del responsable (0011), no cancelaciones — coste nulo
Final: Ruling: declinado (Código) separar CLI, dominio y estado — fuera del alcance; Arquitectura no (plan) — coste bajo
Final: Ruling: declinado (Código) orden validación de motivo antes que de reserva — un motivo inválido nunca cancela, que es lo que espera una persona — coste nulo
Final: Ruling: no verificado (Spec) resultado de los tests — verificado por el hilo: gate `node --test` 5/5 sobre fc717b5, 7/7 tras la pasada; node --test aísla cada fichero en su proceso, así que app.test.js no comparte `bookings` con cancel.test.js
Final: Ruling: no verificado (Spec) cuál era el test de regresión del patch 0007 — patch.md no lo nombra y no hay historia anterior a be2104b; el test borrado (Sur mar) no fijaba el filtro por día — coste: el filtro por día sigue sin test propio, va como minor diferido
Final: minor (deferred): ningún test fija que `cancelar Norte mar` con Norte lun activa responda «sin reserva» (filtro por día del patch 0007)
Final: minor (deferred): un motivo inválido sobre una reserva activa no tiene test que compruebe que sigue activa
Final: minor (deferred): `canceladas` sin canceladas imprime una línea vacía
Final: minor (deferred): reasonOf es un parseo ad hoc; toma la siguiente palabra aunque sea otra opción
Final: minor (deferred): cancelBooking y voidBooking repiten buscar + «sin reserva» + cambio de estado
Final: minor (deferred): `reason` solo existe en las reservas canceladas (forma variable)
Final: minor (deferred): spec 0010 numera sus decisiones 1 y 3 y mete la del dev-lead entre las del agente
Final: Re-revisión: fc717b5..3e769a8, sdd-kit:effort-high + opus, limpia (4/4: 3 ADDRESSED, ruling del mensaje se sostiene)
Final: minor (deferred): test/cancel.test.js:22 no comprueba el resultado de su cancelación GIVEN y no hay reset de `bookings` entre tests: en la suite pasa porque el primer test usa el mismo motivo (traído por la pasada de fix, Minor)
Final: Ruling: cierre — spec «Capacidades» `bookings` de Modificadas a Nuevas: no existía capabilities/ y `capability merge` lo exige; no cambia requisitos ni THEN — coste nulo
