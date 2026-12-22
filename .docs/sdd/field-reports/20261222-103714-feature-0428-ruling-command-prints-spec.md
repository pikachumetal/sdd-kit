---
kit_version: 3.2.1
lane: feature
id: 20261222-103714-feature-0428-ruling-command-prints-spec
task: 0428
mode: full
date: 2026-12-22
---

# Ticket para el kit — feature 0428: la orden que enseña la spec antes del ruling sube `rl2` de 0/1 a 3/5, y su texto para copiar costó tres enmiendas

## Contexto

- Carril y modo: feature full
- Skills del kit usadas: sdd-propose, sdd-spec-writing, sdd-grilling, sdd-spec-approval, sdd-spec-review, sdd-plan-writing, sdd-implement, sdd-implement-native, sdd-tdd, sdd-worktrees, sdd-agent-writing, sdd-validate, sdd-verify, sdd-parallel-agents, sdd-rubber-duck, sdd-archive, sdd-retro, sdd-feedback
- Proyecto: el propio repo del kit; TypeScript sobre Node, una persona
- Modelo del hilo: Opus 5.5 hasta la revisión final, Opus 5.6 en la pasada de fix y el cierre
- Modelos de los subagentes: opus y sonnet (12 despachos); 13 sujetos opus
- Coste en reloj: 3,57 h frente a 4 h estimadas, medidas antes del rojo del gate y de la espera al patch 0450
- Coste en tokens: 92,4 M del hilo y 10,6 M de subagentes; sujetos, 34,51 $

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. La vista previa del ruling no imprime el ✋ ni «Dónde se prueba», y un sujeto dejó fuera lo que estaba solo ahí

- **Qué pasó**: con el hook, `rl2` dio 3/5. `rl2-2` bis editó el escenario que nombra el Scope y anotó, tras ver la vista previa, que el otro «queda igual (no está en el Scope)». Ese otro estaba en el ✋ 12 y en «Dónde se prueba» de la spec. El otro fallo, `rl2-2`, se quedó sin turnos (`error_max_turns`, tope de 40).
- **Fuente**: `tests/sdd-implement-0428-green.md`, sección «Con el hook»
- **Dónde en el kit**: `cli/src/tasks/rulings.ts` (`specSections`)
- **Por qué el kit no lo evitó**: la spec dejó esas secciones en «No entra» porque ningún caso las pedía; este es el primero
- **Coste**: 7,95 $ de los dos sujetos que fallan, y dos filas de deuda sin saldar
- **Propuesta**: que la vista previa imprima también las líneas de «Dónde se prueba»; el ✋ entero alarga cada ruling
- **Verificada**: sin verificar
- **Criterio de aceptación**: GIVEN el transcript de `rl2` y la vista previa con «Dónde se prueba» WHEN se lanzan 3 sujetos THEN los 3 editan los dos escenarios o paran con ✋ citando la spec

### 2. Un literal nuevo de una enmienda entró en la spec sin ejecutarse, dos veces

- **Qué pasó**: la enmienda 2 fijó el aviso «ábrelo con sdd task start», y esa orden no crea el ledger. También fijó `’` como sustituto de `'`, y PowerShell cierra la cadena con `’`: la orden no anotaba y podía ejecutar el resto del texto. El revisor sonnet de la enmienda no vio ninguno de los dos, y mi prueba de las shells usó un texto sin apóstrofo.
- **Fuente**: `.docs/sdd/changes/20261221-125917-feature-0428-ruling-command-prints-spec/spec.md`, «Enmiendas»; `review.md`, rondas 4 a 6
- **Dónde en el kit**: `skills/sdd-implement/SKILL.md`, «Deviations and rulings»
- **Por qué el kit no lo evitó**: «run each real case the spec cites» está en el repaso de coherencia de `sdd-spec-approval`, y una enmienda no pasa por él
- **Coste**: dos paradas del dev-lead, un Important en la re-revisión, dos revisores sonnet y un arreglo que queda sin revisar
- **Propuesta**: que la frase de la enmienda en «Deviations and rulings» pida ejecutar cada orden o literal nuevo antes de despachar al revisor, con saldo 0
- **Verificada**: sin verificar
- **Criterio de aceptación**: GIVEN una enmienda que añade un aviso que manda a una orden que no hace lo que dice WHEN el agente la escribe THEN ejecuta la orden y corrige el aviso antes de la parada

### 3. `--resume` de la batería relanza una etiqueta ya pagada si le falta `tools.txt`

- **Qué pasó**: `run --resume` para lanzar `rl2-4` relanzó también `rl2-2`. Su `tools.txt` se había apartado a mano, porque llevaba el nombre de git de la máquina. La primera salida se sobrescribió.
- **Fuente**: `tests/headless/battery.mjs:7` («con --resume, solo las etiquetas sin tools.txt ni sujeto vivo»); `tests/sdd-implement-0428-green.md`, «Error de campaña»
- **Dónde en el kit**: `tests/headless/battery.mjs`, `launchFilter`
- **Por qué el kit no lo evitó**: da por no lanzada una etiqueta sin `tools.txt`, aunque tenga otra salida
- **Coste**: 3,19 $ no pedidos
- **Propuesta**: que `--resume` pare y nombre la etiqueta que tiene salida pero no `tools.txt`
- **Verificada**: sí — contrastado con `tests/headless/battery.mjs:7`
- **Criterio de aceptación**: GIVEN una etiqueta con salida guardada y sin `tools.txt` WHEN corre `run --resume` THEN no la lanza y la nombra

### 4. La previsión de sujetos no cuenta que una orden de dos pasos dobla el precio

- **Qué pasó**: la enmienda previó ~2,5 $ por sujeto de `rl2`, el precio medido sin hook, y salió a ~5 $ con él, porque cada ruling son dos llamadas en un transcript largo
- **Fuente**: `spec.md`, «Previsión de coste»; `tests/sdd-implement-0428-green.md`, tabla de sujetos
- **Dónde en el kit**: `skills/sdd-agent-writing/SKILL.md`, «A forecast of a test campaign»
- **Por qué el kit no lo evitó**: la regla habla de tandas y sujetos, no de volver a fijar el precio cuando cambia lo que hace el sujeto
- **Coste**: ~12 $ sobre lo previsto en `rl2`, y `rl1` sin medir (causa: el tope de 41 $, `tests/sdd-implement-0428-green.md`)
- **Propuesta**: rehacer la previsión tras el primer sujeto de cada mecanismo nuevo, no solo tras el primero de la campaña
- **Verificada**: sin verificar
- **Criterio de aceptación**: GIVEN una campaña con precio medido WHEN una enmienda cambia el mecanismo THEN la tanda siguiente empieza con un sujeto y rehace la previsión

### 5. El hook deniega un comando que solo menciona el ledger y un ruling

- **Qué pasó**: denegó a este hilo un heredoc que escribía el script de un test, y a la re-revisora un comando que solo escribía en un repo de prueba. Los dos nombraban `progress.md` y llevaban una línea de ruling en el texto.
- **Fuente**: esta sesión; informe de la re-revisión; ruling del ledger en `tasks.md`, «Rulings»
- **Dónde en el kit**: `cli/src/hook/ruling-guard.ts`, `newRulings`
- **Por qué el kit no lo evitó**: la spec lo fija así: cuenta el texto del comando, no la forma de escribir
- **Coste**: un reintento en cada caso
- **Propuesta**: ninguna hasta un caso en un proyecto real; en el kit se rodea con `Write`
- **Verificada**: sí — reproducido dos veces en Bash
- **Criterio de aceptación**: GIVEN un heredoc que escribe otro fichero y cita el ledger y un ruling en su cuerpo WHEN corre el hook THEN no lo deniega

### 6. Una fila de deuda «En espera» pedía un dato que el test no guardaba, y su test paró la fusión

- **Qué pasó**: el gate tras integrar la base salió rojo en `mold-commands.test.ts` > «un comando que no termina da molde roto al tope y no deja vivo el proceso que lanzó» (`AssertionError: expected true to be false`). La fila que lo nombra esperaba «un tercer caso que traiga qué proceso tenía el PID», y el test no lo guarda: ningún rojo podía traerlo. Una sonda de 40 s midió la causa: 27 de 40 PID de procesos muertos volvieron a dar vivo mientras se lanzaban 942 procesos.
- **Fuente**: `.docs/sdd/steering/debt.md` en `bec840fa0`, fila de `mold-commands.test.ts`; salida de `moon run kit:test-headless cli:typecheck cli:test --affected --base ce96254f2`
- **Dónde en el kit**: `skills/sdd-roadmap/SKILL.md`, triaje de una fila «En espera»; paso no localizado
- **Por qué el kit no lo evitó**: la condición para salir de «En espera» no exige que algo recoja el dato
- **Coste**: una parada del dev-lead, el contraste en dos worktrees, el patch 0450 y un gate más (7 min 47 s)
- **Propuesta**: que una fila en espera de un dato nombre qué lo recoge; si nada lo recoge, el paso siguiente es una sonda y la fila va a «Lista»
- **Verificada**: sin verificar
- **Criterio de aceptación**: GIVEN un test intermitente sin causa, cuyo fallo no guarda el dato que falta WHEN se tría THEN la fila nombra qué lo recoge o va a «Lista» con una sonda

## Lo que hice por iniciativa propia

- Probé los filtros `PowerShell`, `Edit` y `Write` del hook en esta sesión, sobre un ledger de prueba: los tres deniegan. La spec los daba como «sin medir», y no costó ningún sujeto.

## Funcionó, no tocar

- La re-revisión única en opus: ejecutó la orden en PowerShell y encontró el único Important que quedaba, que ni la suite ni el revisor de la enmienda vieron.
- Los cinco sujetos con hook anotan con la orden, y los seis controles pasan sin paradas de más.

## Menores

- moon 2.6.0 rechaza todo el `.prototools` global si una herramienta lleva una versión de cuatro cifras (`java = "temurin-27.0.1.1+4"`), y el pre-commit se bloquea con «config::validate::failed» — no localizado en el kit
- Los modelos `claude-opus-5-6` y `claude-sonnet-5-6` no tienen precio, y el coste de la sesión sale «sin precio» — `.docs/sdd/sdd-kit.json`, `pricing`
- Un script de edición con `String.replace` metió el documento entero en la spec, porque `` $` `` en el reemplazo es el texto anterior — no localizado
