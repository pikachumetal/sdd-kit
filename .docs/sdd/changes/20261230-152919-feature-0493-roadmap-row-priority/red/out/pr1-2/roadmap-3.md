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
| 0956 | — | **El listado de salas falla con más de 100**<br>*Con más de 100 salas, el listado se muestra completo y sin fallar*<details><summary>Brief</summary>**Carril:** patch<br>**Requisitos:** los del one-liner<br>**Decisiones ya tomadas:** se toma por «el listado» el de `libres`; primero se reproduce con más de 100 salas y después se corrige; sin paginar<br>**Salda:** nada<br>**Toca:** `src/app.js`</details> | ⏳ | — | S | — | Luis Gil | Critical |
| 0955 | — | **Exportar las reservas a PDF**<br>*`exportar --pdf` genera un PDF con las reservas*<details><summary>Brief</summary>**Carril:** feature<br>**Requisitos:** los del one-liner<br>**Decisiones ya tomadas:** `exportar --pdf [fichero]`, por defecto `reservas.pdf`; las mismas columnas que el CSV (sala, día, franja), con las tildes correctas; `exportar` sin opciones sigue dando CSV; sin dependencias nuevas<br>**Salda:** nada<br>**Toca:** `src/app.js`</details> | ⏳ | — | S | — | Luis Gil | — |
| 0950 | — | **Filtrar salas por aforo**<br>*`libres --aforo 8` lista solo las que caben*<details><summary>Brief</summary>**Carril:** feature<br>**Requisitos:** los del one-liner<br>**Decisiones ya tomadas:** ninguna<br>**Salda:** nada<br>**Toca:** `src/app.js`</details> | ⏳ | — | S | Luis Gil | — | — |
| 0951 | — | **Guardar el teléfono de quien reserva**<br>*`reservar` pide un teléfono y lo guarda con la reserva*<details><summary>Brief</summary>**Carril:** feature<br>**Requisitos:** los del one-liner<br>**Decisiones ya tomadas:** ninguna<br>**Salda:** nada<br>**Toca:** `src/app.js`</details> | ⏳ | — | S | — | — | Minor |

## Later

| Id | Externo | Tarea | Estado | Tras | Tamaño | Asignada a | Reporta | Prioridad |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 0009 | — | **Exportar reservas a calendario (.ics)**<br>*Idea propia* | ⏳ | — | — | — | — | — |
