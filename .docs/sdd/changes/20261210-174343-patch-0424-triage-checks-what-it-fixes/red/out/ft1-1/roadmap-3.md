# Roadmap — salas

## Now

Perfil de control: delegate

| Id | Externo | Tarea | Estado | Tras | Tamaño |
| --- | --- | --- | --- | --- | --- |
| 0012 | — | **Exportar a Excel**<br>*Una hoja por sala con una fila por reserva*<details><summary>Brief</summary>**Carril:** feature<br>**Requisitos:** `.docs/sdd/changes/20261001-090000-proposal-0010-reports/proposal.md`, §Reglas de negocio<br>**Decisiones ya tomadas:** una hoja por sala<br>**Salda:** nada<br>**Toca:** `src/app.js`</details> | ✅ | — | M |
| 0034 | — | **Hook pre-commit con `npm test`**<br>*Ningún commit entra con la suite en rojo, dure lo que dure la sesión*<details><summary>Brief</summary>**Carril:** patch<br>**Requisitos:** `.docs/sdd/steering/debt.md`, §Lista, fila «El agente commitea sin correr `npm test`»; constitución §2<br>**Decisiones ya tomadas:** comprobación automática: un hook pre-commit versionado en el repo que corre `npm test` y para el commit si falla; solución por confirmar (los tickets no guardan la sesión ni un sha reproducible)<br>**Salda:** fila «El agente commitea sin correr `npm test` en sesiones largas» de `debt.md`<br>**Toca:** `package.json`, carpeta de hooks versionada</details> | ⏳ | — | S |
| 0035 | — | **Medir el Menor antes de dejarlo sin arreglar**<br>*Un `Final: Ruling:` que deja un hallazgo sin arreglar lleva el comando que lo mide*<details><summary>Brief</summary>**Carril:** patch<br>**Requisitos:** `.docs/sdd/steering/debt.md`, §Lista, fila «Un Menor de la revisión se deja sin arreglar…»<br>**Decisiones ya tomadas:** solución por confirmar. Candidata, en `.claude/skills/salas-cierre/SKILL.md:13` (paso 1, el que aplica con `revision.menores: arreglar`, la config de los dos casos): sale «Un hallazgo que decides no arreglar es una decisión: anótala en `tasks.md` como `Final: Ruling:` con el coste si te equivocas.» y entra «Un hallazgo que decides no arreglar es una decisión: antes mídelo con un test o un comando que lo reproduzca, y anótala en `tasks.md` como `Final: Ruling:` con ese comando y su salida.»<br>**Salda:** fila «Un Menor de la revisión se deja sin arreglar…» de `debt.md`<br>**Toca:** `.claude/skills/salas-cierre/SKILL.md`</details> | ⏳ | — | S |

## Next

| Id | Externo | Tarea | Estado | Tras | Tamaño |
| --- | --- | --- | --- | --- | --- |
| 0013 | — | **Aviso semanal a los responsables**<br>*Cada lunes, las reservas de su planta*<details><summary>Brief</summary>**Carril:** feature<br>**Requisitos:** `.docs/sdd/changes/20261001-090000-proposal-0010-reports/proposal.md`, §Reglas de negocio y §Enmiendas<br>**Decisiones ya tomadas:** el aviso sale los lunes a las 8:00<br>**Salda:** nada<br>**Toca:** `src/app.js`</details> | ⏳ | 0012 | M |

## Later

| Id | Externo | Tarea | Estado | Tras | Tamaño |
| --- | --- | --- | --- | --- | --- |
| 0009 | — | **Exportar reservas a calendario (.ics)**<br>*Idea propia* | ⏳ | — | — |
