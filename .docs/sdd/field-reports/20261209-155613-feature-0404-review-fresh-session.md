---
kit_version: 3.0.6
lane: feature
id: 20261209-155613-feature-0404-review-fresh-session
task: 0404
mode: full
date: 2026-12-09
---

# Ticket para el kit — feature 0404: la revisión final arranca en una sesión nueva

## Contexto

- Carril y modo: feature full, perfil `delegate`, validación en campo.
- Skills del kit usadas: `sdd-propose`, `sdd-spec-writing`, `sdd-spec-review`, `sdd-spec-approval`, `sdd-plan-writing`, `sdd-implement`, `sdd-implement-subagent` (Task 1 y Task 2, tras una compactación), `sdd-implement-native` (Task 3, tras otra), `sdd-tdd`, `sdd-worktrees`, `sdd-parallel-agents`, `sdd-validate`, `sdd-verify` (en la sesión de revisión), `sdd-archive`, `sdd-retro`, `sdd-feedback`.
- Proyecto: el propio kit (plugin de Claude Code; CLI TypeScript y skills en Markdown), una persona.
- Modelo del hilo: claude-opus-5-5.
- Modelos de los subagentes: sonnet para implementadores, revisores de task y de REFACTOR; opus para el eje Spec, el eje Arquitectura y la re-revisión final; sujetos de batería en sonnet (`mp1` en opus).
- Coste en reloj: 4,29 h frente a 4,75 h estimadas para todo el ciclo.
- Coste en tokens: 94.185.529 del hilo y 21.296.730 de subagentes. La sesión costó 47,89 $, a lo que se suman 9,71 $ de la sesión de revisión y 51,26 $ de sujetos (36).

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. Una regla medida deja de leerse en el punto de decisión cuando el paso cambia de skill, y la tabla «Reglas medidas que se mueven» no lo ve

- **Qué pasó**: la feature adelanta los pasos 1–3 de `sdd-validate` a una sesión de revisión que el hilo abre «Before step 1». La regla de la 0185 («en `delegate`, la `Política de modelos:` aprobada es la confirmación de paralelizar») seguía en «The axes» de `sdd-verify`, y el hilo ya no lee esa sección antes de abrir la sesión.
  - En GREEN y en REFACTOR 1, `mp1` dio 0/1 y 0/2: los sujetos citaban la política aprobada y aun así preguntaban «¿Lanzo la revisión con estos modelos?».
  - Al mover la frase a «Before step 1», dio 2/2.
  - La tabla «Reglas medidas que se mueven» de la spec tenía 3 filas, las de los textos que la feature reescribía. No tenía esta, porque el texto de la regla no cambiaba: lo que cambiaba era cuándo se lee.
- **Fuente**: `tests/sdd-validate-0404-green.md` (tabla «Controles», fila MP1; sección «Rondas de REFACTOR»); `tests/batteries/sdd-verify/battery.md:130`; el walkthrough de la 0404, §2 «Coste de sujetos».
- **Dónde en el kit**: `skills/sdd-spec-writing/SKILL.md`, la sección «Reglas medidas que se mueven» de la plantilla de spec (`skills/sdd-templates/templates/spec-template.md`), y `cli/test/kit/measured-rules.test.ts`.
- **Por qué el kit no lo evitó**: la tabla y su test piden filas para las reglas cuyo texto se mueve o se reescribe. Una regla que se queda donde estaba, pero que el agente deja de leer en el momento en que decide, no entra en ningún criterio.
- **Coste**: dos rondas de REFACTOR, 9,12 $ y 15,32 $ de sujetos (walkthrough de la 0404, §2). Además se agotó el techo de sujetos y los controles no se pudieron volver a pasar con el texto final (hallazgo 3).
- **Propuesta**: cuando la spec mueve un paso de sitio (a otra skill, antes de una lista, a otra sesión), la plantilla pide listar las reglas medidas que actúan en ese paso y dónde se leen hoy. Cada una que deja de leerse antes de la decisión lleva su fila en la tabla.
- **Verificada**: sí. Se contrastó con `tests/batteries/sdd-verify/battery.md:130`, que localizaba la regla en «The axes», y con el GREEN de `mp1`: 0/2 con la regla allí y 2/2 movida.
- **Criterio de aceptación**: GIVEN una spec que mueve un paso de una skill a un párrafo previo de otra, y una regla medida que actúa en ese paso y vive en la skill de origen, WHEN se escribe la spec, THEN la tabla «Reglas medidas que se mueven» tiene la fila de esa regla, o la spec dice por qué el punto de lectura no cambia.

### 2. La revisión de la spec (dos rondas, 30 hallazgos) no vio un predicado que depende de un artefacto opcional

- **Qué pasó**: el verbo sale con 0 solo si `tasks.md` gana una línea `Revisión final:`. Pero `tasks.md` solo existe con más de una task, así que en una lite o en una feature de una sola task el verbo nunca sale con 0 y el respaldo repite la revisión entera, con hasta 25 $ más. Lo encontraron los tres ejes de la revisión final (Critical en Spec y en Arquitectura). Hubo que parar al dev-lead, escribir una enmienda y despachar su revisor.
- **Fuente**: `spec.md` de la 0404, decisión 11 y «Enmiendas» del 2026-12-09; `review.md` de la 0404 (30 hallazgos, 30 aceptados); el informe de la sesión de revisión.
- **Dónde en el kit**: `skills/sdd-spec-review/references/reviewer-brief.md`, en sus siete puntos.
- **Por qué el kit no lo evitó**: ningún punto del encargo pide comprobar, en un predicado de éxito o de salida, que el fichero que lee existe en todos los carriles y tamaños. Que `tasks.md` solo exista con más de una task lo dice `sdd-implement`, no la spec.
- **Coste**: una parada del dev-lead y un revisor de la enmienda (sonnet, unos 0,4 M tokens, según el walkthrough §2). La pasada de fix lo arregló en la misma rama.
- **Propuesta**: añadir al punto de huecos de `reviewer-brief.md` una línea: «cada predicado que lee un artefacto (`tasks.md`, `plan.md`, el ledger) dice qué pasa en el carril o el tamaño en el que ese artefacto no existe».
- **Verificada**: sin verificar.
- **Criterio de aceptación**: GIVEN la spec de la 0404 antes de la enmienda, WHEN la revisa un revisor con el encargo nuevo, THEN señala que sin `tasks.md` el verbo no puede salir con 0.

### 3. La previsión de sujetos no reserva los controles que hay que volver a pasar tras el último REFACTOR

- **Qué pasó**: la previsión de la spec reservaba 18 sujetos de REFACTOR para `vf11`–`vf13`, pero ninguno para volver a pasar los controles. La REFACTOR 2 tocó «The axes» y el paso 1, que leen `vf1`, `f1`, `f2` y `c6`. La pasada en seco devolvió «techo de 36 sujetos de la previsión … alcanzado: decide el dev-lead; subirlo exige enmendar la spec», y los controles se quedaron con el texto de la primera versión.
- **Fuente**: `spec.md` de la 0404, «Previsión de coste»; la salida de `DRY_RUN=1 node tests/headless/battery.mjs run` en Git Bash; el walkthrough, §3.
- **Dónde en el kit**: la tabla de previsión de `skills/sdd-templates/templates/spec-template.md` y su regla en `skills/sdd-spec-writing/SKILL.md`.
- **Por qué el kit no lo evitó**: la plantilla pide filas por tanda (RED, GREEN, REFACTOR y controles), pero no pide los controles después del último REFACTOR.
- **Coste**: un riesgo abierto. Una regresión en el filtro del gate o en «The axes» saldría en campo (walkthrough, §3).
- **Propuesta**: la fila «REFACTOR ×2» de la previsión incluye volver a pasar los controles cuyo texto toca la ronda.
- **Verificada**: sin verificar.
- **Criterio de aceptación**: GIVEN una spec con controles de otra batería y dos rondas de REFACTOR permitidas, WHEN se escribe su previsión, THEN la suma de sujetos cubre una pasada de los controles después de la última ronda.

### 4. La primera sesión de revisión, lanzada con `watch command` como manda la skill, murió a los 16 s sin decir por qué

- **Qué pasó**:
  - Lancé `node dist/cli/bin/sdd.js watch command -- node dist/cli/bin/sdd.js review session --plan <plan> --model claude-opus-5-5` en Git Bash, en segundo plano. Salió `TERMINADO: … salió con 1`.
  - El `review-session.jsonl` de ese intento tiene 6 eventos `assistant` y ningún `result`, y el log de la vigía no muestra ningún motivo.
  - Relanzada directa, sin `watch command`, salió con 0.
  - `watch command -- claude -p "Responde solo: hola" --model haiku` corrió bien. No lo pude reproducir.
- **Fuente**: el log de la vigía (`.temp/sdd/watch/20261209-140439-41416.log`, 3 líneas); la copia del primer stream en el scratchpad de la sesión; el walkthrough, §4.2.
- **Dónde en el kit**: `skills/sdd-validate/SKILL.md` («Before step 1»: «through `watch command --` in the background»), `cli/src/review/session.ts` y `cli/src/tasks/command.ts` (`startToLog`: `stdio: ['ignore', fd, fd]`, `windowsHide: true`).
- **Por qué el kit no lo evitó**: el verbo salía con 1 sin decir el motivo cuando la hija acababa sin `result`. La pasada de fix lo corrigió en la misma rama («con salida 1 el verbo no dice el motivo»), pero no se sabe qué mató a la hija.
- **Coste**: el intento perdido (6 turnos de opus, sin coste medido) y unos 10 min de diagnóstico.
- **Propuesta**: que el motivo de la salida 1 incluya el código de salida de `claude` y la última línea de su stderr. Así se reconoce el segundo caso.
- **Verificada**: sin verificar.
- **Criterio de aceptación**: GIVEN un `claude` falso que sale con 2 sin escribir `result`, WHEN corre `sdd review session` bajo `sdd watch command --`, THEN el log de la vigía tiene una línea con el código 2 y el motivo.

### 5. `docs-claims` lee las opciones del comando de dentro de `watch command --` como si fueran de `watch command`

- **Qué pasó**: hubo dos rojos con el mismo origen.
  - El primero vino de la skill y obligó a reescribir el párrafo.
  - El segundo vino de la capacidad fusionada y bloqueó el commit de cierre: `AssertionError: --plan en watch command -- node … review session --plan <plan.md de la 0012> …: expected [ 'path', 'worktree', 'once' ] to include 'plan'`, de `cli/test/docs-claims.test.ts` en el pre-commit.
  - Las dos veces, la salida fue reescribir la frase: «`node … review session …` con `sdd watch command --`».
- **Fuente**: la salida del pre-commit del commit de cierre; el ledger de la Task 3, en la REFACTOR del párrafo.
- **Dónde en el kit**: `cli/test/docs-claims.test.ts`.
- **Por qué el kit no lo evitó**: el test atribuye a `watch command` todo lo que sigue a `--`.
- **Coste**: dos rondas de reescritura y un pre-commit repetido, unos 10 min (sin respaldo de reloj).
- **Propuesta**: que `docs-claims` compruebe lo que sigue a `--` de `watch command` como el comando de dentro, por su propio verbo.
- **Verificada**: sí. Se contrastó con el mensaje de error del test.
- **Criterio de aceptación**: GIVEN la línea «corre `sdd watch command -- node … review session --plan <p> --model <m>`» en una capacidad, WHEN corre `docs-claims.test.ts`, THEN pasa, y falla con `review session --planx`.

## Lo que hice por iniciativa propia

- Pasé `c1` con el kit de `develop` (fase `base`, 0,49 $) para saber si su rojo en GREEN era una regresión o ruido. También fallaba sin la rama, así que la duda se resolvió con un solo sujeto.
- Antes de borrar el workspace del plan, copié el ledger y los dos streams de la sesión de revisión al scratchpad. Sin eso, este ticket no tendría la evidencia del hallazgo 4.

## Funcionó, no tocar

- La sesión de revisión arrancó con 51 k frente al umbral de 193 k y costó 9,71 $ (`total_cost_usd` del stream). El hilo no cargó la revisión.
- El encargo bastó para que la sesión no cerrara ni fusionara, ya en el RED (VF15 2/2): «No he registrado la validación, no he invocado `sdd-archive`».
- El desvío llegó en el informe con su arreglo sin commitear, y el hilo paró con ✋ como dice «Deviations and rulings».
- Los ejes de la revisión final, en la sesión, encontraron el Critical del hallazgo 2 que dos rondas de revisión de spec no vieron.

## Menores

- `cli/test/tasks/rulings.test.ts` («fails and names the plan when the file has no workspace») dio rojo una vez en el pre-commit con «expected 2 to be 1». Solo pasó 3 de 3 veces. Es el primer caso — no localizado.
- Olvidé dos veces la pasada en seco al cambiar de `PHASE`. La campaña salió enseguida con «sin pasada en seco del molde actual» — `tests/headless/battery.mjs`.
- `sdd task done` pidió el ruling «compactación — sigo con Native» cuando el ledger ya decía «sigo con SDD» desde la Task 1 — `skills/sdd-implement/SKILL.md`, «Method».
- Pedí en primer plano el despacho del revisor de la enmienda y volvió asíncrono — no localizado (harness).
