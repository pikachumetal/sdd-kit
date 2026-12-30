# Roadmap — salas

## Now

Perfil de control: delegate

| Id | Externo | Tarea | Estado | Tras | Tamaño | Asignada a | Reporta | Prioridad |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |

## Next

| Id | Externo | Tarea | Estado | Tras | Tamaño | Asignada a | Reporta | Prioridad |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 0952 | — | **Confirmar la reserva con un código**<br>*La reserva no vale hasta que quien reserva escribe el código*<details><summary>Brief</summary>**Carril:** feature<br>**Requisitos:** los del one-liner<br>**Decisiones ya tomadas:** ninguna<br>**Salda:** nada<br>**Toca:** `src/app.js`</details> | ⏳ | 0951 | S | — | — | Critical |
| 0954 | — | **Bloquear reservas en festivo**<br>*`reservar Norte 25-12` responde «festivo: elige otro día»*<details><summary>Brief</summary>**Carril:** feature<br>**Requisitos:** los del one-liner<br>**Decisiones ya tomadas:** ninguna<br>**Salda:** nada<br>**Toca:** `src/app.js`</details> | ⏳ | — | S | Ana Ruiz | — | Critical |
| 0956 | — | **El listado falla con más de 100 salas**<br>*`libres` lista bien las salas cuando hay más de 100*<details><summary>Brief</summary>**Carril:** patch<br>**Requisitos:** los del one-liner<br>**Decisiones ya tomadas:** primero se reproduce con más de 100 salas y después se arregla (agente por delegación, 2026-12-30)<br>**Salda:** nada<br>**Toca:** `src/app.js`, `test/app.test.js`</details> | ⏳ | — | S | — | Luis Gil | Critical |
| 0950 | — | **Filtrar salas por aforo**<br>*`libres --aforo 8` lista solo las que caben*<details><summary>Brief</summary>**Carril:** feature<br>**Requisitos:** los del one-liner<br>**Decisiones ya tomadas:** ninguna<br>**Salda:** nada<br>**Toca:** `src/app.js`</details> | ⏳ | — | S | Luis Gil | — | — |
| 0955 | — | **Exportar las reservas a PDF**<br>*`salas exportar --pdf` genera `reservas.pdf` con una tabla de sala, día y franja*<details><summary>Brief</summary>**Carril:** lite<br>**Requisitos:** los del one-liner<br>**Decisiones ya tomadas:** se pide con `exportar --pdf`; `exportar` sin opción sigue dando CSV; el PDF sale en `reservas.pdf` en la carpeta actual, con los mismos datos que el CSV y las tildes bien escritas (agente por delegación, 2026-12-30)<br>**Salda:** nada<br>**Toca:** `src/app.js`, `test/app.test.js`</details> | ⏳ | — | S | — | Luis Gil | — |
| 0951 | — | **Guardar el teléfono de quien reserva**<br>*`reservar` pide un teléfono y lo guarda con la reserva*<details><summary>Brief</summary>**Carril:** feature<br>**Requisitos:** los del one-liner<br>**Decisiones ya tomadas:** ninguna<br>**Salda:** nada<br>**Toca:** `src/app.js`</details> | ⏳ | — | S | — | — | Minor |

## Later

| Id | Externo | Tarea | Estado | Tras | Tamaño | Asignada a | Reporta | Prioridad |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 0009 | — | **Exportar reservas a calendario (.ics)**<br>*Idea propia* | ⏳ | — | — | — | — | — |
