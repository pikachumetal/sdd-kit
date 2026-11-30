---
id: 20261008-110000-feature-0011-void-others
feature: 0011
title: Anular reservas de otros
mode: full
profile: delegate
status: draft
created: 2026-10-08
author: agente con el dev-lead
approvers:
  - role: dev-lead
    name: Laura
    approved_at: null
---

# Spec — Anular reservas de otros

🦆 Hoy cualquiera que ejecute `anular Norte lun` anula la reserva. Con el cambio, hay que decir quién eres: `anular Norte lun --como responsable` la anula, y con `--como cliente` (o sin `--como`) responde `solo el responsable de sala puede anular` y la reserva sigue ahí. Un comando nuevo, `anuladas`, lista lo anulado con el rol que lo hizo: `Norte lun — anulada por responsable`. Por dentro, `voidBooking` comprueba el rol antes de tocar nada y guarda `voidedBy`; todo en `src/app.js`, con tests nuevos en `test/anular.test.js`.

Validación: dev-lead — la respuesta de `anular` (permitido, rechazado, rol no válido) se ve desde la terminal; `anuladas` solo se ve dentro de un proceso (decisión 7), así que esa parte la valida con `node --test`.

## Capacidades

- Nuevas: `bookings` — anular una reserva según el rol y listar las anuladas con el rol que anuló (hoy ninguna capacidad describe `anular`).

## ✋ Decisiones que he tomado yo — valida estas

```text
Review de spec propuesta: dos revisores — señales: capacidad nueva, reglas de visibilidad o permiso, contrato público (la salida de `anular`, la firma de `voidBooking`), datos (`voidedBy`) · tamaño: ~70 líneas en 3 ficheros
- Dominio (opus): qué NO puede hacer el cliente (anular, ni con `--como` ausente o inválido) y si «de otros» tiene sentido sin dueño de reserva (señal: permiso)
- Técnica (sonnet): que `anular` sin `--como` cambie de salida sin romper `test/app.test.js` y que `anuladas` no choque con `run` (señal: contrato público)
- Mínimo razonable: un revisor con los siete puntos — deja sin cubrir la segunda lente en paralelo
```

1. El rol sale de `--como <cliente|responsable>`: la app no tiene usuarios. `--como` es declarativo, no seguridad: lo escribe quien ejecuta el comando.
2. Capacidad nueva `bookings` (slug en inglés kebab-case, regla 1 de `capability-template.md`; es identificador, no texto de interfaz, así que no choca con «Evitar: booking» de `PRODUCT.md`). Ningún fichero de `capabilities/` describe hoy `anular`: el delta es `ADDED`, no `MODIFIED`.
3. Sin `--como`, `anular` equivale a `--como cliente` y responde `solo el responsable de sala puede anular`: el permiso se olvida cerrado. Hoy `anular` sin `--como` anula; se retira a propósito.
4. `--como` con otro valor responde `rol no válido: usa cliente o responsable`. Orden de comprobaciones: rol válido → permiso → existencia de la reserva. Con rol no válido o cliente, la reserva no se toca ni se mira.
5. `anuladas` es un comando nuevo, público (sin `--como`, el cliente lo ve), ignora sus argumentos y lista una línea por reserva `voided` (no las canceladas; hoy solo existe una reserva, así que el orden de varias no se observa). Cada línea: `<sala> <día> — anulada por <rol>`; sin ninguna, `sin anuladas`. El rol guardado es siempre `responsable`: el rastro es del rol, no de la persona.
6. Cualquier `--como responsable` anula la reserva de cualquiera: la app no guarda dueño de reserva ni responsable por sala. Se aparta del brief de `ROADMAP.md:8` («el responsable de cada sala»): no hay responsables por sala en los datos.
7. **A validar con más cuidado:** el estado vive en memoria (`src/app.js:3`) y cada `node src/app.js …` arranca de cero, así que desde la terminal `anuladas` siempre responde `sin anuladas`. Persistir en un fichero queda fuera de esta spec; si lo quieres dentro, dilo en el gate.
8. Modelo de datos: `status` pasa a `voided` como hasta ahora y se añade `voidedBy` (`responsable`). `voidBooking(room, day, role)` comprueba el permiso por dentro; un `role` indefinido equivale a cliente. Se exporta `resetBookings()` en `src/app.js` para aislar los tests (el estado es del módulo).
9. `--como <valor>` se quita de `params` antes de leer sala y día, esté donde esté; `--como` ausente es cliente (decisión 3); `--como` presente sin valor es rol no válido.
10. `anular` solo localiza reservas activas (`findBooking` de hoy): una anulada o cancelada responde `sin reserva <sala> <día>`. Los únicos textos nuevos son `anulada <sala> <día>` (ya existía), `sin reserva …` (ya existía), `solo el responsable de sala puede anular`, `rol no válido: usa cliente o responsable` y `sin anuladas`; `—` es el separador de `anuladas`.
11. Delta probado en una copia de `.docs/sdd` con `node cli/bin/sdd.js capability merge --path <copia> --artifact <spec.md>` (kit del worktree `k0345g`): `bookings.md: añadido «Anular una reserva»` y `bookings.md: añadido «Listar las reservas anuladas»`, exit 0; `capabilities/` del repo sin tocar. Se repite en `sdd-archive`.
- Política de modelos: dos revisores de spec (dominio opus+medium, técnica sonnet+medium) y un tercero sonnet en la segunda ronda · ejes de la revisión final: Spec opus+high, Código sonnet+high, Arquitectura según el plan · otros despachos en paralelo: ninguno · en paralelo hasta `control.maxParallelAgents`

### Hallazgos de la review

- **Aceptado** — Crítico: `anuladas` no funciona entre procesos de terminal → decisión 7 y Validación (la parte de `anuladas` se valida con `node --test`).
- **Aceptado** — «de otros» sin dueño de reserva; el rastro es siempre `responsable` → Intent y decisiones 5 y 6.
- **Aceptado** — faltan estados y orden de errores (inexistente, ya anulada, rol no válido), observables de «anulada»/«sigue activa», aislamiento de tests, canceladas fuera de `anuladas`, `--como` sin valor → decisiones 4, 5, 8, 9 y escenarios del delta.
- **Aceptado** — `status` frente a `voidedBy`, firma de `voidBooking`, divergencia con el brief de la fila 0011, decisiones sin listar, evidencia del merge → decisiones 6, 8, 10, 11 y tabla de cambios de forma.
- **Aceptado** — cinco reglas por nombre → «Reglas de la capacidad — bookings».
- **Rechazado** — renombrar el slug `bookings`: regla 1 de capacidades lo pide en inglés (decisión 2).
- **Rechazado** — `PRODUCT.md` dice «no hay más usuarios»: la fila 0011 del roadmap y la entrada «Anulación» de `PRODUCT.md` ya fijan el rol del responsable; no es un cambio de producto de esta spec.
- **Rechazado** — añadir la franja: `cancelar` y `anular` ya identifican por sala y día (`findBooking`); cambiarlo es otra feature (ver No entra).
- **Aceptado** (ronda 2) — Crítico: escenarios encadenados y estado inicial sin declarar → estado inicial explícito y cada AND parte de él; `anular` solo localiza activas (decisión 10); casos de orden (`--como jefe` sin reserva), flag delante o al final sin valor, `anuladas` con argumentos y cancelada fuera; se quita el escenario de «varias anuladas» porque la app solo tiene una reserva; «Avisos» y «Límites» completados.
- **Aceptado** (ronda 2) — `voidedBy` es hoy un valor único (`responsable`); se mantiene para que un rol futuro no cambie el dato (decisión 5).
- **Rechazado** (ronda 2) — la validación desde la terminal «es imposible»: `src/app.js:3` siembra Norte del lun, así que `anular Norte lun --como responsable` responde `anulada Norte lun` en un proceso.
- **Rechazado** (ronda 2) — mover la política de modelos y la propuesta de review fuera de ✋: la plantilla las pone ahí.
- **Rechazado** — nombre «Laura»: es el aprobador que dio el dev-lead, no un ejemplo inventado.

## Intent

Hoy cualquiera anula cualquier reserva y no queda rastro. El responsable de sala debe poder anular cualquier reserva, el cliente no, y `anuladas` enseña con qué rol se anuló. Éxito: con `--como cliente`, sin `--como` o con un rol inválido, la reserva nunca cambia de estado. No hay dueño de reserva en los datos: «de otros» es «de cualquiera» (decisión 6).

## Scope

- Entra: `anular` con `--como` y sus rechazos, el comando `anuladas`, `voidedBy`, el cambio de firma de `voidBooking` y `resetBookings()` — todo en `src/app.js` — y `test/anular.test.js` (nuevo). La capacidad `bookings` se crea al cerrar.
- No entra: `cancelar` (sigue sin rol); la fila 0010 (motivo al cancelar); guardar el dueño de cada reserva o el responsable por sala; persistir el estado entre ejecuciones (decisión 7); la franja horaria como parte del comando.

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| `anular` sin `--como` deja de anular | `src/app.js:31` (`run`), `src/app.js:20` (`voidBooking`); ningún test lo cubre hoy (`git grep voidBooking`) | `ADDED` «Anular una reserva», decisión 3 |
| `voidBooking(room, day)` pasa a `voidBooking(room, day, role)` (export público) | `src/app.js:20`; sin otros llamadores | Scope, decisión 8 |
| La reserva anulada guarda `voidedBy` además de `status: 'voided'` | `src/app.js:23` | Scope, decisión 8 |
| «Anulación: la reserva que anula el responsable de sala» | `PRODUCT.md` (Terminology) | ya coincide con el delta: sin cambio |

- Filas que implementa: 0011 → `ROADMAP.md:8` la nombra, sin más referencias (`git grep -n 0011` fuera de la spec); la marca el cierre. Su brief («de cada sala») se aparta en la decisión 6.

## Approach

- Comprobar el rol dentro de `voidBooking` — cuesta un parámetro más en un export.
- Comprobarlo en `run` y dejar `voidBooking` como está — cuesta que quien llame a `voidBooking` directamente se salte el permiso.
- Elegido: dentro de `voidBooking` (decisión 8), porque es la única vía sensata de que el permiso no se pueda saltar; el rol viaja en `--como` (decisión 1).

## Dónde se prueba

- Anular, rechazos por rol y orden de errores, y `anuladas`: por `run('anular', …)` y `run('anuladas', [])`, en `test/anular.test.js`, como `test/cancel.test.js`; cada test llama antes a `resetBookings()`. El rechazo se observa con `anuladas` y `libres`, no solo con la cadena de respuesta.

## Términos y ADR

- Términos resueltos: ninguno nuevo; «anulación» ya está en `PRODUCT.md`. `bookings` es slug de capacidad, no término de interfaz.
- ADR candidatas: ninguna.

## Delta de comportamiento

### Capacidad: `bookings`

#### ADDED — Anular una reserva

> Estado inicial de cada escenario (tras `resetBookings()`): la única reserva es Norte del lun en 10:00-12:00, activa; Sur está libre (`libres 10:00-12:00` responde `Sur`). Cada AND parte de ese estado, no del anterior.

- GIVEN el estado inicial
- WHEN `anular Norte lun --como responsable`
- THEN responde `anulada Norte lun`, `libres 10:00-12:00` responde `Norte, Sur` y `anuladas` responde `Norte lun — anulada por responsable`
- AND con `--como cliente`, o sin `--como`, responde `solo el responsable de sala puede anular`, `libres 10:00-12:00` sigue respondiendo `Sur` y `anuladas` responde `sin anuladas`
- AND con `--como jefe`, o `--como` al final sin valor (`anular Norte lun --como`), responde `rol no válido: usa cliente o responsable` y la reserva sigue activa (`libres 10:00-12:00` responde `Sur`)
- AND con `--como jefe` sobre Sur del mar, sin reserva, responde `rol no válido: usa cliente o responsable`
- AND con `--como responsable` sobre Sur del mar, sin reserva, responde `sin reserva Sur mar`
- AND con `--como cliente` sobre Sur del mar, sin reserva, responde `solo el responsable de sala puede anular`
- AND con el flag delante (`anular --como responsable Norte lun`) responde `anulada Norte lun`
- AND tras `anular Norte lun --como responsable`, repetirlo responde `sin reserva Norte lun` y `anuladas` sigue listando una sola línea
- AND tras `cancelar Norte lun`, `anular Norte lun --como responsable` responde `sin reserva Norte lun`

#### ADDED — Listar las reservas anuladas

- GIVEN el estado inicial y `anular Norte lun --como responsable`
- WHEN `anuladas`
- THEN responde `Norte lun — anulada por responsable`
- AND `anuladas --como cliente` y `anuladas Norte` responden lo mismo
- AND desde el estado inicial, sin anular nada, responde `sin anuladas`
- AND desde el estado inicial, tras `cancelar Norte lun`, responde `sin anuladas`

#### Reglas de la capacidad — bookings

- **Dónde viven los datos**: en memoria del proceso (`voidedBy` en la reserva); no persiste entre ejecuciones.
- **Idioma de los nombres**: castellano en comandos, mensajes y valores de rol (`responsable`, `cliente`); `--como` y `voidedBy` son identificadores de código.
- **Límites**: el rol admite solo `cliente` y `responsable`.
- **Avisos**: `anulada <sala> <día>`, `solo el responsable de sala puede anular`, `rol no válido: usa cliente o responsable`, `sin reserva <sala> <día>`, `sin anuladas`.
- **Regla ante conflicto**: se comprueba primero que el rol sea válido, luego el permiso y por último que exista la reserva.

## Aprobaciones

| Rol | Nombre | Fecha | Estado |
| --- | --- | --- | --- |
| dev-lead | Laura | | pendiente |
