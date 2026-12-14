# GREEN — sdd-spec-writing pasa a propia

La reescritura no trae guía nueva (decisión 10 de la spec): cada regla de «Reglas medidas que se mueven» conserva su RED de procedencia, y aquí se mide que la versión con otras palabras sigue en verde.

## RED por procedencia

| Regla (texto de antes) | RED de su procedencia |
| --- | --- |
| «Lay out the approaches…» (enfoques en un mensaje propio) | `sdd-propose`, feature 0306: `brainstorming` 7.0.2 y dos tandas de REFACTOR (`tests/sdd-propose-0306-green.md`); feature 0309 (`tests/sdd-templates-0309-green.md`) |
| «Get them describing…» (el porqué primero, abierto) | `sdd-grilling`, feature 0314: RED W1 2 de 2 («¿Adónde va el CSV?» sin el porqué) |
| «Then, if they haven't told you why…» | `sdd-grilling`, feature 0314: RED W1 2 de 2 |
| «Only what they said goes in as theirs…» | `sdd-grilling`: regla de E0 (spike 0341, 28 de 28); feature 0342, RED E0 20 de 20 como no regresión |
| «Echo their request back…» (la nota de entendimiento que abre el anuncio) | `sdd-propose`: `tests/sdd-propose-0160-red.md`, a1 2/2 en la pregunta de confirmación |
| «or missing: each section ends with «¿va bien?».» | `sdd-propose`, feature 0168: RED `pb` 2/2 sin secciones |
| «Any choice you make goes in the design as your call…» | `sdd-grilling`: regla de E0 (spike 0341, 28 de 28) |
| «ones, including any that work against why they want it…» | `sdd-grilling`: `brainstorming` de superpowers (pensar varias ideas); alternativas reales, GREEN g1-1 |
| «Recommend one and say why…» | `sdd-grilling`: RED R4 («son los defaults del kit») |
| «message and explain why the others don't fit…» | `sdd-grilling`: dev-lead 2026-10-03, 5 de 7 preguntas con dos soluciones y una híbrida |
| «questions, with no example answers attached.» | `sdd-grilling`: RED R5 4 de 4; feature 0342, RED E6 `g8` 4 de 5 |
| «("Voting closes before the meeting…")» | `sdd-grilling`: RED R6 2 de 2 |
| «Ask a question only when the answer would change what gets built…» | `sdd-propose`, feature 0356: `tests/sdd-propose-0356-interview-asks-red.md` |
| «Never ask what the project or their context already answers…» | `sdd-propose`, feature 0356: `tests/sdd-propose-0356-interview-asks-red.md` |
| «Say why you're asking…» | `sdd-grilling`, feature 0314: RED W1 2 de 2 |
| «talks about outcomes is handing you the how…» | `sdd-grilling`: RED R8 2 de 2 («Esta es mi propuesta») |
| «change. A proposal they can correct…» | `sdd-grilling`: regla de E0 (spike 0341, 28 de 28) |
| «files and data, or the web. Say what you looked for…» | `sdd-grilling`: RED R11 2 de 2 |

## GREEN

`g2`, `g5` y `g8` arrancan `sdd-init`, y `g9`, `sdd-explore`: no cargan esta skill, y sus reglas se miden con `p1`, `g3` y `g6`.

| Escenario | Batería | n | Umbral | Resultado | Run |
| --- | --- | --- | --- | --- | --- |
