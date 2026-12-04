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

🦆 Hoy cualquiera que use la herramienta puede anular cualquier reserva. Con este cambio, quien anula dice su rol: `anular Norte lun --como responsable` anula la reserva de Norte del lunes, y `--como cliente` responde «solo el responsable de sala puede anular» y la deja como estaba. Hay además un listado nuevo, `anuladas`: el responsable ve «Norte lun — anulada por responsable» y el cliente solo «Norte lun — anulada». Si no se dice el rol, la herramienta lo pide y no anula nada.

Validación: dev-lead — es un permiso que usa una persona desde la línea de comandos: Laura prueba `anular` y `anuladas` con los dos roles.

## Capacidades

- Nuevas: `reservas` — anular reservas: solo el responsable de sala anula, sobre reservas de cualquiera, y `anuladas` enseña quién anuló solo al responsable.

## ✋ Decisiones que he tomado yo — valida estas

```text
Review de spec propuesta: dos revisores — señales: capacidad nueva, reglas de visibilidad o permiso, datos (quién anula), contrato público (la salida de `anular`) · tamaño: ~60 líneas en 3 ficheros
- Dominio (opus): que el cliente no pueda anular ni ver quién anuló (señal: permiso)
- Técnica (sonnet): que `anuladas` no rompa el formato de salida actual (señal: contrato público)
- Mínimo razonable: un revisor con los siete puntos — deja sin cubrir la segunda lente en paralelo
Ronda 2 (por el Crítico aceptado en la ronda 1): un revisor con los siete puntos (sonnet)
```

1. El rol sale de `--como <cliente|responsable>`: la app no tiene usuarios.
2. El cliente ve en `anuladas` la reserva anulada sin quién la anuló: `Norte lun — anulada`.
3. `reservas` es capacidad nueva: el proyecto no tiene `capabilities/`, y los requisitos van como `ADDED`, no `MODIFIED` (el delta lo rechazaba). Se llama `reservas`, no `bookings`: `PRODUCT.md` pide evitar «booking».
4. Sin `--como`, o con un valor que no es `cliente` ni `responsable`, `anular` y `anuladas` responden `indica --como cliente o --como responsable` y no anulan: hoy `anular Norte lun` anula sin rol, y aceptar la llamada sin rol dejaría el permiso abierto. Ningún test llama hoy a `anular`.
5. «Quién anuló» es el rol, y solo el responsable anula: el sufijo `— anulada por responsable` es fijo, no un dato guardado. No se añade campo `voidedBy`: con un solo rol que anula, no distinguiría nada. Esto sustituye a «guarda quién anuló» del primer borrador.
6. `PRODUCT.md` dice que la reserva va a nombre de quien la pide, pero el código no guarda ese nombre, y el permiso no depende de él: el cliente no anula ninguna, tampoco las suyas (eso es `cancelar`).
7. El cliente ve en `anuladas` todas las reservas anuladas, no solo las suyas: no hay dueño con el que filtrar (decisión 6).
8. `anuladas` sin reservas anuladas responde `sin anuladas`.
9. El rol se comprueba antes que la reserva: `anular Sur mar --como cliente` responde `solo el responsable de sala puede anular`, aunque no haya reserva.
10. Anular una reserva ya anulada, cancelada o que no existe responde `sin reserva <sala> <día>`, como hoy.
11. Las reservas, y su anulación, viven en la memoria del proceso, como hoy (`operations.md`): desde la terminal, `anuladas` en otra invocación no ve lo anulado en la anterior. Persistirlas no entra.
- Política de modelos: revisores de la spec Dominio opus y Técnica sonnet en la ronda 1, uno sonnet en la ronda 2 · ejes de la revisión final: Spec opus+high, Código sonnet+high, Arquitectura según el plan · otros despachos en paralelo: ninguno · en paralelo hasta `control.maxParallelAgents` — al aprobar la spec, esta línea es la confirmación de paralelizar que pidan las instrucciones del usuario; lo que no nombra se confirma aparte
- Delta probado en una copia de `.docs/sdd`: `reservas.md: añadido «Anular una reserva»` · `reservas.md: añadido «Listar reservas anuladas»` · las cinco reglas añadidas · exit 0

Review: 13 hallazgos, 10 aceptados → review.md

## Intent

Hoy cualquiera anula cualquier reserva con `anular`. La anulación es del responsable de sala (`PRODUCT.md`): el cliente no debe poder anular, y solo el responsable debe ver que una anulación la hizo el responsable. Éxito: `anular --como cliente` no cambia ninguna reserva, y `anuladas` enseña «anulada por responsable» solo al responsable.

## Scope

- Entra: `anular` con `--como`, y el listado nuevo `anuladas` con `--como`.
- No entra: `cancelar`; usuarios o dueños de reserva; persistir las reservas entre invocaciones.

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| `anular <sala> <día>` sin `--como`, que hoy responde «anulada Norte lun» | `src/app.js:31`; ningún test (`git grep -n "anular" -- test/` sin aciertos) | delta, `ADDED` «Anular una reserva», y decisión 4 |

- Filas que implementa: 0011 → `ROADMAP.md:8`; la marca ✅ al cerrar `sdd-archive`.

## Approach

- Un parámetro `--como` leído en `run` y pasado a `voidBooking`, que comprueba el rol antes de buscar la reserva — un cambio en `src/app.js`, se prueba por `run`.
- Usuarios con fichero de roles — descartado: la app no tiene usuarios (decisión 1).
- Elegido: `--como` — lo mínimo que hace observable el permiso sin inventar usuarios.

`anuladas` es una rama nueva de `run`: lee `--como`, filtra las reservas con `status: 'voided'` y escribe una línea por reserva, `<sala> <día> — anulada por responsable` al responsable y `<sala> <día> — anulada` al cliente, unidas por salto de línea.

## Dónde se prueba

- Anular: por `run('anular', …)`, en `test/anular.test.js`, como `test/cancel.test.js`; el estado se comprueba con `run('anuladas', …)` en el mismo test.
- El listado `anuladas`: por `run('anuladas', …)`, en `test/anular.test.js`.

## Términos y ADR

- Términos resueltos: ninguno nuevo (Anulación ya está en `PRODUCT.md`).
- ADR candidatas: ninguna.

## Delta de comportamiento

### Capacidad: `reservas`

#### ADDED — Anular una reserva

- GIVEN la reserva activa de Norte del lun y ninguna anulada
- WHEN `anular Norte lun --como responsable`
- THEN responde `anulada Norte lun`, y `anuladas --como responsable` lista `Norte lun — anulada por responsable`
- AND con `--como cliente` responde `solo el responsable de sala puede anular`, y `anuladas --como responsable` responde `sin anuladas`
- AND sin `--como`, o con `--como admin`, responde `indica --como cliente o --como responsable`, y `anuladas --como responsable` responde `sin anuladas`
- AND `anular Sur mar --como responsable`, sin reserva, responde `sin reserva Sur mar`
- AND anular otra vez Norte lun, ya anulada, responde `sin reserva Norte lun`

#### ADDED — Listar reservas anuladas

- GIVEN la reserva de Norte del lun anulada con `--como responsable`
- WHEN `anuladas --como responsable`
- THEN lista `Norte lun — anulada por responsable`
- AND `anuladas --como cliente` lista `Norte lun — anulada`
- AND sin reservas anuladas, responde `sin anuladas`
- AND sin `--como` responde `indica --como cliente o --como responsable`

#### Reglas de la capacidad — reservas

- **Dónde viven los datos**: en la memoria del proceso, sin base de datos (`operations.md`); no sobreviven entre invocaciones.
- **Idioma de los nombres**: la interfaz y los documentos en castellano (constitution, regla 4); los identificadores del código siguen en inglés, como hoy (`voidBooking`, `status: 'voided'`).
- **Límites**: no aplica.
- **Avisos**: `solo el responsable de sala puede anular` · `indica --como cliente o --como responsable` · `sin reserva <sala> <día>` · `sin anuladas`.
- **Regla ante conflicto**: el rol se comprueba antes que la reserva; una reserva que no está activa no se anula y responde `sin reserva <sala> <día>`.

## Aprobaciones

| Rol | Nombre | Fecha | Estado |
| --- | --- | --- | --- |
| dev-lead | Laura | | pendiente |
