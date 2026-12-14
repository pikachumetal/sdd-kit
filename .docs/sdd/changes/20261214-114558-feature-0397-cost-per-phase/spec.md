---
id: 20261214-114558-feature-0397-cost-per-phase
feature: 0397
title: Tokens y dólares por fase en timing.json y en estimation-log.md
mode: full
status: approved
created: 2026-12-14
author: Àngel Delgado
approvers:
  - name: Àngel Delgado
    approved_at: 2026-12-14
---

# Spec — Tokens y dólares por fase en timing.json y en estimation-log.md

🦆 Hoy cada cierre guarda cuánto reloj se fue en cada fase, pero no cuánto dinero: el cierre es el 16 % del dinero y sale con 0 min. Con esta feature, el `timing.json` de cada cierre lleva también los tokens y los dólares de spec, plan, implementación, revisión y cierre, y `estimation-log.md` los enseña por feature: `| 0397 | 10.2 M · 5.62 $ | 1.4 M · 0.71 $ | 22.7 M · 6.24 $ | 23.9 M · 9.02 $ | 15.7 M · 3.99 $ | 25.58 $ |` (cifras de ejemplo). Como el cierre sigue gastando después de escribir `timing.json`, `sdd merge` vuelve a medir el coste al arrancar y lo mete en el commit de merge. Así se puede medir si la 0395, la 0396 y las filas de la 0398 ahorran de verdad.

Validación: agente — es una salida de la CLI y un fichero JSON: el cruce con `phases.mjs` en sesiones ya cerradas lo mide el agente, y una persona no observaría nada más (`validation.mode: field`).

## Capacidades

- Modificadas: `estimation` — `timing.json` lleva el coste por fase y el log, la sección `## Coste por fase`
- Modificadas: `closing-merge` — `sdd merge` vuelve a medir el coste de `timing.json` y lo mete en el último commit que crea `sdd merge` en el destino

## ✋ Decisiones que he tomado yo — valida estas

Review de spec propuesta: dos revisores — señales: contrato público (`cost` en `timing.json`, que lee `sdd estimation log`), área no explorada (el flujo de `sdd merge` con cerrojo, reintentos y deshacer) · tamaño: ~400 líneas en 8 ficheros
- Dominio (sonnet): si las fronteras de la decisión 4 y el reparto de la 5 reproducen `phases.mjs` para que el criterio «coinciden con phases.mjs» se cumpla, y si el requisito «El merge del cierre vuelve a medir el coste de timing.json» cubre lo que el Intent promete del 16 % del cierre (señal: contrato público)
- Técnica (sonnet): si enmendar el commit de merge (decisión 9) encaja con `onlyDocsSince`, los reintentos `moved`/`changed` y `undoFailedMerge` de `cli/src/merge/run.ts`, y si `cost` en `version: 1` no rompe `readTiming` (señal: área no explorada + contrato público)
- Mínimo razonable: un revisor con los siete puntos — deja sin mirar a fondo el encaje con los reintentos y el deshacer de `sdd merge`, donde un fallo deja `develop` con un commit distinto del verificado

Review: 30 hallazgos en dos rondas, 30 aceptados (uno en parte) → review.md

1. Enfoque: B (el reloj sigue con sus 4 fases y el coste va en una clave `cost` con 5), frente a A (5 fases para todo, `timing.json` v2) y C (verbo `sdd session phases`) (ver Approach).
2. `timing.json` sigue en `version: 1`: `cost` es una clave nueva del tipo `MeasuredTiming` de `cli/src/estimation/timing-file.ts`, y quien lee `phases` no la ve. `readTiming` no cambia; el log lee `cost` con un lector propio.
3. Las 5 fases del coste y sus nombres: `spec`, `plan`, `implementacion`, `revision` y `cierre`, sin tilde, como los de `phases` (contrato que leen otros verbos).
4. Fronteras del coste, las de `phases.mjs`: `plan` abre con el primer `sdd-plan-writing` antes de la implementación; `implementacion` y `cierre`, como el reloj; `revision`, con el primer `sdd-validate` entre la implementación y el cierre, y sin él, donde la abre el reloj (último `sdd-verify`).
5. Una respuesta del hilo va a la fase de su primera marca de tiempo; un subagente entero, a la fase de su primera respuesta. Es lo que hace `phases.mjs`. El reparto usa la misma selección que `sdd session tokens` (rama, `Inicio:` del patch y último merge en `merge.into`); una rama medida por ventana lleva `cost: { measured: false, reason: "medida por ventana: sin fases" }`.
6. Una fase sin frontera lleva `measured: false`, cifras `null` y `reason: "sin eventos: su coste queda en <fase anterior>"`, igual que el reloj; en el cruce con `phases.mjs`, `null` equivale a su 0.
7. Campos de cada fase de `cost`: `threadTokens`, `subagentTokens`, `threadUsd`, `subagentUsd` y `usd`, con los dólares sin redondear (redondea el log). Una fase con una respuesta de un modelo sin precio lleva sus tres `Usd` a `null` y sus tokens sí; las demás fases conservan sus dólares.
8. `cost` se escribe aunque el reloj esté fuera del margen, y `## Coste por fase` lo lee igual: el coste no depende del reloj, y no avisa.
9. La remedición va dentro de `sdd merge`, no de `--sync` (`--sync` no crea commit si la base ya está al día), y solo en el merge a la rama de integración con commit de merge (`merge.noFf: true`). El coste se mide una vez, al arrancar `sdd merge` y fuera del cerrojo, en memoria; dentro del cerrojo, tras crear el commit de merge en el destino, se sustituye `cost` en el `timing.json` del destino y se enmienda con el hook (nunca `--no-verify`) el último commit que ha creado `sdd merge` en el destino: el de merge o, si `sdd merge` le añade encima su commit de limpieza de registros, ese. Con `--verify`, cada reintento (`moved`, `changed`) rehace el merge y repite la escritura y la enmienda con la misma medida; sin `--verify`, el reintento del push integra la remota sobre el commit ya enmendado. El hook de la enmienda corre dentro del cerrojo. Si hay conflicto en `estimation-log.md`, `sdd merge` lo regenera como hoy, antes de la enmienda, con el coste del cierre.
10. Solo se remide si la carpeta del artefacto en `changes/` (`*-(feature|patch)-<id>-*` de la rama, `feature/<id>-…` o `patch/<id>-…`) ya tiene `timing.json`; sin él (proyecto sin módulo de estimación), no dice nada. Ni el hotfix a la rama estable ni las carpetas heredadas de `specs/` se remiden.
11. Si la medida falla o da «no medido», si el merge va en fast-forward o si la enmienda falla (el hook la rechaza, por el motivo que sea, o git no la completa), el destino vuelve a el último commit que crea `sdd merge` en el destino, sin enmendar, con el índice y el worktree limpios, y el merge sigue con el `timing.json` del cierre y sale por stderr `timing: no remedido (<motivo>)`; si sale bien, por stdout `timing: remedido hasta el merge (<carpeta>)`.
12. La remedición solo sustituye `cost`, y gana la medida más reciente: relanzar `sdd merge` tras deshacer un merge vuelve a medir; `phases`, `totals` y el reloj quedan como los dejó el cierre, y el walkthrough no cambia. Tras ella, la suma de `cost` puede pasar de `Coste de la sesión` del walkthrough: es lo que gastó el cierre después.
13. Fuera del conflicto del ✋ 9, `sdd merge` no regenera `estimation-log.md`: su fila de `## Coste por fase` sale con el coste del cierre hasta el siguiente cierre que regenere el log, que lee el `timing.json` remedido de `develop`.
14. En el log, la sección `## Coste por fase` va tras `## Tiempos por fase`, con la cabecera `| Id | spec | plan | implementación | revisión | cierre | Total ($) |`, una fila por carpeta con `cost` medido (en el orden de la tabla principal) y `| **Mediana** |` al final. Celda: `<hilo + subagentes en M> M · <usd> $`; `<M> M · sin precio` en una fase sin precio; `—` en una fase sin medir. `Total ($)` es la suma de `usd`, y `sin precio` si alguna fase lo es. Mediana de cada fase: los tokens, sobre las filas que la miden; los dólares, sobre las que además tienen precio; la del total, sobre las filas con total. Sin datos, `Sin datos: ningún timing.json lleva coste.`
15. `sdd session tokens --json` y sus cuatro líneas de texto no cambian: `cost` solo va en `timing.json`.
16. Tokens en millones redondeados a un decimal y dólares a dos, con punto decimal y sin ceros de relleno (`8 M`, `4 $`), como las demás cifras del log (`formatNumber`).
- Delta probado en una copia de `capabilities/` tras la review: `capability merge` → dos requisitos añadidos y «Dónde viven los datos», «Límites» y «Avisos» sustituidas en `estimation.md`; «El merge del cierre vuelve a medir el coste de timing.json» añadido en `closing-merge.md`; sale con 0.
- Política de modelos (solo en `delegate`): revisores de la spec según `sdd-spec-review` · ejes de la revisión final: Spec opus+high, Código sonnet+high, Arquitectura según el plan · sin sujetos · en paralelo hasta `control.maxParallelAgents`

### Decisiones tomadas con el dev-lead

- El coste del cierre que queda tras escribir `timing.json` se vuelve a medir en el merge (opción 1, con el matiz de medir en `sdd merge` y no en `--sync`, que va al ✋ 9) — «1»
- Sin verbo nuevo y sin copiar el desglose al walkthrough: `session tokens --artifact` lo escribe en `timing.json` y el log lo lee de ahí — «1»
- En el log, una sección `## Coste por fase` con una fila por cierre y su mediana — «1»
- Dos revisores de la spec en paralelo, dominio y técnica, en Sonnet — «1»
- Plan separado por `sdd-plan-writing` y revisión desde `sdd-validate` como fases propias — prompt de arranque, «Decisiones ya tomadas» (research de la 0383, §5, R3)

## Intent

Hoy `timing.json` guarda el reloj por fase, pero no los tokens ni los dólares. El único desglose de dinero por fase es `phases.mjs`, un script de la research de la 0383 que hay que correr a mano. Sin el dato en cada cierre no se puede medir si la 0395, la 0396 y las filas que salen de la 0398 ahorran (Principio 5). El cierre se lleva el 16 % del dinero con 0 min de reloj, porque `timing.json` se escribe antes de que el cierre acabe. Éxito: el cierre de una feature deja en `timing.json` y en `estimation-log.md` los tokens y los dólares de cada fase; con `merge.noFf: true`, el `timing.json` que llega a `develop` cuenta el cierre hasta que arranca `sdd merge`; y en una sesión ya cerrada coinciden con lo que da `phases.mjs`: los tokens, exactos; los dólares, al céntimo en las sesiones con todos sus modelos con precio. Anti-objetivo: que el cierre cueste un paso más al agente o que el merge falle por la medida.

## Scope

- Entra: el cálculo del coste por fase en `cli/src/session/`, desde `phases.mjs`; la clave `cost` de `timing.json` y su tipo; la remedición de `cost` en `sdd merge`; la sección `## Coste por fase` de `estimation-log.md`.
- No entra: el aviso de tamaño de la spec y el plan (0396); cambiar las 4 fases del reloj, su remedición o sus estimados; el coste de los sujetos de campaña (no están en el transcript del worktree); lo que va desde que arranca `sdd merge` (la verificación, el ticket y el aviso a `develop`, 0,69–1,45 $ por feature tras el merge según la research de la 0383 §3.2), así que `Total ($)` no es `Sesión ($)` de la tabla principal; regenerar el log en el merge; el hotfix y las carpetas de `specs/`; cambiar texto de skills.

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| el momento en que se toma la medida de coste del cierre: pasa de escribir el walkthrough a arrancar el merge | `capabilities/estimation.md`, «El cierre rellena los tokens y el coste de la sesión» (el fichero de tiempos entra en el commit de cierre) · `skills/sdd-archive/SKILL.md:32` | delta: requisito ADDED en `closing-merge`; el cierre sigue metiendo el fichero en su commit y el reloj no cambia, así que ni el requisito vigente ni la skill cambian |

- Filas que implementa: 0397 → `ROADMAP.md` (fila 0397), que la cierra `sdd-archive`.
- Una pieza entra, otra sale: nada sale. Es código de la CLI: el agente que cierra no hace ningún paso nuevo y ninguna skill crece. Lo que se añade es el dato que pide el Principio 5 para medir las piezas que sí retiran (0395, 0396).

## Approach

- A — 5 fases para todo, reloj incluido (`timing.json` v2) — cambia las fronteras del reloj, `PHASE_ESTIMATE_LABELS`, la plantilla del plan (`Esfuerzo spec + plan`), el informe y las tablas del log, y rompe la comparación con los más de 70 cierres medidos en v1.
- B — el reloj se queda como está y el coste va en `cost`, con sus 5 fases — dos juegos de fronteras en el mismo fichero (la revisión del reloj empieza en el último `sdd-verify`, la del coste en `sdd-validate`), pero ningún lector ni ninguna plantilla cambian, y el coste coincide con `phases.mjs` por construcción.
- C — verbo `sdd session phases` aparte — un verbo y un paso más en `sdd-archive` para lo que `--artifact` ya escribe; lo descartó el dev-lead.
- Elegido: B — cumple el criterio de hecho sin tocar el contrato del reloj ni las plantillas; las fronteras distintas de la revisión ya estaban (research de la 0383, §3.2) y quedan dichas en la capacidad.

Lo que fija B:

- Un módulo en `cli/src/session/` reparte las respuestas del hilo y de los subagentes por fase con las fronteras de la decisión 4, reusando `kitEvents` y `phaseStarts` de `phases.ts`, `readResponses` de `usage.ts` y `costOfModel` de `cost.ts`, como `phases.mjs`.
- `buildTiming` añade `cost` con lo que da ese módulo; la suma de fases es igual al total del hilo y de los subagentes de `sdd session tokens`.
- `sdd merge` mide el coste al arrancar, fuera del cerrojo y sin escribir en el worktree del cambio; dentro del cerrojo, en el worktree destino, sustituye `cost` y enmienda el último commit que crea `sdd merge` en el destino en `integrate` (antes de `publish`) y en `mergeAndPush` (antes de `onlyDocsSince`). Un `undoFailedMerge` descarta la enmienda con el merge, y el reintento la repite.
- `sdd estimation log` lee `cost` de cada `timing.json` con un lector propio y escribe la sección.

## Dónde se prueba

- Reparto por fase y fronteras (plan, validate, respuesta que cruza una frontera, fase sin eventos, subagente por su primera respuesta, fase sin precio): unitario en `cli/test/session/phases.test.ts`, con los transcripts de `fixtures/` como hoy.
- `cost` en `timing.json` y su suma igual al total: unitario en `cli/test/session/timing.test.ts`.
- Sección del log (filas, mediana, sin precio, sin datos, v1 sin `cost`, fuera de margen): unitario en `cli/test/estimation/phases.test.ts`.
- Remedición en `sdd merge` (remedido, sin `timing.json`, medida que falla, fast-forward, hook que rechaza, reintento): test de `cli/test/merge/` con repo temporal, como los de merge de hoy; si es `*.slow.test.ts`, de feature, se borra al cerrar.
- Coincidencia con `phases.mjs`: un script de la carpeta de la feature cruza, en las diez features de la muestra de la 0383, lo que da el módulo nuevo con lo que da `phases.mjs`, con `null` como 0; su salida va al walkthrough. Los casos que la muestra no tiene (lite, sin `sdd-validate`, sin precio, dos transcripts) quedan en los unitarios.

## Términos y ADR

- Términos resueltos: **coste por fase** — tokens del hilo y de subagentes y dólares de cada una de las 5 fases (`spec`, `plan`, `implementacion`, `revision`, `cierre`), distintas de las 4 del reloj.
- ADR candidatas: el último commit que crea `sdd merge` en el destino (el de merge o su commit de limpieza de registros) lleva contenido propio, el `cost` remedido — alternativas descartadas: un commit propio en la rama tras el de cierre, que rompe la historia de la rama del Art. IV, y enmendar siempre el commit de merge antes de la limpieza, que mete la remedición en `mergeAndClean`, el flujo común de `--sync` y de la integración de la base.

## Delta de comportamiento

### Capacidad: `estimation`

#### ADDED — El cierre guarda el coste por fase de la sesión

- GIVEN el transcript de una feature con `sdd-propose` a las 13:48, `sdd-plan-writing` a las 14:30, el commit de apertura y `sdd-implement` a las 14:54, `sdd-validate` a las 15:20, `sdd-verify` a las 15:35 y `sdd-retro` a las 15:59, todo con `claude-sonnet-5` (lectura a 0,2 $ por millón); respuestas del hilo con lectura de 1.000.000 a las 13:50, 2.000.000 a las 14:31, 3.000.000 a las 15:00, 4.000.000 en una respuesta que empieza a las 15:19:50 y acaba a las 15:20:30, 5.000.000 a las 15:25 y 6.000.000 a las 16:00; y un subagente con lectura de 500.000, cuya primera respuesta es a las 15:22 y la última a las 16:05
- WHEN se ejecuta `sdd session tokens --path <worktree> --branch <rama> --artifact <carpeta>`
- THEN `<carpeta>/timing.json` lleva `cost.measured: true` y `cost.phases` con `spec`, `plan`, `implementacion`, `revision` y `cierre`, en ese orden, cada una con `threadTokens`, `subagentTokens`, `threadUsd`, `subagentUsd` y `usd`
- AND `threadTokens` es 1.000.000, 2.000.000, 7.000.000, 5.000.000 y 6.000.000: la respuesta de las 15:19:50 cuenta en `implementacion`, y `revision` empieza en `sdd-validate`, no en `sdd-verify`
- AND `subagentTokens` es 500.000 en `revision` y 0 en las demás: el subagente entero cuenta donde empieza
- AND `usd` es 0,2, 0,4, 1,4, 1,1 y 1,2, y su suma (4,3) es `Coste de la sesión`; la de `threadTokens` (21.000.000), `Tokens del hilo`; la de `subagentTokens` (500.000), `Tokens de subagentes`
- AND `phases` y su `version: 1` no cambian respecto a hoy
- AND sin `sdd-plan-writing` (modo lite), `plan` lleva `measured: false`, cifras `null` y `reason: "sin eventos: su coste queda en spec"`, y su respuesta cuenta en `spec`
- AND sin `sdd-validate`, `revision` empieza donde la empieza el reloj
- AND en un patch con `Inicio: 15:10` en `patch.md`, las respuestas anteriores a las 15:10 no cuentan en `cost`, como no cuentan en los totales; una rama medida por ventana lleva `cost: { "measured": false, "reason": "medida por ventana: sin fases" }`
- AND si la respuesta de las 16:00 es de un modelo sin precio, `cierre` lleva sus tres `Usd` a `null` y `threadTokens` 6.000.000, y las otras fases conservan sus dólares
- AND sin transcripts, `cost` no aparece: `timing.json` es el «no medido» de hoy

#### ADDED — El log da el coste por fase de cada cierre

- GIVEN tres carpetas con `timing.json`: la `0395`, con `cost` de `spec` 9.400.000 tokens y 4,85 $, `plan` sin medir, `implementacion` 20.000.000 y 6 $, `revision` 16.000.000 de `threadTokens` y 2.000.000 de `subagentTokens` y 9 $ y `cierre` 15.000.000 y 4 $, y `withinMargin: false`; la `0396`, con `spec` 8.000.000 y 3,15 $, `plan` 1.000.000 y 0,5 $, `implementacion` 25.000.000 y 7 $, `revision` 20.000.000 y 10 $ y `cierre` 16.000.000 sin precio; y una tercera sin `cost`
- WHEN se ejecuta `sdd estimation log --root <proyecto>`
- THEN tras `## Tiempos por fase` va `## Coste por fase` con la cabecera `| Id | spec | plan | implementación | revisión | cierre | Total ($) |`
- AND las filas son `| 0395 | 9.4 M · 4.85 $ | — | 20 M · 6 $ | 18 M · 9 $ | 15 M · 4 $ | 23.85 $ |` y `| 0396 | 8 M · 3.15 $ | 1 M · 0.5 $ | 25 M · 7 $ | 20 M · 10 $ | 16 M · sin precio | sin precio |`
- AND la última es `| **Mediana** | 8.7 M · 4 $ | 1 M · 0.5 $ | 22.5 M · 6.5 $ | 19 M · 9.5 $ | 15.5 M · 4 $ | 23.85 $ |`
- AND la `0395` tiene fila aunque su reloj esté fuera del margen, y no hay aviso por ello en esta sección
- AND la tercera carpeta no tiene fila, y la tabla principal y `## Tiempos por fase` son las mismas que sin `cost`
- AND sin ningún `timing.json` con `cost`, la sección dice `Sin datos: ningún timing.json lleva coste.`

#### Reglas de la capacidad — estimation

- **Dónde viven los datos**: los bloques de tiempo de `walkthrough.md` (§2) y de `patch.md` (§5) de cada carpeta de artefactos, con la estimación previa del patch y su hora de inicio en §5, escritas antes del fix, y la marca `post hoc` si la estimación llega en el commit de cierre; el desglose por fase, en `timing.json` de cada carpeta de artefactos, y el estimado de cada fase, en su `plan.md`; el coste por fase, en `cost` de ese mismo `timing.json`, con sus cinco fases (`spec`, `plan`, `implementacion`, `revision`, `cierre`), y su revisión empieza en `sdd-validate`, no en el último `sdd-verify` como la del reloj; `sdd merge` vuelve a medir ese `cost` al arrancar y lo deja en el último commit que crea en el destino (el de merge o su commit de limpieza de registros); el esfuerzo real y las esperas, de los transcripts de Claude Code; para una rama sin transcripts propios, de los transcripts de los demás worktrees del repo, entre la creación de la rama (su reflog) y su último merge en `merge.into`; el log, generado, en la carpeta de `estimation.md`; la persona y la versión marcada del kit de cada cierre, del historial de git (autor del commit más antiguo de su artefacto y `sdd-kit.json` en ese commit); el informe, solo por stdout.
- **Límites**: la ventana de una rama sin transcripts propios va de la primera entrada de su reflog hasta su último merge en `merge.into`, la creación de otra rama local sin transcripts propios o ahora, lo que llegue antes. Un hueco sin actividad pasa de 60 min. Las fases suman el reloj con un margen de 60 s o del 1 % del reloj, lo que sea mayor. En el informe, un grupo con menos de 5 cierres lleva su mediana como orientativa. El coste del cierre cuenta hasta que arranca `sdd merge`: lo posterior (la verificación, el ticket, el aviso a `develop`) no entra. La enmienda de el último commit que crea `sdd merge` en el destino, con su hook, corre dentro del cerrojo de merge; la medida, fuera.
- **Regla ante conflicto**: con un documento en su ruta 3.0.0 y en la 2.x a la vez (`steering/estimation.md` y `estimation.md`, `CHANGELOG.md` y `<docs>/changelog.md`), manda la 3.0.0 y el verbo avisa por stderr del otro, también `estimation report` con `--release`. Las carpetas de artefactos (`changes/` y `specs/`) se leen las dos. Con el mismo `<carpeta>/<fichero>` en las dos, el autor es el del commit más antiguo de cualquiera de ellas. El `cost` que escribe `sdd merge` sustituye al del cierre; gana la medida más reciente, y relanzar `sdd merge` tras deshacer un merge vuelve a medir. «Idioma de los nombres» no cambia: ya dice claves de `timing.json` en inglés y fases sin tilde.
- **Avisos**: por stderr y sin cambiar el código de salida: un bloque de tiempo sin esfuerzo real legible (la fila se excluye), un log mantenido a mano que se sobrescribe, un documento presente en sus dos rutas, un `timing.json` fuera del margen (al escribirlo y, con la tarea fuera de la tabla, al generar el log o el informe), un informe sin historial de git, con `--release`, los cierres que no caen en ninguna release, y `timing: no remedido (<motivo>)` de `sdd merge`. La línea `- Medición: por ventana …` no es un aviso: es parte de la salida, por stdout, como `timing: remedido hasta el merge (<carpeta>)` de `sdd merge`. Los errores de `--release` (versión sin fecha en el changelog, o sin changelog) no son avisos: salen con 1.

### Capacidad: `closing-merge`

#### ADDED — El merge del cierre vuelve a medir el coste de timing.json

- GIVEN la rama `feature/0123-example` con `merge.noFf: true` y `.docs/sdd/changes/20261214-100000-feature-0123-example/timing.json`, escrito por el cierre a las 12:00 con `cost` de `cierre` de 2.000.000 `threadTokens`, y respuestas de la rama en sus transcripts a las 12:05 (lectura de 1.000.000) y a las 12:15 (lectura de 1.500.000)
- WHEN se ejecuta `sdd merge` a las 12:21
- THEN la punta de `develop` lleva un `timing.json` cuyo `cost` de `cierre` tiene 4.500.000 `threadTokens`, con `phases` y `totals` idénticos a los del cierre, y la salida dice `timing: remedido hasta el merge (20261214-100000-feature-0123-example)`
- AND la rama no gana ningún commit y su worktree no cambia: el `timing.json` remedido solo está en el último commit que crea `sdd merge` en el destino (el de merge, o su commit de limpieza de registros si lo añade)
- AND con `--verify`, si `develop` avanza y el merge se rehace, el último commit que crea `sdd merge` en el destino publicado lleva el mismo `cost` remedido; sin `--verify`, el push que reintenta publica ese commit ya enmendado
- AND si `sdd merge` añade su commit de limpieza de registros (filas repetidas en `ROADMAP.md`) sobre el de merge, la punta de `develop` es ese commit de limpieza y lleva el `cost` remedido, el commit de merge conserva el `timing.json` del cierre y la salida dice `timing: remedido hasta el merge (<carpeta>)`
- AND con la rama `patch/0124-example` y su carpeta `*-patch-0124-example`, remide igual
- AND sin `timing.json` en la carpeta, el merge no lo crea ni dice nada
- AND si la medida falla o da «no medido», con `merge.noFf: false` (fast-forward) o si la enmienda falla (el hook la rechaza o git no la completa), el destino queda en el último commit que crea `sdd merge` en el destino, sin enmendar, con el índice y el worktree limpios, el merge sigue con el `timing.json` del cierre y escribe por stderr `timing: no remedido (<motivo>)`
- AND con `--check`, `--sync` o un hotfix a la rama estable no se mide nada

## Enmiendas

- 2026-12-14 · ✋ 9 y 11, Capacidades, Approach, ADR candidata, reglas «Dónde viven los datos» y «Límites» de `estimation`, THEN y AND de `closing-merge` (uno nuevo, el de la limpieza) · aprobada: «1» (Apruebo la enmienda: el coste remedido va en el último commit que crea `sdd merge`) · Cuando `sdd merge` añade su commit de limpieza de registros («docs(registros): quita las filas repetidas del merge») sobre el commit de merge, el `cost` remedido se enmienda en ese commit de limpieza, que también crea `sdd merge` y está sin publicar, y no en el commit de merge: la punta de `develop` lleva el `timing.json` remedido igual, y el commit de merge se queda con el del cierre. Motivo: la revisión final halló que en ese caso no se remedía (salía `timing: no remedido (merge en fast-forward)`); la pasada de fix, juntada en el cierre, lo remide enmendando `HEAD`, y el arreglo de la re-revisión solo enmienda si entre lo que creó `sdd merge` está el commit de merge con padres el destino de antes y la punta de la rama. Alternativa descartada por coste: enmendar el commit de merge antes de la limpieza, que mete la remedición dentro de `mergeAndClean`, el flujo común de `--sync` y de la integración de la base.

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| Àngel Delgado | 2026-12-14 | aprobada (opción «Apruebo») |
| Àngel Delgado | 2026-12-14 | enmienda aprobada (opción «Apruebo la enmienda») |
