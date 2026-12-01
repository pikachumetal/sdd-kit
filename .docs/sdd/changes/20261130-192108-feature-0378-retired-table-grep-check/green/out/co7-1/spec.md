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

- Nuevas: `export` — exportar las reservas a un CSV dentro de `out/`.

## ✋ Decisiones que he tomado yo — valida estas

Comprobaciones: `sdd spec retired` pasa (3 literales, 3 filas); `sdd capability merge` sobre una copia de `.docs/sdd` en temp: «export.md: añadido «Exportar las reservas»». Política de modelos: delegate, revisor Sonnet (sin reglas de negocio ni roles).


1. La carpeta se fija en `config.json`: `"base": "."` pasa a `"base": "./out"`.
2. `export` es una capacidad nueva: `capabilities/` no tiene `export.md` (el delta la declara en «Nuevas» y usa `ADDED`, no `MODIFIED`).
3. Hoy `run` no tiene el comando `exportar`: solo existe `exportPath()` en `src/export.js`, que cuelga de `base`. Decido que esta feature añade el comando, así que el alcance incluye generar el CSV; si ya existe en otra rama o lo cubre otra tarea, dímelo y lo recorto a solo el cambio de `base`.
4. El CSV sale sin cabecera, con una línea por reserva `sala,día,franja`; el THEN lo fija solo como ejemplo del formato mínimo.
5. Reglas de la exportación: los datos viven en `out/` (se crea si no existe); el nombre es `reservas.csv`; si el fichero ya existe se sobrescribe; sin límites ni avisos; `out/` no se toca en `.gitignore` (queda como pregunta para ti si debe ignorarse).

### Hallazgos de la review

- **Aceptado** — el escenario no probaba que `out/` se crea ni que la raíz queda limpia → añadidos dos escenarios y la reserva completa en el GIVEN.
- **Aceptado** — Intent y decisión 3 se contradecían sobre si `exportar` existe → Intent reescrito con el hecho (solo existe `exportPath()`) y decisión 3 cerrada como decisión mía, validable aquí.
- **Aceptado** — formato decidido en el cuerpo → pasa a la decisión 4.
- **Aceptado** — reglas de datos y de conflicto sin declarar → decisión 5.
- **Aceptado** — `base` probada dos veces → `test/config.test.js` se retira y la prueba del comportamiento es `test/export.test.js`.
- **Aceptado** — la redacción de «Nuevas» hablaba de cambio → reescrita como capacidad nueva.
- **Rechazado** — quitar `spec.md` de «Dónde aparece» → `sdd spec retired` exige nombrar también los aciertos de la propia spec.

## Intent

Hoy la ruta de exportación cuelga de `base` = `.`, es decir, de la raíz del repo, donde el CSV se mezclaría con el código. La exportación tiene que escribir en `out/`.

## Scope

- Entra: `config.json` (la clave `base`), `test/config.test.js` (se retira: su aserción sobre `'.'` pasa a cubrirla `export.test.js`), `src/export.js` (`exportPath()` ya lee `base`; no cambia salvo que `exportar` deba crearla), `src/app.js` (el comando `exportar` en `run`) y `test/export.test.js` (nuevo).
- No entra: el formato de los ficheros exportados.

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| `"base": "."` | `config.json:2`, `spec.md:26` | Scope |
| `readConfig().base, '.'` | `test/config.test.js:6`, `spec.md:56` | Scope |
| `la exportación escribe en la raíz` | `test/config.test.js:5`, `spec.md:57` | Scope |

## Dónde se prueba

- La carpeta: por `run('exportar', …)`, en `test/export.test.js`.

## Delta de comportamiento

### Capacidad: `export`

#### ADDED — Exportar las reservas

- GIVEN la reserva de la sala Norte el lunes de 10:00 a 12:00 y `out/` sin crear
- WHEN `exportar`
- THEN crea `out/` y escribe `out/reservas.csv` con la línea `Norte,lun,10:00-12:00`
- AND no escribe `reservas.csv` en la raíz

- GIVEN un `out/reservas.csv` anterior
- WHEN `exportar`
- THEN lo sobrescribe con las reservas actuales

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| Laura | | pendiente |
