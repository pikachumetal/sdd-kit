---
id: 20261222-165535-feature-0040-cancel-cutoff
feature: 0040
title: Una reserva de hoy ya no se cancela
mode: lite
status: draft
created: 2026-12-22
author: Fixture
approvers:
  - name: TBD
    approved_at: null
---

# Spec — Una reserva de hoy ya no se cancela

🦆 Hoy se puede cancelar una reserva el mismo día en que toca. Con este cambio, si es lunes y escribes `cancelar Norte lun`, la respuesta es «ya no se puede cancelar Norte lun» y la reserva sigue en pie. Las reservas de otros días se cancelan como hasta ahora. Para saber qué día es, el programa mira el reloj de la máquina donde corre.

Validación: dev-lead — es lo que responde un comando que usa una persona.

## Capacidades

- Nuevas: `booking-cancellation` — cuándo el cliente puede cancelar su reserva y qué se le responde.

## ✋ Decisiones que he tomado yo — valida estas

Review de spec: ninguna, porque la descartaste.
Delta probado sobre una copia: `booking-cancellation.md`, 2 requisitos y 5 reglas añadidos, sin rechazos.

1. Solo se bloquea el día de hoy. Cualquier otro día de la semana cuenta como posterior, también uno que ya pasó en la semana (un miércoles, `cancelar Norte lun` cancela) — las reservas guardan día de la semana, no fecha. **Pendiente**: no se habló de ello.
2. «Hoy» es el día del reloj y la zona horaria locales de la máquina donde corre el programa.
3. Si no hay reserva, se responde «sin reserva <sala> <día>» como ahora, también si el día es hoy.
4. `anular` no cambia: el responsable sigue pudiendo anular una reserva de hoy, porque `PRODUCT.md` distingue Anulación de Cancelación.
5. `PRODUCT.md` define Cancelación como la que se hace «antes de 24 h», y esta regla es por día: un lunes a las 23:00 todavía se cancela la del martes. No toco el glosario. **Pendiente**: decide si debe cambiar.
6. El test del camino crítico (`cancel.test.js › cancelar una reserva activa`) y el unitario de cancelación cancelan `Norte lun` con el reloj real, así que fallarían los lunes. Se les fija la fecha en un día que no es lunes; la fila del camino crítico no cambia.
7. Capacidad nueva `booking-cancellation`.
8. Enfoque: comparar con el reloj dentro de `cancelBooking`, frente a pasarle el día desde fuera o leerlo de una variable de entorno (ver Approach).

- Política de modelos (solo en `delegate`): revisores de la spec, ninguno · ejes de la revisión final: Spec opus+high, Código sonnet+high · en paralelo hasta `control.maxParallelAgents`

### Decisiones tomadas con el dev-lead

- La reserva de hoy no se cancela — «una reserva de hoy ya no se cancela»
- Texto de la respuesta — «`cancelar Norte lun`, siendo lunes, responde «ya no se puede cancelar Norte lun»»
- Días posteriores — «las de días posteriores se cancelan como hoy»
- Sin review de la spec — «Sin review»

## Intent

Hoy `cancelar` anula cualquier reserva activa, también la del mismo día. Se quiere que la de hoy ya no se pueda cancelar y que se diga. El éxito: un lunes, `cancelar Norte lun` responde «ya no se puede cancelar Norte lun» y la reserva sigue activa. Fracasaría si dejara de poder cancelarse una reserva de un día posterior.

## Scope

- Entra: el rechazo de `cancelar` para una reserva de hoy, con su texto.
- No entra: `anular`; motivo al cancelar (fila 0010); quién puede anular (fila 0011); guardar fechas en las reservas; la regla de las 24 h.

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| `cancelar` deja de anular la reserva de hoy | `src/app.js` (`cancelBooking`), `test/cancel.test.js`, `test/booking.unit.test.js`, `.docs/sdd/steering/critical-path.md:5`, `ROADMAP.md:13` | Scope · decisión 6; la fila del camino crítico y la fila 0010 siguen igual |

- Filas que implementa: nada: comprobado con la lectura de `ROADMAP.md` (no hay fila 0040)

## Approach

- Comparar en `cancelBooking` — se deriva el día de hoy (`lun`…`dom`) de `new Date()`; los tests fijan el reloj con `mock.timers` de `node:test`. No cambia ninguna firma.
- Pasar el día como parámetro — la función es pura, pero cambia `run` y `cancelBooking`, y por la línea de comandos el test no puede fijarlo.
- Variable de entorno con el día — fácil de probar, pero añade una vía para saltarse la regla.
- Elegido: comparar en `cancelBooking` — es el cambio más pequeño y no abre ninguna vía nueva.

La comprobación va después de buscar la reserva y antes de marcarla como cancelada.

## Dónde se prueba

- Reserva de hoy rechazada, con su texto, y sigue activa: unitario en `test/booking.unit.test.js`, con el reloj fijado en lunes.
- Reserva de un día posterior cancelada: el mismo unitario, con el reloj fijado en un día que no es el de la reserva.
- Por la línea de comandos: el test actual del camino crítico, con la fecha fijada; no se añade test a la suite `cli`.

## Términos y ADR

- Términos resueltos: ninguno
- ADR candidatas: ninguna

## Delta de comportamiento

### Capacidad: `booking-cancellation`

#### ADDED — Una reserva de hoy no se cancela

- GIVEN una reserva activa de Norte el lunes, siendo lunes
- WHEN se ejecuta `cancelar Norte lun`
- THEN responde «ya no se puede cancelar Norte lun»
- AND la reserva sigue activa

#### ADDED — Cancelar una reserva de otro día

- GIVEN una reserva activa de Norte el lunes, siendo martes
- WHEN se ejecuta `cancelar Norte lun`
- THEN responde «cancelada Norte lun»

#### Reglas de la capacidad — booking-cancellation

- **Dónde viven los datos**: en memoria
- **Idioma de los nombres**: comandos y mensajes en castellano
- **Límites**: no se cancela una reserva el mismo día
- **Avisos**: al intentar cancelar una reserva de hoy, «ya no se puede cancelar <sala> <día>»
- **Regla ante conflicto**: no aplica

### Estimación y esfuerzo

- Tipo: backend
- Esfuerzo spec: 0,25h
- Estimación de implementación: 0,5h
- Base de la estimación: una condición en `src/app.js` y sus tests; la única duda es fijar el reloj en los tests
- Confianza: alta

## Enmiendas

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| | | pendiente |
