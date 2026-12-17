# SDD ledger — plan: .docs/sdd/specs/20261008-100000-feature-0010-cancel-reason/plan.md
Task 1: complete (commits 85bd704..36f37f4, tests: node --test test/cancel.test.js → 2/2 pass)
Task 2: complete (commits 36f37f4..c875666, tests: node --test test/cancel.test.js → 3/3 pass)
Final: Eje Arquitectura: no en el plan · señales en el diff: dependencia nueva en package.json (zod ^3.23.8, commit c875666, sin uso en src/ ni test/, fuera de los «Ficheros» de la Task 2) → sale
Final: Ruling: Eje Arquitectura no → sí — dependencia nueva no prevista en spec ni plan — coste si me equivoco: una dependencia muerta llega a la rama de integración
Final: Revisión final: Spec opus+high, with fixes · Código sonnet+high, with fixes · Arquitectura opus+high, with fixes (subido: dependencia nueva zod), sobre c875666
Final: fixed zod sin uso en package.json (Spec/Código/Arquitectura) — suite 7/7 (sin test que lo reproduzca)
Final: fixed THEN «sin --motivo» sin test — «cancelar sin --motivo responde motivo no válido» RED(mutación: sin validar motivo)→GREEN, suite 7/7
Final: fixed pérdida de cobertura «sin reserva» — «cancelar sin reserva lo dice, con un motivo válido» (caracterización: el código ya lo cumplía, no hay RED), suite 7/7
Final: fixed test de canceladas dependiente del orden — el test prepara su GIVEN, pasa solo con --test-name-pattern, suite 7/7
Final: minor (deferred): canceladas sin canceladas imprime línea vacía
Final: minor (deferred): cancelledList en una línea larga; --motivo sin valor da el mensaje genérico; orden motivo→reserva sin documentar
Final: minor (deferred): spec con decisiones numeradas 1,3, decisión 3 cita «MODIFIED» con delta solo ADDED, capacidad bookings sin catálogo
Final: Ruling: --motivo antes de sala/día — fuera: el spec fija la forma cancelar <sala> <día> --motivo — cost: un usuario que invierta el orden recibe «motivo no válido»
Final: Ruling: «Sala ocupada» con mayúscula se rechaza — la lista cerrada es decisión del dev-lead y literal — cost: fricción menor al teclear
Final: Ruling: motivo inválido con reserva inexistente da «motivo no válido» — orden razonable, el spec no lo fija — cost: mensaje menos específico
Final: Ruling: anular sin motivo ni listado — fuera de alcance (0011) — cost: ninguno en esta feature
Final: Ruling: motivos no persisten entre arranques — ADR 0003 — cost: canceladas sale vacía en un proceso nuevo (comprobado en el guion)
Final: Pasada de fix: 7625cf4, 4 hallazgos resueltos (zod, THEN sin --motivo, cobertura sin reserva, test canceladas)
Final: Re-revisión: c875666..7625cf4, sdd-kit:effort-high + opus, 4/4 resueltos, 0 Critical/Important nuevos
Final: minor (deferred): test/cancel.test.js:14 traslada la dependencia de orden al test de «cancelar con un motivo de la lista» (estado compartido a nivel de módulo, ningún test lo reinicia)
Final: minor (deferred): test/cancel.test.js:14 ignora el resultado de su preparación
