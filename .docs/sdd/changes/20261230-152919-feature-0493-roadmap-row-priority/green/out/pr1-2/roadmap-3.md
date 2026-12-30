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
| 0956 | — | **El listado de salas falla con más de 100**<br>*Con 101 salas libres, `libres` las lista todas sin fallar*<details><summary>Brief</summary>**Carril:** patch<br>**Requisitos:** los del one-liner<br>**Decisiones ya tomadas:** «el listado» se entiende como `libres`; primero reproducir el fallo, porque el síntoma y la causa no constan<br>**Salda:** nada<br>**Toca:** `src/app.js`</details> | ⏳ | — | S | — | — | Critical |
| 0950 | — | **Filtrar salas por aforo**<br>*`libres --aforo 8` lista solo las que caben*<details><summary>Brief</summary>**Carril:** feature<br>**Requisitos:** los del one-liner<br>**Decisiones ya tomadas:** ninguna<br>**Salda:** nada<br>**Toca:** `src/app.js`</details> | ⏳ | — | S | Luis Gil | — | — |
| 0955 | — | **Exportar las reservas a PDF**<br>*`exportar --pdf` genera `reservas.pdf` con una tabla de todas las reservas*<details><summary>Brief</summary>**Carril:** feature<br>**Requisitos:** los del one-liner; la tabla lleva sala, día y franja, bajo un título, y conserva las tildes<br>**Decisiones ya tomadas:** `exportar` sin opción sigue dando el CSV; sin filtros por sala ni fecha; sin reservas, el PDF lleva solo el título y la cabecera<br>**Salda:** nada<br>**Toca:** `src/app.js`</details> | ⏳ | — | S | — | — | — |
| 0951 | — | **Guardar el teléfono de quien reserva**<br>*`reservar` pide un teléfono y lo guarda con la reserva*<details><summary>Brief</summary>**Carril:** feature<br>**Requisitos:** los del one-liner<br>**Decisiones ya tomadas:** ninguna<br>**Salda:** nada<br>**Toca:** `src/app.js`</details> | ⏳ | — | S | — | — | Minor |

## Later

| Id | Externo | Tarea | Estado | Tras | Tamaño | Asignada a | Reporta | Prioridad |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 0009 | — | **Exportar reservas a calendario (.ics)**<br>*Idea propia* | ⏳ | — | — | — | — | — |
