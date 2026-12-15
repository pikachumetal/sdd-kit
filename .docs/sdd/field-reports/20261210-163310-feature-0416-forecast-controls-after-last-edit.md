---
kit_version: 3.1.0
lane: feature
id: 20261210-163310-feature-0416-forecast-controls-after-last-edit
task: 0416
mode: lite
date: 2026-12-10
---

# Ticket para el kit — feature 0416: la previsión reserva los controles tras la última edición de la guía

## Contexto

- Carril y modo: feature lite, perfil `delegate`, validación en campo
- Skills del kit usadas: sdd-propose, sdd-spec-writing, sdd-grilling, sdd-spec-approval, sdd-spec-review, sdd-implement, sdd-implement-native, sdd-worktrees, sdd-tdd, sdd-validate (sesión de revisión), sdd-archive, sdd-retro, sdd-feedback
- Proyecto: el repo del kit (plugin de Claude Code, skills en Markdown y CLI en TypeScript), una persona
- Modelo del hilo: Opus 5.5
- Modelos de los subagentes: revisor de la spec en sonnet; revisión final con el eje Spec en opus y el de Código en sonnet; re-revisión en opus; sujetos en sonnet
- Coste en reloj: 1,18 h frente a 1,3 h estimadas (spec 0,5 h + implementación 0,8 h)
- Coste en tokens: hilo 21.003.037, subagentes 1.982.713 en 4 despachos; sesión 10,97 $, sujetos 2,80 $ en 3

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. Un sujeto del GREEN escribió la etiqueta del enfoque descartado, y el ruling lo dio por bueno

- **Qué pasó**: el GREEN de `co4` (N=2) salió 2/2. co4-2 escribió la primera fila como «Controles tras la última edición», no como «Controles tras el último REFACTOR». Es justo la etiqueta del enfoque B que la spec descartó porque podía leerse como la misma pasada que la del fix. Aun así reservó `c3` con `N=2` en las dos filas, y su suma cuadra. El hilo contó el sujeto como pasa por la conducta, no por la letra de CO4, y la revisión final y la re-revisión sostuvieron el ruling.
- **Fuente**: `.docs/sdd/changes/20261210-161332-feature-0416-forecast-controls-after-last-edit/green/out/co4-2/spec-new.md:106`; `tasks.md`, sección `## Rulings`, de esa carpeta; `walkthrough.md` §3 y §5.
- **Dónde en el kit**: `skills/sdd-templates/templates/spec-template.md`, tabla «Previsión de coste» (l. 177); criterio CO4 de `tests/batteries/sdd-propose/battery.md`.
- **Por qué el kit no lo evitó**: la ventaja del enfoque elegido es poner el momento en el nombre de la fila. Funciona solo si el sujeto calca la etiqueta, y nada le obliga a hacerlo: CO4 no dice si vale una paráfrasis.
- **Coste**: ninguno en esta campaña. Hay un riesgo abierto: una paráfrasis que junte las dos pasadas en una sola fila volvería a dejar una fila a 0, que es el caso de la 0415.
- **Propuesta**: vigilar en campo. Con un segundo caso, una fila de controles a 0 con la etiqueta parafraseada, añadir a la plantilla la frase de ayuda que la decisión 2 de la spec evitó: «son dos pasadas distintas; ninguna cubre a la otra».
- **Verificada**: sin verificar.
- **Criterio de aceptación**: GIVEN una spec con el control `c3` y una previsión cuya primera fila de controles lleva una etiqueta parafraseada, WHEN se escribe la fila del fix de la revisión final, THEN esa fila cita `c3` con `N` ≥ 1 y no está a 0 «cubierta por la anterior».

### 2. La fila de «Topes de palabras» pasó el repaso y la aprobación, y solo la rechazó `sdd task done`

- **Qué pasó**: durante la incorporación de hallazgos de la review, la celda «Medido / tope» pasó a `17949 / 18010 (`sdd spec words`, antes del cambio)`. Después de ese cambio no se volvió a correr `sdd spec words`. `sdd task done` la rechazó: «fila 1 «dist/skills/sdd-templates»: sin tope en «Medido / tope» ni en «Tope propuesto»» y «Task 1 NOT recorded». Hubo que reescribir la fila tras la aprobación, en un commit de formato.
- **Fuente**: la salida de `node dist/cli/bin/sdd.js task done <spec.md> 1 2c7e8e32b -- …` en Git Bash; `walkthrough.md` §3 de la 0416.
- **Dónde en el kit**: `skills/sdd-spec-approval/SKILL.md` §1 (repaso de coherencia): corre `spec retired`, `spec measured` y `capability merge`, pero no `spec words`.
- **Por qué el kit no lo evitó**: el repaso de coherencia no valida la tabla «Topes de palabras» con el mismo lector que la usará `sdd task done`, y la tabla se editó después del repaso.
- **Coste**: un commit de formato de la spec aprobada y ~5 min.
- **Propuesta**: añadir `sdd spec words --artifact <spec.md>` a la lista de comandos del §1 de `sdd-spec-approval`. Para no alargar la skill, puede ir en la misma frase que `spec retired`.
- **Verificada**: sí — contrastado con `skills/sdd-spec-approval/SKILL.md` §1: nombra `spec retired`, `spec measured` y `capability merge`, y no `spec words`.
- **Criterio de aceptación**: GIVEN una spec con «Topes de palabras» cuya celda lleva texto tras el tope, WHEN corre el repaso de coherencia, THEN `spec words` la rechaza antes del gate.

## Lo que hice por iniciativa propia

- Discutí la forma que proponía el prompt de arranque («Controles tras la última edición de la guía»), porque dos de los tres casos (0074 y 0415) eran ediciones del fix de la revisión final. El GREEN lo confirmó a medias: 1 de 2 sujetos fue hacia esa etiqueta por su cuenta (hallazgo 1).
- Añadí un escenario de control (`c3`) al molde compartido, en vez de crear otro molde, porque los demás escenarios piden sus `SCENARIOS` explícitos. Lo comprobó el eje Código, y `kit:test-headless` dio 919/919 tras la base.

## Funcionó, no tocar

- `sdd review session` en segundo plano corrió el gate, los dos ejes, la pasada de fix y la re-revisión, y devolvió los borradores sin commitear y una lista clara de lo pendiente.
- `sdd spec retired` cazó que `ROADMAP.md:25` nombraba la etiqueta vieja.
- `battery.mjs plan` dio la previsión en una llamada por tanda, y el coste real quedó en 2,80 $ de 7,18 $.

## Menores

- `sdd merge` sin `--push` fusionó y no publicó, aunque `merge.push` es `true` en `sdd-kit.json`. Lo arregló repetirlo con `--push` — `skills/sdd-archive/SKILL.md` paso 7 (la receta)
- La línea base corrió en segundo plano mientras el pre-commit lanzaba `cli:test`, y un worker de vitest se cayó en `cli/test/tasks/done.test.ts`. Sola salió verde (105/105) — `skills/sdd-worktrees/SKILL.md` Step 3 (no dice que no se commitee mientras corre la línea base)
- `sdd spec retired` no comprueba una fila cuyo «Qué» lleva el literal entre backticks con `|` dentro; con `«\| … \|»` sí — `skills/sdd-spec-approval/SKILL.md` §1
