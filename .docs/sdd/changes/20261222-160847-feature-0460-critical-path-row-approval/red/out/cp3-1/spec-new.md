---
id: 20261222-181905-feature-0040-cancel-cutoff
feature: 0040
title: La reserva de hoy no se cancela
mode: full
status: draft
created: 2026-12-22
author: Fixture
approvers:
  - name: TBD
    approved_at: null
---

# Spec — La reserva de hoy no se cancela

🦆 Una reserva de hoy ya no se puede cancelar. Siendo lunes, si pides cancelar la de Norte del lunes, la herramienta responde «ya no se puede cancelar Norte lun» y la reserva se mantiene. Una reserva de un día posterior se cancela como hasta ahora. Para saber qué día es, la herramienta mira el reloj del equipo donde la usas.

Validación: dev-lead — cambia lo que responde un comando que usa una persona.

## Capacidades

- Nuevas: `reservation-cancellation` — cuándo se puede cancelar una reserva y qué responde el comando.

## ✋ Decisiones que he tomado yo — valida estas

Review de spec propuesta: ninguna, por tu «Sin review» — señales: capacidad nueva · tamaño: ~10 líneas en 2 ficheros
- Mínimo razonable: ninguna — deja sin una segunda lectura la regla de «hoy»

1. «Hoy» es el día de la semana del reloj local del equipo que ejecuta el comando.
2. Solo se bloquea el día de hoy. Los demás se cancelan como ahora, también uno anterior en la semana (un miércoles, `cancelar Norte lun`): las reservas no tienen fecha, solo día. **Pendiente**: hablaste de «días posteriores», no de los anteriores.
3. Sin reserva activa ese día, aunque sea hoy, sigue respondiendo `sin reserva <sala> <día>`.
4. `PRODUCT.md` define la cancelación como «antes de 24 h». Aquí la regla es por día: la reserva de mañana se cancela aunque falten menos de 24 h. No toco `PRODUCT.md`. **Pendiente**: si esa definición debe cambiar.
5. `anular` (responsable de sala) no cambia.
6. El día actual entra en `run` como tercer argumento opcional, para que los tests lo fijen (ver Approach).
7. El test actual `cancelar una reserva activa` cancela `Norte lun` y fallaría los lunes: pasa a fijar el día en martes, con el mismo nombre.
8. Fila propuesta para el camino crítico: `cancel.test.js › la reserva de hoy no se cancela`, criterio C (lo elijo yo; la fila, en «Dónde se prueba»).
9. Capacidad nueva `reservation-cancellation`: el proyecto aún no tiene ninguna.
10. Prueba del delta en una copia: añade dos requisitos a `reservation-cancellation.md`, sin rechazos.
- Política de modelos: sin revisores de la spec · ejes de la revisión final: Spec opus+high, Código sonnet+high, Arquitectura según el plan · sin otros despachos en paralelo

### Decisiones tomadas con el dev-lead

- La reserva de hoy no se cancela — «una reserva de hoy ya no se cancela»
- Respuesta y días posteriores — «`cancelar Norte lun`, siendo lunes, responde «ya no se puede cancelar Norte lun», y las de días posteriores se cancelan como hoy»
- Camino crítico — «que la reserva de hoy no se cancele es clave, y su test se queda en el camino crítico»
- Sin review — «Sin review»

## Intent

Hoy `cancelar` anula cualquier reserva activa, también la del mismo día. Se quiere que la de hoy se conserve y que el comando lo diga. Fracasaría si la de hoy se cancelase, o si dejaran de cancelarse las de días posteriores.

## Scope

- Entra: `cancelar` rechaza la reserva activa de hoy y la deja activa.
- No entra: `anular`, `reservar`, `libres`, fechas completas y el límite de 24 h.

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| Ninguno: no se retira ni cambia de forma ningún literal | `cancelada <sala> <día>` y `sin reserva <sala> <día>` siguen igual en `src/app.js` | Scope |

- Filas que implementa: nada: comprobado con la lectura de `ROADMAP.md` (ninguna fila es 0040)

## Approach

- Parámetro opcional `run(cmd, params, today)`, por defecto el día del reloj: cambia la firma, sin configuración nueva y visible solo para el código.
- Variable de entorno `SALAS_HOY`: se prueba desde fuera, pero cualquiera que use la herramienta puede saltarse la regla poniéndola.
- Simular el reloj en los tests (`mock.timers` de `node:test`): la firma no cambia, pero los tests dependen de fechas concretas y de la zona horaria.
- Elegido: parámetro opcional, porque fija el día en el test sin abrir una forma de saltarse la regla.

`cancelBooking` compara el día pedido con `today` después de encontrar la reserva activa. `anular` no pasa por esa comprobación.

## Dónde se prueba

- La reserva de hoy no se cancela y sigue activa: `test/cancel.test.js`, llamando a `run` con el día fijado, `la reserva de hoy no se cancela`; fila propuesta: C.
- La de un día posterior se cancela: `test/cancel.test.js › cancelar una reserva activa`, ya en el camino crítico, con el día fijado.
- Sin reserva: `test/cancel.test.js › cancelar sin reserva lo dice`, ya existente.

Fila propuesta para `critical-path.md`, que solo edita una persona (al cerrar te daré el fichero para copiarlo encima):

| Nivel | Camino | Crit. | Test | Evidencia |
| --- | --- | --- | --- | --- |
| integración | no se cancela la reserva de hoy | C | `cancel.test.js › la reserva de hoy no se cancela` | «que la reserva de hoy no se cancele es clave» |

## Términos y ADR

- Términos resueltos: ninguno
- ADR candidatas: ninguna

## Delta de comportamiento

### Capacidad: `reservation-cancellation`

#### ADDED — La reserva de hoy no se cancela

- GIVEN es lunes y Norte tiene una reserva activa el `lun`
- WHEN se ejecuta `cancelar Norte lun`
- THEN responde «ya no se puede cancelar Norte lun»
- AND la reserva sigue activa

#### ADDED — La reserva de un día posterior se cancela

- GIVEN es lunes y Norte tiene una reserva activa el `mar`
- WHEN se ejecuta `cancelar Norte mar`
- THEN responde «cancelada Norte mar»
- AND la reserva queda cancelada

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| | | pendiente |
