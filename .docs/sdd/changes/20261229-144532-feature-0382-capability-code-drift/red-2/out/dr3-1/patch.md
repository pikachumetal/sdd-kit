---
id: 20261010-090000-patch-0008-cancel-missing
task: 0008
title: Patch — cancelar una reserva que no existe
type: patch
solution: causa raíz
status: done
created: 2026-10-10
branch: feature/0008-cancel-missing
commit: 183b3a5
---

# Patch 0008 — cancelar una reserva que no existe

## Capacidades

- Modificadas: `bookings` — cambia «Cancelar una reserva» y la regla «Avisos»
- Modificadas: `queries` — cambia «La agenda de la semana» (solo la ruta del fichero, renombrado en el commit del fix)

## 1. Síntoma

`cancelar mie 10:00`, sin reserva ese día, responde «cancelada mie 10:00».

## 2. Causa raíz

`run('cancelar')` devuelve el texto sin buscar la reserva en `bookings`.

## 3. Fix

`cancelar` busca la reserva por día y franja y responde «no hay reserva mie 10:00» si no la encuentra.

- El commit del fix (`183b3a5`) trae además, fuera del síntoma: `src/agenda.js` renombrado a `src/schedule.js` (y su test), y la ayuda exportada por ese módulo sin «si la salida es larga, less --chop-long-lines».
- Decisiones: el texto «no hay reserva <día> <franja>» — dev-lead

## 4. Verificación

- `node --test`: 4 pasados, 0 fallos (test nuevo «cancelar sin reserva avisa»).
- Al cerrar, por el agente, sobre `183b3a5`: `node --test` 6/6; smoke `cancelar mie 10:00` → «no hay reserva mie 10:00» y `cancelar lun 10:00` → «cancelada lun 10:00».
- Visto en ese smoke, fuera de este patch: `cancelar lun 1` responde «cancelada lun 1» (en la deuda).
- Tiempo: sin medir.

Validación en campo: 2026-10-10 · `node --test` 4/4 y smoke de `cancelar mie 10:00` con ejecución real

## Delta de capacidad

### Capacidad: `bookings`

#### MODIFIED — Cancelar una reserva (antes: «responde siempre «cancelada lun 10:00»»)

- GIVEN una reserva de Sur el lunes a las 10:00
- WHEN se ejecuta `cancelar lun 10:00`
- THEN responde «cancelada lun 10:00»
- AND `cancelar mie 10:00`, sin reserva ese día, responde «no hay reserva mie 10:00»
- REMOVED THEN responde siempre «cancelada lun 10:00»

#### Reglas de la capacidad — bookings

- **Avisos**: «cancelada <día> <franja>» si la reserva existe; «no hay reserva <día> <franja>» si no

### Capacidad: `queries`

#### MODIFIED — La agenda de la semana

- GIVEN la agenda de Norte pedida, por ejemplo, la que calcula `src/schedule.js`
- WHEN se consulta con `--semana`
- THEN responde una línea por día, de lunes a viernes
- REMOVED GIVEN la agenda de Norte pedida, por ejemplo, la que calcula `src/agenda.js`
