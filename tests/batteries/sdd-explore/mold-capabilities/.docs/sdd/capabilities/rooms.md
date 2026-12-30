# Capacidad — rooms

## Propósito

Las salas que hay, sus plazas y cuáles no están reservadas en una franja.

## Requisitos

### Listar las salas

- GIVEN las salas Norte, de 8 plazas, y Sur, de 4
- WHEN se ejecuta `salas salas`
- THEN escribe `Norte (8 plazas)` y `Sur (4 plazas)`, una por línea y por orden alfabético, y sale con 0

### Consultar salas libres

- GIVEN Norte reservada el 2026-12-01 en la franja 10:00-12:00
- WHEN se ejecuta `salas libres 2026-12-01 10:00-12:00`
- THEN escribe `Sur` y sale con 0
- AND con las dos reservadas en la misma franja, escribe `ninguna sala libre` y sale con 0
- AND una sala está libre si nadie la tiene reservada ese día en la misma franja
