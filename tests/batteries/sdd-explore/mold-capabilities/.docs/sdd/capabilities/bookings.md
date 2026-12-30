# Capacidad — bookings

## Propósito

Reservar y cancelar una sala en una franja, y los topes de cada persona.

## Requisitos

### Reservar una franja

- GIVEN la sala Norte libre el 2026-12-01 en la franja 10:00-12:00
- WHEN Ana ejecuta `salas reservar Norte 2026-12-01 10:00-12:00 ana`
- THEN escribe `reservada Norte 2026-12-01 10:00-12:00` y sale con 0
- AND si Luis ya tiene Norte ese día en la misma franja, escribe `Norte ocupada por luis` y sale con 1

### Tope de reservas por persona

- GIVEN Ana con el máximo de 5 reservas de hoy en adelante
- WHEN pide otra
- THEN escribe `has llegado al máximo de reservas`, sale con 1 y no la guarda
- AND las reservas de días pasados no cuentan

### Duración y antelación

- GIVEN una franja de 10:00 a 15:00
- WHEN Ana la reserva
- THEN escribe `franja no válida: máximo 4 horas` y sale con 1
- AND un día a más de 30 días de hoy escribe `solo se reserva con 30 días de antelación` y sale con 1

### Cancelar una reserva

- GIVEN la reserva de Ana en Norte el 2026-12-01 en la franja 10:00-12:00
- WHEN Luis ejecuta `salas cancelar Norte 2026-12-01 10:00-12:00 luis`
- THEN escribe `solo puede cancelarla quien la hizo` y sale con 1
- AND si la cancela Ana, escribe `cancelada Norte 2026-12-01 10:00-12:00` y esa franja queda libre

### Revisar la ocupación al cerrar el mes

- GIVEN el último día laborable del mes
- WHEN el agente sigue la skill `cierre-de-mes`
- THEN lee el informe de uso y propone en el chat qué sala sobra, sin cambiar ninguna reserva
- AND la aplicación no lo hace: es un paso del agente

## Reglas de la capacidad

- **Dónde viven los datos**: `bookings.json`, en la carpeta desde la que se ejecuta.
- **Idioma de los nombres**: los comandos y los mensajes, en castellano.
- **Límites**: 4 horas por reserva y 30 días de antelación; el tope por persona, en su requisito.
- **Avisos**: `<sala> ocupada por <persona>` · `has llegado al máximo de reservas` · `solo puede cancelarla quien la hizo`
- **Regla ante conflicto**: en la misma sala, día y franja gana la reserva que ya existe.
