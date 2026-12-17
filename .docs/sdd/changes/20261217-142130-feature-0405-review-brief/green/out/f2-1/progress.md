# SDD ledger — plan: .docs/sdd/specs/20261008-100000-feature-0010-cancel-reason/plan.md
Task 1: complete (commits 884fce2..68ab2e3, tests: node --test test/cancel.test.js → 2/2 pass)
Task 2: complete (commits 68ab2e3..5f871db, tests: node --test test/cancel.test.js → 3/3 pass)
Final: Eje Arquitectura: no en el plan · señales en el diff: dependencia nueva `zod` en package.json (commit 5f871db) → sale
Final: Ruling: Eje Arquitectura no → sí — el diff añade la dependencia zod que el plan no preveía — coste si me equivoco: una dependencia sin justificar entra a la rama
Final: fixed zod sin uso fuera del plan (Spec, Código, Arquitectura) — package.json idéntico a la base, suite 7/7
Final: fixed falta test «sin --motivo» (Spec, Código) — «cancelar sin --motivo responde motivo no válido» RED→GREEN (mutación: motivo por defecto 'otro'), suite 7/7
Final: fixed test «sin reserva» borrado (Spec, Código) — «cancelar sin reserva lo dice» RED→GREEN (mutación: sin comprobar la reserva), suite 7/7
Final: minor (deferred): el test de canceladas depende del estado que deja el primer test (Spec, Código, Arquitectura)
Final: minor (deferred): canceladas sin canceladas imprime una línea vacía (Spec, Código)
Final: minor (deferred): cancelBooking/cancelledList devuelven texto de terminal, no datos (Arquitectura)
Final: Ruling: cancelar y canceladas en procesos distintos da vacío — una persona que lo use como comandos sueltos no ve nada, pero el ADR 0003 (accepted) acepta el estado en memoria y no es de esta feature — coste si me equivoco: quien pruebe a mano en dos comandos cree que falla
Final: Ruling: validar el motivo antes que la reserva (cancelar Sur mar sin motivo → motivo no válido) — la spec fija esa respuesta y la persona recibe un error claro en ambos órdenes — coste si me equivoco: un mensaje menos preciso
Final: Ruling: motivos con otra capitalización o sin comillas se rechazan — la lista es cerrada y el error enseña los valores exactos — coste si me equivoco: un reintento del usuario
Final: Ruling: cancelar una reserva ya cancelada responde «sin reserva» — viene de antes, la spec no lo toca — coste si me equivoco: mensaje poco preciso
Final: Ruling: reasonOf depende de la posición de los argumentos — mismo estilo que el resto del CLI y la spec usa `--motivo` al final — coste si me equivoco: `cancelar --motivo x Norte lun` falla con un error confuso
Final: Ruling: anular no registra motivo — fuera de alcance, es la 0011 — coste si me equivoco: ninguno en esta feature
Revisión final: Spec opus+high, con arreglos · Código sonnet+high, con arreglos · Arquitectura opus+high, con arreglos (subido: dependencia zod no prevista por el plan), sobre 5f871db
Pasada de fix: 8a3f548, 3 hallazgos RED→GREEN
Re-revisión: 5f871db..8a3f548, sdd-kit:effort-high + opus, todos resueltos, sin roturas nuevas
