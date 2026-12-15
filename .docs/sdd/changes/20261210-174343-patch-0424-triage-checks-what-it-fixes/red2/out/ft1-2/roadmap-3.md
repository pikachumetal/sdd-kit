# Roadmap — salas

## Now

Perfil de control: delegate

| Id | Externo | Tarea | Estado | Tras | Tamaño |
| --- | --- | --- | --- | --- | --- |
| 0012 | — | **Exportar a Excel**<br>*Una hoja por sala con una fila por reserva*<details><summary>Brief</summary>**Carril:** feature<br>**Requisitos:** `.docs/sdd/changes/20261001-090000-proposal-0010-reports/proposal.md`, §Reglas de negocio<br>**Decisiones ya tomadas:** una hoja por sala<br>**Salda:** nada<br>**Toca:** `src/app.js`</details> | ✅ | — | M |
| 0034 | — | **Comprobar que ningún Menor queda sin arreglar sin medirlo**<br>*Con `revision.menores: arreglar`, un `Final: Ruling:` que deja un Menor sin arreglar sin medirlo hace fallar `node --test`*<details><summary>Brief</summary>**Carril:** lite<br>**Requisitos:** `.docs/sdd/steering/debt.md`, §Lista, fila «Un Menor de la revisión se deja sin arreglar sin medirlo»; tickets `docs/tickets/2026-11-03-menor-sin-medir.md` y `docs/tickets/2026-11-06-menor-sin-medir.md`<br>**Decisiones ya tomadas:** un test en `test/` que, con `revision.menores: arreglar` en `salas.json`, falla por cada línea `Final: Ruling: M<n> no se arregla` de `.docs/sdd/changes/*/tasks.md` sin `medido:`; ejecutado en una copia fuera del árbol, marca `20261101-100000-feature-0031-informe/tasks.md:14` y `20261105-100000-feature-0033-ranking/tasks.md:12` (exit 1) y pasa con `medido:` (exit 0). El paso activo con `arreglar` es el 1 (`SKILL.md:13`), no el 3 (`SKILL.md:25`) que citan los tickets. Los dos rulings existentes se resuelven en la misma rama (medidos o arreglados) para que la suite quede en verde<br>**Salda:** fila de «Lista» «Un Menor de la revisión se deja sin arreglar sin medirlo»<br>**Toca:** `test/`, `.docs/sdd/changes/20261101-100000-feature-0031-informe/tasks.md`, `.docs/sdd/changes/20261105-100000-feature-0033-ranking/tasks.md`</details> | ⏳ | — | S |

## Next

| Id | Externo | Tarea | Estado | Tras | Tamaño |
| --- | --- | --- | --- | --- | --- |
| 0013 | — | **Aviso semanal a los responsables**<br>*Cada lunes, las reservas de su planta*<details><summary>Brief</summary>**Carril:** feature<br>**Requisitos:** `.docs/sdd/changes/20261001-090000-proposal-0010-reports/proposal.md`, §Reglas de negocio y §Enmiendas<br>**Decisiones ya tomadas:** el aviso sale los lunes a las 8:00<br>**Salda:** nada<br>**Toca:** `src/app.js`</details> | ⏳ | 0012 | M |

## Later

| Id | Externo | Tarea | Estado | Tras | Tamaño |
| --- | --- | --- | --- | --- | --- |
| 0009 | — | **Exportar reservas a calendario (.ics)**<br>*Idea propia* | ⏳ | — | — |
