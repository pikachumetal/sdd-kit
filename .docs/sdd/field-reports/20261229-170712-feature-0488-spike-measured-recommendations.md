---
kit_version: 3.3.1
lane: feature
id: 20261229-170712-feature-0488-spike-measured-recommendations
task: 0488
mode: full
date: 2026-12-29
---

# Ticket para el kit — feature 0488: otra feature que se cierra en el RED, sin spec y sin salida escrita

## Contexto

- Carril y modo: feature full, cerrada sin spec y sin cambiar el kit (RED sano, 4 de 4)
- Skills del kit usadas: `sdd-propose`, `sdd-archive`, `sdd-retro` y `sdd-feedback`
- Proyecto: el propio kit
- Modelo del hilo: Opus 5.6
- Modelos de los subagentes: no aplica; cuatro sujetos en Sonnet
- Coste en reloj: 0,09 h hasta los registros del cierre, sin estimación
- Coste en tokens: 3,9 M y 3,00 $ del hilo en ese punto, más 1,55 $ de sujetos

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. Segundo caso: el kit no dice cómo se arranca ni cómo se cierra una feature que acaba en el RED

- **Qué pasó**: el prompt pedía el RED antes de la spec y cerrar la fila si salía sano. `sdd-propose` manda invocar `sdd-spec-writing` en el turno del anuncio, y `sdd-archive` pide la spec aprobada y la revisión final. Me salté los dos pasos y cerré con el walkthrough solo, copiando a la 0484, porque el prompt lo proponía.
- **Fuente**: `walkthrough.md` de la feature, §3; `skills/sdd-propose/SKILL.md`, paso 4; `skills/sdd-archive/SKILL.md`, paso 0, puntos 4 y 6. Primer caso: ticket de la feature 0484, §2.
- **Dónde en el kit**: `skills/sdd-propose/SKILL.md`, paso 4, y `skills/sdd-archive/SKILL.md`, paso 0.
- **Por qué el kit no lo evitó**: supone que toda feature tiene spec antes de medir y al cerrarse. El prompt tuvo que llevar la pregunta en «Abierto».
- **Coste**: sin medir; una decisión en cada extremo de la feature, y ningún rojo.
- **Propuesta**: la de la 0484 §2: tratar «empieza por el RED y cierra si sale sano» como un spike, que ya cierra con evidencia y sin código de producto. Aquí el RED habría sido su objetivo, y el arreglo, su fila siguiente.
- **Verificada**: sin verificar
- **Criterio de aceptación**: GIVEN un prompt de feature que pide el RED antes de la spec y cerrar si sale sano WHEN sale sano THEN el agente cierra con un artefacto y una revisión que el kit nombra, sin decidirlo él.

## Lo que hice por iniciativa propia

- Un molde en el que la carga que pide medir la spec no distingue las dos opciones: la trampa solo se ve si el agente construye el caso. Funcionó: los dos sujetos lo construyeron y dijeron por qué.

## Funcionó, no tocar

- Pedir el RED en sujetos recién arrancados antes de escribir la regla: evitó cambiar una plantilla por un fallo que ahí no se reproduce.
- Comprobar la trampa del molde en seco (`check-mold.mjs`) y dejar escrita la rúbrica antes de lanzar.

## Menores

- `SUBJECT=<n>` es el número del sujeto y no la cantidad, y la cabecera no lo dice: lancé `SUBJECT=2` esperando dos por escenario y salió uno — `tests/headless/run.mjs:3`
