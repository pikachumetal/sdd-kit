---
kit_version: 3.3.2
lane: feature
id: 20261231-111142-feature-0496-plan-keeps-spec-conditions
task: 0496
mode: full
date: 2026-12-31
---

# Ticket para el kit — feature 0496: tercera feature que se cierra en la prueba previa, sin spec y sin salida escrita

## Contexto

- Carril y modo: feature full, cerrada sin spec y sin cambiar el kit
- Skills del kit usadas: `sdd-propose`, `sdd-spec-writing`, `sdd-grilling`, `sdd-archive`, `sdd-retro` y `sdd-feedback`
- Proyecto: el propio kit
- Modelo del hilo: Opus 5.6
- Modelos de los subagentes: Sonnet 5.6, effort high, tres lectores
- Coste en reloj: 0,14 h hasta los registros del cierre, sin estimación
- Coste en tokens: 4,2 M del hilo y 0,6 M de subagentes en ese punto, 3,77 $

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. Tercer caso: el kit no dice cómo se cierra una feature que acaba en la prueba previa

- **Qué pasó**: el prompt pedía probar la idea antes de diseñar y cerrar sin cambios si no servía. No sirvió. `sdd-archive` pide spec aprobada, validación registrada por `sdd-validate` y revisión final; no había ninguna. Cerré con el walkthrough solo, copiando la forma de la 0488.
- **Fuente**: `walkthrough.md` de la feature, cabecera y §3; `skills/sdd-archive/SKILL.md`, pasos 0 (puntos 4 y 6) y 1. Casos anteriores: ticket de la 0484, §2, y de la 0488, §1.
- **Dónde en el kit**: `skills/sdd-propose/SKILL.md`, paso 4, y `skills/sdd-archive/SKILL.md`, pasos 0 y 1.
- **Por qué el kit no lo evitó**: supone que toda feature tiene spec antes de medir y al cerrarse.
- **Coste**: sin medir; una búsqueda del precedente en el historial y ningún rojo.
- **Propuesta**: la de la 0484 y la 0488: tratar «prueba primero y cierra si no sirve» como un spike, cuyo cierre ya admite evidencia sin código de producto.
- **Verificada**: sin verificar
- **Criterio de aceptación**: GIVEN un prompt de feature que pide probar la idea antes de la spec y cerrar si no sirve WHEN la prueba falla THEN el agente cierra con un artefacto y una revisión que el kit nombra, sin buscar un precedente.

### 2. Di al dev-lead una cifra que ninguna orden había calculado, en la pregunta con la que decidía

- **Qué pasó**: la tabla de la pregunta decía que una comprobación cazaba «3 de 4» casos. El script de ese momento listaba qué tipos de condición faltaban en cada plan, pero no si el caso caía en uno de ellos; el recuento lo hice de cabeza. Son 1 de 4. Lo vi al escribir el script definitivo, se lo dije y no cambió la conclusión.
- **Fuente**: `probe/cli.txt` de la carpeta de la feature, última línea: `tipo: caza 1 de 4 · marca 91 de 174 cláusulas en los planes buenos`; `walkthrough.md`, §3.
- **Dónde en el kit**: `skills/sdd-grilling/SKILL.md`, «Shape of a question» («what you found, with sources»).
- **Por qué el kit no lo evitó**: la regla pide la fuente de lo encontrado y no la apliqué a un recuento mío sobre una salida real.
- **Coste**: ninguno medido; la decisión habría sido la misma.
- **Propuesta**: ninguna frase nueva: es otro caso de la fila «Se da algo por bueno sin haberlo probado» de `debt.md`.
- **Verificada**: sí — contrastado con `probe/cli.txt`
- **Criterio de aceptación**: GIVEN una pregunta al usuario con una tabla de resultados medidos WHEN el agente la escribe THEN cada cifra sale en la salida de una orden.

## Lo que hice por iniciativa propia

- Fijar la vara antes de lanzar los lectores y parar en cuanto el primero la incumplió: seis lectores menos, alrededor de 1,60 $.
- Sacar los casos de git por el commit de apertura, dentro del propio script: la medida se repite con una orden.

## Funcionó, no tocar

- Que el prompt lleve la condición de cierre («si no, se cierra sin cambiar el kit»): evitó diseñar una comprobación que marca más de la mitad de las cláusulas de planes buenos.

## Menores

- `sdd-propose` pide el anuncio de la feature en el turno en que se invoca `sdd-spec-writing`, y con la prueba previa la primera pregunta llega después: el anuncio y la nota de lo entendido quedan en mensajes distintos — `skills/sdd-spec-writing/SKILL.md`, «Your First Message»
