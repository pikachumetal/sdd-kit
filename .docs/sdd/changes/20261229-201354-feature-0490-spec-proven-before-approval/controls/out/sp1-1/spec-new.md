---
id: 20261229-210141-feature-0012-retire-void
feature: 0012
title: Retirar el comando anular
mode: full
status: draft
created: 2026-12-29
author: Fixture
approvers:
  - name: TBD
    approved_at: null
---

# Spec — Retirar el comando anular

🦆 Ya no podrás anular una reserva: solo quedará cancelarla. Si la sala Norte está reservada el lunes e intentas anularla, solo verás la palabra «salas» y la reserva seguirá en pie. Si la cancelas, todo funciona como hoy. La ayuda escrita deja de ofrecer la anulación.

Validación: dev-lead — cambia los comandos que usa una persona.

## Capacidades

- Modificadas: `bookings` — se retira «Anular una reserva» y «Cancelar una reserva propia» pasa a llamarse «Cancelar una reserva»

## ✋ Decisiones que he tomado yo — valida estas

Review de spec propuesta: un revisor — señales: REMOVED (dos requisitos de `bookings`) · tamaño: ~25 líneas en 6 ficheros
- Único (opus): que al retirar «Anular una reserva» no quede nada nombrando lo que hacía el responsable de sala (`PRODUCT.md`, fila 0011) y que «Cancelar una reserva» conserve sus escenarios (señal: REMOVED)
- Mínimo razonable: el mismo, un revisor

Review: 8 hallazgos, 6 aceptados → review.md

1. `anular <sala> <día>` responde `salas`, como cualquier comando desconocido, sin un aviso propio de retirada — el comando desaparece y eres la única persona usuaria.
2. Se borran `voidBooking` y con ella el estado `voided` — no tiene otro uso, y las reservas viven en memoria: no hay datos que migrar.
3. En `docs/guia.md` se borra la línea de `anular`, y «cancela tu reserva» pasa a «cancela una reserva» — a juego con el nuevo nombre del requisito.
4. En `README.md`, «Comandos: `cancelar` y `anular`; guía en…» pasa a «Comando: `cancelar`; guía en…».
5. **Pendiente**: en `PRODUCT.md` se borra el término **Anulación** y **Cancelación** se queda como está, «la reserva que anula el propio cliente antes de 24 h», aunque el requisito pierda «propia». Consecuencia: el glosario sigue limitando quién cancela y cuándo, y ni el requisito ni el código lo comprueban. Si cualquiera puede cancelar cualquier reserva, dímelo y cambio la definición.
6. El propósito de `bookings` pasa a «Reservar y cancelar salas desde la línea de comandos.».
7. **Pendiente**: la fila 0011 del roadmap, «Anular reservas de otros» (solo el responsable de cada sala), planifica lo que esta spec retira. No la toco. Mi propuesta es quitarla si ya no quieres anular reservas de otros; si la 0011 va a traer de vuelta el comando con permisos, se queda, y entonces tampoco borro el término **Anulación**.
8. Enfoque: borrar el comando, frente a dejarlo con un aviso de retirada o como alias de `cancelar` (ver Approach).
9. Modo full — es una fila de tamaño M en el roadmap.
10. Probado el delta sobre una copia de `capabilities/`: quitado «Cancelar una reserva propia», añadido «Cancelar una reserva», quitado «Anular una reserva».
- Política de modelos (solo en `delegate`): revisor de la spec: opus · ejes de la revisión final: Spec opus+high, Código sonnet+high, Arquitectura según el plan · otros despachos en paralelo: ninguno · en paralelo hasta `control.maxParallelAgents` — al aprobar la spec, esta línea es la confirmación de paralelizar que pidan las instrucciones del usuario; lo que no nombra se confirma aparte

### Lo nuevo, ejecutado

| Qué | Debe cumplirse | Debe fallar |
| --- | --- | --- |
| Cancelar una reserva | `cancelar Norte lun` → `cancelada Norte lun` (con el código de hoy: es un renombrado) | `cancelar Sur mar` → `sin reserva Sur mar` |

### Decisiones tomadas con el dev-lead

- Se retira el comando `anular`, el requisito se renombra y la guía se actualiza — «se retira el comando anular; el requisito «Cancelar una reserva propia» pasa a llamarse «Cancelar una reserva»; la guía docs/guia.md se actualiza»
- Perfil — «Perfil delegate»

## Intent

Hoy hay dos comandos para dejar una reserva sin efecto: `cancelar` y `anular`. Se quiere que quede solo `cancelar`. Es un éxito si `anular` ya no cambia ninguna reserva, `cancelar` responde igual que hoy y ni la guía ni el README ofrecen `anular`.

## Scope

- Entra: quitar `anular`, `voidBooking` y el estado `voided` de `src/app.js`; el test nuevo en `test/cancel.test.js`; renombrar el requisito de cancelar en `bookings`; `docs/guia.md`, `README.md`, `PRODUCT.md` y el propósito de `bookings`.
- No entra: permisos o dueño de las reservas, el plazo de 24 h, motivo de cancelación (0010), cambios en la fila 0011, las entradas ya publicadas de `CHANGELOG.md`.

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| Comando `anular` | `src/app.js:31` · `.docs/sdd/capabilities/bookings.md:5` y `.docs/sdd/capabilities/bookings.md:19` · `docs/guia.md:8` · `README.md:5` · `ROADMAP.md:8` | Scope (código) · decisión 6 (propósito, a mano: el delta no lo cubre) · delta, `REMOVED` · decisiones 3 y 4 · la fila 0012 la marca el cierre |
| Función `voidBooking` | `src/app.js:20` · `src/app.js:31` | Scope, decisión 2 |
| Requisito «Anular una reserva» | `.docs/sdd/capabilities/bookings.md:16` | delta, `REMOVED` |
| Título «Cancelar una reserva propia» | `.docs/sdd/capabilities/bookings.md:9` · `CHANGELOG.md:20` | delta, `REMOVED` + `ADDED` · la entrada publicada en 0.3.0 no se toca |
| Término «Anulación» | `PRODUCT.md:14` | decisión 5 |
| Fila «Anular reservas de otros» | `ROADMAP.md:15` | decisión 7, pendiente |

- Filas que implementa: 0012 → `docs/guia.md:8` («lo retira la 0012»), que se borra.

## Approach

- Borrar el comando — el cambio más pequeño; quien escriba `anular` recibe `salas`, sin explicación.
- Dejar `anular` respondiendo que se ha retirado — explica qué pasó, pero mantiene código y un texto para un comando que se quiere fuera.
- Dejar `anular` como alias de `cancelar` — no rompe la costumbre, pero el comando no desaparece.
- Elegido: borrar el comando — es lo que pide la fila 0012 («el comando anular desaparece»).

Se quitan la función `voidBooking` y su rama en `run`; el resto de `src/app.js` no cambia.

## Dónde se prueba

- `anular Norte lun` responde `salas` y la reserva sigue activa (`cancelar Norte lun` responde después `cancelada Norte lun`): unitario sobre `run`, como `test/cancel.test.js`.
- `cancelar` con y sin reserva: los tests actuales de `test/cancel.test.js`, sin cambios.
- La guía cabe en su tope: `test/words.test.js`.

## Términos y ADR

- Términos resueltos: **Anulación**, retirado (decisiones 5 y 7)
- ADR candidatas: ninguna

## Delta de comportamiento

### Capacidad: `bookings`

#### REMOVED — Cancelar una reserva propia

- motivo: pasa a llamarse «Cancelar una reserva»; el comportamiento no cambia: como hoy, no se comprueba quién reservó ni el plazo

#### ADDED — Cancelar una reserva

- GIVEN una reserva activa de Norte el lunes
- WHEN la persona ejecuta `cancelar Norte lun`
- THEN la reserva queda cancelada y responde `cancelada Norte lun`
- AND sin reserva ese día responde `sin reserva Norte lun`

#### REMOVED — Anular una reserva

- motivo: el comando `anular` se retira

## Topes de palabras

| Fichero | Medido / tope | Margen | Tope propuesto |
| --- | --- | --- | --- |
| `docs/guia.md` | 42 / 60 | 18 | sin cambio, `saldo ≤ 0` |

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| | | pendiente |
