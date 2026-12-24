---
kit_version: 3.2.1
lane: patch
id: 20261224-135000-patch-0471-copy-to-accented-path
task: 0471
mode:
date: 2026-12-24
---

# Ticket para el kit — patch 0471: tres tests rotos con Node 22.18.0 en Windows salieron en el corte de la release

## Contexto

- Carril y modo: patch de fallo, abierto dentro del corte de la 3.3.0
- Skills del kit usadas: `sdd-release`, `sdd-debugging`; `sdd-propose`, `sdd-implement`, `sdd-validate`, `sdd-archive` y `sdd-feedback`, leídas sin invocarlas
- Proyecto: el propio kit
- Modelo del hilo: Opus 5.6
- Modelos de los subagentes: Sonnet 5.6 (un revisor)
- Coste en reloj: 0,15 h hasta el cierre, aproximado, frente a 0,4 h estimadas
- Coste en tokens: no medido; la sesión trabajó desde el checkout de `develop`

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. Un test que solo falla en Windows con el Node mínimo no salió hasta el corte

- **Qué pasó**: la 0453 y la 0456 añadieron tres tests que copian el kit con `cpSync` a una ruta con tilde. Con Node 22.18.0 en Windows esa copia no llega y no da error. El gate usa el Node de proto y la CI es Linux, así que los tres salieron rojos dos días después, en `cli:test-min` del corte: `ENOENT: no such file or directory, open '…\Ana López\sdd-kit\…'`.
- **Fuente**: `patch.md` §1 y §2 del patch 0471; `.docs/sdd/steering/operations.md`, línea de la feature 0143
- **Dónde en el kit**: `.docs/sdd/steering/operations.md`, §Testing, solo de este repo
- **Por qué el kit no lo evitó**: la regla existía (feature 0143: «los tests copian a una ruta ASCII y renombran») y no se aplicó en esas dos features
- **Coste**: un corte parado, un patch y otra pasada de las comprobaciones de release
- **Propuesta**: nada con un solo caso. Con un segundo, un test que falle si un `cpSync` recursivo de `cli/test/` lleva un destino no ASCII.
- **Verificada**: sí — los tres ficheros con Node 22.18.0 en Windows, 3 rojos antes y 77 de 77 después
- **Criterio de aceptación**: GIVEN un test nuevo de `cli/test/` que copia con `cpSync` a una ruta con tilde · WHEN corre el gate de su tarea en Windows con el Node de proto · THEN sale rojo y nombra el fichero

## Lo que hice por iniciativa propia

- Lancé las comprobaciones de release sobre la rama del patch mientras corría su CI. El merge dejó los mismos ficheros, así que valen para el corte.

## Menores

- `cli:test-slow` se saltó porque `cli:test-min` salió rojo antes, y hubo que lanzarlo aparte — `CLAUDE.md`, regla 5
