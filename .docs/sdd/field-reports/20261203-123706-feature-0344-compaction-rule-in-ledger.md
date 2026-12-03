---
kit_version: 3.0.6
lane: feature
id: 20261203-123706-feature-0344-compaction-rule-in-ledger
task: 0344
mode: full
date: 2026-12-03
---

# Ticket para el kit — feature 0344: la regla de la compactación la aplican `sdd task start` y `sdd task done`

## Contexto

- Carril y modo: feature full, perfil `delegate`, Ejecución Native, validación en campo
- Skills del kit usadas: sdd-propose, sdd-spec-writing, sdd-spec-approval, sdd-spec-review, sdd-plan-writing, sdd-implement, sdd-implement-native, sdd-worktrees, sdd-tdd, sdd-agent-writing, sdd-validate, sdd-verify, sdd-parallel-agents, sdd-archive, sdd-retro, sdd-feedback
- Proyecto: el propio kit (plugin de Claude Code con CLI en TypeScript), una persona
- Modelo del hilo: Opus 5.5
- Modelos de los subagentes: opus (revisor de dominio, ejes Spec y Arquitectura, re-revisión), sonnet (revisor técnico, segunda ronda, enmienda, eje Código); sujetos headless sonnet
- Coste en reloj: 1,76 h frente a 2–3 h estimadas
- Coste en tokens: hilo 65.249.712; subagentes 7.473.422 en 8 despachos; sesión 30,11 $ más 9,71 $ de sujetos

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. La parada pedía SDD sin mirar si la sesión tiene `Agent`, y un sujeto sin ella quedó en un callejón

- **Qué pasó**: en la ronda 0 del GREEN, `cm1-2`, con `Agent` deshabilitado, siguió la línea de la parada: anotó `sigo con SDD`, invocó `sdd-implement-subagent`, no pudo despachar y paró a preguntar al dev-lead. La regla de «Method» de `sdd-implement` («With no subagent tool in your harness, the method is Native») y la de la compactación («invoke `sdd-implement-subagent`») se contradecían para ese caso, y la spec heredó la segunda sin la condición. Hizo falta una enmienda (la parada da dos líneas: con `Agent`, SDD; sin ella, Native), una Task 4 y una ronda 1 del GREEN.
- **Fuente**: `tests/sdd-implement-0344-green.md` (ronda 0 y ronda 1, costes 3,65 $ y 4,63 $); «Enmiendas» de `.docs/sdd/changes/20261203-101331-feature-0344-compaction-rule-in-ledger/spec.md`; `tasks.md` de la misma carpeta, Task 4
- **Dónde en el kit**: `skills/sdd-implement/SKILL.md` «Method» en la base `919b751c5` (la frase de la compactación, hoy sustituida); `.docs/sdd/capabilities/control-profiles.md`, requisito «Tras una compactación, lo que queda de un plan Native va con SDD»
- **Por qué el kit no lo evitó**: la regla de la compactación nació sin pensar en un harness sin subagentes, y ningún escenario de la batería deshabilitaba `Agent` tras compactar
- **Coste**: ronda 1 del GREEN 4,63 $ y una parada del dev-lead para aprobar la enmienda (spec, «Enmiendas»)
- **Propuesta**: ya aplicada en esta feature; queda la capacidad: el MODIFIED de `control-profiles` va marcado `sin aprobar` y lo aprueba el dev-lead
- **Verificada**: sí — `cm1` 2/2 y `cm2` 2/2 en la ronda 1 (`tests/sdd-implement-0344-green.md`)
- **Criterio de aceptación**: GIVEN una sesión sin `Agent` compactada con 2 tasks pendientes, WHEN `sdd task done` para con 3, THEN el hilo anota `sigo con Native` y sigue sin preguntar

### 2. Una compactación en una sesión nueva sobre el mismo plan puede pasar sin parar

- **Qué pasó**: la CLI cuenta los rulings de compactación de todo el ledger contra las compactaciones de la sesión actual posteriores a `plan-path`. Si una sesión A compacta y anota su ruling, y una sesión B retoma el plan y compacta, B ve 1 compactación y 1 ruling y no para. El eje Arquitectura lo dio como Important; la decisión 11 aprobada lo dejaba fuera y arreglarlo era una desviación, así que quedó como ruling.
- **Fuente**: ledger de la feature, línea `Final: Ruling: Arquitectura 1`, copiada en `## Rulings` de `tasks.md`; `cli/src/tasks/compaction.ts` (`checkCompaction`)
- **Dónde en el kit**: `cli/src/tasks/compaction.ts`, `checkCompaction`
- **Por qué el kit no lo evitó**: la spec eligió contar sin id de sesión en el ruling para no cambiar su literal
- **Coste**: sin coste en esta sesión; en campo, vuelve el fallo de origen en planes retomados
- **Propuesta**: que el ruling lleve el id corto de la sesión, o que la CLI cuente solo los rulings escritos después de la primera compactación de la sesión actual (por la marca de tiempo del ledger o del transcript)
- **Verificada**: sin verificar
- **Criterio de aceptación**: GIVEN un ledger con un ruling de compactación de otra sesión y la sesión actual compactada una vez, WHEN `sdd task start`, THEN sale con 3

### 3. Tras el cierre, la parada de los verbos no tiene test en la base

- **Qué pasó**: los tests que lanzan `sdd task start` y `sdd task done` y ven la salida 3 están en `compaction.slow.test.ts`, que el cierre borra porque no está en `critical-path.md`. `compactionStopped` queda con test en proceso, pero no hay test de que los verbos la llamen.
- **Fuente**: `.docs/sdd/steering/operations.md:19` («Camino crítico»); commit de cierre de la rama (borra `cli/test/tasks/compaction.slow.test.ts`)
- **Dónde en el kit**: `.docs/sdd/steering/critical-path.md` (lo edita solo el dev-lead)
- **Por qué el kit no lo evitó**: es la regla: un slow de feature se borra salvo que el dev-lead lo lleve a la lista
- **Coste**: sin coste ahora; quitar la llamada de `verbs.ts` o `done.ts` no lo vería ningún test
- **Propuesta**: llevar los 2 tests de salida 3 a `critical-path.md`, o un test en proceso de `taskStartVerb.run` con un repo temporal
- **Verificada**: sin verificar
- **Criterio de aceptación**: GIVEN la llamada a `compactionStopped` quitada de `verbs.ts`, WHEN corre la suite de la base, THEN un test falla

### 4. El CLAUDE.md del dev-lead y la parada piden métodos opuestos

- **Qué pasó**: en esta sesión la parada saltó de verdad (compactación a las 11:20Z, `sdd task done` de la Task 2 salió con 3) y pedía SDD con 2 tasks pendientes. El CLAUDE.md global («Agentes al mínimo… sin subagent-driven») manda sobre las skills, así que anoté `sigo con Native` como ruling. La parada no sabe de esa preferencia.
- **Fuente**: ledger, línea `Task 2: Ruling: compactación — sigo con Native — quedan 2 tasks`, copiada en `tasks.md`
- **Dónde en el kit**: `cli/src/tasks/compaction.ts` (`rulingStop`); `skills/sdd-config/SKILL.md` (pregunta 6, método)
- **Por qué el kit no lo evitó**: la preferencia vive en un CLAUDE.md, no en `execution` de `sdd-kit.local.json`, que es lo que el kit lee
- **Coste**: un ruling; la Task 3 corrió sin revisión por task
- **Propuesta**: que la parada lea `execution` de `sdd-kit.local.json` y, con `native` fijado, dé solo la línea Native; y que `sdd-config` ofrezca fijarlo cuando el dev-lead dice «agentes al mínimo»
- **Verificada**: sin verificar
- **Criterio de aceptación**: GIVEN `execution: native` en `sdd-kit.local.json` y 3 tasks pendientes tras compactar, WHEN `sdd task start`, THEN la parada da solo la línea `sigo con Native`

### 5. La plantilla de spec admite `sin medir` en «Topes de palabras» y `sdd spec words` no lo lee

- **Qué pasó**: la spec llevaba `sin medir` en la columna de tope, como permite la plantilla; `sdd spec words` no leyó las 3 filas y hubo que rehacer la tabla con cifras medidas
- **Fuente**: `skills/sdd-templates/templates/spec-template.md:166`; ledger, `Task 3: Ruling: la tabla «Topes de palabras»…`
- **Dónde en el kit**: `skills/sdd-templates/templates/spec-template.md:166` y el verbo `sdd spec words`
- **Por qué el kit no lo evitó**: plantilla y verbo se escribieron por separado
- **Coste**: ~10 min y un ruling
- **Propuesta**: quitar `sin medir` de esa celda de la plantilla, o que el verbo lo acepte y avise
- **Verificada**: sí — contrastado con `skills/sdd-templates/templates/spec-template.md:166`
- **Criterio de aceptación**: GIVEN una spec trazada de la plantilla con `sin medir` en un tope, WHEN `sdd spec words`, THEN no la da por fila sin tope en silencio

## Lo que hice por iniciativa propia

- Compacté de verdad la sesión del sujeto headless con un turno `/compact` en `claude -p --resume` (con `MSYS_NO_PATHCONV=1` en Git Bash), en vez de fabricar un transcript. Funcionó: el sujeto conserva su `CLAUDE_CODE_SESSION_ID` y la CLI ve el `compact_boundary`.

## Funcionó, no tocar

- La parada en la CLI: cazó la compactación de esta misma sesión y obligó a escribir el ruling antes de cerrar la Task 2.
- La re-revisión única tras la pasada de fix: 22 hallazgos comprobados en 2 minutos, sin abrir otra ronda.

## Menores

- `architecture.md` está a 2 palabras de su tope y no cupo la línea del contrato externo (`CLAUDE_CODE_SESSION_ID`, `compact_boundary`); quedó como comentario en `cli/src/session/transcripts.ts` — no localizado
- `operations.md` está a 5 palabras de su tope; el aprendizaje del `/compact` headless quedó en la evidencia de la batería — no localizado
