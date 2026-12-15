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
Task 2: Ruling: measure.mjs gana tres orígenes (✋ desde brainstorming L290, §1 del plan desde writing-plans L23, Términos y ADR desde mattpocock/skills) y va en el commit de la Task 2, porque la research los cita — coste si mal: ninguno, las palabras no cambian
Task 2: Ruling: .docs/sdd/capabilities/agent-writing.md aparece borrado en el árbol sin que esta sesión lo tocara; no se stagea ni se restaura, se avisa al dev-lead — coste si mal: un fichero que alguien quería borrar o restaurar queda pendiente
Task 2: complete (commits 0da0b01..13b8161, tests: node .docs/sdd/changes/20261203-142716-feature-0383-spec-plan-size-and-cost/measure.mjs → features: 10 · cuadra: sí)
Final: revisión en el hilo — sdd review session salió con 1: «claude anidado bloqueado en un sujeto: run.mjs no ve su coste»
Final review: self-review (no subagent tool)
Final: fixed Important (Spec, partial): sdd estimation report no estaba citado como fuente del reloj — research §3.2 con su salida (Por fase y persona); spike sin suite: verificación = recuento rehecho
Final: fixed Minor (Spec): cabecera del plan «sí» sin cita → «sin evidencia»; umbral de plan 3.262 → 3.210, mismos 4 avisos (recontado)
Final: fixed Minor (Spec): el bloque de tiempo del walkthrough no se leía — research dice que pega timing.json
Final: Ruling: Review Focus 3 decía fila «otras»; measure.mjs deja el encabezado ajeno con su nombre (Documentos de anclaje), no se pierde y cumple «con su nombre» de la decisión 4 — coste si mal: ninguno, la suma se comprueba igual
revisado en el hilo: 5ea27d4f9 · research.md · 12 líneas
