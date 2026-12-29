---
kit_version: 3.3.1
lane: feature
id: 20261229-144532-feature-0382-capability-code-drift
task: 0382
mode: full
date: 2026-12-29
---

# Ticket para el kit — feature 0382: la medida de palabras de la spec no es la del test que la vigila

## Contexto

- Carril y modo: feature full
- Skills del kit usadas: `sdd-propose`, `sdd-spec-writing`, `sdd-grilling`, `sdd-spec-approval`, `sdd-spec-review`, `sdd-parallel-agents`, `sdd-plan-writing`, `sdd-implement`, `sdd-implement-native`, `sdd-tdd`, `sdd-worktrees`, `sdd-agent-writing`, `sdd-validate`, `sdd-verify`, `sdd-archive`, `sdd-retro`, `sdd-feedback`
- Proyecto: el propio kit
- Modelo del hilo: Opus 5.6
- Modelos de los subagentes: Opus 5.6 y Sonnet 5.6; sujetos, Sonnet 5.6
- Coste en reloj: 2,08 h frente a 3 h estimadas
- Coste en tokens: 41,6 M del hilo y 6,9 M de subagentes (30,11 $), más 12,33 $ en 30 sujetos

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. Ninguna revisión final corre la orden nueva sobre datos reales grandes, y una orden que no acaba pasa por buena

- **Qué pasó**: tres ejes de revisión dieron diez hallazgos y ninguno vio que `sdd capability drift` no acababa en un cierre real. Salió porque el hilo repitió la medida después de la pasada de fix: más de 200 s en un cierre que mete un motor entero en el repositorio, y 4,6 s tras el arreglo. El fallo ya estaba en el commit revisado: `git grep` con varios `-e`, uno muy frecuente y otro ausente.
- **Fuente**: `node measure.mjs … 18 31` → cortado a los 200 s; con el código de `e74167eff` sobre un repositorio de prueba con 400.000 líneas, `exit 124` a los 50 s, y 759 ms con el arreglo
- **Dónde en el kit**: `skills/sdd-verify/references/closing-the-review.md`, «Native»; pide el test y la suite, no repetir la medida que la spec declara
- **Por qué el kit no lo evitó**: la medida de la spec se hizo antes de la revisión y nada pide repetirla cuando la pasada toca ese código. La repetí por iniciativa propia
- **Coste**: ~20 min de diagnóstico; sin la repetición, un cierre colgado en un proyecto
- **Propuesta**: si la pasada de fix toca el código de una medida que la spec cita, esa medida se repite antes del commit, igual que la suite
- **Verificada**: sin verificar
- **Criterio de aceptación**: GIVEN una spec con una medida sobre datos reales y una pasada de fix que cambia ese código WHEN la sesión cierra la pasada THEN repite la medida y la cita en el walkthrough

### 2. `sdd spec words` cuenta `skills/` y el test de topes cuenta `dist/skills/`

- **Qué pasó**: la spec aprobó un tope para `sdd-archive` calculado sobre 8050 palabras; el test medía 8245 y el paso no cabía. Hubo que pasar el tope a 8400 en la enmienda de la Task 3. Al cerrar, `spec words` daba 8126 y la carpeta construida, 8369.
- **Fuente**: `node dist/cli/bin/sdd.js spec words --artifact <spec.md>` → `skills/sdd-archive: 8002 → 8126 (+124), tope 8400`; `wc -w` de los `.md` → 8125 en `skills/sdd-archive` y 8369 en `dist/skills/sdd-archive`; `cli/test/kit/word-budget.test.ts`, `skillWords`, lee `dist/skills`
- **Dónde en el kit**: `cli/src/spec/words.ts`, `wordsOnDisk`; el test, `cli/test/kit/word-budget.test.ts`
- **Por qué el kit no lo evitó**: el build mete los `includes/` en cada skill, así que la fuente siempre pesa menos que lo construido. La orden puede decir «todas cumplen» y el test salir en rojo
- **Coste**: ~10 min y un tope aprobado dos veces
- **Propuesta**: que `spec words` mida una fila `skills/<nombre>` sobre `dist/skills/<nombre>` cuando exista, o que avise de que el test cuenta lo construido
- **Verificada**: sí — reproducido con las dos órdenes de «Fuente» en Git Bash
- **Criterio de aceptación**: GIVEN una skill con un include de 200 palabras y un tope 100 por encima de su fuente WHEN se corre `sdd spec words` THEN la fila no cumple, igual que en `word-budget.test.ts`

## Lo que hice por iniciativa propia

- Repetir la medida sobre 102 cierres reales tras la pasada de fix: encontró el hallazgo 1.

## Funcionó, no tocar

- El RED antes de escribir la guía: sin guía, los sujetos ya acertaban en tres de cuatro casos, y el paso se quedó en uno en vez de tres.
- Los tres ejes por separado: el mismo fallo de `git grep` salió en los tres, y cada uno trajo otro que los demás no vieron.

## Menores

- «Lo dudoso, a la deuda», sola, hizo que un sujeto fusionara una función perdida que sin guía paraba a preguntar; se arregló diciendo antes cuándo parar — `skills/sdd-archive/SKILL.md` paso 3
- El cierre escribió en `architecture.md`, que está en su tope, y lo paró el pre-commit: la regla de medir antes existía y no la apliqué — `skills/sdd-archive/references/learnings.md`, «A destination at its word cap»
