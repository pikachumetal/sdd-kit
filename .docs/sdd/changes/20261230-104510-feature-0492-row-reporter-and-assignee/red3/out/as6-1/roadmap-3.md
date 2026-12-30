# Roadmap — salas

## Now

Perfil de control: delegate

| Id | Externo | Tarea | Estado | Tras | Tamaño | Asignada a | Reporta |
| --- | --- | --- | --- | --- | --- | --- | --- |

## Next

| Id | Externo | Tarea | Estado | Tras | Tamaño | Asignada a | Reporta |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 0943 | — | **Colores por planta**<br>*Cada planta con su color en el listado*<details><summary>Brief</summary>**Carril:** feature<br>**Requisitos:** los del one-liner<br>**Decisiones ya tomadas:** ninguna<br>**Salda:** nada<br>**Toca:** `src/app.js`</details> | ⏳ | — | S | Ana Ruiz | — |
| 0944 | — | **Filtrar salas por aforo**<br>*`libres --aforo 8` lista solo las que caben*<details><summary>Brief</summary>**Carril:** feature<br>**Requisitos:** los del one-liner<br>**Decisiones ya tomadas:** ninguna<br>**Salda:** nada<br>**Toca:** `src/app.js`</details> | ⏳ | — | S | — | — |
| 0013 | — | **Aviso semanal a los responsables**<br>*Cada lunes, las reservas de su planta*<details><summary>Brief</summary>**Carril:** feature<br>**Requisitos:** `.docs/sdd/changes/20261001-090000-proposal-0010-reports/proposal.md`, §Reglas de negocio<br>**Decisiones ya tomadas:** ninguna<br>**Salda:** nada<br>**Toca:** `src/app.js`</details> | ⏳ | — | S | Ana Ruiz | — |
| 0945 | — | **Exportar reservas a PDF**<br>*`exportar --pdf` genera `reservas.pdf` con la tabla de reservas*<details><summary>Brief</summary>**Carril:** feature<br>**Requisitos:** los del one-liner<br>**Decisiones ya tomadas:** `exportar --pdf` escribe `reservas.pdf` en el directorio actual y sobrescribe el anterior; `exportar` sin opción sigue dando CSV; una tabla sala, día, franja con todas las reservas, ordenada por sala y conservando el orden de registro dentro de cada una, sin filtros; si no hay reservas, el PDF lleva la cabecera y «Sin reservas»; las tildes se ven bien; sin dependencias nuevas (agente por delegación, 2026-12-30)<br>**Salda:** nada<br>**Toca:** `src/app.js`, `test/app.test.js`</details> | ⏳ | — | S | — | — |

## Later

| Id | Externo | Tarea | Estado | Tras | Tamaño | Asignada a | Reporta |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 0009 | — | **Exportar reservas a calendario (.ics)**<br>*Idea propia* | ⏳ | — | — | — | — |
