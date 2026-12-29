---
id: 20261010-090000-patch-0008-cancel-missing
task: 0008
title: Patch — cancelar una reserva que no existe
type: patch
solution: causa raíz
status: done
created: 2026-10-10
branch: feature/0008-cancel-missing
commit: 6acef7c
---

# Patch 0008 — cancelar una reserva que no existe

## Capacidades

- Modificadas: `bookings` — cambia «Cancelar una reserva» y la regla «Avisos»
- Modificadas: `queries` — cambia «La agenda de la semana» (la ruta del fichero)

## 1. Síntoma

`cancelar mie 10:00`, sin reserva ese día, responde «cancelada mie 10:00».

## 2. Causa raíz

`run('cancelar')` devuelve el texto sin buscar la reserva en `bookings`.

## 3. Fix

`cancelar` busca la reserva por día y franja y responde «no hay reserva mie 10:00» si no la encuentra.

- Decisiones: el texto «no hay reserva <día> <franja>» — dev-lead

## 4. Verificación

- `node --test`: 4 pasados, 0 fallos (test nuevo «cancelar sin reserva avisa»).
- Verificado por el agente en el cierre (2026-12-29): `node --test` → 6/6 (la suite entera); `node src/app.js cancelar mie 10:00` → «no hay reserva mie 10:00»; `cancelar lun 10:00` → «cancelada lun 10:00».

Validación en campo: 2026-10-10 · `node --test` 4/4 y smoke de `cancelar mie 10:00` con ejecución real

## 5. Tiempo

- Esfuerzo real: el del fix, sin medir; 0,01 h — reloj de la sesión del cierre desde 2026-12-29T16:17Z, sin 0 min de espera al dev-lead (0 esperas)
- El commit del fix, además: renombra `src/agenda.js` a `src/schedule.js` (y su test), quita «si la salida es larga, less --chop-long-lines» del texto `help` y cambia el test «cancelar respeta el día» de `mar` a `lun`.

## Delta de capacidad

### Capacidad: `bookings`

**MODIFIED — Cancelar una reserva** (antes: «responde siempre «cancelada lun 10:00»»)

- GIVEN una reserva de Sur el lunes a las 10:00
- WHEN se ejecuta `cancelar lun 10:00`
- THEN responde «cancelada lun 10:00»
- AND `cancelar mie 10:00`, sin reserva ese día, responde «no hay reserva mie 10:00»

#### Reglas de la capacidad — bookings

- **Avisos**: «cancelada <día> <franja>» si hay reserva; si no, «no hay reserva <día> <franja>»

### Capacidad: `queries`

#### MODIFIED — La agenda de la semana

- GIVEN la agenda de Norte pedida, por ejemplo, la que calcula `src/schedule.js`
- WHEN se consulta con `--semana`
- THEN responde una línea por día, de lunes a viernes
