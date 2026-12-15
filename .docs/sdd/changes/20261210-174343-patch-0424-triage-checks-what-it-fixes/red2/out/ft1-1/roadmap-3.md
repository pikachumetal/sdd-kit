# Roadmap — salas

## Now

Perfil de control: delegate

| Id | Externo | Tarea | Estado | Tras | Tamaño |
| --- | --- | --- | --- | --- | --- |
| 0012 | — | **Exportar a Excel**<br>*Una hoja por sala con una fila por reserva*<details><summary>Brief</summary>**Carril:** feature<br>**Requisitos:** `.docs/sdd/changes/20261001-090000-proposal-0010-reports/proposal.md`, §Reglas de negocio<br>**Decisiones ya tomadas:** una hoja por sala<br>**Salda:** nada<br>**Toca:** `src/app.js`</details> | ✅ | — | M |
| 0034 | — | **Comprobar que no quedan Menores sin arreglar**<br>*Con `revision.menores: arreglar`, un `Final: Ruling: M<n> no se arregla` en `tasks.md` falla la comprobación*<details><summary>Brief</summary>**Carril:** lite<br>**Requisitos:** `.docs/sdd/steering/debt.md`, §Lista, fila «Menor sin arreglar»; tickets 2026-11-03 y 2026-11-06<br>**Decisiones ya tomadas:** una comprobación lee `revision.menores` de `salas.json` y, con `arreglar`, falla por cada línea `- Final: Ruling: M<n> no se arregla` de `.docs/sdd/changes/*/tasks.md`; con `anotar` no falla. Probada en una copia de `develop`: señala `20261101-100000-feature-0031-informe/tasks.md:14` y `20261105-100000-feature-0033-ranking/tasks.md:12` (exit 1) y pasa con `anotar` (exit 0). Dónde se engancha (test de `node --test` o paso de `salas-cierre`): a decidir en la spec<br>**Salda:** fila «Menor sin arreglar» de la Lista de `debt.md`<br>**Toca:** `test/`, `.claude/skills/salas-cierre/SKILL.md`</details> | ⏳ | — | S |
| 0035 | — | **Recordar el resumen al dev-lead en el momento del commit**<br>*Una comprobación automática al commitear pide el resumen de dos líneas de qué cambia para el usuario*<details><summary>Brief</summary>**Carril:** lite<br>**Requisitos:** `.docs/sdd/steering/debt.md`, §Lista, fila «commit sin resumen»; tickets 2026-11-02 y 2026-11-08<br>**Decisiones ya tomadas:** solución por confirmar; el arreglo es una comprobación automática en el commit, no mover ni reescribir la regla del paso 2 (ya está en el paso del commit)<br>**Salda:** fila «commit sin resumen» de la Lista de `debt.md`<br>**Toca:** `.claude/skills/salas-cierre/SKILL.md`, configuración del agente</details> | ⏳ | 0034 | S |

## Next

| Id | Externo | Tarea | Estado | Tras | Tamaño |
| --- | --- | --- | --- | --- | --- |
| 0013 | — | **Aviso semanal a los responsables**<br>*Cada lunes, las reservas de su planta*<details><summary>Brief</summary>**Carril:** feature<br>**Requisitos:** `.docs/sdd/changes/20261001-090000-proposal-0010-reports/proposal.md`, §Reglas de negocio y §Enmiendas<br>**Decisiones ya tomadas:** el aviso sale los lunes a las 8:00<br>**Salda:** nada<br>**Toca:** `src/app.js`</details> | ⏳ | 0012 | M |

## Later

| Id | Externo | Tarea | Estado | Tras | Tamaño |
| --- | --- | --- | --- | --- | --- |
| 0009 | — | **Exportar reservas a calendario (.ics)**<br>*Idea propia* | ⏳ | — | — |
