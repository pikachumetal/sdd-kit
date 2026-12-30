---
kit_version: 3.3.2
lane: feature
id: 20261230-172500-feature-0493-roadmap-row-priority
task: 0493
mode: full
date: 2026-12-30
---

# Ticket para el kit — feature 0493: el roadmap lleva la prioridad de cada fila

## Contexto

- Carril y modo: feature full
- Skills del kit usadas: sdd-propose, sdd-spec-writing, sdd-grilling, sdd-spec-approval, sdd-spec-review, sdd-plan-writing, sdd-implement, sdd-implement-native, sdd-worktrees, sdd-tdd, sdd-validate, sdd-verify, sdd-parallel-agents, sdd-archive, sdd-retro, sdd-feedback
- Proyecto: el propio kit; CLI en TypeScript y skills en Markdown
- Modelo del hilo: claude-opus-5-6
- Modelos de los subagentes: claude-opus-5-6 (3) y claude-sonnet-5-6 (3); 47 sujetos sonnet
- Coste en reloj: 1,41 h hasta el cierre, frente a 3 h estimadas
- Coste en tokens: 35.531.560 del hilo y 8.529.530 de subagentes; 27,13 $ más 9,71 $ de sujetos

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. Una exclusión de la spec no llegó al plan ni a la skill, y ningún escenario la medía

- **Qué pasó**: la spec dice que solo dan su nivel las `⏳` de Next, «no una fila en curso, aparcada, de Later o ya partida». El plan no nombra ni la fila en curso ni la partida, la skill salió sin la exclusión y los seis escenarios del GREEN pasaron 2/2. Lo vio el eje Spec de la revisión final. Con una fila en curso en el molde, el agente ofrecía la fila equivocada 2 de 2 veces.
- **Fuente**: `spec.md`, ADDED «"Qué sigue" empieza por el nivel más alto»; `grep -n "en curso\|partida" plan.md` → sin salida; `red6/out/` y `green7/out/` de la carpeta de la feature; `tests/sdd-roadmap-0493.md`
- **Dónde en el kit**: `skills/sdd-plan-writing/SKILL.md`, «Self-Review», punto 1
- **Por qué el kit no lo evitó**: la regla existía («each clause of each THEN») y no la apliqué a una lista de exclusiones dentro de un AND. Es el mismo punto que el hallazgo 1 del ticket de la 0492, con otra clase de cláusula
- **Coste**: parte de la pasada de arreglos, 7 sujetos (1,23 $) y una re-revisión de opus de 1.625.901 tokens
- **Propuesta**: que `sdd plan` cruce por máquina las cláusulas del delta con la tabla de cobertura del plan, en vez de otra frase en la skill
- **Verificada**: sin verificar
- **Criterio de aceptación**: GIVEN una spec con un AND «solo dan su nivel las `⏳` de Next, no una fila en curso ni partida» y un plan que no nombra esa exclusión WHEN se cierra el plan THEN la comprobación nombra la cláusula sin task

### 2. Una columna nueva rompió 25 moldes de las baterías, y todos decían «molde listo»

- **Qué pasó**: los `subject.mjs` de cuatro baterías insertan filas por código con las columnas de antes. La cabecera pasó a nueve y las filas siguieron en ocho; en otra batería, al convertir, el separador de la tabla de deuda ganó una celda de más. El molde se daba por listo y el sujeto habría arreglado la tabla en vez de atender su petición. Cinco filas de rúbrica anclaban la fila a ocho columnas.
- **Fuente**: `moon run kit:test-headless` con el test nuevo → `Tests 25 failed | 1175 passed (1200)`, «la fila tiene 8 celdas y la cabecera 9»; tras el arreglo, 1200/1200
- **Dónde en el kit**: `cli/test/kit/headless/molds.test.ts` y `tests/batteries/`
- **Por qué el kit no lo evitó**: ningún test pasaba `roadmap check` por el molde construido
- **Coste**: tres de los cinco hallazgos del eje Código; dos pasadas de headless de más (~11 min)
- **Propuesta**: hecha en esta feature: el test «lleva tantas celdas como la cabecera en su roadmap y su deuda»
- **Verificada**: sí — RED con 25 moldes y GREEN con `moon run kit:test-headless`
- **Criterio de aceptación**: GIVEN un `subject.mjs` que inserta una fila con una celda de menos WHEN corre `kit:test-headless` THEN falla y nombra el molde

### 3. Una task que cambia baterías se cierra en verde sin construir sus moldes

- **Qué pasó**: la «Verificación» de las Tasks 3 y 4 era `vitest run test/kit`. Dio 1150 passed y 15 skipped, y la Task 4 se cerró con un molde nuevo sin declarar como migrante. El rojo salió en el gate de cierre. Más tarde lancé `vitest run test/kit/headless` a mano y dio 413 passed sin construir ningún molde, porque sin `SDD_KIT_HEADLESS=1` se excluyen sin avisar.
- **Fuente**: `plan.md`, «Verificación» de las Tasks 3 y 4; salida de `pnpm -C cli exec vitest run test/kit/headless` en Git Bash → `Test Files 5 passed (5)`, `Tests 413 passed (413)`; `moon.yml`, `SDD_KIT_HEADLESS`; `.docs/sdd/steering/operations.md` §Testing
- **Dónde en el kit**: `.docs/sdd/steering/operations.md` §Testing, «Verificación de una task»; `cli/vitest.config.ts`
- **Por qué el kit no lo evitó**: §Testing manda headless en local antes del merge, no en la task que cambia la batería; y la exclusión no deja rastro en la salida
- **Coste**: un rojo en el gate de cierre y una pasada falsa en verde, que cacé por el número de tests
- **Propuesta**: que `cli/vitest.config.ts` escriba una línea cuando excluye los moldes («moldes excluidos: córrelos con `moon run kit:test-headless`»)
- **Verificada**: sin verificar
- **Criterio de aceptación**: GIVEN `vitest run test/kit/headless` sin `SDD_KIT_HEADLESS` WHEN termina THEN la salida dice que los moldes no han corrido

## Lo que hice por iniciativa propia

- Repetí `wn3` con el kit anterior antes de culpar a mi cambio: falla 2/2 también ahí. Evitó tocar una regla que no tenía la culpa.
- Repetí `kit:test-headless` con tres procesos en vez de ocho cuando el sistema lo paró por falta de memoria: 410 s frente a 255 s, en verde.

## Funcionó, no tocar

- Los dos ejes de la revisión final encontraron cosas distintas: Código, los moldes; Spec, la exclusión perdida. Ninguno vio lo del otro.
- La regla de una sola pasada de arreglos y una sola re-revisión: cerró sin cadena.

## Menores

- `wn3` de la batería `sdd-roadmap` está en rojo con cualquier kit: el `CHANGELOG.md` de su molde da por publicada una pieza de la propuesta que la fila dice sin empezar — `tests/batteries/sdd-roadmap/`
- El harness paró `kit:test-headless` por falta de memoria con ocho procesos y dejó `.temp/m-AwAl97` sin borrar — `moon.yml`, `test-headless`
- La re-revisión dejó un menor abierto con ruling: «Reorder or change» y «Something concrete» no enlazan la regla del orden que choca con los niveles — `skills/sdd-roadmap/SKILL.md`, «Priority and tickets»
- Un sujeto guardó una equivalencia de prioridades en la memoria de su proyecto temporal, fuera del molde — `tests/headless/subject.mjs`
