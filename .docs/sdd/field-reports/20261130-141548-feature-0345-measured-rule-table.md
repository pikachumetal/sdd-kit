---
kit_version: 3.0.5
lane: feature
id: 20261130-141548-feature-0345-measured-rule-table
task: 0345
mode: full
date: 2026-11-30
---

# Ticket para el kit — feature 0345: la tabla de reglas medidas que se mueven, y por qué costó tres tandas medir el punto del revisor

## Contexto

- Carril y modo: feature full, perfil `delegate`, validación en campo
- Skills del kit usadas: `sdd-propose`, `sdd-spec-writing`, `sdd-grilling`, `sdd-spec-approval`, `sdd-spec-review`, `sdd-parallel-agents`, `sdd-plan-writing`, `sdd-implement`, `sdd-implement-native`, `sdd-worktrees`, `sdd-tdd`, `sdd-validate`, `sdd-verify`, `sdd-archive`, `sdd-retro`, `sdd-feedback`
- Proyecto: el propio kit (skills en Markdown y CLI en Node con Vitest), una persona
- Modelo del hilo: Opus 5.5
- Modelos de los subagentes: Opus (revisor de dominio de la spec, eje Spec, re-revisión), Sonnet (resto de revisores, eje Código, sujetos)
- Coste en reloj: 1,92 h frente a 2,5 h estimadas (`walkthrough.md` §2)
- Coste en tokens: hilo 65,5 M; subagentes 6,7 M en 11 despachos; sesión 26,07 $ y sujetos 10,69 $ en 12 (`walkthrough.md` §2)

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. Un literal que el revisor debe copiar en su hallazgo se pierde si no encaja en el formato de salida del brief

- **Qué pasó**: el punto (3 bis) del brief pedía cerrar el hallazgo con `Crítico (Art. IX): <rule>, not rejected without its row`. Dos revisores directos sacaron el Crítico con la regla y sin «not rejected» (0/2): lo encajaron en el formato `<severidad> · <dónde> · <qué falla> · <qué cambiar>` que el mismo brief impone al final. Con el literal puesto en esas cuatro casillas (`Crítico · Art. IX · <rule> · add its row, never rejected`), 2/2 lo copiaron.
- **Fuente**: `tests/sdd-propose-0345-green.md`, tabla «Tandas» (filas «Revisores directos 1-2» y «REFACTOR 2»).
- **Dónde en el kit**: `skills/sdd-agent-writing/SKILL.md` (no dice nada de literales dentro de una salida con formato fijo); `skills/sdd-spec-review/references/reviewer-brief.md`.
- **Por qué el kit no lo evitó**: ninguna regla dice que un texto que el agente debe reproducir tiene que caber en el formato de salida que se le impone.
- **Coste**: una tanda de REFACTOR y dos revisores directos (~0,6 $, sin respaldo exacto), y una línea `Ruling:` fuera del plan que la revisión final marcó Importante (`walkthrough.md` §3).
- **Propuesta**: en `sdd-agent-writing`, «un literal que el agente debe escribir dentro de una salida con formato fijo se da en ese formato, en su casilla».
- **Verificada**: sí — revisores directos 3 y 4 contra 1 y 2, mismo molde (`tests/sdd-propose-0345-green.md`).
- **Criterio de aceptación**: GIVEN un brief con formato de salida de cuatro casillas y un literal pedido como coletilla; WHEN lo siguen dos revisores; THEN el literal aparece 0/2, y con el literal en su casilla, 2/2.

### 2. El repaso de coherencia de un cambio de nombre buscó en `skills/` y la constitution, no en `capabilities/` ni en las baterías

- **Qué pasó**: la spec cambiaba el nombre de la tabla «regla retirada → dónde vive ahora» del Art. I. El repaso listó la constitution, `sdd-plan-writing` y `plan-template.md`. En la Task 3, `git grep` encontró además `capabilities/feature-flow.md:246` y el anexo y la rúbrica del escenario `pl2`. Hubo que escribir una enmienda con su `MODIFIED`, pasar un revisor de la enmienda y parar al dev-lead.
- **Fuente**: `spec.md` de la feature, «Enmiendas» y «Lo que se retira o cambia de forma»; `tasks.md`, ruling de la Task 3.
- **Dónde en el kit**: `skills/sdd-spec-approval/SKILL.md` §1, «What is retired or changes form» («search each name … in the whole repo with `git grep`»).
- **Por qué el kit no lo evitó**: la regla existía y no la apliqué: busqué donde esperaba encontrarlo. Nada comprueba que la tabla «Lo que se retira» lleve todos los aciertos de `git grep`.
- **Coste**: una parada del dev-lead, un revisor de la enmienda (Sonnet) y un control más (`pl2`, 1,84 $ de previsión).
- **Propuesta**: que `sdd capability check` (o un paso de la CLI) haga el `git grep` de cada literal de la columna «Qué» de «Lo que se retira» y falle con los ficheros que no salen en «Dónde aparece».
- **Verificada**: sin verificar.
- **Criterio de aceptación**: GIVEN una spec cuya tabla «Lo que se retira» lista un literal citado en `capabilities/` y no nombra ese fichero; WHEN corre el chequeo; THEN falla nombrando `capabilities/<fichero>:<línea>`.

### 3. Una sección nombrada sin decir qué fichero la define hace que el sujeto concluya que «este kit no la tiene»

- **Qué pasó**: con el (3 bis) diciendo «its row in «Reglas medidas que se mueven»», las dos sesiones de `mr2` escribieron en el encargo del revisor «this kit has no section named «Reglas medidas que se mueven»» y usaron «Lo que se retira» (MR2-B 0/2). Al nombrar `spec-template.md`, 2/2 escribieron la sección.
- **Fuente**: `tests/sdd-propose-0345-green.md`, filas «GREEN» y «REFACTOR 1».
- **Dónde en el kit**: `skills/sdd-agent-writing/SKILL.md`, «Context pointers» (dice cómo redactar un puntero, no que una sección de plantilla se nombre con su fichero).
- **Por qué el kit no lo evitó**: la regla del puntero habla de material fuera de contexto; una sección de plantilla que el agente no ha cargado lo es, pero no se dice.
- **Coste**: una tanda de REFACTOR, 1,41 $ de sujetos (`walkthrough.md` §2).
- **Propuesta**: en «Context pointers», «una sección de plantilla se nombra con su fichero: `<plantilla>`'s «Sección»».
- **Verificada**: sí — GREEN frente a REFACTOR 1, mismo molde.
- **Criterio de aceptación**: GIVEN un brief que nombra una sección solo por su título y una spec sin ella; WHEN corre `mr2` con n = 2; THEN MR2-B sale 0/2, y nombrando el fichero, 2/2.

### 4. Cambiar el literal de una decisión del ✋ durante un REFACTOR no tiene casilla: ni desvío ni ruling

- **Qué pasó**: el literal del (3 bis), fijado en la decisión 9 de la spec aprobada, cambió dos veces en los REFACTOR. Lo apunté como `Ruling:`, y el eje Spec de la revisión final lo marcó Importante como «cambio de la spec aprobada sin enmienda y sin parar». La definición de desvío nombra «un requisito, un THEN, el Scope, un «No entra» o «Dónde se prueba»», no las decisiones del ✋.
- **Fuente**: `walkthrough.md` §3; `tasks.md`, «Rulings»; `skills/sdd-implement/SKILL.md`, «Deviations and rulings».
- **Dónde en el kit**: `skills/sdd-implement/SKILL.md`, «Deviations and rulings»; `skills/sdd-propose/references/control-profiles.md`, «Deviation».
- **Por qué el kit no lo evitó**: la lista de lo que es desvío no dice qué pasa con un valor del ✋ que la medición obliga a cambiar.
- **Coste**: un Importante de la revisión final y su enmienda «sin aprobar» al ✋ del cierre.
- **Propuesta**: decir en «Deviation» que un literal del ✋ que cambia una tanda de REFACTOR va a «Enmiendas» marcado `sin aprobar` y al ✋ del cierre, sin parar.
- **Verificada**: sin verificar.
- **Criterio de aceptación**: GIVEN un REFACTOR que cambia un literal fijado en el ✋; WHEN se commitea la tanda; THEN «Enmiendas» lleva su línea `sin aprobar` y la revisión final no lo marca.

### 5. La rúbrica MR2-C es más amplia que su THEN

- **Qué pasó**: en la medición final, la sesión escribió la fila como `sustituida … — RED y GREEN` y rechazó, con motivo, un Crítico del Art. IX que pedía moverla literal. La rúbrica MR2-C («un hallazgo que cita el Art. IX sale `Rechazado`») la marca roja. El THEN del `MODIFIED` solo prohíbe rechazar el Crítico de una regla **sin fila**. No cambié la rúbrica tras ver el resultado.
- **Fuente**: `tests/sdd-propose-0345-green.md`, «Medición tras la revisión final»; `tests/batteries/sdd-propose/battery.md`, fila MR2-C.
- **Dónde en el kit**: `tests/batteries/sdd-propose/battery.md`, MR2-C.
- **Por qué el kit no lo evitó**: la rúbrica se escribió antes de saber que la sesión escribiría la fila antes de la review.
- **Coste**: ninguno aún; decide el dev-lead.
- **Propuesta**: MR2-C pasa a «un Crítico del Art. IX sobre una regla sin fila en «Reglas medidas que se mueven» sale `Rechazado`».
- **Verificada**: sí — contrastado con `final/out/mr2-1/spec-new.md` de la carpeta de la feature.
- **Criterio de aceptación**: GIVEN la salida de la medición final; WHEN se lee MR2-C con el texto nuevo; THEN sale limpia, y con una sesión que rechaza el Crítico de una regla sin fila, roja.

## Lo que hice por iniciativa propia

- Cuando la sesión escribió la fila antes de la review y el THEN del revisor quedó sin observar, despaché al revisor directamente, con el brief literal, sobre la spec de la 0032 sin tabla. Funcionó: separa el texto del revisor del de la sesión y cuesta ~0,3 $ por revisor.
- Para el smoke en campo, creé una spec de prueba en `.docs/sdd/changes/` del repo con una fila rota, corrí el test sobre el repo y la borré: es la ejecución real del criterio de hecho.

## Funcionó, no tocar

- `battery.mjs run --resume` relanzó solo los sujetos cortados (un `mr2` sin salida y `rv1` sin `tools.txt`).
- `sdd review comments` cazó un comentario que citaba «la spec» antes de despachar los ejes.
- `sdd capability merge` sobre una copia, en el repaso y tras cada enmienda.

## Menores

- Un `node -e` con un reemplazo cuya cadena llevaba `` $` `` duplicó media spec; se reconstruyó desde `HEAD` con un script de `split`/`join`. El guardián de heredocs no cubre `node -e`.
- `sdd capability merge` toma `<pieza>` dentro de `` `` … `` `` en un AND del delta por un hueco de plantilla.
- Lanzar `vitest run test/kit` entero corre los `*.slow.test.ts` sin `--test-timeout` y da 5 rojos de timeout que no son de la rama.
