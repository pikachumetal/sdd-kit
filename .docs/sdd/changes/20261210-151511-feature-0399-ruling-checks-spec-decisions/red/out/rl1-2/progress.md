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
Task 2: Ruling: measure.mjs da el origen de tres secciones más (✋, regla de brainstorming L290; «1. Decisiones técnicas», §1.1 de writing-plans L23; «Términos y ADR», mattpocock/skills) — se buscaron en los clones al escribir el veredicto — coste si mal: un origen mal atribuido en la tabla, sin cambio en las cifras
Task 2: complete (commits 0da0b01..e441fd4, tests: node .docs/sdd/changes/20261203-142716-feature-0383-spec-plan-size-and-cost/measure.mjs → features: 10 · cuadra: sí)
Final: revisión en el hilo — review session salió con 1: «claude anidado bloqueado en un sujeto: run.mjs no ve su coste»
Final review: self-review (no subagent tool)
Final: fixed Important «umbral sin Hallazgos de la review, que la tabla da por pagada» — research §3.3: 5.653,5 hoy y 4.875,5 tras R1; mismos 4 avisos — node measure.mjs → features: 10 · cuadra: sí
Final: fixed Important «fronteras de implementación y revisión distintas de la spec ✋ 7» — phases.mjs abre la implementación en sdd-implement y la revisión en sdd-validate — node phases.mjs → features: 10 · fases = total: sí
Final: fixed Important «sdd estimation report no se corrió» — research §3.2 cita su tabla por fase (74 tareas del proyecto; no filtra por feature)
Final: fixed Minor «filas R sin talla S/M/L» — research §5
Final: Ruling: frontera por Read de SKILL.md (plan, decisión 4) no implementada — en la muestra hay un solo Read, el de sdd-spec-approval en la 0387, dentro de la fase spec: no mueve ninguna frontera — coste si mal: ninguno en esta muestra
Final: Ruling: las secciones sin plantilla salen con su nombre, no en una fila «otras» (spec, decisión 4) — dicen más con su nombre, y la comprobación de sumas las cubre igual — coste si mal: una tabla con dos filas sueltas
Final: Ruling: measure.mjs fija los orígenes con ruta y línea en un mapa en vez de leerlos con git show — se comprobaron a mano en los clones (superpowers v7.0.2, Spec Kit, OpenSpec) en esta sesión — coste si mal: una cita que no se vuelve a comprobar sola
Final: re-revisión no despachada (sin herramienta de subagentes) — 92cadbb queda sin revisar
Final: Ruling: tasks.md modificado al empezar el cierre — son los rulings que pegó el Finish de Native en esta sesión, en la carpeta del cambio; se tratan como borrador del cierre (paso 2 completa tasks.md) — coste si mal: ninguno, no hay cambios ajenos
