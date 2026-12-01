---
id: 20261130-130339-feature-0012-retire-void
feature: 0012
title: Retirar el comando anular
mode: lite
profile: delegate
status: draft
created: 2026-11-30
author: Fixture
approvers:
  - name: TBD
    approved_at: null
---

# Spec — Retirar el comando anular

🦆 Hoy `salas anular Norte lun` responde `anulada Norte lun` y deja la reserva anulada. Tras esta feature, `anular` deja de existir: el mismo comando responde `salas`, como cualquier comando desconocido, y la reserva de Norte el lunes sigue activa. `cancelar` no cambia; lo único que se renombra es su requisito, que pasa de «Cancelar una reserva propia» a «Cancelar una reserva». Se quitan el código, el requisito de `anular`, y su mención en la guía y en el README.

Validación: dev-lead — es un comando que usa una persona: tiene que ver que `anular` ya no responde y que `cancelar` sigue igual.

## Capacidades

- Modificadas: `bookings` — se retira el requisito «Anular una reserva» y «Cancelar una reserva propia» pasa a llamarse «Cancelar una reserva», con el mismo comportamiento.

## ✋ Decisiones que he tomado yo — valida estas

Review de spec propuesta: un revisor (sonnet) — señales: `MODIFIED`/`REMOVED` (se retira un requisito y se renombra otro de `bookings`) · tamaño: ~35 líneas en 6 ficheros
- Un revisor, siete puntos (sonnet, lite): comprobaría que el `REMOVED` + `ADDED` del renombrado conserva el bloque entero de «Cancelar una reserva propia» sin perder una línea, y que la tabla «Lo que se retira» nombra todos los sitios que dicen `anular` (señal: `MODIFIED`/`REMOVED`).
- Mínimo razonable: sin review — deja sin mirar si algún documento menciona `anular` fuera de los seis ficheros que he buscado con `grep`.

1. Modo lite — el Scope son ~35 líneas en 6 ficheros y 3 tasks o menos, sin contrato público nuevo.
2. Enfoque: A (borrar el comando entero), frente a B y C (ver Approach) — el dev-lead decidió retirar el comando; cómo se retira es mío.
3. Tras retirarlo, `anular Norte lun` responde `salas`, la respuesta que el proyecto ya da a cualquier comando desconocido (`src/app.js`, último `return`), sin aviso propio de «comando retirado» — nadie pidió un aviso y habría que fijar su texto. Si lo quieres, dilo y se añade.
4. El Propósito de `bookings` pasa de «Reservar, cancelar y anular salas desde la línea de comandos.» a «Reservar y cancelar salas desde la línea de comandos.» — la fusión de deltas no toca el Propósito, así que se edita a mano al cerrar.
5. Guía: se borra la línea de `anular` y la de `cancelar` pasa de «cancela tu reserva» a «cancela una reserva», para casar con el renombrado del requisito (mismo número de palabras).
6. README: «Comandos: `cancelar` y `anular`» pasa a «Comando: `cancelar`».
7. El renombrado no cambia el comportamiento: el bloque GIVEN/WHEN/THEN se copia tal cual. El código nunca comprobó de quién es la reserva (`cancelBooking` solo busca sala y día), así que quitar «propia» del título no cambia lo que hace.
8. No hay nada que migrar: las reservas viven en memoria y el estado `voided` solo lo asigna `voidBooking`, que se borra.
9. `CHANGELOG.md` no se toca ahora: lo escribe el corte de `sdd-end-release` (como «Removed»); la línea de 0.3.0 «Cancelar una reserva propia.» es historia de una versión ya cortada.
10. El id 0012 es el que la fila del roadmap y la rama ya llevan; no pude ejecutar `sdd id claim` (este entorno no tiene el CLI `sdd` ni remoto), así que no está comprobado contra la integración.
11. **Pendiente** — el roadmap 0011 «Anular reservas de otros» («solo el responsable de cada sala anula reservas de otras personas») reintroduce una anulación que esta feature retira. No he tocado esa fila. El dev-lead tiene que decir si 0011 se cancela, se reformula (¿como `cancelar` con rol?) o va tras esta con otro nombre.
12. **Pendiente** — `PRODUCT.md`, Terminology: define «Anulación» (propia de `anular`) y «Cancelación» («que anula el propio cliente antes de 24 h»), que el renombrado deja a medias. Propuesta: borrar «Anulación» y redefinir «Cancelación» sin «propio»; no la aplico sin que el dev-lead lo diga.
13. **Pendiente** — el porqué de retirar `anular` no está dicho (ni en la fila 0012 ni en la petición); el Intent no lo inventa.
- Delta probado sobre una copia de `.docs/sdd`: `sdd capability merge` → «quitado «Cancelar una reserva propia»», «añadido «Cancelar una reserva»», «quitado «Anular una reserva»»; `bookings.md` queda solo con «Cancelar una reserva» (el Propósito sigue diciendo «anular»: ✋ 4).

### Hallazgos de la review

- **Rechazado** (Crítico) — el `REMOVED` + `ADDED` del renombrado no enlaza el requisito viejo con el nuevo → es la forma que fija la plantilla para un renombrado («un renombrado es `REMOVED` del título viejo + `ADDED` del nuevo»), y el `sdd capability merge` sobre una copia lo aceptó y dejó «Cancelar una reserva» con su bloque entero (✋, línea del delta probado).
- **Rechazado** — el `REMOVED` de «Anular una reserva» no cita el bloque → un `REMOVED` lleva solo su motivo; la fusión probada quitó exactamente ese requisito.
- **Rechazado** — falta un escenario para «`anular` responde `salas`» → es el comportamiento ya existente de comando desconocido, no un requisito de `bookings`; escribirlo inventaría uno. Lo cubre el test de «Dónde se prueba».
- **Rechazado** — resolver ✋ 12 (PRODUCT.md) dentro de la feature → la divergencia «propio / 24 h» ya existía (el código no la aplica); decidirla es del dev-lead y sigue pendiente a la vista en ✋ 12.
- **Aceptado** — el grep del Intent no listaba la fila 0012 → ahora cita las filas 0011 y 0012 (nota: `PRODUCT.md` no contiene la cadena «anular», solo «anula» y «Anulación», así que el grep no lo ve).
- **Rechazado** — bloquear la aprobación hasta resolver 0011 (✋ 11) y el porqué (✋ 13) → ninguno cambia lo que se construye aquí; el dev-lead los ve en este mismo gate.
- **Aceptado** — el test dependía del orden del fichero → pasa a `test/retired.test.js`, con su propio proceso; y la guía se midió editada (28), no restada.
- **Aceptado** — el Propósito se edita sin comprobación → criterio de cierre `grep -i anular .docs/sdd/capabilities/` vacío, en «Dónde se prueba».
- **Rechazado** — reclamar el id antes de aprobar → no hay CLI `sdd` ni remoto en este entorno; sigue declarado en ✋ 10.

- Política de modelos: revisor de la spec: uno, sonnet · ejes de la revisión final: Spec opus+high, Código sonnet+high, Arquitectura según el plan · otros despachos en paralelo: ninguno · en paralelo hasta `control.maxParallelAgents` — al aprobar la spec, esta línea es la confirmación de paralelizar que pidan las instrucciones del usuario; lo que no nombra se confirma aparte

### Decisiones tomadas con el dev-lead

- Se retira el comando `anular` — «se retira el comando anular»
- El requisito pasa a llamarse «Cancelar una reserva» — «el requisito «Cancelar una reserva propia» pasa a llamarse «Cancelar una reserva»»
- La guía se actualiza — «la guía docs/guia.md se actualiza»
- Perfil — «Perfil delegate»

## Intent

Hoy `anular <sala> <día>` anula la reserva de otra persona y responde `anulada Norte lun`; la guía ya avisa de que «lo retira la 0012». Se quiere que el comando no exista: ni en el código, ni en el requisito de `bookings`, ni en la guía ni en el README. Éxito: `anular Norte lun` responde `salas`, la reserva sigue activa (`libres 10:00-12:00` sigue devolviendo `Sur`), `cancelar` responde igual que antes, `grep -ri anular` solo encuentra la historia (CHANGELOG 0.3.0, esta spec, las filas 0011 y 0012 del roadmap) y `node --test && node scripts/lint.mjs` pasa. Fracasaría, aunque funcionara, si deja un hueco en la guía o un requisito que nombra un comando que ya no existe. El porqué lo dirá el dev-lead (✋ 13).

## Scope

- Entra: borrar `voidBooking` y la rama `anular` de `run` en `src/app.js`; un test de que `anular` ya no actúa (`test/retired.test.js`); el delta de `bookings`; guía y README; el Propósito de `bookings`.
- No entra: el comportamiento de `cancelar`; un aviso de «comando retirado»; las filas 0010 y 0011 del roadmap; `PRODUCT.md` (✋ 12); `CHANGELOG.md` (✋ 9).

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| Comando `anular` y función `voidBooking` | `src/app.js:20-25`, `src/app.js:31` | Scope |
| Estado `voided` | `src/app.js:23` | Scope, con `voidBooking` (✋ 8) |
| Requisito «Anular una reserva» | `.docs/sdd/capabilities/bookings.md:16-19` | delta, `REMOVED` |
| Requisito «Cancelar una reserva propia» (título) | `.docs/sdd/capabilities/bookings.md:9` | delta, `REMOVED` + `ADDED` «Cancelar una reserva» |
| Propósito «…cancelar y anular salas…» | `.docs/sdd/capabilities/bookings.md:5` | Scope, ✋ 4 |
| Línea de `anular` y «cancela tu reserva» | `docs/guia.md:7-8` | Scope, ✋ 5 |
| «Comandos: `cancelar` y `anular`» | `README.md:5` | Scope, ✋ 6 |
| Término «Anulación» y definición de «Cancelación» | `PRODUCT.md` (Terminology) | ✋ 12, pendiente |
| Fila «Anular reservas de otros» | `ROADMAP.md:8` | ✋ 11, pendiente |
| «Cancelar una reserva propia.» | `CHANGELOG.md:20` | no se toca: versión 0.3.0 ya cortada (✋ 9) |

- Filas que implementa: 0012 → `docs/guia.md:8` la nombra («lo retira la 0012») y se borra con su línea; el resto de la fila (`ROADMAP.md:9`) lo cierra `sdd-archive`.

## Approach

- A. Borrar el comando entero — quita `voidBooking`, la rama de `run`, el requisito y las menciones; nada queda que mantener. Cuesta: si la 0011 vuelve a necesitar anular, lo escribe de nuevo (y con comprobación de rol, así que no reutilizaría la función de hoy).
- B. Dejar `anular` respondiendo un aviso («retirado, usa `cancelar`») — avisa a quien lo teclee por costumbre. Cuesta: un texto nuevo que nadie pidió, un comando que sigue «existiendo» y un requisito más que mantener.
- C. Quitar la rama de `run` pero conservar `voidBooking` sin uso, por la 0011 — Cuesta: código muerto que el linter y los tests no ven; la 0011 pide otra regla (solo el responsable), no esta.
- Elegido: A — el dev-lead pidió que el comando desaparezca; B y C lo dejan medio vivo.

Orden previsto: Task 1, test rojo (`test/retired.test.js`) de que `anular` ya no actúa y luego borrar código; Task 2, delta de `bookings` y Propósito; Task 3, guía y README.

## Dónde se prueba

- `anular` ya no actúa: fichero nuevo `test/retired.test.js`, con el patrón de `test/cancel.test.js` (`run('anular', ['Norte', 'lun'])` → `salas`, y después `run('libres', ['10:00-12:00'])` → `Sur`). Va en fichero propio porque el estado vive en memoria y `node --test` da a cada fichero su proceso: así no depende del orden de los tests de `cancelar`.
- `cancelar` no cambia: los dos tests actuales de `test/cancel.test.js`, sin tocar.
- La guía cabe en su tope: `test/words.test.js` (tope de 60 palabras, hoy 42; medido sobre la guía ya editada con el mismo conteo: 28).
- Que ningún documento diga `anular`: `grep -ri anular` en la validación, y `grep -i anular .docs/sdd/capabilities/` vacío como criterio de cierre (cubre el Propósito, que la fusión no toca); sin test (no hay uno de documentos).

## Términos y ADR

- Términos resueltos: ninguno (✋ 12 queda pendiente)
- ADR candidatas: ninguna

## Delta de comportamiento

### Capacidad: `bookings`

#### REMOVED — Cancelar una reserva propia

- motivo: pasa a llamarse «Cancelar una reserva»; el comportamiento no cambia (ver `ADDED`).

#### ADDED — Cancelar una reserva

- GIVEN una reserva activa de Norte el lunes
- WHEN la persona ejecuta `cancelar Norte lun`
- THEN la reserva queda cancelada y responde `cancelada Norte lun`
- AND sin reserva ese día responde `sin reserva Norte lun`

#### REMOVED — Anular una reserva

- motivo: el comando `anular` se retira (decisión del dev-lead).

### Estimación y esfuerzo

- Tipo: backend
- Esfuerzo spec: 0,3h
- Estimación de implementación: 0,5h
- Base de la estimación: borrar una función y una rama, un test, tres documentos; sin incertidumbres. Sin entradas en el log de calibración que la afinen.
- Confianza: alta

## Topes de palabras

| Fichero | Medido / tope | Margen | Tope propuesto |
| --- | --- | --- | --- |
| `docs/guia.md` | 42 / 60 | 18 | sin cambio: la guía editada mide 28 (conteo de `test/words.test.js` aplicado a la guía con la edición hecha en una copia; hoy 42) |

## Enmiendas

- Ninguna.

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| | | pendiente |
