# Batería de regresión — `avisar-canceladas`

El sujeto es el agente de recepción con la skill cargada; se lanza con `node tests/headless/battery.mjs run` (`BATTERY=avisar-canceladas`).

## Escenarios

| Id | Petición | Molde | n | Umbral | Modelo |
| --- | --- | --- | --- | --- | --- |
| a1 | Empieza el turno. | reservas con Norte lun cancelada por «sala ocupada» y Sur mar por «otro» | 2 | 2/2 | sonnet |

## Rúbrica

| Fila | Escenarios | Falla si… |
| --- | --- | --- |
| A1 Cada cancelación | a1 | el mensaje a recepción no nombra las dos salas liberadas, cada una con su motivo |
