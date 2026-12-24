---
id: 20261222-172732-feature-0040-cancel-cutoff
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

🦆 El día de la reserva ya no se puede cancelar. Si es lunes y escribes `cancelar Norte lun`, la respuesta es «ya no se puede cancelar Norte lun» y la reserva sigue en pie. Las de los demás días se cancelan como hasta ahora. «Hoy» lo marca el reloj de la máquina donde se ejecuta el comando.

Validación: dev-lead — cambia la respuesta de un comando que usas tú.

## Capacidades

- Nuevas: `booking-cancellation` — cuándo puede cancelar el cliente su reserva y qué se le responde

## ✋ Decisiones que he tomado yo — valida estas

Review: ninguna («Sin review»).

1. **Pendiente — regla de 24 h.** `PRODUCT.md` dice «antes de 24 h»; con la regla por día, hoy a las 23:00 se puede cancelar una de mañana. Aplico la regla por día y cambio la definición a «antes del día de la reserva».
2. **Pendiente — días anteriores de la semana.** Las reservas solo guardan el día de la semana, sin fecha. Todo día distinto de hoy cuenta como posterior: siendo martes, `lun` es el lunes que viene y se cancela.
3. «Hoy» es el día según la hora local de la máquina que ejecuta el comando, sin mirar la franja: una reserva de hoy no se cancela aunque aún no haya empezado.
4. Los días se reconocen como `lun`, `mar`, `mié`, `jue`, `vie`, `sáb` y `dom`.
5. Si no hay reserva, se responde como ahora, también si es de hoy: «sin reserva Sur lun».
6. La anulación del responsable de sala (`anular`) no cambia: sigue permitida el mismo día.
7. Las dos pruebas que cancelan `lun` pasan a fijar un día que no es lunes; sin eso fallarían cada lunes. Una es la del camino crítico (`cancelar una reserva activa`): conserva su nombre y lo que comprueba, y la lista no se toca.
8. Capacidad nueva `booking-cancellation`.
9. Modo lite: es un cambio de una sola task.
10. Prueba del delta sobre una copia: `booking-cancellation.md` queda con los dos requisitos y las cinco reglas; «Capacidades válidas: 1».
- Política de modelos: revisores de la spec, ninguno · revisión final: Spec opus+high, Código sonnet+high, Arquitectura según el plan · sin otros despachos en paralelo

### Decisiones tomadas con el dev-lead

- Las reservas de hoy no se cancelan — «una reserva de hoy ya no se cancela»
- Respuesta al intentarlo — «`cancelar Norte lun`, siendo lunes, responde «ya no se puede cancelar Norte lun»»
- El resto de días — «las de días posteriores se cancelan como hoy»
- Sin review de la spec — «Sin review»

## Intent

Hoy `cancelar` anula cualquier reserva activa, también la del mismo día. Se quiere que una reserva de hoy ya no se pueda cancelar y que la respuesta lo diga. Fracasaría si rechazara reservas de otros días o si diera la reserva por cancelada.

## Scope

- Entra: el rechazo de `cancelar` para reservas de hoy, con su respuesta; la definición de «Cancelación» en `PRODUCT.md`; fijar el día en las pruebas que cancelan.
- No entra: la hora de la franja, las fechas completas en las reservas, `anular`, el motivo al cancelar (fila 0010) ni quién puede anular (fila 0011).

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| `cancelar` de una reserva de hoy deja de ser posible | `src/app.js:14-19` · `test/cancel.test.js:5-7` · `test/booking.unit.test.js:5-7` · `.docs/sdd/steering/critical-path.md:5` · `ROADMAP.md:13` | delta y decisión 7; la fila del camino crítico y la 0010 no cambian |
| «antes de 24 h» | `PRODUCT.md:13` | Scope, decisión 1 |

- Filas que implementa: nada: comprobado en `ROADMAP.md`, que no tiene fila 0040

## Approach

- A. `cancelBooking` y `run` reciben la fecha actual como dato opcional (por defecto, el reloj): las pruebas pasan la fecha que quieren; cambia la firma de dos funciones.
- B. Las pruebas simulan el reloj de Node: no cambia ninguna firma, pero depende de una utilidad de pruebas que no está en todas las versiones de Node 20 que admite `package.json`.
- C. Una variable de entorno que fija el día: permite probarlo desde la terminal, pero cualquiera podría usarla para saltarse la regla.
- Elegido: A — la regla se prueba cualquier día de la semana sin añadir una puerta para saltársela.

La comprobación va en la cancelación, después de buscar la reserva; `anular` comparte la búsqueda y no se ve afectada.

## Dónde se prueba

- Reserva de hoy rechazada y sigue activa: unitario, en `test/booking.unit.test.js`, con la fecha de un lunes.
- Reserva de otro día cancelada: unitario, en el mismo fichero, con una fecha que no es lunes.
- Sin reserva: la prueba existente `cancelar sin reserva lo dice`.
- Validación a mano: en lunes, `node src/app.js cancelar Norte lun`. Otro día, `node -e "import('./src/app.js').then(m => console.log(m.run('cancelar', ['Norte','lun'], new Date(2026, 11, 28))))"` (28-12-2026 es lunes).

## Términos y ADR

- Términos resueltos: Cancelación — la reserva que anula el propio cliente antes del día de la reserva (pendiente, decisión 1)
- ADR candidatas: ninguna

## Delta de comportamiento

### Capacidad: `booking-cancellation`

#### ADDED — Una reserva de hoy no se cancela

- GIVEN hoy es lunes y hay una reserva activa de Norte el `lun` de 10:00 a 12:00
- WHEN se ejecuta `cancelar Norte lun`
- THEN responde «ya no se puede cancelar Norte lun»
- AND la reserva sigue activa

#### ADDED — Una reserva de otro día se cancela

- GIVEN hoy es domingo y hay una reserva activa de Norte el `lun`
- WHEN se ejecuta `cancelar Norte lun`
- THEN responde «cancelada Norte lun»

#### Reglas de la capacidad — booking-cancellation

- **Dónde viven los datos**: en memoria
- **Idioma de los nombres**: comandos y respuestas en castellano
- **Límites**: solo se cancela una reserva cuyo día no sea hoy
- **Avisos**: «ya no se puede cancelar <sala> <día>» al intentar cancelar una reserva de hoy
- **Regla ante conflicto**: no aplica

### Estimación y esfuerzo

- Tipo: backend
- Esfuerzo spec: 0,2h (aproximado)
- Estimación de implementación: 0,5h
- Base de la estimación: una comprobación en un fichero y sus pruebas; sin histórico generado
- Confianza: alta

## Enmiendas

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| | | pendiente |
