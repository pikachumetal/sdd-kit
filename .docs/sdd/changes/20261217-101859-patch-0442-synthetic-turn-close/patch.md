---
id: 20261217-101859-patch-0442-synthetic-turn-close
task: 0442
title: Patch — una entrada sintética del harness no reabre un turno ya cerrado
type: patch
solution: causa raíz
status: done
created: 2026-12-17
branch: patch/0442-synthetic-turn-close
commit: ee3337c6f
---

# Patch 0442 — una entrada sintética del harness no reabre un turno ya cerrado

Validación: dev-lead — en campo (`validation.mode: field`): el uso real de `sdd session tokens` en los cierres de los proyectos, a través de los tickets de `sdd-feedback`.

## Capacidades

- Modificadas: `estimation` — «La sesión mide el esfuerzo real sin las esperas al dev-lead»: una entrada sintética del harness no cierra de nuevo un turno ya cerrado

## 1. Síntoma

Ticket de la feature 0440 §1 y fila 0442: `sdd session tokens --path <worktree de la 0440> --branch feature/0440-time-audit` da «Esfuerzo real: 14,12 h — reloj de la sesión 14,84 h desde 2026-12-16T18:58Z, sin 43 min de espera al dev-lead (2 esperas)», con los commits entre 08:13Z y 09:38Z. Remedido el 2026-12-17 a las 10:18Z, con el transcript ya más largo: «Esfuerzo real: 14,21 h — reloj de la sesión 14,93 h desde 2026-12-16T18:58Z, sin 43 min de espera al dev-lead (2 esperas)» y «Esperas y huecos: 07:26Z 35 min; 08:03Z 8 min». La hipótesis del ticket (el contexto de un hook `UserPromptSubmit`) no es la causa: lo es la entrada sintética.

## 2. Causa raíz

En el transcript de la 0440 (`4c19be14-7255-4fb5-b4f7-55237bf59f89.jsonl`), el agente cierra el turno con `end_turn` a las 2026-12-16T19:02:28Z (línea 263). La siguiente entrada de agente o usuario con contenido es la del harness al volver: `type: assistant`, `message.model: "<synthetic>"`, texto «No response requested.», `stop_reason: stop_sequence`, a las 2026-12-17T07:26:42Z (línea 274). El dev-lead escribe «1» a las 08:01:27Z (línea 275).

`readAgentEntry` (`cli/src/session/clock.ts:101`) hace `state.turnClosedAt = closesTurn(entry) ? time : null` con toda entrada de asistente, y `closesTurn` acepta `stop_sequence`: la sintética sustituye el cierre de las 19:02 por el de las 07:26. Al llegar el «1», `readUserEntry` abre la espera desde 07:26 (35 min), y el hueco de 19:02 a 07:26 queda sin clasificar: no es espera, porque su cierre se perdió, ni inactividad, porque `addIdle` solo cuenta con el turno abierto. Cuenta como trabajo.

`usage.ts:45` ya excluye las respuestas `<synthetic>` de los tokens; `clock.ts` no las distingue.

Las 19 entradas `<synthetic>` de los transcripts de esta máquina (2026-12-17) tienen tres formas:

- turno cerrado y sintética horas después (la 0440): el fallo;
- turno abierto, cortado tras un `tool_result`, y sintética al volver (`statusline`, 22:25Z → 10:27Z): `addIdle` ya cuenta el hueco como inactividad, y la sintética cierra el turno; lo exige el requisito «La sesión descuenta los huecos sin actividad», cuya espera de 2 min sale del «No response requested.»;
- límite semanal o `refusal`, al final del transcript y en el mismo minuto que la entrada anterior.

Solo la primera está mal, y es la única en que ya había un cierre de turno.

## 3. Fix

- **Fichero(s)**: `cli/src/session/clock.ts`, `cli/test/session/clock.test.ts`
- **Cambio**: con el turno ya cerrado, una entrada de asistente con `message.model` `<synthetic>` no toca `turnClosedAt`: la espera sigue abierta desde el cierre real.
- **Decisiones**:
  - la sintética solo se ignora con el turno ya cerrado, no siempre, como proponía el brief: con el turno abierto su cierre es el que usa el requisito de los huecos sin actividad, y quitarlo cambiaría su THEN — sin el dev-lead (no cambia lo que ve el usuario fuera del THEN del brief)

## 4. Verificación

- Fila propuesta: ninguna: el test del fix es de `cli:test` (unitario), fuera del alcance de `kit:critical-path`, que cubre `cli:test-slow`
- Tests de feature: `moon run kit:critical-path -- --extras --run` → sin tests de feature · borrados: ninguno

RED: `npx vitest run test/session/clock.test.ts -t "sintética"` desde `cli/` antes del fix → 1 failed: «Received: "- Esfuerzo real: 12,50 h — reloj de la sesión 13,00 h desde 2026-10-21T19:00Z, sin 30 min de espera al dev-lead (1 espera)"». Copia del RED fuera del repo, en el scratchpad de la sesión.

| # | Caso | Resultado |
| --- | --- | --- |
| 1 | GIVEN un turno cerrado (`end_turn`) a las 19:00, una entrada `<synthetic>` a las 07:00 del día siguiente y el usuario a las 07:30: `npx vitest run test/session/` | ✅ 6 ficheros, 120/120; la espera va de 19:00 a 07:30 (750 min) y el esfuerzo real es 0,50 h |
| 2 | `node cli/bin/sdd.js session tokens --path D:/code/.worktrees/sdd-kit/feature-0440-time-audit --branch feature/0440-time-audit`, sin `--artifact` | ✅ «Esfuerzo real: 1,80 h — reloj de la sesión 14,93 h desde 2026-12-16T18:58Z, sin 787 min de espera al dev-lead (2 esperas)» · «Esperas y huecos: 19:02Z 779 min; 08:03Z 8 min»; antes, 14,21 h y la espera desde las 07:26Z |
| 3 | `moon run cli:typecheck` | ✅ |
| 4 | mutación: el guard sin `state.turnClosedAt !== null` (la sintética se ignora siempre) | ✅ falla «la noche tras una interrupción no cuenta, y la línea lo dice»; restaurado, 120/120 |

Gate: `moon run kit:test-headless cli:typecheck cli:test --affected --base develop` → kit:test-headless: corrió 948/948 · cli:typecheck: corrió · cli:test: corrió 3061/3076 (15 skipped). Total: 260 s.

Validación en campo: 2026-12-17 · `clock.test.ts` con la sintética tras un turno cerrado: espera de 750 min, esfuerzo real 0,50 h (suite) · `sdd session tokens` sobre la 0440: 1,80 h, espera desde las 19:02Z (ejecución real) · mutación del guard detectada · gate 948/948 y 3061/3076. No probado: los transcripts de document-manager que cita la fila; lo prueba su próximo cierre, vía `sdd-feedback`.

Revisor (sonnet, effort medium), sin críticos ni importantes, dos menores:

- El fixture `night` del requisito de huecos sin actividad usaba un «No response requested.» con modelo normal, y la rama «turno abierto y sintética» no tenía test con `<synthetic>` — arreglado: el fixture usa el helper `synthetic` del test nuevo, y la mutación del caso 4 lo comprueba.
- No hay test de una sintética seguida de una notificación de tarea — rechazado: con el turno cerrado, la sintética no toca el estado, y el camino de la notificación es el que ya cubre «La espera a una tarea en segundo plano es trabajo».

## 5. Tiempo (ligero)

- Estimación: 0,5 h + 0,07 h del gate de cierre (242 s, patch 0439)
- Inicio: 2026-12-17T10:18Z
- Esfuerzo real: 0,23 h — reloj de la sesión 0,23 h desde 2026-12-17T10:18Z, sin 0 min de espera al dev-lead (0 esperas)
- Desviación: −54 %. La causa ya venía reproducida en la fila y en el brief, y el fix es una línea; la estimación suponía una investigación que no hizo falta.
- Coste de sujetos: no aplica

## 6. Delta de capacidad

### Capacidad: `estimation`

#### MODIFIED — La sesión mide el esfuerzo real sin las esperas al dev-lead

- GIVEN un worktree con un transcript que empieza a las 12:26 en `develop`, pasa a `feature/0181` a las 12:40 y termina a las 13:35, con un turno del agente que se cierra a las 12:40 y el usuario contesta a las 12:58, y una pregunta del agente a las 13:28 que el usuario contesta a las 13:30
- WHEN se ejecuta `sdd session tokens --path <worktree> --branch feature/0181`
- THEN la cuarta línea es `- Esfuerzo real: 0,82 h — reloj de la sesión 1,15 h desde 2026-10-14T12:26Z, sin 20 min de espera al dev-lead (2 esperas)`
- AND una espera va del cierre de turno del agente (una respuesta con `stop_reason` `end_turn` o `stop_sequence`) al siguiente mensaje tecleado, o de una llamada a `AskUserQuestion` a su resultado; un mensaje tecleado con el turno abierto no abre ni cierra una espera
- AND el resumen de una compactación (`isCompactSummary`), una entrada `isMeta` o una etiqueta del harness no es un mensaje tecleado: no abre ni cierra una espera
- AND con el turno ya cerrado, la respuesta sintética que escribe el harness al volver (`model` `<synthetic>`, «No response requested.») no lo cierra de nuevo: GIVEN el turno se cierra a las 19:00, la sintética llega a las 07:00 del día siguiente y el usuario escribe a las 07:30, THEN la espera va de las 19:00 a las 07:30
- AND con dos transcripts de la rama, el reloj suma los dos, el inicio es el del más antiguo y la línea dice `reloj de 2 sesiones`
- AND un transcript sin ninguna respuesta de la rama pedida no cuenta
- AND `--json` lleva `real: { measured: true, hours: 0.82, clockHours: 1.15, start: "2026-10-14T12:26Z", waitMinutes: 20, waits: 2, idleMinutes: 0, idleGaps: 0 }`
- AND `sdd estimation log` lee esa línea como real 0,82 en un walkthrough y en §5 de un `patch.md`
