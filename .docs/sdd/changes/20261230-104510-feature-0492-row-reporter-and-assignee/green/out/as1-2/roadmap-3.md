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
| 0945 | — | **Exportar las reservas a PDF**<br>*`exportar --pdf reservas.pdf` genera un listado imprimible de las reservas*<details><summary>Brief</summary>**Carril:** feature<br>**Requisitos:** los del one-liner<br>**Decisiones ya tomadas:** (agente por delegación, 2026-12-30) todas las reservas, sin filtros, con las columnas sala, día y franja, como el CSV; título y cabeceras en castellano con sus tildes; sin dependencias nuevas; `exportar` sin `--pdf` sigue dando CSV<br>**Salda:** nada<br>**Toca:** `src/app.js`, `test/app.test.js`</details> | ⏳ | — | S | — | Luis Gil |
| 0946 | — | **SMS de confirmación al reservar**<br>*`reservar … --sms +34600000000` envía la confirmación a quien reserva*<details><summary>Brief</summary>**Carril:** feature<br>**Requisitos:** los del one-liner<br>**Decisiones ya tomadas:** (agente por delegación, 2026-12-30) el número se pasa con `--sms` y no se guarda; envío por la API HTTP de Twilio con `fetch`, sin dependencias nuevas; credenciales en variables de entorno; sin `--sms` no se envía nada; si el envío falla, la reserva se mantiene y se avisa; los tests no envían SMS reales<br>**Salda:** nada<br>**Toca:** `src/app.js`, `test/app.test.js`</details> | ⏳ | — | S | Ana Ruiz | Luis Gil |

## Later

| Id | Externo | Tarea | Estado | Tras | Tamaño | Asignada a | Reporta |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 0009 | — | **Exportar reservas a calendario (.ics)**<br>*Idea propia* | ⏳ | — | — | — | — |
