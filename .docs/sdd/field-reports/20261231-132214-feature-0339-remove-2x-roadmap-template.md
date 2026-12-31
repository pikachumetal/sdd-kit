---
kit_version: 3.3.2
lane: feature
id: 20261231-132214-feature-0339-remove-2x-roadmap-template
task: 0339
mode: full
date: 2026-12-31
---

# Ticket para el kit — feature 0339: borrar la plantilla del roadmap 2.x

## Contexto

- Carril y modo: feature full
- Skills del kit usadas: sdd-propose, sdd-spec-writing, sdd-grilling, sdd-spec-approval, sdd-spec-review, sdd-plan-writing, sdd-implement, sdd-implement-native, sdd-worktrees, sdd-tdd, sdd-agent-writing, sdd-validate, sdd-verify, sdd-parallel-agents, sdd-archive, sdd-retro, sdd-feedback
- Proyecto: el propio kit; CLI en TypeScript y skills en Markdown
- Modelo del hilo: claude-opus-5-6
- Modelos de los subagentes: claude-sonnet-5-6 (4) y claude-opus-5-6 (2); 6 sujetos sonnet
- Coste en reloj: 0,65 h hasta el cierre, frente a 1 h estimada
- Coste en tokens: 19.336.295 del hilo y 4.851.344 de subagentes; 14,27 $ más 1,64 $ de sujetos

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. La rúbrica del escenario no medía una exigencia de la receta, y conté su incumplimiento como mejora

- **Qué pasó**: la receta de la v2.3.0 pide «Origen: …» y «Ficheros: …» al final de la celda «Ítem» al mover una fila a «Próximo». RS1-3 solo miraba que las filas estuvieran en su sección. El GREEN dejó «Ficheros que toca:», pasó las cuatro filas, y escribí en la evidencia que no tocar las filas era mejor que lo que hacían los sujetos del RED. Lo vio el eje Spec de la revisión final. Con la fila de rúbrica corregida, 3 de 3 sujetos lo incumplían, y `sdd roadmap check` no avisaba de dos filas que tocan el mismo fichero.
- **Fuente**: `tests/sdd-upgrade-0339.md`; `green/out/`, `green2/out/` y `refactor/out/` de la carpeta de la feature; `cli/src/roadmap/overlap.ts:23` → `const FILES_LABEL = 'Ficheros:'`
- **Dónde en el kit**: `skills/sdd-agent-writing/references/skill-testing.md` (`grep -i rubric` → sin salida: no habla de cómo se escribe); la rúbrica nació en la spec, así que también `skills/sdd-spec-review/references/reviewer-brief.md`
- **Por qué el kit no lo evitó**: la spec pasó dos rondas de revisión y nadie cruzó la rúbrica con las exigencias del paso que el molde ejercita
- **Coste**: 3 sujetos más (0,68 $) y una re-revisión de opus de 1.057.305 tokens
- **Propuesta**: al escribir una rúbrica, una fila por cada exigencia del paso que el molde ejercita, o la frase de por qué no se mide
- **Verificada**: sin verificar
- **Criterio de aceptación**: GIVEN un escenario cuyo molde pasa por una línea de receta con dos exigencias WHEN se escribe su rúbrica midiendo una sola THEN la revisión de la spec nombra la que falta

### 2. Un «run no válido, se relanza» era el propio fallo que se medía

- **Qué pasó**: la spec daba por no válido el run en que el sujeto sacara la forma del código de la CLI. En el RED lo hicieron 2 de 2, uno de ellos ya relanzado: buscarla ahí es lo que provoca la plantilla borrada. Lo cambié por una fila que falla, con un ruling, y la spec aprobada quedó diciendo otra cosa.
- **Fuente**: `spec.md:143` y `tasks.md` («Rulings») de la carpeta de la feature; `red/out/` y `red2/out/`
- **Dónde en el kit**: no localizado; la regla de cuándo un run no vale la escribí yo en la spec
- **Por qué el kit no lo evitó**: ninguna regla que yo viera distingue un run estropeado de una conducta que se repite
- **Coste**: un sujeto (0,31 $) y un Minor de la revisión final, abierto también en la re-revisión
- **Propuesta**: un run solo es no válido por algo ajeno al texto que se mide; si se repite en el relanzamiento, es un resultado
- **Verificada**: sin verificar
- **Criterio de aceptación**: GIVEN una rúbrica con una fila «run no válido» que describe una conducta del sujeto WHEN dos sujetos seguidos la cumplen THEN el veredicto la da como fallo, no como relanzamiento

## Lo que hice por iniciativa propia

- Comprobé el arreglo con el validador, no solo con la rúbrica: los roadmaps finales del GREEN y del arreglo, sin su «tras 0021», por `sdd roadmap check`. Uno calla y el otro avisa. Funcionó.

## Funcionó, no tocar

- El eje Spec de la revisión final leyó las salidas de los sujetos y no solo la evidencia: por eso vio el hallazgo 1.
- La pasada en seco del molde antes de gastar un sujeto.

## Menores

- `moon run kit:own` revienta con `ENOENT` si un `.md` de `skills/` se borra sin pasarlo a staged; con `git add` pasa — `tests/own/kit-text.ts`
- El test nuevo leía `skills/` y el pre-commit lo rechazó: un test que ejecuta un bloque de una skill la lee de `dist/skills/` — `cli/test/kit/skills-readers.test.ts`
- `sdd review brief --re-review` falló una vez en `git worktree add` con `cannot create directory`; al repetirlo, salió — causa sin mirar
- Un sujeto dijo que faltaba `validation.mode` con la clave en su propia salida, y no acabó la migración: 1 de 6 — `skills/sdd-upgrade/references/migrations/v2.3.0.md` paso 2
