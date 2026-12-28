---
kit_version: 3.3.0
lane: patch
id: 20261228-121105-patch-0478-cleanup-subfolder-registries
task: 0478
mode:
date: 2026-12-28
---

# Ticket para el kit — patch 0478: otras dos partes de `sdd merge` fallan con el proyecto en una subcarpeta

## Contexto

- Carril y modo: patch
- Skills del kit usadas: `sdd-propose`, `sdd-implement`, `sdd-debugging`, `sdd-tdd`, `sdd-validate`, `sdd-archive`, `sdd-feedback`
- Proyecto: el propio kit
- Modelo del hilo: Opus 5.6
- Modelos de los subagentes: Sonnet 5.6 (la revisión del patch)
- Coste en reloj: 0,26 h frente a 0,3 h estimadas
- Coste en tokens: 4,6 M en el hilo y 1,2 M en el subagente; 3,16 $

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. `sdd merge` no detecta un número de ADR repetido con el proyecto en una subcarpeta

- **Qué pasó**: con `decisions/0002-a.md` en la rama y `decisions/0002-b.md` en `develop`, `sdd merge --check` sale con 1 y avisa del número 0002 si el proyecto está en la raíz. Con el proyecto en `sub/` sale con 0 y `destino: listo: …`. Un `sdd merge` dejaría en `develop` dos ADR con el mismo número.
- **Fuente**: `node dist/cli/bin/sdd.js merge --check --project-root <repo>/sub` en Git Bash, sobre un repo desechable, con el mismo repo en la raíz como control.
- **Dónde en el kit**: `cli/src/merge/numbering.ts`, `namesAt` (`ls-tree <ref>:<ruta>`) y `sequenceAt` (`show <ref>:<ruta>`)
- **Por qué el kit no lo evitó**: git resuelve `<ref>:<ruta>` desde la raíz del repo, y los tests de la numeración usan el proyecto en la raíz. Es la causa del patch 0478 en otro fichero.
- **Coste**: ninguno observado; sin caso de campo.
- **Propuesta**: `<ref>:./<ruta>`, como en el patch 0478, y mirar si `changeFolderNamesAt` y `cli/src/ids/claim.ts` (líneas 61 y 223) tienen el mismo problema.
- **Verificada**: el fallo con las ADR, sí, con el comando de «Fuente»; el arreglo, `sequenceAt`, `changeFolderNamesAt` y `claim.ts`, sin verificar
- **Criterio de aceptación**: GIVEN un proyecto en `sub/`, con la ADR `0002-a.md` en la rama y `0002-b.md` en `develop`, WHEN corre `sdd merge --check`, THEN sale con 1 y la línea `numeración: …` del número 0002.

### 2. `sdd merge --sync` no une los registros en conflicto con el proyecto en una subcarpeta

- **Qué pasó**: las dos ramas añaden una entrada distinta a `CHANGELOG.md`. Con el proyecto en la raíz, `sdd merge --sync` las une y sale con 0. Con el proyecto en `sub/` sale con 1, `base: conflicto en sub/CHANGELOG.md.`, y deja el fichero en `UU`.
- **Fuente**: `node dist/cli/bin/sdd.js merge --sync --project-root <repo>/sub` en Git Bash, sobre el mismo repo desechable y con el mismo control.
- **Dónde en el kit**: `cli/src/merge/registries.ts`, `isRegistry` y `readConflict`
- **Por qué el kit no lo evitó**: los ficheros en conflicto llegan con la ruta desde la raíz del repo, así que `KEYED_REGISTRIES` no los reconoce. Los tests usan el proyecto en la raíz.
- **Coste**: ninguno observado. No se pierde nada: el conflicto queda para una persona.
- **Propuesta**: pasar los ficheros en conflicto a rutas relativas al proyecto antes de clasificarlos. Con el hallazgo 1, los dos caben en una misma fila: `sdd merge` con el proyecto en una subcarpeta.
- **Verificada**: el fallo, sí, con el comando de «Fuente»; la causa, solo leída; el arreglo, sin verificar
- **Criterio de aceptación**: GIVEN un proyecto en `sub/` y dos ramas que añaden cada una su entrada a `sub/CHANGELOG.md`, WHEN corre `sdd merge --sync`, THEN sale con 0 y quedan las dos entradas.

## Lo que hice por iniciativa propia

- Probar los dos defectos que encontró la revisión en la raíz y en una subcarpeta, con un solo script, antes de escribirlos aquí. Funcionó.

## Funcionó, no tocar

- La revisión del patch con sonnet no encontró fallos en el arreglo y sí los dos defectos de este ticket.

## Menores

- La petición nombraba el fichero del test lento y el carril, así que no hubo pregunta de carril ni ocasión de aprobar su fila: el cierre borró el único test del arreglo — `skills/sdd-propose/references/patch-lane.md`, «The row of a slow test»
- «Capacidades» de `patch.md` se escribió al abrir, sin leer `merge-records`, y decía que ninguna capacidad describía la pieza; se corrigió al cerrar. La plantilla ya dice que se escribe al cerrar — `skills/sdd-templates/templates/patch-template.md`
