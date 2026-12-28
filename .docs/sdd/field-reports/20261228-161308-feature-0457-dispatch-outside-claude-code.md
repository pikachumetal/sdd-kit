---
kit_version: 3.3.0
lane: feature
id: 20261228-161308-feature-0457-dispatch-outside-claude-code
task: 0457
mode: full
date: 2026-12-28
---

# Ticket para el kit — feature 0457: un THEN dado por visto que la evidencia desmentía

## Contexto

- Carril y modo: feature full
- Skills del kit usadas: sdd-propose, sdd-spec-writing, sdd-grilling, sdd-spec-approval, sdd-spec-review, sdd-parallel-agents, sdd-plan-writing, sdd-implement, sdd-implement-native, sdd-worktrees, sdd-tdd, sdd-validate, sdd-verify, sdd-archive, sdd-retro, sdd-feedback
- Proyecto: el propio kit (CLI en TypeScript y skills en Markdown), una persona
- Modelo del hilo: Opus 5.6
- Modelos de los subagentes: Opus 5.6 y Sonnet 5.6
- Coste en reloj: 0,58 h frente a 0,8 h estimadas
- Coste en tokens: 17,6 M el hilo y 3,8 M los subagentes; 12,42 $

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. El hilo propuso 9 sesiones de prueba y el dev-lead lo paró

- **Qué pasó**: tras un sujeto por herramienta que ya había seguido la guía, el hilo propuso «9 sesiones, y hasta 12 si hay que repetir un caso». El dev-lead contestó «realmnete que estas haciendo? […] yo mientras lo pueda instalar y mas o menos funcione... el ejemplo tiene que ser minimo». Quedó en 2 sesiones, que bastaron.
- **Fuente**: el mensaje del hilo de las 15:22 UTC en el transcript; la frase del dev-lead y las 2 sesiones, en `spec.md` de la 0457, «Decisiones tomadas con el dev-lead» y «Previsión de coste»
- **Dónde en el kit**: `skills/sdd-templates/templates/spec-template.md`, «Previsión de coste»
- **Por qué el kit no lo evitó**: no localizada una regla que diga de cuántos sujetos partir cuando el cambio solo hay que verlo funcionar
- **Coste**: un turno del dev-lead y reescribir la previsión; minutos sin medir
- **Propuesta**: que la previsión parta de un sujeto por caso que cambia lo que hace el agente, y que cada sesión de más diga qué decisión cambiaría su resultado
- **Verificada**: sin verificar
- **Criterio de aceptación**: GIVEN una feature con un sujeto piloto en verde por herramienta WHEN el hilo escribe la previsión de coste THEN propone como mucho una sesión más por caso sin ver AND cada sesión añadida nombra la decisión que depende de ella

### 2. El plan marcó ✓ un THEN que el sujeto piloto había incumplido

- **Qué pasó**: la spec exige que el hilo no diga «effort: no disponible en este harness». El sujeto piloto de Antigravity con Claude lo escribió en sus dos encargos. El hilo miró la llamada de despacho y el fichero, no esa cláusula, y el self-review del plan dio el THEN por cubierto. Lo cazó el eje Spec de la revisión final, como Important.
- **Fuente**: `out/dispatch-eba3900e.json`, líneas 172 y 181; `plan.md` §4 en el commit `f5c345e6b`; la corrección, en el commit `46de77ea3`
- **Dónde en el kit**: `skills/sdd-plan-writing/SKILL.md`, «Self-Review», punto 1
- **Por qué el kit no lo evitó**: la regla existía y no la apliqué: pide que cada cláusula, el THEN y cada AND, señale la medida que la observa
- **Coste**: el arreglo fue de texto, unos minutos; sin la revisión, el cierre habría afirmado un requisito falso
- **Propuesta**: ninguna regla nueva con un solo caso
- **Verificada**: sí — contrastado con `skills/sdd-plan-writing/SKILL.md`, «Self-Review»
- **Criterio de aceptación**: GIVEN un sujeto ya lanzado cuya salida contiene la frase que un AND prohíbe WHEN el hilo escribe el self-review del plan THEN esa cláusula sale con ⚠ y la línea de la evidencia, no con ✓

## Lo que hice por iniciativa propia

- Lanzar el sujeto piloto antes de escribir la spec, con una copia del kit: decidió el enfoque sin tocar ninguna skill.

## Funcionó, no tocar

- Los dos ejes de la revisión final: el de Spec leyó los transcripts de `out/` y encontró lo que el hilo no había visto.
- `sdd merge --sync` integró la 0480 sin conflicto.

## Menores

- La «Verificación» del plan, `pnpm exec vitest run test/kit`, la rechaza `sdd task done` porque la carpeta lleva tests lentos: pide `--test-timeout 120000`. El plan no lo sabía — `skills/sdd-plan-writing/SKILL.md`
- La research de la 0454 decía que `flash` trae su propio effort, y la spec lo perdió al copiar la tabla: el texto del hook dice que en Antigravity vale el effort de la sesión — `cli/bin/session-start.js`
