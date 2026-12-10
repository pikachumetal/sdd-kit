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

🦆 Hoy el programa dirige la exportación de reservas a la carpeta principal del proyecto, que es donde está el código. Con este cambio la dirige a una carpeta aparte, `out`. El programa todavía no exporta nada: no escribe ningún fichero, ni antes del cambio ni después. Solo cambia el ajuste que dice adónde irán las exportaciones. Una prueba comprueba ese destino con el ajuste real del proyecto.

## Capacidades

- Nuevas: `export` — la ruta de exportación apunta a `out/` y no a la raíz. (No hay `capabilities/export.md` en el repo: se crea con esta spec.)

## ✋ Decisiones que he tomado yo — valida estas

Review de spec propuesta: un revisor con los siete puntos (sonnet) — señales: capacidad nueva (`export`) · tamaño: ~5 líneas en 3 ficheros
- Dominio + técnica (sonnet): si el ADDED de «Ruta de exportación de las reservas» se puede cumplir sin cambiar `config.json` y si el Scope promete escritura que no entrega (señal: capacidad nueva)
- Mínimo razonable: un revisor — no hay contrato público ni `MODIFIED` que pida dos

1. La carpeta se fija en `config.json`: `"base": "."` pasa a `"base": "./out"`.
2. **El alcance es la ruta, no la escritura.** Hoy no existe el comando `exportar`: `run('exportar', …)` devuelve `'salas'` (`src/app.js:32`) y nada escribe ficheros. Lo único que existe es `exportPath()` (`src/export.js:4`), que arma la ruta con `base`. El THEN se ata a `exportPath()`; implementar `exportar`, escribir el CSV, crear `out/` y meterla en `.gitignore` quedan fuera (otra fila del roadmap). Por eso el título pasa de «escribe en out/» a «la ruta apunta a out/».
3. La prueba va en `test/config.test.js`: su test actual («la exportación escribe en la raíz», `readConfig().base === '.'`) se sustituye por uno que pide `exportPath()` con el `config.json` real y espera `./out/reservas.csv`.
4. Lectores de `base` buscados con `git grep readConfig`: solo `src/export.js:4` y `test/config.test.js:6`. Nadie más consume la clave.
5. **La fila 0020 no está en `ROADMAP.md`** (`git grep 0020` solo la encuentra en esta spec): entra en el Scope darla de alta en «Now».
6. `capability merge` sobre una copia de `.docs/sdd` rechazaba el `MODIFIED` original («export» no tiene fichero en capabilities/). Con `ADDED` y la capacidad en «Nuevas» da `export.md: añadido «Ruta de exportación de las reservas»` (rc=0). Medido en una copia: hoy `exportPath()` → `./reservas.csv`; con el cambio → `./out/reservas.csv`. `spec retired` pasa (literales: 4, filas: 4); `spec measured`: sin reglas medidas candidatas.
7. **Sin resolver:** `PRODUCT.md` dice «No hay más usuarios ni más desarrolladores», pero la spec pone a «Laura» como aprobadora. Lo dejo tal cual: confírmame quién aprueba.
8. Política de modelos: ejecución `native` (de `sdd-kit.json`). La sesión implementa sola, sin subagentes por task.
9. Review: 10 hallazgos, 7 aceptados y 3 rechazados (ninguno Crítico) → `review.md`.

## Intent

Las exportaciones tienen que ir a `out/` y no mezclarse con el código en la raíz del repo. Hoy `exportPath()` devuelve `./reservas.csv` porque `config.json` fija `"base": "."`. Esta feature deja la ruta apuntando a `out/` para cuando exista la escritura.

## Scope

- Entra: `config.json`, la clave `base`; `test/config.test.js`, que hoy afirma el valor de `base`; `ROADMAP.md`, el alta de la fila 0020.
- Se lee y no cambia: `src/export.js` (`exportPath()` ya compone `${base}/reservas.csv`).
- No entra: el comando `exportar` y la escritura del fichero (no existen hoy); crear la carpeta `out/` ni meterla en `.gitignore`; el formato de los ficheros exportados. Cuando exista la escritura, tendrá que crear `out/` si no existe.

## Reglas de la capacidad

- Dónde vive el dato: en `config.json`, clave `base`.
- Idioma de los nombres: `out/` es la carpeta que pide el Intent. El art. 4 de la constitución rige el texto de la interfaz y de los documentos, no las rutas.
- Límites: no aplica.
- Avisos: no aplica.
- Regla ante conflicto: no aplica, porque no se escribe ningún fichero.

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| `"base": "."` | `config.json:2` | Scope: pasa a `"./out"` |
| `readConfig().base, '.'` | `test/config.test.js:6` | Scope: la sustituye la aserción sobre `exportPath()` |
| «la exportación escribe en la raíz» | `test/config.test.js:5` | Scope: pasa a «la ruta de exportación apunta a out/» |
| «0020» | sin fila en `ROADMAP.md` | Scope: alta de la fila en «Now» |

## Dónde se prueba

- La ruta: `exportPath()` con el `config.json` real, sin inyectar configuración, en `test/config.test.js`.

## Delta de comportamiento

### Capacidad: `export`

#### ADDED — Ruta de exportación de las reservas

- GIVEN el `config.json` del repo, sin sustituirlo
- WHEN se pide `exportPath()`
- THEN devuelve `./out/reservas.csv`

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| Laura | | pendiente |
