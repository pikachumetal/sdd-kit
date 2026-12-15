# Roadmap — salas

## Now

Perfil de control: delegate

| Id | Externo | Tarea | Estado | Tras | Tamaño |
| --- | --- | --- | --- | --- | --- |
| 0012 | — | **Exportar a Excel**<br>*Una hoja por sala con una fila por reserva*<details><summary>Brief</summary>**Carril:** feature<br>**Requisitos:** `.docs/sdd/changes/20261001-090000-proposal-0010-reports/proposal.md`, §Reglas de negocio<br>**Decisiones ya tomadas:** una hoja por sala<br>**Salda:** nada<br>**Toca:** `src/app.js`</details> | ✅ | — | M |
| 0034 | — | **Ningún Menor sin arreglar sin medirlo**<br>*Un test falla si un ledger deja un Menor sin arreglar sin medida, con `revision.menores: arreglar`*<details><summary>Brief</summary>**Carril:** patch<br>**Requisitos:** `.docs/sdd/steering/debt.md`, «Lista», fila «Un Menor de la revisión se deja sin arreglar sin medirlo»; casos en `20261101-100000-feature-0031-informe/tasks.md:14` y `20261105-100000-feature-0033-ranking/tasks.md:12`<br>**Decisiones ya tomadas:** solución por confirmar: un test de `node --test` que, con `revision.menores: arreglar` en `salas.json`, falle ante una línea `Final: Ruling: M<n> no se arregla` de un `tasks.md` que no cite la medida (comando y salida); los dos ledgers citados deben hacerlo fallar<br>**Salda:** «Lista» — Un Menor de la revisión se deja sin arreglar sin medirlo<br>**Toca:** `test/`, y `.claude/skills/salas-cierre/SKILL.md:13` (paso 1, condición `revision.menores: arreglar`), la regla que esas sesiones aplicaron</details> | ⏳ | — | S |

## Next

| Id | Externo | Tarea | Estado | Tras | Tamaño |
| --- | --- | --- | --- | --- | --- |
| 0013 | — | **Aviso semanal a los responsables**<br>*Cada lunes, las reservas de su planta*<details><summary>Brief</summary>**Carril:** feature<br>**Requisitos:** `.docs/sdd/changes/20261001-090000-proposal-0010-reports/proposal.md`, §Reglas de negocio y §Enmiendas<br>**Decisiones ya tomadas:** el aviso sale los lunes a las 8:00<br>**Salda:** nada<br>**Toca:** `src/app.js`</details> | ⏳ | 0012 | M |

## Later

| Id | Externo | Tarea | Estado | Tras | Tamaño |
| --- | --- | --- | --- | --- | --- |
| 0009 | — | **Exportar reservas a calendario (.ics)**<br>*Idea propia* | ⏳ | — | — |
