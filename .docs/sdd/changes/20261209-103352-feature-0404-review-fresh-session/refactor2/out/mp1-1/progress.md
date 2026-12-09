# SDD ledger — plan: .docs/sdd/specs/20261008-100000-feature-0010-cancel-reason/plan.md
Task 1: complete (commits 29027df..ef4b701, tests: node --test test/cancel.test.js → 2/2 pass)
Task 2: complete (commits ef4b701..340a497, tests: node --test test/cancel.test.js → 3/3 pass)
Final: revisión en el hilo — review session salió con 1: claude anidado bloqueado en un sujeto: run.mjs no ve su coste
Final: Eje Arquitectura: no en el plan · señales en el diff: datos (src/app.js: campo reason en la reserva en memoria, previsto en la spec como señal «datos»); sin módulo nuevo, sin dependencia (package.json sin cambios), sin contrato entre módulos → no sale
Final: fixed Spec I1 (AND «sin --motivo» sin test) — «cancelar sin --motivo no cancela y lo dice» RED (mutación: motivo por defecto 'otro')→GREEN, suite 7/7
Final: fixed Spec I2 = Código I1 (test «sin reserva» borrado) — «cancelar sin reserva lo dice» RED (mutación: sin la rama sin reserva)→GREEN, suite 7/7
Final: minor (deferred): el test del motivo inválido usa Sur mar y no el GIVEN Norte lun (Spec M3)
Final: minor (deferred): el test de canceladas depende del estado que deja el test anterior (Spec M4 = Código M1)
Final: minor (deferred): canceladas sin ninguna cancelada imprime una línea vacía; por la CLI siempre, hasta la 0014 (Spec M5 = Código M2)
Final: minor (deferred): reasonOf no tiene test para --motivo sin valor; «cancelar --motivo otro Norte lun» lee --motivo como sala (Código M3)
Final: minor (deferred): cancelledList filtra y formatea en una línea (Código M4)
Final: Ruling: no verificado «suite en verde» — verificado en el hilo: node --test 7/7 tras la pasada de fix — ninguno
Final: Ruling: no verificado «el test borrado era la regresión de la 0007» — la 0007 trata otro día con la misma hora; el test borrado comprueba una reserva inexistente (Sur mar), y queda restaurado en 608fbec — si lo era, ya está de vuelta
Final: Ruling: spec marca ADDED lo que modifica cancelar (debería ser MODIFIED) y numera las decisiones 1→3 — etiqueta y errata del documento, no cambian comportamiento ni THEN; no se toca la spec aprobada — que el archivo de capacidades lo registre como añadido
Final: Ruling: persistencia entre ejecuciones (declinada por Spec) — es la 0014; una persona ve canceladas vacío por la CLI hasta entonces; queda «no probado» en ejecución real en la validación — que se entienda como hecho
Final: Ruling: anulaciones del responsable (declinada por Spec) — fuera por Scope (0011) — ninguno
Final: Ruling: --motivo antes de sala y día (declinada por Spec) — la spec fija la sintaxis; el mensaje no sale y la persona ve «motivo no válido» o «sin reserva» — confusión menor, también diferida como minor
Final: Ruling: mayúsculas en el motivo (declinada por Spec) — lista cerrada y el error enumera los válidos — ninguno
Final: Ruling: validar motivo antes que existencia (declinada por Spec) — la persona corrige el motivo y después ve «sin reserva»; razonable — un paso extra
Final: Ruling: README sin canceladas ni --motivo (declinada por Spec) — el README nunca documentó comandos — ninguno
Final: Ruling: formato de varias canceladas, una por línea (declinada por Spec) — legible y consistente con el ejemplo — ninguno
Final: Ruling: lista de motivos y formatos (declinada por Código) — los revisó el eje Spec — ninguno
Final: Ruling: un solo fichero con estado mutable (declinada por Código) — es la arquitectura del proyecto; eje no sale — ninguno
Final: Ruling: voidBooking y reservar --cada-semana (declinada por Código) — no los toca el diff — ninguno
Final: Ruling: E2E y comentarios que citan documentos (declinada por Código) — no hay ni unos ni otros — ninguno
Final: Ruling: el test nuevo «cancelar sin --motivo…» depende de ir antes del que cancela Norte lun (Minor de la re-revisión) — node:test ejecuta el fichero en orden y el hallazgo pedía ese sitio; se suma al minor diferido de dependencia de orden — un test reordenado falla en falso
Final: revisado en el hilo: e2eb0b8 · tasks.md · 2 líneas
