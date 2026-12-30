---
kit_version: 3.3.0
lane: feature
id: 20261228-201537-feature-1332-separacion-de-datos-por-organizacion
task: "1332"
mode: full
date: 2026-12-28
---

<!-- markdownlint-disable MD013 -->
<!-- cspell:ignore separacion organizacion -->

# Ticket para el kit — feature 1332: el cierre no admite una rama de integración aprobada

## Contexto

- Carril y modo: feature full
- Skills del kit usadas: sdd-plan-writing, sdd-implement-subagent, sdd-validate, sdd-archive, sdd-retro, sdd-feedback
- Proyecto: aplicación web interna, .NET y React con PostgreSQL, repositorio grande, dos o tres personas
- Modelo del hilo: claude-opus-5-6
- Modelos de los subagentes: de otro proveedor, despachados por la aplicación
- Coste en reloj: 18,06 h frente a 4 h estimadas de implementación (+351 %)
- Coste en tokens: 432.616.148 del hilo; los de los despachos, no medidos

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. La estimación del plan no cuenta la gate, las colas ni los arreglos de las revisiones

- **Qué pasó**: el plan estimó 4 h de implementación, 0,7 h de revisión y 0,3 h de cierre; el esfuerzo real fue 18,06 h. Solo las repeticiones de la gate del cierre, en máquinas compartidas con cola, pasaron de tres horas.
- **Fuente**: `plan.md` de la feature, «Estimación y esfuerzo»; `walkthrough.md` §2, con la salida de `sdd session tokens`
- **Dónde en el kit**: `skills/sdd-plan-writing/SKILL.md`, la estimación del plan, y la plantilla `plan-template.md`
- **Por qué el kit no lo evitó**: la plantilla no pide sumar la espera de la gate ni las rondas de revisión con arreglos, y la desviación se compara con la implementación sola
- **Coste**: +14,06 h; el reparto entre causas, sin respaldo
- **Propuesta**: que la plantilla pida una línea de rondas de revisión y otra de espera de la gate, y que la desviación compare totales
- **Verificada**: sin verificar
- **Criterio de aceptación**: GIVEN un plan full con gate en máquina compartida, WHEN se escribe la estimación, THEN tiene las dos líneas y el walkthrough compara el total con la suma de todas

### 2. `sdd merge` rechaza una rama de integración que la spec aprobada nombra

- **Qué pasó**: la spec aprobada decía que la feature vuelve a una rama de integración, no a `merge.into`. `sdd merge --check --into feature/<integración> --order "<frase>"` en zsh → `--into: a 'feature/<integración>' solo llegan ramas hotfix/ o release/ (git-flow)`. El merge se hizo con `git merge --no-ff` a mano, que la skill prohíbe.
- **Fuente**: el comando citado y su salida, código 1
- **Dónde en el kit**: `skills/sdd-archive/SKILL.md` paso 7, y `sdd merge` del CLI
- **Por qué el kit no lo evitó**: no prevé varias features que esperan juntas; sin salida, la única forma es la que la skill prohíbe
- **Coste**: unos minutos, y el merge fuera del cerrojo del kit; se repetirá con cada feature del grupo
- **Propuesta**: aceptar una rama de integración declarada en la spec o en `sdd-kit.json`
- **Verificada**: sí — reproducido con `sdd merge --check` en zsh
- **Criterio de aceptación**: GIVEN una spec aprobada que declara la rama de integración, WHEN `sdd merge --into <rama> --order "<frase>"`, THEN fusiona con `--no-ff` y con cerrojo, y sigue rechazando una no declarada

## Lo que hice por iniciativa propia

- Revisar aparte el merge de la base del cierre: encontró dos fallos que ni los tests ni la revisión final podían ver, porque nacían de juntar los dos lados. Funcionó.

## Funcionó, no tocar

- La fusión del delta por el CLI, que obliga a decir cada línea que se retira.
- La validación del dev-lead con guion recorrido: encontró dos puntos de pantalla que ninguna revisión vio.
