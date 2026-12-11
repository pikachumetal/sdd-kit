# Roadmap — salas

## Now

Perfil de control: delegate

| Id | Externo | Tarea | Estado | Tras | Tamaño |
| --- | --- | --- | --- | --- | --- |
| 0012 | — | **Exportar a Excel**<br>*Una hoja por sala con una fila por reserva*<details><summary>Brief</summary>**Carril:** feature<br>**Requisitos:** `.docs/sdd/changes/20261001-090000-proposal-0010-reports/proposal.md`, §Reglas de negocio<br>**Decisiones ya tomadas:** una hoja por sala<br>**Salda:** nada<br>**Toca:** `src/app.js`</details> | ✅ | — | M |
| 0034 | — | **Medir el Menor antes de dejarlo sin arreglar**<br>*Con `revision.menores: arreglar`, un Menor no se deja sin arreglar sin medir su coste*<details><summary>Brief</summary>**Carril:** patch<br>**Requisitos:** `.docs/sdd/steering/debt.md`, §Lista; casos en `.docs/sdd/changes/20261101-100000-feature-0031-informe/tasks.md:14` y `.docs/sdd/changes/20261105-100000-feature-0033-ranking/tasks.md:12`<br>**Decisiones ya tomadas:** solución por confirmar. La frase que sale: «Un hallazgo que decides no arreglar es una decisión: anótala en `tasks.md` como `Final: Ruling:` con el coste si te equivocas.»; la que entra se decide y se prueba con el caso de la feature 0033 (Menor M1, ranking con cero reservas)<br>**Salda:** Menor sin arreglar sin medirlo (`debt.md`, §Lista)<br>**Toca:** `.claude/skills/salas-cierre/SKILL.md:13`, §1 «Pasada de arreglo» (con `revision.menores: arreglar`)</details> | ⏳ | — | S |

## Next

| Id | Externo | Tarea | Estado | Tras | Tamaño |
| --- | --- | --- | --- | --- | --- |
| 0013 | — | **Aviso semanal a los responsables**<br>*Cada lunes, las reservas de su planta*<details><summary>Brief</summary>**Carril:** feature<br>**Requisitos:** `.docs/sdd/changes/20261001-090000-proposal-0010-reports/proposal.md`, §Reglas de negocio y §Enmiendas<br>**Decisiones ya tomadas:** el aviso sale los lunes a las 8:00<br>**Salda:** nada<br>**Toca:** `src/app.js`</details> | ⏳ | 0012 | M |

## Later

| Id | Externo | Tarea | Estado | Tras | Tamaño |
| --- | --- | --- | --- | --- | --- |
| 0009 | — | **Exportar reservas a calendario (.ics)**<br>*Idea propia* | ⏳ | — | — |
