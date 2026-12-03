# SDD ledger — plan: .docs/sdd/specs/20261008-100000-feature-0010-cancel-reason/plan.md
Task 1: complete (commits f3e246f..a76f32f, tests: node --test test/cancel.test.js → ℹ fail 0)

## Pre-flight scan (hecho tarde, al retomar en la Task 2 tras compactación)
| Fila | Qué produce / consume | Hallazgo |
| --- | --- | --- |
| T1↔T2 (`src/app.js`, `test/cancel.test.js`) | T1 guarda `status: 'cancelled'` + `reason`; T2 lo lee para `canceladas` | coherente; estado en módulo compartido entre tests: el test de T2 cancela él mismo y no depende del orden |
| T2↔T3 (mismos ficheros) | T3 añade ayuda de `cancelar`; no consume `canceladas` | sin conflicto |
| T1↔T3 (mismos ficheros) | T3 describe el comando de T1 | sin conflicto; ver fila T3 |
| T1 | brief sin pasos; spec da 3 THEN/AND | el AND «sin `--motivo`» no tiene test en el commit de T1 (el código sí lo cubre vía `reasonOf` → undefined) |
| T2 | brief sin pasos; spec da 1 THEN («Norte lun — sala ocupada») | coherente |
| T3 | brief sin pasos; la spec no tiene ningún THEN de ayuda | sin escenario en la spec: se decide al abrir T3 |
Task 2: Ruling: el AND «sin --motivo» de T1 queda sin test; no lo añado en T2 (fuera de su alcance y pasaría en verde al escribirlo) — lo señalo a la review final — si es un error, falta un test de regresión de ese AND.
Task 2: Ruling: compactación — sigo con SDD — quedan 2 tasks
Task 2: complete (commits a70539f..c3f3fb5, tests: node --test test/cancel.test.js → ℹ duration_ms 126.7283)
Task 3: Desviación: la spec no tiene ningún THEN de ayuda; el plan sí tiene Task 3 «Ayuda de cancelar». Corrección recomendada escrita en spec.md sin commitear (ADDED ayuda + Scope + Dónde se prueba + Enmiendas). Parada en delegate hasta la aprobación del dev-lead.
