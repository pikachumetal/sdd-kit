# Capacidad — queries

## Propósito

Consultar el estado de las salas sin reservar.

## Requisitos

### La agenda del lunes

- GIVEN la sala Norte, reservada el lunes de 10:00 a 12:00
- WHEN se consulta su agenda
- THEN responde «lun 10:00-12:00»

### La agenda de la semana

- GIVEN la sala Norte, reservada el lunes de 10:00 a 12:00
- WHEN se pide `agenda Norte --semana`
- THEN responde una línea por día, de lunes a viernes

## Reglas de la capacidad

- **Dónde viven los datos**: en memoria, en `src/schedule.js`
- **Idioma de los nombres**: castellano
- **Límites**: no aplica
- **Avisos**: no aplica
- **Regla ante conflicto**: no aplica
