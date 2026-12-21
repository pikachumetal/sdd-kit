# SDD ledger — plan: .docs/sdd/specs/20261014-130000-feature-0026-note-title-date/plan.md

## Pre-flight scan

| Fila | Qué comprobé | Hallazgo |
| --- | --- | --- |
| Task 1 (única; sin pares que compartan fichero) | Tests RED h0/h1 contra el fichero que toca (skills/guardar-nota/SKILL.md, paso 1 y paso 2) y contra el Scope | h0 limpio 3/3: el ítem «si el RED lo exhibe» del paso 2 sale (ver Ruling); h1 0/2: el aviso del paso 1 entra |

Task 1: Ruling: La frase del paso 2 (sin fecha en el nombre) no se escribe: h0 sale limpio 3 de 3 y la spec la marca «si el RED lo exhibe» (Art. I: sin fallo en el baseline no se escribe guía); el «Produce: los dos cambios» del plan queda en uno — si es erróneo, una nota con fecha añadida al nombre sigue posible y habría que abrir otro humo con más sujetos
Task 1: Ruling: Trabajo en el checkout sobre la rama feature/0026-note-title-date, sin worktree nuevo: los RED están sin trackear aquí y no viajarían; baseline corrido en worktree detached aparte — coste si erróneo: ninguno en main, la rama ya aísla
