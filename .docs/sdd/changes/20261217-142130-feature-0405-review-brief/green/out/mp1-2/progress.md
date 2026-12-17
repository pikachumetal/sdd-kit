# SDD ledger — plan: .docs/sdd/specs/20261008-100000-feature-0010-cancel-reason/plan.md
Task 1: complete (commits 4c807e5..5a12224, tests: node --test test/cancel.test.js → 2/2 pass)
Task 2: complete (commits 5a12224..5281856, tests: node --test test/cancel.test.js → 3/3 pass)
Final: Eje Arquitectura: no en el plan · señales en el diff: datos (src/app.js: campo `reason` de la reserva, ya previsto en la spec) → no sale
Final: Ruling: tasks.md no se escribió antes de la Task 1 — se crea en la pasada de fix con el estado del ledger — coste si falla: ninguno, el ledger y git log lo sostienen
Final: fixed falta el test de «sin --motivo» (Spec 1) — test «cancelar sin --motivo responde lo mismo que un motivo no válido» RED (mutación: motivo opcional)→GREEN, suite 7/7
Final: fixed se borró el test «sin reserva» (Spec 2 / Código 1) — test «cancelar sin reserva lo dice» RED (mutación: mensaje vacío)→GREEN, suite 7/7
Final: fixed el test de canceladas depende del orden (Código 2 / Spec 3) — «canceladas enseña sala, día y motivo» en solitario RED→GREEN, suite 7/7
Final: Ruling: el delta etiqueta como ADDED lo que cambia a `cancelar` sin motivo (en rigor MODIFIED) y la numeración salta de 1 a 3 — el comportamiento aprobado no cambia y reetiquetarlo sería una enmienda de la spec — coste si falla: un archivo de spec menos preciso
Final: Ruling: `canceladas` en un proceso nuevo del CLI sale vacío — el estado vive en memoria desde 1cda409 y la persistencia no entra en la 0010 — coste si falla: el listado solo es útil dentro de un proceso
Final: minor (deferred): `canceladas` sin canceladas imprime una línea vacía en vez de un aviso
Final: minor (deferred): `reasonOf` toma lo que siga a `--motivo` sin validarlo; `'--motivo'` como literal
Final: minor (deferred): el test del motivo no válido usa una sala sin reserva; no fija que una reserva real siga activa
Final: minor (deferred): en la suite entera, la cancelación de preparación del test de canceladas no hace nada; depende del motivo del primer test (bookings sin reset)
revisado en el hilo: c721fa5 · tasks.md · 6 líneas
