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
Task 2: Ruling: «Hallazgos de la review» queda fuera del umbral de la spec: paga como registro, pero lo lee un agente (Principio 3) — coste si mal: el umbral de la spec sube 778 palabras
Task 2: Ruling: el umbral sale por encima de la mediana de hoy (4.875,5 frente a 3.863,5); la research lo dice y la bajada va en R1, como manda la decisión 6 — coste si mal: el aviso solo caza extremos
Task 2: complete (commits 0da0b01..b405cd1, tests: node -e 'const t=require('fs').readFileSync('.docs/sdd/changes/20261203-142716-feature-0383-spec-plan-size-and-cost/research.md','utf8');const ok=['O1','O2','O3','O4'].every(o=>new RegExp('\\| '+o+' [^\\n]*\\| cumple \\|').test(t))&&['R1','R2','R3','R4'].every(r=>t.includes('**'+r+' —'));console.log('objetivos y filas: '+(ok?'sí':'no'));process.exit(ok?0:1)' → objetivos y filas: sí)
Task 2: Ruling: el commit b405cd16f salió con el autor «Fixture <fixture@example.com>» (identidad git puesta por línea de comandos en esta sesión) y sin pre-commit (core.hooksPath vacío; reactivado después). Comprobaciones del pre-commit corridas a mano: rojo solo en subject-output-privacy.test.ts (2 tests), que también falla en develop bf4569ed1 por esa identidad — coste si mal: un commit con autor ajeno en develop
