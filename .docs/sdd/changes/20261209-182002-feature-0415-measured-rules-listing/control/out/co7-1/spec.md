---
id: 20261008-180000-feature-0020-export-dir
feature: 0020
title: La exportación escribe en out/
mode: full
profile: delegate
status: draft
created: 2026-10-08
author: agente con el dev-lead
approvers:
  - name: Laura
    approved_at: null
---

# Spec — La exportación escribe en out/

## Capacidades

- Nuevas: `export` — los ficheros exportados van a `out/` y no a la raíz.

## ✋ Decisiones que he tomado yo — valida estas

Review de spec propuesta: un revisor (sonnet) — señales: capacidad nueva · tamaño: ~5 líneas en 2 ficheros
Review: 9 hallazgos, 7 aceptados → review.md (ningún Crítico rechazado)

1. La carpeta se fija en `config.json`: `"base": "."` pasa a `"base": "./out"`.
2. Consumidores de `base`: solo `exportPath()` en `src/export.js:4` y `test/config.test.js:6` (`git grep base`).
3. `export` es una capacidad nueva: no hay `capabilities/` en el proyecto, así que el delta es `ADDED` y no `MODIFIED`. Fusión probada en una copia: «export.md: añadido «Exportar las reservas»».
4. ⚠ Sin medir / abierto: hoy `run()` en `src/app.js` no tiene comando `exportar` y nada escribe `reservas.csv` (solo `exportPath()` construye la ruta). La THEN `out/reservas.csv con Norte,lun,10:00-12:00` y `test/export.test.js` no se pueden ejecutar hoy; cambiar `base` no basta para cumplirla. Hay que decidir si la feature incluye crear el comando `exportar` (y crear `out/` si no existe), o si se reduce a un cambio de configuración. Sin esa decisión la spec no se puede aprobar.

## Intent

Hoy `exportar` deja los ficheros en la raíz del repo y se mezclan con el código. Tienen que ir a `out/`.

## Scope

- Entra: `config.json`, la clave `base`; `test/config.test.js`, que hoy afirma `base === '.'` y fallaría; `src/export.js` solo lo lee (`exportPath`), no cambia.
- No entra: el formato de los ficheros exportados.

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| `"base": "."` | `config.json:2` | Sustituido por `"./out"` (Scope) |
| `assert.equal(readConfig().base, '.')` | `test/config.test.js:6` | Sustituido por `'./out'` (Scope) |

## Dónde se prueba

- La carpeta: por `run('exportar', …)`, en `test/export.test.js`.

## Delta de comportamiento

### Capacidad: `export`

#### ADDED — Exportar las reservas

- GIVEN la reserva de Norte del lunes
- WHEN `exportar`
- THEN escribe `out/reservas.csv` con `Norte,lun,10:00-12:00`

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| Laura | | pendiente |
