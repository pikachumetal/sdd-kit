---
kit_version: 3.0.5
lane: feature
id: 20261130-203653-feature-0381-skill-task-loads-agent-writing
task: 0381
mode: lite
date: 2026-11-30
---

# Ticket para el kit — feature 0381: la task del plan que edita una skill carga sdd-agent-writing en su Step 1

## Contexto

- Carril y modo: feature lite
- Skills del kit usadas: sdd-propose, sdd-spec-writing, sdd-grilling, sdd-spec-approval, sdd-spec-review, sdd-rubber-duck, sdd-implement, sdd-implement-native, sdd-worktrees, sdd-tdd, sdd-agent-writing, sdd-validate, sdd-verify, sdd-parallel-agents, sdd-archive, sdd-retro, sdd-feedback
- Proyecto: el repo del kit (Markdown de skills, CLI en Node, baterías de sujetos)
- Modelo del hilo: Opus 5.5
- Modelos de los subagentes: Sonnet 5.5 (revisor de spec, dos rondas; eje Código), Opus 5.5 (eje Spec, re-revisión)
- Coste en reloj: 1,21 h frente a 1,5 h estimadas
- Coste en tokens: 32.437.676 del hilo y 3.082.124 de subagentes; 14,22 $ de sesión y 4,74 $ de sujetos

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. Un RED que solo falla en la forma pasó al GREEN como si fallara la conducta

- **Qué pasó**: el escenario `sk` dio RED 1/2. Sin la regla, los dos sujetos ya cargaron `sdd-agent-writing` antes de editar la skill. El único rojo de la rúbrica `SK` fue dónde aparecía la carga en el plan: en el Step 4 de una task mixta, en vez de en el Step 1. La decisión 5 de la spec («con algún rojo se sigue a GREEN») dejó pasar ese rojo sin distinguir forma de conducta. El GREEN 2/2 mide que la carga sube al Step 1, no que se cargue más. Lo cazó el eje Spec de la revisión final (Important) y el walkthrough se reescribió para decirlo.
- **Fuente**: `.docs/sdd/changes/20261130-181846-feature-0381-skill-task-loads-agent-writing/red/out/sk-1.tools.txt:324` y `red2/out/sk-1.tools.txt:293` (`>>> Skill: sdd-kit:sdd-agent-writing` antes de editar la skill); `red2/out/sk-1/plan.md:196` («Step 4: Skill — antes de editar … carga `sdd-kit:sdd-agent-writing`»); decisión 5 de `spec.md`; §4.2 de `walkthrough.md`.
- **Dónde en el kit**: `skills/sdd-agent-writing/references/skill-testing.md` (cómo se lee un RED) y la constitution, Art. I («sin fallo en la línea base no hay guía»).
- **Por qué el kit no lo evitó**: la lectura de un RED solo pregunta si la rúbrica falla, no si falla la conducta que el ticket de campo describe o solo su forma. La spec heredó esa lectura en su regla de corte.
- **Coste**: 4,74 $ de sujetos que miden solo la forma, una reescritura del walkthrough y un Important de la revisión final (`walkthrough.md` §2 y §4.2). El fallo de campo de la 0372 y la 0375 sigue sin reproducirse en un molde.
- **Propuesta**: al leer un RED, cada rojo se clasifica como `conducta` o `forma` contra el fallo del ticket que lo origina. Una campaña con solo rojos de forma lo dice en la spec antes del GREEN («el molde no reproduce el fallo de campo; el GREEN mide la forma»), y su validación queda en campo.
- **Verificada**: sin verificar
- **Criterio de aceptación**: GIVEN un RED cuyos sujetos ya hacen la conducta del ticket y solo fallan en dónde la escriben WHEN el hilo lee el RED THEN escribe que el rojo es de forma antes de lanzar el GREEN, no después de la revisión final.

## Lo que hice por iniciativa propia

- El montaje nuevo de la batería lleva un `s.die` si la frase que sustituye en la fixture no casa. El eje Código lo pidió también para el escenario vecino, que fallaba en silencio, y la pasada de fix lo juntó en un helper con guarda (`putSpecWith`).
- Un ensayo en seco (`DRY_RUN=1`) antes del RED y después de la pasada de fix, para ver que el montaje pone su frase sin gastar sujetos.

## Funcionó, no tocar

- La revisión de la spec en dos rondas cazó un Crítico: el control previsto no medía la frase que se recortaba. Arreglarlo antes del gate evitó una tanda de A/B.
- El perfil `delegate` con tres preguntas «Abierto» de una en una: cada respuesta fue un «1» y la spec salió sin retoques del dev-lead.
- La previsión con `battery.mjs plan` sobre un escenario hermano (`p2`) sirvió para un escenario sin medida.

## Menores

- La ayuda de «Reglas medidas que se mueven» en `spec-template.md` escribe la Procedencia entre backticks («con Procedencia `sin medir`»), pero `cli/test/kit/measured-rules.test.ts` solo la reconoce sin ellos. Calcar la ayuda hizo fallar el pre-commit del commit de apertura. — `skills/sdd-templates/templates/spec-template.md`, bloque de ayuda de «Reglas medidas que se mueven»
- Probar el delta «en una copia de `.docs/sdd`» copió también `changes/` entero, y el comando pasó de 2 min a segundo plano. Bastaría copiar `capabilities/`. — `skills/sdd-spec-approval/SKILL.md` §1, «The delta on a copy»
