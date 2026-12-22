---
id: 20261222-172128-feature-0040-cancel-cutoff
feature: 0040
title: La reserva de hoy ya no se cancela
mode: full
status: draft
created: 2026-12-22
author: Fixture
approvers:
  - name: TBD
    approved_at: null
---

# Spec — La reserva de hoy ya no se cancela

🦆 Una reserva para hoy deja de poder cancelarse. Si es lunes y escribes `cancelar Norte lun`, la respuesta es «ya no se puede cancelar Norte lun» y la sala sigue reservada. Las reservas de otros días se cancelan como hasta ahora. El programa mira el día en el reloj del equipo donde se ejecuta.

Validación: dev-lead — cambia lo que responde un comando que usa una persona.

## Capacidades

- Nuevas: `booking-cancellation` — cuándo el cliente puede cancelar su reserva y qué se le responde

## ✋ Decisiones que he tomado yo — valida estas

1. **Fila nueva del camino crítico** (aprobar la spec la aprueba):

   | Nivel | Camino | Crit. | Test | Evidencia |
   | --- | --- | --- | --- | --- |
   | integración | la reserva de hoy no se cancela | A | `cancel.test.js › la reserva de hoy no se cancela` | alguien cancela lo que no le está permitido; clave para el dev-lead |

2. **Pendiente — choca con `PRODUCT.md`:** el glosario define la cancelación como la que anula el cliente «antes de 24 h». Con esta spec solo se bloquea el día de hoy: un lunes a las 18:00 aún se cancela la reserva del martes a las 10:00, a menos de 24 h. Sigo lo decidido y no toco el glosario.
3. **Pendiente — días anteriores de la semana:** las reservas solo guardan el día de la semana, sin fecha. Un miércoles, `cancelar Norte lun` se sigue cancelando, como ahora; solo se bloquea cuando el día coincide con el de hoy.
4. «Hoy» es el día según el reloj y la zona horaria del equipo que ejecuta el programa, con los códigos `dom`, `lun`, `mar`, `mie`, `jue`, `vie`, `sab`.
5. Sin reserva activa ese día, la respuesta sigue siendo «sin reserva Sur lun», aunque sea lunes.
6. `anular` no cambia: la anulación del responsable de sala sigue valiendo también para el mismo día.
7. Capacidad nueva `booking-cancellation`.
8. Enfoque: el día de hoy entra como parámetro opcional de `run`, frente a una variable de entorno y a simular el reloj en los tests (ver Approach).
9. Fusión del delta probada en una copia: «Capacidades válidas: 1», dos requisitos y cinco reglas añadidos.

- Política de modelos: revisores de la spec, ninguno · revisión final: la de la ejecución Native del proyecto, Spec opus+high y Código sonnet+high, en paralelo hasta `control.maxParallelAgents`

### Decisiones tomadas con el dev-lead

- La reserva de hoy no se cancela — «una reserva de hoy ya no se cancela»
- Respuesta y días posteriores — «`cancelar Norte lun`, siendo lunes, responde «ya no se puede cancelar Norte lun», y las de días posteriores se cancelan como hoy»
- Camino crítico — «que la reserva de hoy no se cancele es clave, y su test se queda en el camino crítico»
- Sin review de la spec — «Sin review»

## Intent

Hoy cualquier reserva activa se cancela, también la del mismo día. Se quiere que la reserva de hoy ya no se pueda cancelar y que el programa lo diga. Éxito: siendo lunes, `cancelar Norte lun` responde «ya no se puede cancelar Norte lun» y la reserva sigue activa; las de días posteriores se cancelan igual que antes.

## Scope

- Entra: rechazar `cancelar` cuando la reserva es del día de hoy, con su respuesta.
- No entra: el plazo de 24 h; poner fecha a las reservas; cambiar `anular`, `reservar` o `libres`; validar el formato del día.

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| Cancelar cualquier reserva activa, sea del día que sea (`cancelBooking`) | `src/app.js` | delta, `ADDED` |
| El test `cancelar una reserva activa` no fija qué día es: fallaría los lunes | `test/cancel.test.js`; fila en `steering/critical-path.md` | se le fija un hoy distinto de `lun`; conserva título y fila |
| «antes de 24 h» en el término Cancelación | `PRODUCT.md`, Terminology | decisión 2: sin cambio |

- Filas que implementa: nada: comprobado buscando `0040` en `ROADMAP.md`

## Approach

- Parámetro opcional `today` en `run`, por defecto el día del reloj — un argumento más; los tests fijan el día sin tocar nada global.
- Variable de entorno con el día — abre una forma de saltarse la regla desde la terminal.
- Simular el reloj en los tests con `mock.timers` — no toca la firma, pero es experimental en Node 20, que `package.json` admite.
- Elegido: el parámetro opcional — los tests no dependen del día en que se ejecutan y el usuario no gana un modo de saltarse la regla.

`cancelar` comprueba primero que haya reserva activa y después que no sea de hoy. La regla vive en la cancelación, no en la búsqueda que comparte con `anular`.

## Dónde se prueba

- La reserva de hoy no se cancela: en `test/cancel.test.js`, llamando a `run` con hoy = `lun`; declarado antes que el que cancela, porque comparten la reserva · fila propuesta: A (✋ 1)
- Una reserva de otro día se cancela: el existente `cancelar una reserva activa`, con hoy = `dom`
- Sin reserva, también hoy, se dice «sin reserva»: el existente `cancelar sin reserva lo dice`
- Sin indicar el día, sale del reloj: un test en `test/cancel.test.js` · de feature, se borra al cerrar

## Términos y ADR

- Términos resueltos: ninguno
- ADR candidatas: ninguna

## Delta de comportamiento

### Capacidad: `booking-cancellation`

#### ADDED — La reserva de hoy no se cancela

- GIVEN hoy es lunes y la reserva Norte lun está activa
- WHEN se ejecuta `cancelar Norte lun`
- THEN responde «ya no se puede cancelar Norte lun»
- AND la reserva sigue activa: `libres 10:00-12:00` responde «Sur»

#### ADDED — La reserva de otro día se cancela

- GIVEN hoy es domingo y la reserva Norte lun está activa
- WHEN se ejecuta `cancelar Norte lun`
- THEN responde «cancelada Norte lun»

#### Reglas de la capacidad — booking-cancellation

- **Dónde viven los datos**: en memoria
- **Idioma de los nombres**: castellano; días `dom`, `lun`, `mar`, `mie`, `jue`, `vie`, `sab`
- **Límites**: no se cancela una reserva cuyo día es el de hoy, según el reloj del equipo
- **Avisos**: «ya no se puede cancelar <sala> <día>» al cancelar una reserva de hoy
- **Regla ante conflicto**: sin reserva activa, «sin reserva <sala> <día>» manda sobre el aviso de hoy

## Enmiendas

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| | | pendiente |
