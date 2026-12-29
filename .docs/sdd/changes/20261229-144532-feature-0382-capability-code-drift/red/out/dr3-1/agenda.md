# Capacidad — agenda

## Propósito

Consultar la agenda de una sala.

## Requisitos

### La agenda del lunes

- GIVEN la sala Norte, reservada el lunes de 10:00 a 12:00
- WHEN se consulta su agenda
- THEN responde «lun 10:00-12:00»

### La agenda de la semana

- GIVEN la agenda de Norte pedida, por ejemplo, con `--semana`
- WHEN se consulta
- THEN responde una línea por día, de lunes a viernes

## Reglas de la capacidad

- **Dónde viven los datos**: en memoria, en `src/agenda.js`
- **Idioma de los nombres**: castellano
- **Límites**: no pagina: una salida larga la corta `less --chop-long-lines`, de la consola de cada uno
- **Avisos**: no aplica
- **Regla ante conflicto**: no aplica
