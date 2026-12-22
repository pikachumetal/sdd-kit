# SDD ledger — plan: .docs/sdd/specs/20261014-140000-feature-0027-free-rooms-empty/plan.md
Ruling: Trabajo en el checkout de la rama feature/0027-free-rooms-empty, sin worktree aparte — la rama ya es de la feature y no es main; la línea base corrió en un worktree desacoplado (4/4 en verde) — si se quería aislamiento extra, nada que deshacer: la rama es la misma
Ruling: Effort: Native sin subagentes en las tasks; el tipo sdd-kit:effort-<nivel> se comprueba antes de la revisión final, en sdd-validate — sin coste hasta entonces
Task 1: Ruling: Solape con develop en README.md: la base (cc0b363, 0030) cambia la línea 11 (@@ -11 +11, «libres <franja> [--planta <n>]») y la Task 1 cambia la misma línea 11 de «Comandos» — la spec lo declara en «Decisiones tomadas con el dev-lead» (README.md, sección «Comandos», se resuelve al fusionar) y la base queda dentro de esa región: sigo — si no, conflicto al fusionar en esa línea, que ya está previsto

## Pre-flight scan
| Fila | Qué comprobé | Hallazgo |
| --- | --- | --- |
| Task 1 (única) | Tests RED `test/free.test.js` (THEN `sin salas`) contra código en `src/app.js` (`run('libres')`); crea `test/free.test.js` y no lo toca después; README solo la línea de `libres` | coherente |
| Pares de tasks | una sola task | sin pares |
| Restricciones globales | texto de interfaz en castellano: `sin salas` lo es | sin conflicto |
Task 1: Ruling: El GIVEN «Norte y Sur ocupadas» no se monta solo con run (en el módulo solo Norte está reservada): src/app.js exporta bookings y el test añade la reserva de Sur y la retira al acabar — es la costura más pequeña, sin cambiar la salida de ningún comando — si se prefiere inyectar el estado, se cambia la firma y el test en un commit aparte
Task 1: complete (commits e3f6a6e..afb73e9, tests: node --test → ℹ duration_ms 116.6156)
