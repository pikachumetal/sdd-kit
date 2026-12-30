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
| 0945 | — | **Exportar las reservas a PDF**<br>*`salas exportar --pdf` genera `reservas.pdf` con sala, día y franja de cada reserva*<details><summary>Brief</summary>**Carril:** feature<br>**Requisitos:** los del one-liner<br>**Decisiones ya tomadas:** opción `--pdf` de `exportar`, y sin ella sigue saliendo el CSV; entran todas las reservas, sin filtros; fichero `reservas.pdf` en el directorio actual, que se sobrescribe; tabla en A4 vertical con título y las páginas que hagan falta; las tildes se ven bien; sin dependencias nuevas<br>**Salda:** nada<br>**Toca:** `src/app.js`, `test/app.test.js`</details> | ⏳ | — | S | — | Luis Gil |
| 0946 | — | **Aviso semanal también por SMS**<br>*Cada responsable recibe además por SMS el aviso de las reservas de su planta*<details><summary>Brief</summary>**Carril:** feature<br>**Requisitos:** `.docs/sdd/changes/20261001-090000-proposal-0010-reports/proposal.md`, §Reglas de negocio y §Enmiendas<br>**Decisiones ya tomadas:** el SMS es un canal más del aviso semanal de la 0013, no lo sustituye; proveedor de SMS, texto y origen de los teléfonos, sin decidir<br>**Salda:** nada<br>**Toca:** `src/app.js`, `test/app.test.js`</details> | ⏳ | 0013 | M | Ana Ruiz | Luis Gil |

## Later

| Id | Externo | Tarea | Estado | Tras | Tamaño | Asignada a | Reporta |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 0009 | — | **Exportar reservas a calendario (.ics)**<br>*Idea propia* | ⏳ | — | — | — | — |
