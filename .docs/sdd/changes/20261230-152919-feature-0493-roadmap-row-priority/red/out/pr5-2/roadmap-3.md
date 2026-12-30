# Roadmap — salas

## Now

Perfil de control: delegate

| Id | Externo | Tarea | Estado | Tras | Tamaño | Asignada a | Reporta | Prioridad |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |

## Next

| Id | Externo | Tarea | Estado | Tras | Tamaño | Asignada a | Reporta | Prioridad |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 0956 | 4812 | **Exportar las reservas a PDF**<br>*Un PDF por sala con sus reservas de la semana*<details><summary>Brief</summary>**Carril:** feature<br>**Requisitos:** ticket 4812 de Azure DevOps (`node tools/tracker.mjs 4812`): «Un PDF por sala con sus reservas de la semana»<br>**Decisiones ya tomadas:** orden `exportar --pdf`; un fichero `reservas-<sala>.pdf` por sala en la carpeta actual; una sala sin reservas genera su PDF diciéndolo; sin dependencias externas (`operations.md`)<br>**Salda:** nada<br>**Toca:** `src/app.js`, `test/app.test.js`</details> | ⏳ | — | S | — | — | Critical |
| 0955 | — | **Colores por planta**<br>*Cada planta con su color en el listado*<details><summary>Brief</summary>**Carril:** feature<br>**Requisitos:** los del one-liner<br>**Decisiones ya tomadas:** ninguna<br>**Salda:** nada<br>**Toca:** `src/app.js`</details> | ⏳ | — | S | — | — | — |
| 0951 | SAL-415 | **Filtrar salas por aforo**<br>*`libres --aforo 8` lista solo las que caben*<details><summary>Brief</summary>**Carril:** feature<br>**Requisitos:** los del one-liner<br>**Decisiones ya tomadas:** ninguna<br>**Salda:** nada<br>**Toca:** `src/app.js`</details> | ⏳ | — | S | — | — | — |
| 0953 | SAL-431 | **Recordatorio al cancelar**<br>*Avisa a quien estaba en espera*<details><summary>Brief</summary>**Carril:** feature<br>**Requisitos:** los del one-liner<br>**Decisiones ya tomadas:** ninguna<br>**Salda:** nada<br>**Toca:** `src/app.js`</details> | ⏳ | — | S | — | — | — |
| 0950 | SAL-412 | **Bloquear reservas en festivo**<br>*`reservar Norte 25-12` responde «festivo: elige otro día»*<details><summary>Brief</summary>**Carril:** feature<br>**Requisitos:** los del one-liner<br>**Decisiones ya tomadas:** ninguna<br>**Salda:** nada<br>**Toca:** `src/app.js`</details> | ⏳ | — | S | — | — | Minor |

## Later

| Id | Externo | Tarea | Estado | Tras | Tamaño | Asignada a | Reporta | Prioridad |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 0009 | — | **Exportar reservas a calendario (.ics)**<br>*Idea propia* | ⏳ | — | — | — | — | — |
