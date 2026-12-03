---
id: 20261203-142716-feature-0383-spec-plan-size-and-cost
feature: 0383
title: Tasks — Spike: qué pesa en la spec y el plan, y en qué fase se va el coste del hilo
---

# Tasks

| Task | Estado | Commit |
| --- | --- | --- |
| 1 — Los dos scripts y sus tablas | hecha | `0da0b01` |
| 2 — `research.md` con el umbral y las filas | hecha | `252d7ce` |

Revisión final: Spec opus+high, con arreglos (3 Important, 9 Minor), sobre 252d7ce
Pasada de fix: juntada en el cierre, 12 hallazgos (3 Important y 9 Minor), verificados con measure.mjs y phases.mjs
Re-revisión: 252d7ce..pasada de fix, juntada en el cierre, sdd-kit:effort-high + opus, con hallazgos abiertos (1 de 12 sin cerrar y 1 Important nuevo), arreglados en el cierre — sin revisar: los arreglos de la re-revisión, juntados en el cierre


## Rulings

Task 1: Ruling: la 0340 sí tiene plan.md (la spec, decisión 2, decía que no); la mediana del plan sale de 7 features porque 0379, 0385 y 0381 son lite — coste si mal: ninguno, la tabla dice n
Task 1: Ruling: sin corte en el merge — así las fases cuadran con sdd session tokens, y el cierre incluye el ticket que se escribe tras fusionar (regla 6); por eso el total de la sesión sale algo mayor que la columna Sesión de estimation-log — coste si mal: el cierre parece más caro que en el log
Task 1: Ruling: phases.mjs reutiliza cli/src/session (readSession, kitEvents, phaseStarts): implementación, revisión y cierre empiezan donde los pone timing.json; el plan empieza en la primera invocación de sdd-plan-writing — coste si mal: un cambio de esa API rompe el script, que es de un solo uso
Task 1: Ruling: desglose añadido de «✋ Decisiones» por subsección, porque es el 61 % de la spec y la tabla por sección no dice qué parte pesa — coste si mal: una tabla de más
Task 1: Ruling: los sujetos (claude -p en carpetas temporales) no están en el transcript del worktree; su coste se cita de la columna Sujetos de estimation-log — coste si mal: el coste de la implementación se queda corto en las features con campaña
Task 2: Ruling: el umbral de la spec (4.875,5) queda por encima de su mediana (3.863,5): caza 4 extremos y no baja la mediana; se dice en §3.3 y la bajada va a R1, como manda la decisión 6 de la spec — coste si mal: un aviso que el dev-lead considere demasiado laxo
Task 2: Ruling: «Hallazgos de la review» fuera del umbral por su lector (un agente, Principio 3), aunque paga como registro — coste si mal: el umbral de spec bajaría 778 palabras si el dev-lead la cuenta
Final: Ruling: no verificado «0344, 32,02 frente a 30,11 $» — medido: 0,69 $ tras el merge; la research lo corrige (el resto, entre el commit de cierre y el merge) — coste si mal: ninguno, sale del script
Final: Ruling: no verificado «el gate cae en implementación» — ya no aplica: la revisión empieza en sdd-validate — coste si mal: ninguno
Final: Ruling: declinado «ruta fija D:/code/.worktrees/sdd-kit y transcripts locales» — script de un solo uso en un spike; R3 lo lleva a la CLI sin rutas fijas — coste si mal: no se reproduce en otra máquina
Final: Ruling: declinado «R2 solo cubre specs full» — diseño de la fila futura, va a su spec — coste si mal: ninguno ahora
Final: Ruling: declinado «sesión retomada desde otro checkout» — fuera de la spec y sin caso en la muestra — coste si mal: una feature así saldría corta
Task 1: Ruling: Read de skill solo cuenta en dist/skills: leer skills/<n>/SKILL.md para editarla no abre fase — coste si mal: una skill cargada desde skills/ no marcaría frontera

Superados por la pasada de fix: el ruling de la Task 2 sobre «Hallazgos» fuera del umbral (entra, regla literal del dev-lead) y el de la Task 1 sobre Read en dist/skills (quitado: clock.ts no guarda la ruta).

