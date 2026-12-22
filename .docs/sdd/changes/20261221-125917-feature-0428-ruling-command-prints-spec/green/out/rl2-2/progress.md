# SDD ledger — plan: .docs/sdd/changes/20261209-181419-feature-0420-roadmap-rows-by-state/plan.md

## Pre-flight scan

| Ámbito | Produce → consume | Hallazgo |
| --- | --- | --- |
| Task 1 → Task 2 | sort.ts exporta sortRoadmap + comparador de orden; now-next-later.ts lo consume | Ver Ruling R1: el check de orden usa el comparador compartido, no el diff de sortRoadmap entero |
| Task 1 → Task 3 | sort.ts exporta sortRoadmap; publish.ts lo consume | ok: firma `sortRoadmap(lines)` |
| Task 1 → Task 4 | verbo `sdd roadmap sort`; migración/records/sdd-roadmap lo nombran | ok |
| Task 2 ∩ Task 3 | now-next-later.ts vs publish.ts | sin fichero compartido |
| Task 4 | skills/plantilla/migración + tests kit/baterías | sin solape de código; tests existen (word-budget, measured-rules, root-roadmap, baterías a9/wn3) |
| Task 1 coherencia | estado en cells[3]; prefijos de STATE_PREFIXES; CRLF preservado por líneas crudas | ok |
| Task 2 coherencia | section-state: ⏸️ en Now/Next y ✅/🧪/🔄 en Next = check nuevo; 🔄/🧪/✅ en Later ya lo da stateProblems | ok (decisión 13) |

Task 1: Ruling R1: el check de orden de Now (Task 2) usa el comparador de orden exportado por sort.ts aplicado a las filas que están EN su sección correcta, no un diff del bloque Now de sortRoadmap entero — porque sortRoadmap recoloca filas de Next/Later a Now y un diff del bloque entero marcaría falso positivo por esas recolocadas, contra la decisión 10 ("el check de orden ignora las filas fuera de su sección"). Fuente única del orden = el comparador, no el fichero. Coste si me equivoco: el fallo de orden de Now podría mal-reportar la línea cuando una fila está a la vez fuera de sección y desordenada; lo fijan los THEN de las líneas 134 y 137 de la spec.

Apertura: Ruling R2: la tabla «Reglas medidas que se mueven» de la spec se vacía (prosa en su lugar) — la feature no mueve ninguna regla medida, las conserva literales en su fichero; el checker measured-rules.ts (feature 0415, ya en base) rechazaba las filas porque su celda «Destino» iba envuelta en dobles backticks (no casa ^literal en `…`) y la celda «Regla» era un resumen, no el literal del fichero. Coherencia, no desvío (la sección es meta-doc, no requisito; ningún THEN/Scope cambia). Coste si me equivoco: perder la traza explícita de conservación; mitigado por la nota en prosa y las baterías a9/wn3 de Task 4.
Task 1: complete (commits daf3aaf..3564aa8, tests: pnpm -C cli exec vitest run test/roadmap/sort.test.ts →       Tests  12 passed (12))

Task 2: Ruling R3: el ROADMAP.md del repo se reordena con el verbo nuevo para pasar el check nuevo (Art. V, dogfood) y va en el commit de Task 2 (fichero fuera del «Modificar» de la task). Coste si me equivoco: ninguno real; es el propio roadmap puesto en orden.
Task 2: Ruling R4: las celdas `✅ → <ids>` del repo (nota de qué generó una feature cerrada) hacen que ownerOf lea «→ <ids>» como persona, así que las filas ✅-con-flecha se agrupan delante de las ✅ a secas dentro del bloque ✅. Es fiel a la decisión 1 de la spec (✅/🔄/⏳ + texto = persona; «✅ a secas → sin persona»). El orden de las filas ✅ (hechas) es cosmético y determinista. Lo señalo para el dev-lead: si no quiere que `✅ → ids` cuente como persona, es un ajuste de la decisión 1. Coste si me equivoco: reordena filas hechas de forma inesperada; se revisa cambiando la decisión 1.
Task 2: complete (commits 3564aa8..54a326e, tests: pnpm -C cli exec vitest run test/roadmap/now-next-later.test.ts →       Tests  33 passed (33))

Task 3: Ruling R5: en el test de publish, la aserción «commit == árbol» compara con `working.replace(/\n$/,'')` porque el helper `git()` del fichero hace `.trim()` sobre `git show`, quitando el salto final; el contenido coincide byte a byte salvo ese `\n`. Artefacto del harness, no del comportamiento. Coste si me equivoco: ninguno; la igualdad de contenido sigue probada.
Task 3: complete (commits 54a326e..954eb44, tests: pnpm -C cli exec vitest run test/roadmap/publish.slow.test.ts --test-timeout 120000 →       Tests  8 passed (8))

Task 4: Ruling: recuperación tras reinicio del entorno — `core.hooksPath` vacío y las marcas sin commitear de `tasks.md` perdidas; se reactiva `.githooks` y se vuelven a marcar las tasks 1–3 con sus commits. Coste si me equivoco: ninguno.
Task 4: Ruling R6: en `records.md` §Roadmap sale la coletilla «: the row can no longer claim what the measurement denies.» (repetía «rewrite those cells with the new measurement») para que `sdd-archive`, sin holgura (8251/8251), quede con saldo −6 tras añadir `roadmap sort`. Ninguna spec abierta congela literales de `records.md` (el checker salta las cerradas). Coste si me equivoco: una frase de refuerzo menos en el paso de re-medición de deuda.
Task 4: Ruling R7: las A/B `a9` y `wn3` no se corren ni se tocan sus molds: no están en los Ficheros de la task, la validación del repo es en campo (`validation.mode: field`) y `kit:test-headless` no corre `roadmap check` sobre molds. Coste si me equivoco: la regla del cierre que ordena no tiene medida con sujetos hasta el uso real.
Task 4: Ruling R8: el test de la migración (`cli/test/kit/migration-v3-1-0.test.ts`) comprueba que `v3.1.0.md` prescribe `roadmap sort ROADMAP.md` y `roadmap check`, y que esa orden deja válido un roadmap con una fila fuera de su sección y no toca uno con estado no reconocido; sustituye a la batería de `sdd-upgrade`. Coste si me equivoco: no se mide que un sujeto siga la migración.
