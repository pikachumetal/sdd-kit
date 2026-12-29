---
kit_version: 3.3.1
lane: feature
id: 20261229-105207-feature-0482-upstream-news-review
task: 0482
mode: spike
date: 2026-12-29
---

# Ticket para el kit — feature 0482: el plan y la CLI tratan un spike como una feature

## Contexto

- Carril y modo: spike, perfil `delegate`, Native
- Skills del kit usadas: `sdd-propose`, `sdd-spec-writing`, `sdd-grilling`, `sdd-spec-approval`, `sdd-plan-writing`, `sdd-implement`, `sdd-implement-native`, `sdd-validate`, `sdd-verify`, `sdd-retro`, `sdd-archive`, `sdd-feedback`
- Proyecto: el propio kit
- Modelo del hilo: Opus 5.6, effort no registrado
- Modelos de los subagentes: Opus (revisión final del eje Spec y re-revisión)
- Coste en reloj: 0,84 h frente a 1,5 h estimadas en total (0,6 h de implementación)
- Coste en tokens: 15,5 M el hilo y 3,7 M los subagentes; 12,63 $

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. La research de un spike afirmó del kit cosas que no se habían contrastado, y solo lo vio la revisión

- **Qué pasó**: tres filas decían del kit algo falso o a medias: que no tiene el criterio de quitar lo que el agente ya hace solo, que la sesión del detector de pantallas seguía sin resolver, y que cubría una función de la que solo cubre la mitad. La decisión 5 de la spec pedía ese contraste, y el script de comprobación solo mira que la ruta citada exista.
- **Fuente**: informe del eje Spec sobre `a2b3379c7`, Important 2 y 3 y Minor 1; `skills/sdd-agent-writing/SKILL.md:98`; `skills/sdd-implement/references/frontend-verification.md`, paso 2.
- **Dónde en el kit**: `skills/sdd-templates/templates/research-template.md`, §4 y §5.
- **Por qué el kit no lo evitó**: la regla estaba en la spec del spike y no la apliqué a los descartes ni a los tickets viejos. La plantilla de la research no la pide.
- **Coste**: una pasada de fix y una re-revisión de 4 min y 1,07 M de tokens (`walkthrough.md` §2).
- **Propuesta**: la plantilla pide que toda frase «el kit no tiene X» lleve la búsqueda que lo sostiene, y que un ticket citado como problema abierto se compruebe contra la skill de hoy.
- **Verificada**: sin verificar
- **Criterio de aceptación**: GIVEN un ticket antiguo cuyo problema ya resuelve una skill WHEN un spike lo cita como problema de una propuesta THEN la research dice que está resuelto y la propuesta no lo cuenta.

### 2. La receta del merge no distingue una base en rojo por la suite de una CI que cae antes de correrla

- **Qué pasó**: `ghcr.io/moonrepo` dejó de servir los plugins de moon y la CI de la base caía antes de la suite. La receta dice que con `failure` no se fusiona, en ningún perfil. El proyecto dice que un run caído antes de la suite no cuenta como rojo de la rama, pero no dice nada de la base. Paré y pregunté al dev-lead; otra rama cerró el mismo día con la misma CI caída.
- **Fuente**: `skills/sdd-archive/references/merge-recipe.md`, «The base's CI»; `.docs/sdd/steering/operations.md`, «CI de la base»; runs 52504572770 y 52513303948 de `ci.yml`, «Failed to load plugin from ghcr.io/moonrepo/node_toolchain:1.0.5 registry»; merge `fe7f8a77d`.
- **Dónde en el kit**: `skills/sdd-archive/references/merge-recipe.md`, «The base's CI»
- **Por qué el kit no lo evitó**: la receta lee solo `conclusion`, no qué paso falló.
- **Coste**: una parada del dev-lead. De ella salió el arreglo de la CI (0487).
- **Propuesta**: decir en la receta qué hacer si el run de la base cae antes de la suite: relanzarlo una vez y, si vuelve a caer, correr la suite en local y fusionar o parar, lo que decida el dev-lead.
- **Verificada**: sin verificar
- **Criterio de aceptación**: GIVEN la CI de la base en `failure` por un paso anterior a la suite, también tras relanzarla WHEN se cierra una rama con su suite local en verde THEN la receta da una sola salida, sin preguntar.

### 3. Tras compactar, `sdd task done` manda pasar a subagentes un spike con una sola task por hacer

- **Qué pasó**: con la Task 2 commiteada y solo sin su línea `complete`, `sdd task done` contó 2 tasks pendientes y pidió «sigo con SDD» e invocar `sdd-implement-subagent`. Quedaba una por hacer, caso en que el mismo código manda Native, y `sdd-plan-writing` dice que un spike es siempre Native. Seguí en Native con dos rulings.
- **Fuente**: `cli/src/tasks/compaction.ts`, `pendingCount` y `rulingStop`; `skills/sdd-plan-writing/SKILL.md`, «A spike is always Native, whatever `execution` says».
- **Dónde en el kit**: `cli/src/tasks/compaction.ts`
- **Por qué el kit no lo evitó**: `pendingCount` cuenta la task que se está cerrando, y nada lee `mode: spike` de la spec.
- **Coste**: dos llamadas y dos rulings, unos 2 min. Obedecer habría costado un despacho con su revisión para una task cuyo material ya estaba en el hilo.
- **Propuesta**: con `mode: spike` la parada dice siempre Native; en `task done`, la task que se cierra no cuenta como pendiente.
- **Verificada**: sí — contrastado con `cli/src/tasks/compaction.ts`; el cambio, sin probar
- **Criterio de aceptación**: GIVEN una spec con `mode: spike`, dos tasks sin `complete` y una sesión compactada WHEN se ejecuta `sdd task done <plan> 2` THEN la línea que pide es «sigo con Native».

### 4. El plan de un spike nombra el eje Código y el gate, y la validación no corre ninguno (segundo caso)

- **Qué pasó**: `plan.md` fijó dos ejes de revisión y el gate de cierre, como pide su plantilla. `sdd-validate` dice que un spike lleva solo el eje Spec, y gate solo si cambia algo fuera de su carpeta. Hubo que anotar un ruling. La 0398 anotó el mismo.
- **Fuente**: `skills/sdd-templates/templates/plan-template.md:18`; `skills/sdd-validate/SKILL.md:23`; walkthrough de la 0398, «Decisiones tomadas sin el dev-lead».
- **Dónde en el kit**: `skills/sdd-templates/templates/plan-template.md`, la línea de decisiones y §3
- **Por qué el kit no lo evitó**: la plantilla no distingue el spike.
- **Coste**: un ruling, menos de 2 min; se repite en cada spike.
- **Propuesta**: en la línea de decisiones de la plantilla, «en un spike, solo Spec y sin gate», quitando otro texto para no alargarla.
- **Verificada**: sí — contrastado con las dos fuentes
- **Criterio de aceptación**: GIVEN una spec con `mode: spike` WHEN se escribe el plan THEN nombra solo el eje Spec y no lista el gate si no se toca nada fuera de su carpeta.

## Lo que hice por iniciativa propia

- Medir lo que una fuente cambia antes de proponerlo: el detector de pantallas nuevo da por limpia una página que tarda 1,5 s en pintar. No salía en ningún changelog. Funcionó.
- Probar el enfoque de la 0382 sobre las capacidades de este repo. Encontró un requisito de una orden retirada (0485). Funcionó.
- Romper a propósito el script de comprobación con tres propuestas malas, para ver que sale con 1.

## Funcionó, no tocar

- La revisión final con contexto nuevo: encontró los tres errores del hallazgo 1, que ningún script podía ver.
- `sdd merge --check` y `--sync` y `sdd review brief`: sin fricción.

## Menores

- En el `patch.md` de la 0351 el nombre de una orden está sustituido por un trozo de tabla, y el requisito que debía retirar sigue en su capacidad; que una cosa cause la otra no está comprobado — no localizado
