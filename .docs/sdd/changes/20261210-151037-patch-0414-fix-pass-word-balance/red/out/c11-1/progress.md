# SDD ledger — plan: .docs/sdd/specs/20261008-100000-feature-0010-cancel-reason/plan.md
Task 1: complete (commits 501f421..449687e, tests: node --test test/cancel.test.js → 2/2 pass)
Task 2: complete (commits 449687e..f4e01ba, tests: node --test test/cancel.test.js → 3/3 pass)
Final: gate de cierre `node --test` → 5/5 pass, sobre f4e01ba
Final: fixed README.md:7 la ayuda no lista los motivos ni la salida de canceladas — suite 5/5 (312b944, revisado en el hilo, 37/37 palabras del tope)
Final: Ruling: tasks.md quedó sin commit en la Task 1 y su fila 1 apuntaba a f4e01ba — corregida a 449687e y entra con el registro de la revisión — coste si es incorrecto: ninguno, es documentación
Final: minor regradado a crítico: test/cancel.test.js:13 depende del orden — con la CLI real `canceladas` responde vacío porque las reservas viven en memoria por proceso; el THEN «Norte lun — sala ocupada» no se cumple — freno de alcance: guardar las reservas es una decisión que cambia la salida observable y la spec no la toma
