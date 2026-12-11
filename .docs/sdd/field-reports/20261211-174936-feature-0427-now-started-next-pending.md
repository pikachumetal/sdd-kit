---
kit_version: 3.1.0
lane: feature
id: 20261211-174936-feature-0427-now-started-next-pending
task: 0427
mode: full
date: 2026-12-11
---

# Ticket para el kit — feature 0427: Now solo lleva lo arrancado y Next solo lo pendiente

## Contexto

- Carril y modo: feature full; perfil `delegate` hasta la Task 1 y `unattended` después («sigue unattended»); validación en campo; ejecución Native
- Skills del kit usadas: sdd-propose, sdd-spec-writing, sdd-grilling, sdd-spec-approval, sdd-spec-review, sdd-parallel-agents, sdd-plan-writing, sdd-implement, sdd-implement-native, sdd-worktrees, sdd-tdd, sdd-agent-writing, sdd-validate (sesión de revisión con `sdd review session`), sdd-archive, sdd-retro, sdd-feedback
- Proyecto: el propio kit (CLI en TypeScript, skills en Markdown, baterías headless), una persona
- Modelo del hilo: Opus 5.5
- Modelos de los subagentes: opus (revisor de dominio de la spec, ejes Spec y Arquitectura, re-revisión), sonnet (revisor técnico y segunda ronda de la spec, eje Código, revisor de la enmienda, sujetos)
- Coste en reloj: 2,75 h de esfuerzo frente a 3,5 h estimadas (−21 %)
- Coste en tokens: hilo 118.104.950; subagentes 14.092.434 en 8 despachos; sesión 44,70 $ y sujetos 6,51 $ (walkthrough §2)

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. Tres capacidades con `⏳` en Now pasaron la pasada de coherencia y dos rondas de revisión de spec

- **Qué pasó**: la regla nueva («`⏳` solo en Next») invalidaba escenarios vivos de `spike` (las filas del cierre de un spike «en Now»), `migration-v3` (la 0021 y la 0022 «en Now»; la release por prefijo con la 0041 `⏳` en Now; la deuda sin `sort`) y `release-flow` (la 0015 `⏳` en Now). La pasada de coherencia buscó los `MODIFIED` en `roadmap`, `planning` y `feature-ids`, y los tres revisores de spec (dos rondas) no los vieron. Los cazó el eje Spec de la revisión final; hizo falta una enmienda «sin aprobar», un revisor de la enmienda y una segunda tanda de `MODIFIED` por sus hallazgos.
- **Fuente**: `review.md` de la feature (rondas 1 y 2, sin esos tres); `tasks.md` §Rulings y el informe de la sesión de revisión (`.temp/sdd/watch/20261211-170232-71572.log`: «la capacidad `spike` con un `MODIFIED`…», «`migration-v3.md:199` … deja la 0041 `⏳` en Now»); `spec.md` §Enmiendas.
- **Dónde en el kit**: `skills/sdd-spec-approval/SKILL.md` paso 1, «Each `MODIFIED`» (busca la implementación del requisito que cambia, no los escenarios de otras capacidades que dan por buena la regla vieja).
- **Por qué el kit no lo evitó**: la pasada pide buscar «where what changes is implemented», en el código y las skills; una regla de forma (dónde puede ir un estado) vive también como dato en los GIVEN/THEN de otras capacidades, y nada pide un `git grep` del literal viejo en `capabilities/`. «The old literal of a `MODIFIED`» de `sdd-archive/references/records.md` lo hace, pero en el cierre y dentro del mismo fichero.
- **Coste**: la enmienda y su revisor sonnet (434.252 tokens), parte de la sesión de revisión (12,50 $ en total, `review-session.log`) y una parada evitada solo por `unattended`.
- **Propuesta**: en la pasada de coherencia, por cada literal retirado o cambiado (los de «Lo que se retira»), `sdd spec retired` busca también en `.docs/sdd/capabilities/` y lista cada requisito que lo usa en un GIVEN/THEN, para que cada uno lleve su `MODIFIED` o su motivo. Mover la frase de «Each `MODIFIED`» a ese paso, sin alargar la skill.
- **Verificada**: sin verificar.
- **Criterio de aceptación**: GIVEN una spec cuya fila de «Lo que se retira» es «`⏳` admitida en Now» y `capabilities/release-flow.md` con un GIVEN «la 0015 ⏳» en Now WHEN corre `sdd spec retired` THEN lista `release-flow.md:<línea>` como acierto sin destino.

### 2. El cierre se saltó «Camino crítico» y la CI de la rama salió roja

- **Qué pasó**: el commit de cierre se hizo sin el paso «Camino crítico» del paso 2 de `sdd-archive`; tras el push, la CI de la rama falló en `kit:critical-path` con 18 líneas `fuera: ids/claim-start.slow.test.ts › …`. Hubo que borrar el fichero de tests de feature, otro commit y otra pasada de CI.
- **Fuente**: `gh run view 48839117041 --log-failed` → `× Task kit:critical-path failed to run.`; `moon run kit:critical-path` en Git Bash → `fuera: ids/claim-start.slow.test.ts › sdd id claim marca la fila al arrancar › marks and publishes the row` (y 17 más); commit b0573cb05.
- **Dónde en el kit**: `skills/sdd-archive/SKILL.md` paso 2, viñeta «Camino crítico», y `skills/sdd-archive/references/closing-suite.md` «With «Camino crítico»»; `skills/sdd-spec-writing` no pidió filas propuestas para un test nuevo de integración en «Dónde se prueba».
- **Por qué el kit no lo evitó**: la regla existía y no la apliqué: la viñeta está entre «Real time» y el resto del paso 2, sin orden ni comando que falle si se salta, y el pre-commit del commit de cierre no corre `kit:critical-path` (sí lo corre la CI).
- **Coste**: una pasada de CI roja (~7 min de espera), un commit más tras el de cierre y el borrado de 18 tests que la spec no decidió.
- **Propuesta**: que el commit de cierre lo pare el propio check: `kit:critical-path` en el pre-commit cuando el commit toca `walkthrough.md` de una carpeta de `changes/`, o que `sdd merge --check` corra el check y diga `fuera:` antes de escribir nada.
- **Verificada**: sí — reproducido con `moon run kit:critical-path` en Git Bash sobre d3f512062 → `fuera: …`, exit 1.
- **Criterio de aceptación**: GIVEN una rama con un test de integración nuevo que `critical-path.md` no lista WHEN se hace el commit de cierre THEN el commit se bloquea nombrando el `fuera:` y el paso de `closing-suite.md`.

### 3. Los moldes de `wn3` y `sp1` no miden lo que dicen

- **Qué pasó**: (a) `wn3` dice «sin ninguna pieza empezada», pero el `CHANGELOG.md` del molde `salas-3-nofamily` trae en la 1.4.0 «Ocupación por sala en el listado», la pieza 0011 de la propuesta 0010: un sujeto da la 0012 primero, con el texto nuevo y con el viejo (1/2 en los dos). (b) `sp1`: 3 de 4 sujetos del GREEN paran en `final-review-check.md` por un commit del molde fuera del rango revisado y no llegan a escribir las filas que mide `SP2`; el sujeto del RED pasó ese punto.
- **Fuente**: `tests/sdd-roadmap-0427-green.md` (contraste `PHASE=contrast`); `.temp/r27/green/wn3-1.jsonl` → `[1.4.0] - 2026-09-01\r\n\r\n### Added\r\n\r\n- Ocupación por sala en el listado.`; `tests/sdd-archive-0427-green.md` (sujetos parados en `983e818`, `3b878f6`, `8816fdd`).
- **Dónde en el kit**: `tests/batteries/sdd-roadmap/subject.mjs` (`layer3`, el `CHANGELOG.md` base) y `tests/batteries/sdd-archive/subject.mjs` (molde `reservas-spike-rows`).
- **Por qué el kit no lo evitó**: nada contrasta el molde con la frase de su escenario ni comprueba que el molde llegue al paso que mide.
- **Coste**: relanzamiento de `sp1` (0,84 $) y contraste de `wn3` (0,26 $); `WN3` y `SP2` cerrados por debajo del umbral con un ruling.
- **Propuesta**: (a) quitar «Ocupación por sala» del `CHANGELOG.md` de `layer3` o cambiar el escenario a «con la 0011 entregada»; (b) que el molde de `sp1` deje `Re-revisión:` en `tasks.md` hasta su último commit.
- **Verificada**: sin verificar.
- **Criterio de aceptación**: GIVEN el molde arreglado WHEN se lanza `wn3` a n = 2 con el kit de `develop` THEN 2/2 dan la 0020; y `sp1` a n = 2 escribe las filas en 2/2.

## Lo que hice por iniciativa propia

- Ante un GREEN por debajo del umbral (`wn3` 1/2), contrasté el mismo escenario con el kit del RED antes de tocar el texto: dio el mismo 1/2 y evitó un REFACTOR sobre un defecto del molde.
- Para que `sdd merge --sync` no parara por un `.prototools` del dev-lead sin commitear, guardé su versión en el scratchpad, dejé el de `HEAD` durante el merge y la restauré después, sin descartar ni commitear nada suyo.

## Funcionó, no tocar

- La sesión de revisión (`sdd review session`) cazó dos Important reales —el arranque dejaba Now desordenada con una persona sin `🔄`, y `claim` sin `develop` local salía con 1— y los arregló RED→GREEN con su re-revisión.
- `sdd id claim` + `roadmap publish` + `markStarted`: el criterio de hecho («arrancar una fila de Next la deja `🔄` en Now de develop») salió con ejecución real a la primera en el guion.
- `sdd task done` paró la Task 1 por el saldo de palabras de `sdd-templates` (+8) antes de registrarla.

## Menores

- La tabla «Reglas medidas que se mueven» llevó dos rutas en el destino y `measured-rules.test.ts` paró el commit de apertura: la forma exige una sola ruta final — `skills/sdd-templates/templates/spec-template.md`, bloque de «Reglas medidas que se mueven».
- `COST_CAP` cuenta también las pasadas en seco (`DRY_RUN=1`) y cortó el seco de `id4`, `v1` y `v5` — `tests/headless/battery.mjs`.
