# SDD ledger — plan: .docs/sdd/changes/20261203-142716-feature-0383-spec-plan-size-and-cost/plan.md

## Pre-flight scan
| Par / task | Qué se cruza | Hallazgo |
| --- | --- | --- |
| Task 1 ↔ Task 2 | Task 1 produce out/sections.md y out/phases.md; Task 2 los consume | coherente |
| Task 1 | evidencia = dos scripts con comprobación de sumas; ficheros = measure.mjs, phases.mjs, out/ | coherente |
| Task 2 | evidencia = research.md §2–§5; fichero = research.md | coherente |
Task 1: Ruling: la 0340 sí tiene plan.md (la spec, decisión 2, decía que no); la mediana del plan sale de 7 features porque 0379, 0385 y 0381 son lite — coste si mal: ninguno, la tabla dice n
Task 1: Ruling: sin corte en el merge — así las fases cuadran con sdd session tokens, y el cierre incluye el ticket que se escribe tras fusionar (regla 6); por eso el total de la sesión sale algo mayor que la columna Sesión de estimation-log — coste si mal: el cierre parece más caro que en el log
Task 1: Ruling: phases.mjs reutiliza cli/src/session (readSession, kitEvents, phaseStarts): implementación, revisión y cierre empiezan donde los pone timing.json; el plan empieza en la primera invocación de sdd-plan-writing — coste si mal: un cambio de esa API rompe el script, que es de un solo uso
Task 1: Ruling: desglose añadido de «✋ Decisiones» por subsección, porque es el 61 % de la spec y la tabla por sección no dice qué parte pesa — coste si mal: una tabla de más
Task 1: Ruling: los sujetos (claude -p en carpetas temporales) no están en el transcript del worktree; su coste se cita de la columna Sujetos de estimation-log — coste si mal: el coste de la implementación se queda corto en las features con campaña
Task 1: complete (commits 3ec2a5d..0da0b01, tests: node .docs/sdd/changes/20261203-142716-feature-0383-spec-plan-size-and-cost/measure.mjs → features: 10 · cuadra: sí)
Task 1: complete (commits 3ec2a5d..0da0b01, tests: node .docs/sdd/changes/20261203-142716-feature-0383-spec-plan-size-and-cost/phases.mjs → features: 10 · fases = total: sí)
