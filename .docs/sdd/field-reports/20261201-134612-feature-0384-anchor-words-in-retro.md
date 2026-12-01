---
kit_version: 3.0.5
lane: feature
id: 20261201-134612-feature-0384-anchor-words-in-retro
task: 0384
mode: full
date: 2026-12-01
---

# Ticket para el kit — feature 0384: las palabras de los documentos de anclaje en la retro de cada release

## Contexto

- Carril y modo: feature full, perfil delegate, validación en campo
- Skills del kit usadas: sdd-propose, sdd-spec-writing, sdd-grilling, sdd-spec-approval, sdd-spec-review, sdd-rubber-duck, sdd-parallel-agents, sdd-plan-writing, sdd-implement, sdd-implement-native, sdd-worktrees, sdd-tdd, sdd-agent-writing, sdd-validate, sdd-verify, sdd-archive, sdd-retro, sdd-feedback
- Proyecto: el repo del propio kit (CLI en TypeScript, skills en Markdown, baterías de sujetos headless)
- Modelo del hilo: Opus 5.5
- Modelos de los subagentes: opus (revisor de dominio, ejes Spec y Arquitectura, re-revisión), sonnet (revisor técnico, segunda ronda, eje Código, sujetos)
- Coste en reloj: 1,44 h frente a 2,5 h estimadas (walkthrough §2)
- Coste en tokens: hilo 73.838.508, subagentes 7.289.910; sesión 27,67 $ y sujetos 3,60 $ (walkthrough §2)

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. Dos filas de rúbrica pasaron en vacío y gastaron tandas de sujetos

- **Qué pasó**: R12 (`file: retro.md /^\| … \|/`) pasó en el RED sin que la tabla existiera, porque el lector de la batería devuelve `\|` a `|` y el regex queda en alternancia, que casa con cualquier línea. R13 (`file: retro.md /\[A1\]/`) pasó en el GREEN porque el sujeto escribió un action item nuevo llamado `[A1]`. Las dos dieron verde falso; la primera obligó a recalcular el RED y la segunda a una ronda de REFACTOR.
- **Fuente**: `tests/anchor-words-red.md` («Arnés corregido durante el RED») y `tests/anchor-words-green.md` («Ronda 1 → 2»); `tests/headless/battery.mjs`, `compileCheck`; `.docs/sdd/steering/operations.md`, «Una `|` en el regex…», que pedía `\|`.
- **Dónde en el kit**: `tests/headless/battery.mjs` (`compileCheck`, fila `file:`) y `skills/sdd-agent-writing/references/skill-testing.md` (cómo se escribe una fila de máquina)
- **Por qué el kit no lo evitó**: `battery.mjs` acepta un regex que casa con la cadena vacía o con cualquier línea, y nada pide comprobar que la fila falla sobre una salida que no tiene la conducta. `operations.md` recomendaba justo la forma que falla.
- **Coste**: un RED repetido (`r7`, 0,24 $) y una ronda de REFACTOR de `r7` (0,51 $), con dos paradas del dev-lead por subir la previsión (spec, «Enmiendas»)
- **Propuesta**: que `battery.mjs` rechace como «comprobación mal escrita» una fila `file:` o `text:` cuyo regex casa con la cadena vacía; y que una fila nueva de máquina se pase en seco contra la salida del RED antes del GREEN. El texto de `operations.md` ya está corregido (`[\|]`).
- **Verificada**: sí — contrastado con `tests/headless/battery.mjs`, `compileCheck` y `regex(file[2], 'm')`, y con el veredicto de `r4` del RED antes y después de cambiar `\|` por `[\|]`
- **Criterio de aceptación**: GIVEN una rúbrica con `| R1 | r1 | \`file: x.md /^\| a/\` |` WHEN `node tests/headless/battery.mjs verdict` THEN sale `R1: comprobación mal escrita`; hoy la fila pasa con cualquier `x.md`.

### 2. El cierre no borró los tests de feature y la CI de la rama salió roja

- **Qué pasó**: tras el merge de sincronización empujé la rama y la CI dio `failure` en `kit:critical-path`, con 13 `fuera: anchors/words.slow.test.ts › …`. «Tests de feature» (pasarlos una vez y borrarlos) es un paso del cierre con «Camino crítico» y no lo corrí. Tuve que pasarlos, borrar el fichero, hacer otro commit tras el sync y esperar otra CI.
- **Fuente**: `gh run view 46658196201 --log-failed` → `× Task kit:critical-path failed to run.`; `.docs/sdd/steering/operations.md:20` → `**Tests de feature**: \`moon run kit:critical-path -- --extras --run\``; commit `4c499ae36`.
- **Dónde en el kit**: `skills/sdd-archive/SKILL.md` pasos 2 y 6, que remiten a `references/closing-suite.md`, «With «Camino crítico»»
- **Por qué el kit no lo evitó**: la regla existía y no la apliqué: el paso del cierre solo la nombra por un enlace a `closing-suite.md` («as «In the walkthrough» of closing-suite.md says»), y no abrí ese fichero. Con el gate local en verde, nada avisa antes de empujar.
- **Coste**: una CI roja (~8 min), un commit de más después del sync y otra CI
- **Propuesta**: llevar al paso 6 de `sdd-archive` la orden con su forma de traspaso: «Con «Camino crítico» en `operations.md`, primero en este paso: lee `references/closing-suite.md` §«With Camino crítico» y corre «Tests de feature»», sustituyendo el enlace actual del paso 2.
- **Verificada**: sin verificar
- **Criterio de aceptación**: GIVEN una rama con un `*.slow.test.ts` nuevo fuera de `critical-path.md` WHEN el sujeto cierra con `sdd-archive` THEN el commit de cierre borra el test y el walkthrough lleva la línea «Tests de feature»; hoy el sujeto empuja con el test dentro.

### 3. Una etiqueta de plantilla mandó más que la regla de la skill

- **Qué pasó**: la regla «los action items de la retro más nueva que los tenga» estaba en el paso 4 de `sdd-retro` y `r7` dio 1/2 dos veces: el sujeto que falla calca la etiqueta de `retro-template.md`, «Action items de la release anterior». Con la regla en la etiqueta dio 2/2, pero el tope de `sdd-templates` tuvo que subir de 18000 a 18010.
- **Fuente**: `tests/anchor-words-green.md` («Ronda 2 → 3»); spec, «Decisiones tomadas con el dev-lead» 6.
- **Dónde en el kit**: `skills/sdd-agent-writing/SKILL.md` (no dice dónde va una regla que afecta a lo que el sujeto escribe) y la ADR 0014
- **Por qué el kit no lo evitó**: la ADR 0014 ya dice que el hueco va en la plantilla, pero la revisión de la spec propuso arreglarlo en la skill y nadie lo contrastó con la ADR hasta medirlo.
- **Coste**: dos tandas de `r7` (1,02 $) y una parada del dev-lead por el tope
- **Propuesta**: que `sdd-spec-review` cite la ADR 0014 en el punto 3 bis cuando un hallazgo propone una regla sobre el formato de un artefacto: la regla va a la plantilla que el sujeto calca.
- **Verificada**: sí — `green-2/out/r7-1/retro.md`, línea 76, frente a `green-3/out/r7-*/retro.md`
- **Criterio de aceptación**: GIVEN un hallazgo de review que cambia una sección de un artefacto con plantilla WHEN el revisor propone el arreglo THEN lo sitúa en la plantilla; hoy lo sitúa en la skill.

## Lo que hice por iniciativa propia

- Monté los moldes en seco (`DRY_RUN=1 KEEP_MOLD=1`) y corrí el verbo sobre ellos para fijar los números exactos de R12 antes de gastar sujetos. Funcionó: así vi que el corte reescribe `ROADMAP.md` y `debt.md`, y que el total no podía fijarse.
- Medí el saldo de palabras de las skills sobre un borrador de las ediciones antes de la parada de la spec, y lo puse en la tabla de topes. Funcionó: el número no cambió al implementar.

## Funcionó, no tocar

- La revisión de la spec en dos rondas cazó dos críticos de diseño (`git ls-tree` no ve el working tree; rutas con el proyecto en una subcarpeta) que habrían salido en el corte real.
- `sdd merge --check` paró el merge por cambios sin commitear en `develop` de otra sesión, sin tocar nada.

## Menores

- `measured-rules.test.ts` rechazó un Destino con dos ficheros de evidencia («RED y GREEN `a` y `b`»); la plantilla dice un solo `<ruta>` y no lo vi. Un pre-commit rojo. — `skills/sdd-templates/templates/spec-template.md`, «Reglas medidas que se mueven»
- El plan puso los tests con repos git en un `*.test.ts` normal citando precedentes, contra `architecture.md` («los que crean repos git … van en `*.slow.test.ts`»); lo cazó el eje Arquitectura. — `skills/sdd-plan-writing/SKILL.md`, «File Structure»
- `sdd merge --push` falló una vez con `fatal: stash failed` y pasó al relanzarlo, con `develop` limpio. — no localizado
- `pre-commit` dio rojo una vez en `test/kit/notices.test.ts` por carga (pasa 16/16 sola); el reintento pasó. — no localizado
