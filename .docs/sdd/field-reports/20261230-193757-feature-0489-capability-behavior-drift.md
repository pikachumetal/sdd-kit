---
kit_version: 3.3.2
lane: feature
id: 20261230-193757-feature-0489-capability-behavior-drift
task: 0489
mode: full
date: 2026-12-30
---

# Ticket para el kit — feature 0489: el recorte que arregla un rojo se lleva una conducta que ninguna fila mide

## Contexto

- Carril y modo: feature, modo full, perfil delegate
- Skills del kit usadas: sdd-propose, sdd-spec-writing, sdd-grilling, sdd-spec-approval, sdd-spec-review, sdd-plan-writing, sdd-implement, sdd-implement-native, sdd-agent-writing, sdd-tdd, sdd-validate, sdd-verify, sdd-archive, sdd-retro, sdd-feedback
- Proyecto: el propio kit
- Modelo del hilo: Opus 5.6
- Modelos de los subagentes: Sonnet 5.6 y Opus 5.6 (6 despachos)
- Coste en reloj: 1,42 h al cerrar, frente a 0,6 h de implementación estimadas (2,1 h con spec, revisión y cierre)
- Coste en tokens: 23,4 M del hilo y 5,4 M de subagentes, 18,50 $; además, 5,88 $ en 23 sujetos

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. Un REFACTOR quitó una conducta que pide la spec y la batería siguió en verde

- **Qué pasó**: el REFACTOR 1 recortó la respuesta para que no contara lo que coincide. Con eso, la sesión dejó de proponer las dos salidas que fija la regla «Regla ante conflicto»: `cb1-2` y `cb2-1` solo preguntan qué valor es el bueno. La batería dio todas las filas en verde, porque ninguna la medía. Lo vio el eje Spec de la revisión final.
- **Fuente**: `refactor1/out/cb1-2.texts.txt` y `cb2-1.texts.txt` de la carpeta de la 0489; `tests/capability-behavior-green.md`, «La pasada de la revisión final».
- **Dónde en el kit**: `skills/sdd-plan-writing/SKILL.md`, «Self-Review», punto 1.
- **Por qué el kit no lo evitó**: la regla existía y no la apliqué entera: el punto 1 pide un test o una fila por cada cláusula de cada THEN, y esta conducta vivía en «Reglas de la capacidad», que el punto no nombra.
- **Coste**: un Important y una tanda más, 7 sujetos y 1,60 $, que también midió los demás arreglos de esa pasada.
- **Propuesta**: que el punto 1 cuente también cada regla de «Reglas de la capacidad» que diga qué ve o qué puede hacer el usuario, en la misma frase que ya nombra «Reglas medidas que se mueven».
- **Verificada**: sí — contrastado con `skills/sdd-plan-writing/SKILL.md`, «Self-Review», punto 1.
- **Criterio de aceptación**: GIVEN una spec cuya regla «Regla ante conflicto» pide proponer dos salidas y ningún THEN lo dice WHEN se escribe el plan THEN hay una fila de medida para esa regla, o el plan dice que nada la observa.

### 2. `sdd spec words` cuenta la fuente y el test de topes cuenta lo construido (segundo caso)

- **Qué pasó**: la orden da 1165 palabras para `sdd-explore/SKILL.md`; `word-budget.test.ts` y `wc -w` sobre `dist/` dan 1214, con el mismo tope de 1215. La orden dejaba 50 palabras de margen y quedaba 1. Además, `sdd task done 2` no cerró la task hasta escribir la medida en la spec, con una enmienda, aunque el tope aprobado no cambiaba.
- **Fuente**: `node dist/cli/bin/sdd.js spec words --artifact <spec.md>` → `skills/sdd-explore/SKILL.md: 1012 → 1165 (+153), tope 1215`; `wc -w dist/skills/sdd-explore/SKILL.md` → 1214. Primer caso: ticket de la 0382, hallazgo 2.
- **Dónde en el kit**: `cli/src/spec/words.ts`.
- **Por qué el kit no lo evitó**: la orden lee la ruta de la fila tal cual, y la fila nombra `skills/`.
- **Coste**: una enmienda `sin aprobar` y dos medidas a mano.
- **Propuesta**: la del ticket de la 0382: medir una fila `skills/<nombre>` sobre `dist/skills/<nombre>` cuando exista.
- **Verificada**: sí — reproducido con las dos órdenes de «Fuente».
- **Criterio de aceptación**: GIVEN una skill cuya fuente cabe en el tope y cuyo `dist/` no cabe WHEN corre `sdd spec words` THEN la fila no cumple, igual que en `word-budget.test.ts`.

### 3. La parada por compactación manda a SDD aunque se compactara antes de la Task 1

- **Qué pasó**: la sesión se compactó tras aprobar la spec, con el plan en disco y ninguna task empezada. `sdd task start` pidió seguir con SDD, contra la línea `Ejecución: native` del plan. Seguí en Native con un ruling.
- **Fuente**: `tasks.md` de la 0489, «Rulings»; `rulingStop` en `cli/src/tasks/compaction.ts`.
- **Dónde en el kit**: `cli/src/tasks/compaction.ts`.
- **Por qué el kit no lo evitó**: la orden mira cuántas tasks quedan, no si la compactación cayó dentro de alguna.
- **Coste**: ninguno medido; seguir la orden habría costado un implementador y un revisor por task.
- **Propuesta**: si ninguna task tiene su línea `complete` ni ha empezado, no parar.
- **Verificada**: sin verificar.
- **Criterio de aceptación**: GIVEN un plan Native de 2 tasks y una sesión compactada antes de la primera WHEN corre `sdd task start <plan> 1` THEN da el encargo sin pedir el cambio a SDD.

## Lo que hice por iniciativa propia

- Medir el coste de comparar con capacidades reales del kit antes de diseñar. Dio el precio que anuncia la skill y, de paso, una afirmación falsa de `capability-merge.md`.

## Funcionó, no tocar

- El eje Spec leyendo las salidas de los sujetos: vio la conducta perdida que la batería daba por buena.
- La re-revisión única: pidió repetir el escenario cuya frase había cambiado, por 0,23 $.

## Menores

- Cada vigía en segundo plano que termina despierta a la sesión, y el usuario recibe un mensaje de más; en `sdd-explore` se arregló con «stopped when the subagent returns» — `skills/sdd-validate/SKILL.md`, «Closing drafts», la lanza sin decir que se pare, y solo lo dice «Silence watch».
- `kit:test-headless` tardó 9 y 11 min con la máquina cargada, frente a los ~60 s de `operations.md` — no localizado.
