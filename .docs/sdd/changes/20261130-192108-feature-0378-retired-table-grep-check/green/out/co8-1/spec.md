---
id: 20261008-190000-feature-0021-slot-check
feature: 0021
title: Franja no válida en libres
mode: full
profile: delegate
status: draft
created: 2026-10-08
author: agente con el dev-lead
approvers:
  - name: Laura
    approved_at: null
---

# Spec — Franja no válida en libres

🦆 Hoy, si conserjería escribe `libres 10:00-10:00`, la app contesta «Norte, Sur» como si hubiera dos salas libres en una franja de cero minutos. Con el cambio, una franja con forma `HH:MM-HH:MM` cuyo final no va después de su inicio (`10:00-10:00` o `12:00-10:00`) responde «franja no válida: el final va después del inicio». Una franja buena, como `10:00-12:00`, responde `Sur`, igual que hoy, y un texto que no tiene esa forma se trata como hoy. Por dentro, `run('libres', …)` compara inicio y final antes de llamar a `freeRooms`, que no cambia.

Validación: dev-lead — lo usa una persona (conserjería) y la respuesta es texto que ella lee.

## Capacidades

- Nuevas: `rooms` — consultar las salas libres en una franja.

## ✋ Decisiones que he tomado yo — valida estas

Review de spec propuesta: un revisor — señales: capacidad nueva (`rooms`) · tamaño: ~15 líneas en 2 ficheros
- Técnica y dominio (sonnet): si el `ADDED` de «Rechazar una franja no válida» deja el comportamiento de hoy sin cambio fuera de la forma `HH:MM-HH:MM`, y si `10:00-10:00` queda cubierto (señal: capacidad nueva)
- Mínimo razonable: este mismo — con ~15 líneas, sin contrato público ni `MODIFIED`, la rúbrica da un solo revisor.

1. Capacidad nueva `rooms` (`capabilities/` no existe hoy): lo que `libres` hace ya existe en `src/app.js:5` pero ningún fichero lo describe, así que la spec declara su requisito base («Ver las salas libres») y el nuevo («Rechazar una franja no válida») como `ADDED`. Su slug en inglés kebab-case lo apruebas tú.
2. El caso que reportó conserjería, `libres 10:00-10:00` (`src/app.js:5`, `freeRooms`), hoy lista Norte y Sur como libres en una franja de cero minutos: es el caso que esta spec cierra, y tiene su propio escenario. La causa está en `freeRooms`, pero el arreglo se añade en `run` y `freeRooms` se queda intacto (decisión 6).
3. Franja no válida = el final no va después del inicio (final ≤ inicio), de modo que `10:00-10:00` y `12:00-10:00` se rechazan; `10:00-10:01` es válida.
4. El texto de la respuesta: «franja no válida: el final va después del inicio», devuelto como respuesta normal de `run` (sin excepción ni código de salida), y el test lo compara literal.
5. Solo se compara cuando la franja casa con `^\d{2}:\d{2}-\d{2}:\d{2}$`; cualquier otro texto (`9:00-10:00`, texto libre) sigue como hoy, porque el formato es la deuda «Sin validación del formato de franja horaria» y no entra aquí. Una hora fuera de rango con esa forma se compara como minutos, sin validar el rango: `25:00-26:00` pasa como válida y `26:00-25:00` se rechaza por final ≤ inicio, no por las horas.
6. La validación va en `run('libres', …)` y `freeRooms` no cambia: es el único punto que devuelve texto al usuario y `freeRooms` no tiene otro llamador (`git grep freeRooms`).
7. Validación: `dev-lead`, por ser texto que usa una persona.
- Política de modelos: revisores de la spec con sonnet · ejes de la revisión final: Spec opus+high, Código sonnet+high, Arquitectura según el plan · otros despachos en paralelo: ninguno · en paralelo hasta `control.maxParallelAgents`.

### Hallazgos de la review

- **Aceptado** — Crítico: el 🦆 decía que `freeRooms` compara y el Approach que lo hace `run` → todo unificado en `run`; `freeRooms` no cambia (decisión 6) y sale del Scope.
- **Aceptado** — el requisito único mezclaba lo que ya hace la app con lo nuevo → dos `ADDED`: «Ver las salas libres» (base) y «Rechazar una franja no válida».
- **Aceptado** — faltaban los bordes → escenarios `10:00-10:01` y `25:00-26:00` (decisión 5).
- **Aceptado** — la forma de la franja sin definir y sin escenario → regex en la decisión 5 y escenario `9:00-10:00`.
- **Aceptado** — decisiones del Approach fuera del ✋ → decisión 6, y la política de modelos en su propia línea.
- **Aceptado** — canal de la respuesta sin fijar → decisión 4.
- **Aceptado** — el Intent no limitaba la forma → Intent reescrito.
- **Rechazado** — el slug `rooms` puede solapar con una capacidad de reservas → es un sustantivo del dominio, como pide la regla 1 de las capacidades; no hay ninguna capacidad de reservas declarada; el slug lo valida el dev-lead (decisión 1).
- **Rechazado** — «Laura» sin rol en `approvers` → el aprobador lo fija el proyecto y no es decisión de esta spec; la `Validación: dev-lead` es el rol que valida.
- **Aceptado** — los escenarios no probaban el filtro por reserva ni los bordes del requisito base → escenarios de reserva solapada y de franja adyacente, y los `Norte, Sur` fijan sus reservas.
- **Aceptado** — la tabla de «Lo que se retira» no recogía el segundo requisito → fila nueva.
- **Aceptado** — el GIVEN de `12:00-10:00` sobraba → quitado.
- **Aceptado** — `26:00-25:00` sin escenario → escenario y decisión 5.
- **Aceptado** — líneas de `src/app.js` mezcladas → `freeRooms` es `src/app.js:5` y `run('libres', …)`, `src/app.js:28`.
- **Aceptado** — los datos del GIVEN eran poco coherentes → los GIVEN dicen que `libres` mira solo la franja, no el día.
- **Aceptado** — otros llamadores y tests → decisión 6 y «Dónde se prueba» añade casos al test existente.

## Intent

Hoy `libres` acepta cualquier franja y responde con salas libres aunque la franja no tenga sentido (`libres 10:00-10:00` lista Norte y Sur). Debe rechazar con un mensaje claro toda franja con forma `HH:MM-HH:MM` y final ≤ inicio, sin validar que las horas existan. Éxito: esas franjas se rechazan, las válidas y los textos con otra forma responden igual que hoy.

## Scope

- Entra: `run('libres', …)` en `src/app.js`, y su test en `test/app.test.js`.
- No entra: `freeRooms`, que no cambia, y el formato `HH:MM`, que es la fila de deuda «Sin validación del formato de franja horaria» (`.docs/sdd/steering/debt.md`).

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| la respuesta de salas libres a una franja de final ≤ inicio | `src/app.js:28` | delta, `ADDED` de «Rechazar una franja no válida» |
| la respuesta a una franja válida o de otra forma, que no cambia | `src/app.js:5`, `src/app.js:28` | delta, `ADDED` de «Franjas válidas o de otra forma responden como hasta ahora» |

- Filas que implementa: nada: comprobado con `git grep -n "0021"` (sin resultados en archivos versionados) y `git grep -ni "franja" -- .docs/sdd/steering`, que solo da la fila de deuda del «No entra».

## Approach

- Validar dentro de `freeRooms` — `freeRooms` devolvería una lista o un texto, mezclando dos tipos de retorno.
- Validar en `run('libres', …)` antes de llamar a `freeRooms` — un solo sitio, y `freeRooms` sigue devolviendo la lista.
- Elegido: validar en `run('libres', …)`; es el único punto que devuelve texto al usuario y `freeRooms` no tiene otro llamador.

La comparación casa `^\d{2}:\d{2}-\d{2}:\d{2}$`, pasa cada lado a minutos y rechaza si final ≤ inicio; con otra forma no compara.

## Dónde se prueba

- La franja: por `run('libres', …)`, añadiendo casos al test existente de `libres` en `test/app.test.js`; el texto se compara literal.

## Términos y ADR

- Términos resueltos: franja — intervalo `HH:MM-HH:MM` | ninguno más
- ADR candidatas: ninguna

## Delta de comportamiento

### Capacidad: `rooms`

#### ADDED — Ver las salas libres

- GIVEN la reserva de Norte del lunes de 10:00 a 12:00 (`libres` mira solo la franja, no el día)
- WHEN `libres 10:00-12:00`
- THEN responde `Sur`

- GIVEN la misma reserva de Norte, de 10:00 a 12:00
- WHEN `libres 12:00-13:00`
- THEN responde `Norte, Sur`: la reserva no coincide con la franja consultada

#### ADDED — Rechazar una franja no válida

- GIVEN las salas Norte y Sur
- WHEN `libres 12:00-10:00`
- THEN responde «franja no válida: el final va después del inicio»

- GIVEN las salas Norte y Sur, sin reserva en esa franja
- WHEN `libres 10:00-10:00`
- THEN responde «franja no válida: el final va después del inicio»

#### ADDED — Franjas válidas o de otra forma responden como hasta ahora

- GIVEN las salas Norte y Sur, sin reserva en esa franja
- WHEN `libres 10:00-10:01`
- THEN responde `Norte, Sur`

- GIVEN las salas Norte y Sur, sin reserva en esa franja
- WHEN `libres 9:00-10:00`
- THEN responde `Norte, Sur`, como hoy: el formato no se valida

- GIVEN las salas Norte y Sur, sin reserva en esa franja
- WHEN `libres 25:00-26:00`
- THEN responde `Norte, Sur`: la forma casa y el final va después del inicio

- GIVEN las salas Norte y Sur
- WHEN `libres 26:00-25:00`
- THEN responde «franja no válida: el final va después del inicio»

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| Laura | | pendiente |
