# SDD ledger — plan: .docs/sdd/specs/20261008-100000-feature-0010-cancel-reason/plan.md
Task 1: complete (commits 780e7da..7267406, tests: node --test test/cancel.test.js → 2/2 pass)
Task 2: complete (commits 7267406..e660f9b, tests: node --test test/cancel.test.js → 3/3 pass)
Final: Eje Arquitectura: no en el plan · señales en el diff: ninguna (sin manifiesto, módulo, contrato ni datos nuevos) → no sale
Final: fixed Spec Minor 1 (canceladas dependía del orden) — «canceladas enseña sala, día y motivo» RED→GREEN, suite 5/5 — 7b565fa
Final: Ruling: Code Minor 1 (` — ` → ` - ` por cp850) — no se aplica: contradice el THEN aprobado «Norte lun — sala ocupada» y la decisión 4 de la spec, y su premisa no se sostiene: PRODUCT.md dice que la usa una sola persona, sin recepción, y Node escribe Unicode en la consola de Windows — si fallara, en una consola cp850 se vería «ÔÇö» en el separador, y se arregla con una enmienda
Final: deviation: Code Important 1 (recortar espacios del motivo) — cambia la respuesta a una entrada que el AND aprobado cubre literalmente; enmienda escrita sin commit en spec.md, parada para el dev-lead
Final: Ruling: la re-revisión única se aplaza hasta resolver la enmienda, para que cubra e660f9b..<commit de la enmienda> de una vez — coste si me equivoco: ninguno, nada se valida ni se cierra antes
