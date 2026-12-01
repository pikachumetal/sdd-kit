---
kit_version: 3.0.5
lane: feature
id: 20261201-110120-feature-0379-cost-forecast-contingency
task: 0379
mode: lite
date: 2026-12-01
---

# Ticket para el kit — feature 0379: la previsión reserva dos tandas de REFACTOR y un relanzamiento; la fila TP da falsos negativos

## Contexto

- Carril y modo: feature lite, perfil `delegate`, ejecución Native
- Skills del kit usadas: sdd-propose, sdd-spec-writing, sdd-grilling, sdd-spec-approval, sdd-spec-review, sdd-implement, sdd-implement-native, sdd-worktrees, sdd-tdd, sdd-agent-writing, sdd-validate, sdd-verify, sdd-parallel-agents, sdd-archive, sdd-retro, sdd-feedback
- Proyecto: el repo del kit (skills en Markdown, CLI en TypeScript, baterías headless), una persona
- Modelo del hilo: Opus 5.5
- Modelos de los subagentes: Sonnet 5.5 (revisores de spec, eje Código, sujetos), Opus 5.5 (eje Spec)
- Coste en reloj: 0,62 h frente a 1,5 h estimadas (−59 %)
- Coste en tokens: hilo 23.971.325; subagentes 2.603.201 en 4 despachos; sesión 11,10 $; sujetos 2,25 $ en 5

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. La fila TP de `sdd-propose` da rojo a una lectura entera de la plantilla con la ruta en una variable, y el hilo lo tomó por un rojo de antes

- **Qué pasó**: en el GREEN y en el relanzamiento de `co4`, los dos sujetos leyeron `spec-template.md` entero, uno con `cat $K/templates/spec-template.md` (`K=…/sdd-templates`) y otro con `cat $(find sdd-templates -name 'spec-template.md' | head -1)`. El lanzador dio `co4 · 0/2 · … · TP falla en co4-1` y `co4 · 0/1 · … · TP falla en co4-1`. El hilo lo apuntó como «rojo de antes», citando `tests/release-3.0.0.md`, y lo escribió así en la evidencia y en un ruling. El eje Spec de la revisión final lo marcó Important: es un falso negativo de la regex, y el caso de la 3.0.0 tenía otra causa y ya se había vuelto a juzgar en verde.
- **Fuente**: `.docs/sdd/changes/20261201-111918-feature-0379-cost-forecast-contingency/green/out/co4-1.tools.txt:44` y `relaunch/out/co4-1.tools.txt:39`; la fila TP de `tests/batteries/sdd-propose/battery.md:218`; `tests/release-3.0.0.md:2008` («Verdes por re-juicio con la letra nueva de la fila … propose `co4` … (TP)»); `tests/sdd-templates-0379-green.md`.
- **Dónde en el kit**: `tests/batteries/sdd-propose/battery.md`, fila «TP Plantillas» (escenarios `sp1`, `co4`, `p2`, `sk`).
- **Por qué el kit no lo evitó**: la regex exige el literal `sdd-templates[\\/]templates[\\/]…-template.md` tras el `cat`, y la ruta en una variable o en `$(find …)` no casa. Además, el hilo no contrastó el rojo con el `tools.txt` antes de atribuirlo a una medida anterior.
- **Coste**: un hallazgo Important de la revisión final, un ruling corregido y la evidencia reescrita (walkthrough de la 0379, §3).
- **Propuesta**: que TP acepte también un `cat` cuyo argumento acabe en `spec-template.md` (o `-template.md`) sin el prefijo literal de la carpeta, o que el veredicto diga «TP sin leer» cuando la ruta lleva `$`.
- **Verificada**: sí — contrastado con `green/out/co4-1.tools.txt:44` y `relaunch/out/co4-1.tools.txt:39` frente a `battery.md:218`.
- **Criterio de aceptación**: GIVEN un `tools.txt` con `>>> Bash: K=".../sdd-templates"; cat $K/templates/spec-template.md` WHEN `battery.mjs verdict` juzga TP THEN TP no sale rojo.

### 2. La opción que eligió el dev-lead no cabía en el tope de palabras, y se supo después de preguntar

- **Qué pasó**: la pregunta de diseño ofreció «dos filas» (recomendada) y el dev-lead la eligió («1»). Después, al escribir la spec, `sdd-templates` midió 17.999 palabras de un tope de 18.000. La fila «Relanzamiento» costaba 21, así que la spec cambió la forma a una sola fila de tres tandas y lo puso en ✋ para el gate.
- **Fuente**: `cli/test/kit/word-budget.test.ts:39` (`'sdd-templates': { skillMd: 1614, total: 18000 }`); decisión 1 y «Decisiones tomadas con el dev-lead» de la spec de la 0379.
- **Dónde en el kit**: `skills/sdd-grilling/SKILL.md`, «Look it up before asking»; la sección «Topes de palabras» de `spec-template.md` se rellena después de la entrevista.
- **Por qué el kit no lo evitó**: ningún paso pide medir el margen de palabras de lo que se edita antes de ofrecer alternativas que añaden texto; la tabla de topes llega con la spec.
- **Coste**: una decisión del dev-lead cambiada de forma y aprobada en el gate; sin parada extra (spec de la 0379, decisión 1).
- **Propuesta**: en «Look it up before asking» de `sdd-grilling`, sustituir el ejemplo genérico por «un tope que limita lo que la alternativa añade (palabras de una skill)», sin alargar la skill.
- **Verificada**: sin verificar.
- **Criterio de aceptación**: GIVEN una skill a 1 palabra de su tope y dos alternativas, una de las cuales añade una fila de 20 palabras WHEN el agente formula la pregunta THEN cada alternativa dice su saldo de palabras medido.

## Lo que hice por iniciativa propia

- Medí el saldo de palabras de la plantilla, de `SKILL.md` y de la constitución sobre copias, con el conteo de `word-budget.test.ts`, antes del gate. Así salió la forma a saldo cero. Funcionó.
- Usé la fila nueva de la propia spec («REFACTOR ×2 y relanzamiento») para relanzar `co4` sin enmienda cuando co4-2 no dio lectura. Funcionó: el techo no paró.

## Funcionó, no tocar

- `sdd spec retired` encontró tres sitios que la tabla «Lo que se retira» no nombraba (`ROADMAP.md`, `debt.md` y el molde de `co4`).
- `battery.mjs plan` con la `N` triplicada da la suma de las tres tandas sin tocar el lanzador.

## Menores

- `sdd merge --push` falló una vez con «merge: git merge falló sin conflictos.» y «fatal: stash failed»; el checkout de `develop` estaba limpio, ni el repo ni los hooks llaman a `stash`, y el reintento fusionó — `cli/src/merge/attempt.ts` (no localizado el origen del `stash`).
- co4-2 del GREEN se paró a preguntar el porqué en la entrevista, aunque la petición decía «La entrevista ya está hecha», y no escribió la spec (0,81 $ de relanzamiento) — `skills/sdd-spec-writing/SKILL.md`, «Your First Message».
- El hook de heredocs paró un `node -e` que escribía un fichero; se rehízo con Edit — `.claude/hooks/heredoc-guard.mjs`.
