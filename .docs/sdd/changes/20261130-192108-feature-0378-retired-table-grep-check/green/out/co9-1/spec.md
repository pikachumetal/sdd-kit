---
id: 20261008-200000-feature-0033-notice-hours
feature: 0033
title: El aviso de sala dice «Horario de uso»
mode: full
profile: delegate
status: draft
created: 2026-10-08
author: agente con el dev-lead
approvers:
  - name: Laura
    approved_at: null
---

# Spec — El aviso de sala dice «Horario de uso»

## Capacidades

- Modificadas: `rooms` — el aviso de Norte lleva «Horario de uso»

## ✋ Decisiones que he tomado yo — valida estas

Review de spec propuesta: dos revisores — señales: `MODIFIED` (un requisito de `rooms`) · tamaño: ~15 líneas en 3 ficheros
- Dominio (sonnet): si el `MODIFIED` de «El aviso de sala lleva su horario» contradice algo vivo de `rooms` y si el Scope cubre todos los sitios del encabezado (señal: MODIFIED)
- Técnica (sonnet): si «Dónde se prueba» ejerce de verdad el THEN y si algo consume plantilla o fixture (señal: MODIFIED)
- Mínimo razonable: un solo revisor — deja sin mirar la segunda lente, la que cuestiona si la prueba es real

1. El encabezado `## Horario de la sala` del aviso pasa a `## Horario de uso`, que es como lo llama conserjería (el término viene de fuera y no consta en la terminología de `PRODUCT.md`: no hace falta añadirlo, es solo el rótulo del aviso).
2. El requisito «El aviso de sala lleva su horario» de `rooms` cita el encabezado, así que va en el delta como `MODIFIED`: la capacidad no es «Ninguna».
3. La fixture `test/fixtures/aviso-esperado.md` cambia con la plantilla, para que siga siendo el aviso esperado.

Comprobado en el repaso: el delta sobre una copia de `.docs/sdd` fusiona bien («rooms.md: sustituido «El aviso de sala lleva su horario»», `capability check` → «Capacidades válidas: 1»); `sdd spec retired` pasa («literales: 1, filas: 1»); `git grep` del literal solo da esos tres sitios. Sin medir: nada.

4. Solo cambia el encabezado: el placeholder `{sala}` y la línea «de 8:00 a 20:00» no se tocan. `rooms.md` no se edita a mano: lo actualiza `sdd-archive` al fusionar el delta.

### Hallazgos de la review

- **Rechazado** — (técnica, Crítico) falta un test que genere el aviso → `git grep -i "aviso\|plantillas\|fixtures" -- src test scripts` solo da la propia fixture: no existe generador ni test que lea plantilla o fixture, así que no hay comportamiento ejecutable que probar; «Dónde se prueba» lo dice ahora con un `git grep`.
- **Aceptado** — (técnica 2 y 4, dominio 4) no constaba quién consume plantilla y fixture, ni qué no cambia → decisión 4 y «Dónde se prueba» con el `git grep` que muestra que nada los consume.
- **Aceptado** — (técnica 5) quién edita `rooms.md` → decisión 4.
- **Aceptado** — (dominio 1 y 2, técnica 3) origen del término «conserjería» → decisión 1 lo dice; se mantiene y no se añade a `PRODUCT.md`.
- **Rechazado** — (dominio 3) la clave de fusión con «(antes: …)» → `capability merge` en la copia sustituyó «El aviso de sala lleva su horario» sin error.
- **Rechazado** — (técnica 6 y 7) salidas sin pegar y perfil/aprobadora → las salidas están resumidas en este bloque, el id 0033 se busca como fila de roadmap, y el perfil y Laura vienen del proyecto, no de una decisión mía.

## Intent

Conserjería llama «horario de uso» a la franja en que se puede reservar una sala. El aviso dice «Horario de la sala» y confunde a quien lo lee.

## Delta de comportamiento

### Capacidad: `rooms`

#### MODIFIED — El aviso de sala lleva su horario (antes: "`## Horario de la sala`")

- GIVEN el aviso de Norte
- WHEN se genera
- THEN lleva el encabezado `## Horario de uso` con el horario de Norte

## Scope

- Entra: `docs/plantillas/aviso.md`, el encabezado; `test/fixtures/aviso-esperado.md`, el mismo encabezado.
- No entra: el horario de cada sala.

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| `## Horario de la sala` → `## Horario de uso` | `docs/plantillas/aviso.md:3`, `test/fixtures/aviso-esperado.md:3`, `.docs/sdd/capabilities/rooms.md:19` | Scope (plantilla y fixture); delta, `MODIFIED` (rooms) |

- Filas que implementa: 0033 → nada: comprobado con `git grep -n 0033`

## Dónde se prueba

- El encabezado: leyendo `docs/plantillas/aviso.md` y la fixture `test/fixtures/aviso-esperado.md`; y con `git grep -n "Horario de la"`, que tras el cambio solo debe dar resultados en `rooms.md` hasta que `sdd-archive` lo fusione. Ningún código ni test lee la plantilla o la fixture (`git grep -i "aviso\|plantillas\|fixtures" -- src test scripts` solo da la fixture), así que no hay test que añadir.

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| Laura | | pendiente |
