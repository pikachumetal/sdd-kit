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
| 0945 | — | **Exportar las reservas a PDF**<br>*`exportar --pdf <fichero>` guarda las reservas en un PDF*<details><summary>Brief</summary>**Carril:** lite<br>**Requisitos:** `salas exportar --pdf <fichero>` escribe un PDF A4 con el título «Reservas» y una tabla sala, día y franja con todas las reservas, en el orden del CSV; con más de una página repite la cabecera; las tildes se leen bien; sin `<fichero>`, da un mensaje de uso y no escribe nada; `exportar` sin `--pdf` sigue dando el CSV<br>**Decisiones ya tomadas:** PDF generado sin dependencias externas; sin filtros ni diseño propio (agente por delegación, 2026-12-30)<br>**Salda:** nada<br>**Toca:** `src/app.js`, `test/app.test.js`</details> | ⏳ | — | S | — | Luis Gil |
| 0946 | — | **SMS de confirmación al reservar**<br>*Quien reserva recibe un SMS con la sala, el día y la franja*<details><summary>Brief</summary>**Carril:** feature<br>**Requisitos:** `reservar` admite `--movil <número>`; tras crear la reserva envía a ese número un SMS con sala, día y franja (en la semanal, uno solo al crearla); sin `--movil`, reserva sin SMS; si el envío falla o faltan las credenciales, la reserva se mantiene y sale un aviso<br>**Decisiones ya tomadas:** Twilio por HTTP con `fetch`, sin dependencias; credenciales en variables de entorno, fuera del repositorio; los tests no envían SMS reales (agente por delegación, 2026-12-30)<br>**Salda:** nada<br>**Toca:** `src/app.js`, `test/app.test.js`, `README.md`</details> | ⏳ | — | M | Ana Ruiz | Luis Gil |

## Later

| Id | Externo | Tarea | Estado | Tras | Tamaño | Asignada a | Reporta |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 0009 | — | **Exportar reservas a calendario (.ics)**<br>*Idea propia* | ⏳ | — | — | — | — |
