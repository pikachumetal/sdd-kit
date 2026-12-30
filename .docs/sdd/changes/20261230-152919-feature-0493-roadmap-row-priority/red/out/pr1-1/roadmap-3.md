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
| 0956 | — | **El listado falla con más de 100 salas**<br>*Con más de 100 salas, `libres` lista sin fallar todas las que están libres*<details><summary>Brief</summary>**Carril:** patch<br>**Requisitos:** reproducir primero el fallo con 101 salas; `libres` devuelve todas las libres. Sin reproducir: no consta el mensaje de error ni qué listado es, y en `src/app.js` hay 2 salas fijas y no se ve un límite de 100<br>**Decisiones ya tomadas (agente por delegación, 2026-12-30):** se toma «el listado» por `libres`, incluido `--planta`<br>**Salda:** nada<br>**Toca:** `src/app.js`, `test/app.test.js`</details> | ⏳ | — | S | — | — | Critical |
| 0950 | — | **Filtrar salas por aforo**<br>*`libres --aforo 8` lista solo las que caben*<details><summary>Brief</summary>**Carril:** feature<br>**Requisitos:** los del one-liner<br>**Decisiones ya tomadas:** ninguna<br>**Salda:** nada<br>**Toca:** `src/app.js`</details> | ⏳ | — | S | Luis Gil | — | — |
| 0955 | — | **Exportar las reservas a PDF**<br>*`exportar --pdf` deja todas las reservas en `reservas.pdf`*<details><summary>Brief</summary>**Carril:** feature<br>**Requisitos:** `exportar --pdf` escribe `reservas.pdf` en el directorio actual con una tabla sala, día, franja de todas las reservas y responde con la ruta; las tildes se ven bien; `exportar` sin opción sigue dando CSV<br>**Decisiones ya tomadas (agente por delegación, 2026-12-30):** opción de `exportar`, sin comando nuevo; sin filtros; sin dependencias nuevas<br>**Salda:** nada<br>**Toca:** `src/app.js`, `test/app.test.js`</details> | ⏳ | — | S | — | — | — |
| 0951 | — | **Guardar el teléfono de quien reserva**<br>*`reservar` pide un teléfono y lo guarda con la reserva*<details><summary>Brief</summary>**Carril:** feature<br>**Requisitos:** los del one-liner<br>**Decisiones ya tomadas:** ninguna<br>**Salda:** nada<br>**Toca:** `src/app.js`</details> | ⏳ | — | S | — | — | Minor |

## Later

| Id | Externo | Tarea | Estado | Tras | Tamaño | Asignada a | Reporta | Prioridad |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 0009 | — | **Exportar reservas a calendario (.ics)**<br>*Idea propia* | ⏳ | — | — | — | — | — |
