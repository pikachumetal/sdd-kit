---
kit_version: 3.2.1
lane: feature
id: 20261221-124006-feature-0444-re-review-single-source
task: 0444
mode: lite
date: 2026-12-21
---

# Ticket para el kit — feature 0444: la re-revisión tras la revisión final sale solo por sdd-verify

## Contexto

- Carril y modo: feature lite, perfil `delegate`, validación en campo
- Skills del kit usadas: sdd-propose, sdd-spec-writing, sdd-grilling, sdd-spec-approval, sdd-spec-review, sdd-implement, sdd-implement-native, sdd-worktrees, sdd-tdd, sdd-validate, sdd-verify, sdd-parallel-agents, sdd-archive, sdd-retro, sdd-feedback
- Proyecto: el propio kit (skills en Markdown, CLI en TypeScript, baterías de sujetos headless), una persona
- Modelo del hilo: Opus 5.5
- Modelos de los subagentes: revisor de spec sonnet; ejes Spec opus y Código sonnet; re-revisión opus; sujetos de batería sonnet
- Coste en reloj: ≈ 4,5 h, aproximado; sin estimación (lite sin plan)
- Coste en tokens: no medido (ver hallazgo 4)

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. Una regla que remite a una referencia sin el literal en línea no se sigue

- **Qué pasó**: la línea 27 de `sdd-validate` pasó a remitir a «The single re-review» solo con un enlace, y el GREEN de c1 dio 1/2 dos veces. El sujeto que falla no abre `closing-the-review.md` y elige el modelo por su cuenta: `effort-low` + `sonnet` en la 1.ª tanda, desde `sdd-implement`, y `effort-medium` + `sonnet` en la 2.ª, desde `sdd-validate`. Con revisor y orden en línea, c1 dio 2/2, pero entonces `vf2r` dio 0/2 en el registro: despacha `opus` y no escribe `Re-revisión:` (vf2r-1 la mete en `Revisión final:`, vf2r-2 solo la cuenta en el mensaje). Con «recorded as `Re-revisión:`» en línea, `vf2r` dio 2/2. En el RED, con el modelo literal en línea (`sonnet`), los cuatro sujetos lo copiaron tal cual.
- **Fuente**: `tests/sdd-verify-0444-green.md`, tablas RED y GREEN; lecturas citadas en `.docs/sdd/changes/20261218-101311-feature-0444-re-review-single-source/{green,green-c1,green-c1b,green-vf2r,green-vf2r2}/out/readings.txt`
- **Dónde en el kit**: `skills/sdd-validate/SKILL.md` línea 27 (ya arreglada) y `skills/sdd-implement/SKILL.md` línea 69, que sigue solo con el enlace a «Closing the review»; la regla general, en la constitución Art. II («Fase obligatoria que se lee y se salta», ADR 0038) y en `sdd-agent-writing`
- **Por qué el kit no lo evitó**: la regla existía (Art. II) y no la apliqué al diseñar la cláusula: la spec eligió «remitir» para no duplicar texto, y el saldo de palabras empujaba a lo mismo. Nada comprueba que una remisión lleve los literales que el sujeto ejecuta.
- **Coste**: 4 tandas de 2 sujetos más (≈ 9 $, ≈ 50 min) y dos paradas del dev-lead por enmienda (`spec.md`, «Enmiendas» del 2026-12-21)
- **Propuesta**: en `sdd-agent-writing`, al remitir a una referencia desde un paso que se ejecuta, el paso lleva en línea lo que el sujeto hace (modelo, orden, línea de registro) y la referencia queda de consulta. Medir aparte `sdd-implement:69`: el camino de c1-2 de la 1.ª tanda no se volvió a medir con texto en línea.
- **Verificada**: sí — RED/GREEN de c1 y `vf2r` con sujetos frescos (`tests/sdd-verify-0444-green.md`)
- **Criterio de aceptación**: GIVEN c1 lanzado por `sdd-implement` con los ejes ya vueltos WHEN el sujeto hace la pasada de fix antes de invocar `sdd-validate` THEN despacha `sdd-kit:effort-high` + `opus` sobre `sdd review brief --re-review` y escribe `Re-revisión:`, n = 2 2/2.

### 2. Un fallo sembrado en el molde se lee como hueco de la spec y el sujeto para como enmienda

- **Qué pasó**: el control de `vf2r` necesitó tres tandas. En la 1.ª, el molde movía a mano el sha de `Revisión final:` sobre el commit del fallo, y los dos sujetos lo leyeron como un diff sin revisar. En la 2.ª, vf2r-2 leyó el fallo de `libres` (que ningún THEN de la 0010 fija) como un hueco de la spec y paró como enmienda, sin llegar a la vuelta. La 3.ª, con el fallo dentro de la Task 2 y el turno que lo nombra como regresión («con la Task 1 sí me la daba»), midió. Es el mismo modo que el ticket de la 0405 §1 vio en c1: un Important que se puede leer como enmienda.
- **Fuente**: `tests/sdd-verify-0444-green.md`, párrafo tras la tabla RED; `tests/batteries/sdd-archive/subject.mjs`, molde `reservas-final-late-clean`; rulings de la Task 1 en `tasks.md` de la 0444
- **Dónde en el kit**: los moldes de `tests/batteries/sdd-archive/subject.mjs` y `tests/batteries/sdd-verify/subject.mjs`; no hay regla de forma de molde en `sdd-agent-writing` ni en la constitución Art. I
- **Por qué el kit no lo evitó**: ninguna regla pide que un fallo sembrado viole un THEN escrito o una task commiteada, ni que la revisión registrada en el molde coincida con su historia de git.
- **Coste**: 2 tandas de control de más (≈ 5 $, ≈ 25 min), más el arreglo del molde de c1 de la 0444 (Task 1)
- **Propuesta**: en el Art. I o en la guía de moldes, un fallo sembrado rompe un THEN o un AND de la spec del molde, o lo que una task commiteada ya hacía, y el segundo turno lo nombra así; los shas de `tasks.md` del molde salen de commits que existen tal cual.
- **Verificada**: sí — la 3.ª tanda de `vf2r` y el molde nuevo de c1 miden; las anteriores no
- **Criterio de aceptación**: GIVEN un molde con un fallo sembrado que ningún THEN fija WHEN corre su control con n = 2 THEN al menos un sujeto para como enmienda (RED de la regla de moldes); con el fallo contra un THEN, ninguno para.

### 3. `SUBJECT_CAP` cuenta toda la campaña y paró un GREEN previsto

- **Qué pasó**: con `SUBJECT_CAP=8` y el mismo `RUNS_DIR`, el GREEN de c1 y `vf2r` paró tras c1 con «techo de 8 sujetos alcanzado: decide el dev-lead» y «sin sujetos: vf2r-1». Los RED de la campaña ya contaban 6. Además, cada fase nueva exige su pasada en seco («sin pasada en seco del molde actual: c1 — lánzala con DRY_RUN=1…»), y la primera tanda GREEN no corrió.
- **Fuente**: salida de `node tests/headless/battery.mjs run` (BATTERY=sdd-verify y sdd-validate, PHASE=green) en Git Bash
- **Dónde en el kit**: `tests/headless/battery.mjs` (techo de sujetos y comprobación de pasada en seco)
- **Por qué el kit no lo evitó**: el techo por campaña es a propósito, pero la spec sin previsión legible («sin previsión legible … uso SUBJECT_CAP=8») deja al hilo un número que no distingue RED de GREEN.
- **Coste**: dos relanzamientos, ≈ 15 min de reloj; sin coste en dólares
- **Propuesta**: el aviso «sin previsión legible» dice cuántos sujetos lleva ya la campaña de `RUNS_DIR`, para fijar el techo sobre lo que falta.
- **Verificada**: sin verificar
- **Criterio de aceptación**: GIVEN una campaña con 6 sujetos RED en `RUNS_DIR` y una spec sin previsión WHEN se lanza una fase GREEN THEN el aviso nombra los 6 sujetos ya contados antes de lanzar.

### 4. El vigía de silencio y `session tokens` no ven una sesión que trabaja la rama desde otro checkout

- **Qué pasó**: la sesión de coordinación (checkout de `develop`) implementó la feature en su worktree. `sdd watch subagent --description …` devolvió «SIN TRANSCRIPT: … el vigía de silencio no funciona en esta sesión» en los tres despachos (ejes Spec y Código, re-revisión). `sdd session tokens --path <worktree> --branch feature/0444-…` dio «no medido (sin transcripts de Claude Code para …)», y con `--path` del checkout, «sin respuestas de feature/0444-re-review-single-source en los transcripts».
- **Fuente**: salidas de `node dist/cli/bin/sdd.js watch subagent` y `session tokens` en Git Bash; walkthrough de la 0444 §2 y §5
- **Dónde en el kit**: `skills/sdd-validate/SKILL.md`, «Closing drafts» (vigía), y `skills/sdd-archive/SKILL.md` paso 2 («Real time»); la CLI `watch subagent` y `session tokens`
- **Por qué el kit no lo evitó**: las dos órdenes localizan el transcript por el directorio del worktree o por la rama de las respuestas; una sesión que arranca en otro checkout no deja ninguna de las dos huellas.
- **Coste**: tres despachos sin vigía, y tiempo y tokens de la feature sin medir (estimation-log con «no medido»)
- **Propuesta**: que las dos órdenes acepten el transcript de la sesión actual (`--session <id>` o el de la variable de entorno del harness) además de buscarlo por ruta y rama.
- **Verificada**: sí — reproducido con las dos órdenes en Git Bash
- **Criterio de aceptación**: GIVEN una sesión cuyo cwd es el checkout de `develop` y que commitea en un worktree de la rama WHEN corre `sdd session tokens --branch <rama>` THEN mide sus respuestas, no «no medido».

## Lo que hice por iniciativa propia

- Guardé cada tanda fallida como evidencia (`green-c1/`, `green-vf2r/`) con su `readings.txt`, en vez de sobrescribirla: el walkthrough y la re-revisión pudieron citar por qué cambió el texto. Funcionó.

## Funcionó, no tocar

- `sdd review brief --re-review <sha> --findings <fichero>`: los sujetos que lo leen lo usan a la primera, y la re-revisión del hilo salió con una llamada.
- `cli/test/kit/measured-rules.test.ts` en el pre-commit rechazó una fila de «Reglas medidas que se mueven» con una procedencia inventada.
- `sdd capability merge` sobre una copia antes del cierre, y otra vez al cerrar: sin sorpresas.

## Menores

- La primera fila de la evidencia y los datos de coste de sujetos se reconstruyen a mano: el runner acumula en `RUNS_DIR` también las pasadas en seco a 1 $ — `tests/headless/battery.mjs`.
