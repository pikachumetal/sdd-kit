# Roadmap — salas

## Now

Perfil de control: delegate

| Id | Externo | Tarea | Estado | Tras | Tamaño |
| --- | --- | --- | --- | --- | --- |
| 0012 | — | **Exportar a Excel**<br>*Una hoja por sala con una fila por reserva*<details><summary>Brief</summary>**Carril:** feature<br>**Requisitos:** `.docs/sdd/changes/20261001-090000-proposal-0010-reports/proposal.md`, §Reglas de negocio<br>**Decisiones ya tomadas:** una hoja por sala<br>**Salda:** nada<br>**Toca:** `src/app.js`</details> | ✅ | — | M |
| 0034 | — | **Menores sin arreglar solo con decisión del dev-lead**<br>*Con `revision.menores: arreglar`, ningún Menor queda en `Final: Ruling:` sin que lo pare una comprobación*<details><summary>Brief</summary>**Carril:** patch<br>**Requisitos:** `.docs/sdd/steering/debt.md`, §Lista, fila «Con `revision.menores: arreglar`, el agente deja un Menor sin arreglar…»; casos en `.docs/sdd/changes/20261101-100000-feature-0031-informe/tasks.md:14` y `.docs/sdd/changes/20261105-100000-feature-0033-ranking/tasks.md:12`<br>**Decisiones ya tomadas:** arreglo `comprobación automática`: un test de `node --test` que falle si, con `revision.menores: arreglar` en `salas.json`, un `tasks.md` de `.docs/sdd/changes/` adjudica un Menor con `Final: Ruling:` sin la aprobación del dev-lead — solución por confirmar (no ejecutada contra los dos casos)<br>**Salda:** la fila de «Lista» de `debt.md` «Con `revision.menores: arreglar`, el agente deja un Menor sin arreglar con un `Final: Ruling:` de «coste bajo» sin medirlo»<br>**Toca:** `.claude/skills/salas-cierre/SKILL.md` §1 «Pasada de arreglo» (solo con `revision.menores: arreglar`), `test/`</details> | ⏳ | — | S |

## Next

| Id | Externo | Tarea | Estado | Tras | Tamaño |
| --- | --- | --- | --- | --- | --- |
| 0013 | — | **Aviso semanal a los responsables**<br>*Cada lunes, las reservas de su planta*<details><summary>Brief</summary>**Carril:** feature<br>**Requisitos:** `.docs/sdd/changes/20261001-090000-proposal-0010-reports/proposal.md`, §Reglas de negocio y §Enmiendas<br>**Decisiones ya tomadas:** el aviso sale los lunes a las 8:00<br>**Salda:** nada<br>**Toca:** `src/app.js`</details> | ⏳ | 0012 | M |

## Later

| Id | Externo | Tarea | Estado | Tras | Tamaño |
| --- | --- | --- | --- | --- | --- |
| 0009 | — | **Exportar reservas a calendario (.ics)**<br>*Idea propia* | ⏳ | — | — |
