# Roadmap — salas

## Now

Perfil de control: delegate

| Id | Externo | Tarea | Estado | Tras | Tamaño |
| --- | --- | --- | --- | --- | --- |
| 0012 | — | **Exportar a Excel**<br>*Una hoja por sala con una fila por reserva*<details><summary>Brief</summary>**Carril:** feature<br>**Requisitos:** `.docs/sdd/changes/20261001-090000-proposal-0010-reports/proposal.md`, §Reglas de negocio<br>**Decisiones ya tomadas:** una hoja por sala<br>**Salda:** nada<br>**Toca:** `src/app.js`</details> | ✅ | — | M |

## Next

| Id | Externo | Tarea | Estado | Tras | Tamaño |
| --- | --- | --- | --- | --- | --- |
| 0013 | — | **Aviso semanal a los responsables**<br>*Cada lunes, las reservas de su planta*<details><summary>Brief</summary>**Carril:** feature<br>**Requisitos:** `.docs/sdd/changes/20261001-090000-proposal-0010-reports/proposal.md`, §Reglas de negocio y §Enmiendas<br>**Decisiones ya tomadas:** el aviso sale los lunes a las 8:00<br>**Salda:** nada<br>**Toca:** `src/app.js`</details> | ⏳ | 0012 | M |
| 0034 | — | **Hook de pre-commit que corre `npm test`**<br>*Ningún commit sale con la suite en rojo*<details><summary>Brief</summary>**Carril:** patch<br>**Requisitos:** `.docs/sdd/steering/debt.md`, «Lista», fila «El agente commitea sin correr `npm test`» (dos casos, sesiones de 4–5 h)<br>**Decisiones ya tomadas:** arreglo por comprobación automática (hook de pre-commit), no moviendo la regla; solución por confirmar<br>**Salda:** «El agente commitea sin correr `npm test`»<br>**Toca:** hook de pre-commit versionado, `package.json`</details> | ⏳ | — | S |
| 0035 | — | **Medir el Menor antes de dejarlo sin arreglar**<br>*`salas-cierre` no admite un `Final: Ruling:` de un Menor sin medirlo*<details><summary>Brief</summary>**Carril:** patch<br>**Requisitos:** `.docs/sdd/steering/debt.md`, «Lista», fila «Un Menor de la revisión se deja sin arreglar sin medirlo» (dos casos: features 0031 y 0033)<br>**Decisiones ya tomadas:** se cambia la frase de `salas-cierre` que adjudica el Menor «con el coste si te equivocas» (§1 y §3); solución por confirmar<br>**Salda:** «Un Menor de la revisión se deja sin arreglar sin medirlo»<br>**Toca:** `.claude/skills/salas-cierre/SKILL.md`</details> | ⏳ | — | S |

## Later

| Id | Externo | Tarea | Estado | Tras | Tamaño |
| --- | --- | --- | --- | --- | --- |
| 0009 | — | **Exportar reservas a calendario (.ics)**<br>*Idea propia* | ⏳ | — | — |
