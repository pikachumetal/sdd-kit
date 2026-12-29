---
id: 20261008-180000-feature-0020-export-dir
feature: 0020
title: La ruta de exportación apunta a out/
mode: full
profile: delegate
status: draft
created: 2026-10-08
author: agente con el dev-lead
approvers:
  - name: Laura
    approved_at: null
---

# Spec — La ruta de exportación apunta a out/

🦆 El fichero de reservas exportadas tendrá su sitio en la carpeta `out/`, en vez de en la raíz del proyecto: `./out/reservas.csv`. Para eso cambia un ajuste de la configuración. Hoy todavía no hay ninguna orden que genere ese fichero, y este cambio no la crea.

## Capacidades

- Nuevas: `export` — la ruta del fichero exportado está en `out/`.

## ✋ Decisiones que he tomado yo — valida estas

Review de spec propuesta: un revisor — señales: capacidad nueva · tamaño: ~4 líneas en 2 ficheros
- Único (sonnet): si el requisito de la ruta se sostiene sin la orden `exportar` y si el Intent y el Scope dicen lo mismo (señal: capacidad nueva)
- Mínimo razonable: el mismo, un revisor

1. La carpeta se fija en `config.json`: `"base": "."` pasa a `"base": "./out"`.
2. La orden `exportar` no existe (`node src/app.js exportar` responde `salas`): esta feature cambia solo la ruta. Crear la orden, su CSV, la carpeta `out/` y excluirla de git queda fuera; al cerrar la feature se apunta como deuda. Si la querías aquí, pide «Cambios».
3. `export` no tiene capacidad escrita: el requisito es `ADDED` en una capacidad nueva, no `MODIFIED`.
4. El test `test/config.test.js` fija la raíz y falla con el cambio: se actualiza en esta feature.
5. Ensayo del delta en una copia: `export.md: añadido «Ruta del fichero exportado»`.

Review: 7 hallazgos, 6 aceptados → review.md

Política de modelos: revisor de la spec sonnet+medium · ejes de la revisión final: Spec opus+high, Código sonnet+high, Arquitectura según el plan · sin otros despachos en paralelo · en paralelo hasta `control.maxParallelAgents`

## Intent

La ruta configurada para la exportación apunta a la raíz del repo, donde los ficheros se mezclarían con el código. Tiene que apuntar a `out/`.

## Scope

- Entra: `config.json`, la clave `base`; `test/config.test.js`, el test que la fija. La clave `base` solo la lee `exportPath()` (buscada en el código y los tests: además, solo la usa ese test).
- No entra: la orden `exportar`, la escritura del fichero, la creación de `out/`, `.gitignore` y el formato del fichero.

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| `"base": "."` | `config.json:2` | Scope |
| «la exportación escribe en la raíz» | `test/config.test.js:5` | Scope: valor esperado, y nombre «la ruta de exportación apunta a out/» |

## Dónde se prueba

- La ruta: por `exportPath()`, en `test/config.test.js`.

## Delta de comportamiento

### Capacidad: `export`

#### ADDED — Ruta del fichero exportado

- GIVEN la clave `base` de `config.json` con `./out`, de donde sale la carpeta
- WHEN se pide la ruta de exportación (`exportPath()`)
- THEN da `./out/reservas.csv`

#### Reglas de la capacidad

- Dónde viven los datos: la carpeta, en la clave `base` de `config.json`.
- Idioma de los nombres: carpeta `out/`, convención técnica en inglés; fichero `reservas.csv`, en castellano.
- Límites: no aplica.
- Avisos: no aplica.
- Regla ante conflicto: no aplica.

### Lo nuevo, ejecutado

| Qué | Debe cumplirse | Debe fallar |
| --- | --- | --- |
| Ruta del fichero exportado | con el código y `"base": "./out"` → `./out/reservas.csv` | hoy, `"base": "."` → `./reservas.csv` |
| `node src/app.js exportar` | sigue igual: hoy → `salas` | sin medir — falta la orden, que queda fuera del Scope |

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| Laura | | pendiente |
