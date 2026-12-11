---
id: 20261211-142028-feature-0427-now-started-next-pending
feature: 0427
title: Now solo lleva lo arrancado y Next solo lo pendiente
mode: full
status: approved
created: 2026-12-11
author: Àngel Delgado
approvers:
  - name: Àngel Delgado
    approved_at: 2026-12-11
---

# Spec — Now solo lleva lo arrancado y Next solo lo pendiente

🦆 Hoy una tarea pendiente puede estar en «Now» o en «Next» y nada dice cuál, y una tarea arrancada sigue marcada como pendiente: la 0399, en curso, figuraba `⏳` en «Next». Con el cambio, «Now» solo tiene lo arrancado, lo diferido y lo acabado, y «Next» solo lo pendiente: un `⏳` en «Now» hace fallar `sdd roadmap check` con «la 0031 está ⏳: va en Next». Al arrancar la 0032, `sdd id claim` la pasa a `🔄`, la sube a «Now» y lo publica en `develop` antes del primer commit de la rama. Por dentro: `targetKind` manda el `⏳` a Next, `claim` reescribe el estado y reutiliza el `sort` que ya corre `roadmap publish`, y una migración `v3.2.0` ordena el roadmap de los proyectos.

Validación: agente — es CLI, texto de skills, una plantilla y una migración; nada que una persona observe que el agente no mida (tests de `cli/test/roadmap/`, `cli/test/ids/` y `cli/test/kit/`, y las baterías). En este repo `validation.mode: field`: se cierra con la verificación del agente como «Validación en campo» (regla 3 de `CLAUDE.md`).

## Capacidades

- Modificadas: `roadmap` — una `⏳` solo vale en Next (y en Later): en Now da «va en Next», `sort` la baja a Next y Now se ordena ✅, 🧪, 🔄.
- Modificadas: `feature-ids` — `sdd id claim` marca la fila de la tarea `🔄` en la integración y la publica con el id; en `tracker` ya no sale con 1: solo marca.
- Modificadas: `planning` — la fila nueva, también la de un patch, entra al final de Next; «qué sigue» recorre Next; el alcance de una release en preparación va arriba de Next.
- Modificadas: `spike`, `migration-v3` y `release-flow` — sus escenarios dejan de poner una `⏳` en Now: las filas del cierre de un spike van al final de Next, la migración a la 3.0.0 deja las pendientes en Next tras su `sort`, y el corte de una release parte de un Now sin `⏳`.

## ✋ Decisiones que he tomado yo — valida estas

Review de spec propuesta: dos revisores — señales: `MODIFIED` en tres capacidades (`roadmap`, `feature-ids`, `planning`) y sus «Reglas de la capacidad», contrato de CLI (`sdd id claim` escribe en `ROADMAP.md` de la integración y cambia su salida y su conducta en `tracker`) · tamaño: ~80 líneas de código en 3 ficheros de `cli/src`, una migración y texto de 3 skills y una plantilla.
- Dominio (opus, porque toca reglas de flujo: qué sigue, release, arranque): si la regla nueva casa con `planning` (release, patch, «qué sigue») y con `sdd-end-release` y `sdd-archive`, que leen Now, y si algún paso del kit sigue escribiendo `⏳` en Now (señal: MODIFIED en tres capacidades)
- Técnica (sonnet): si el marcado de `claim` queda sin ambigüedad en cada camino que ya tiene (sin fila, ya publicada, remoto movido, integración protegida, sin remoto, commits propios) y si la rama queda sin conflicto con la integración (señal: contrato de CLI)
- Mínimo razonable: un solo revisor con los dos encargos — dejaría sin doble lectura los caminos de `claim`, donde está el riesgo

Política de modelos (delegate): revisores de la spec dos, dominio opus y técnica sonnet · revisión final: Spec opus+high, Código sonnet+high, Arquitectura según el plan · sujetos de batería en sonnet (los que fija cada escenario), por tandas · en paralelo hasta `control.maxParallelAgents` (3). Al aprobar la spec, esta línea confirma paralelizar lo que nombra.

Review: ronda 1, 20 hallazgos (dos revisores), 20 aceptados (3 en parte); ronda 2 (un revisor sonnet), 10 hallazgos, 10 aceptados. Ningún Crítico rechazado. Detalle en review.md.

Pasada de coherencia (2026-12-11, repetida tras la ronda 1): `sdd spec retired` → «nombrados todos los aciertos (literales: 17, filas: 14)»; `sdd capability merge` sobre una copia de `.docs/sdd` → sin rechazos, 3 capacidades tocadas, 19 cambios (la copia se borra, `capabilities/` del repo no cambia). Corregido en la pasada: el «Qué» de tres filas de «Lo que se retira» cita sus literales, y «Reglas medidas» suma la regla del patch pendiente.

1. **Mensaje de sección**: una `⏳` en Now da `ROADMAP.md: línea <n>: la <id> está ⏳: va en Next`, con la forma vigente de «va en Now» y «va en Later»; con persona (`⏳ Ana`), igual: la etiqueta es el símbolo. Es el «va en Next» del criterio de hecho.
2. **Orden de Now**: `NOW_ORDER` pasa a ✅, 🧪, 🔄, y el mensaje de orden a `Now no está ordenada: el orden es ✅, 🧪, 🔄 y, dentro de cada estado, las filas de cada persona juntas`: una `⏳` ya no tiene sitio en Now.
3. **`sort` baja la `⏳` de Now arriba de Next**: por el desempate vigente (las filas se concatenan Now→Next→Later), las `⏳` que vienen de Now quedan por delante de las nativas de Next, en su orden: conservan la prioridad que tenían. Next sigue sin orden propio.
4. **Qué marca `claim`**: en el `ROADMAP.md` de la integración, integrada antes con `<remoto>/<integración>` como ya hace el camino que publica una reserva (`syncBaseBranch`), (solo el 3.0; el 2.x no se toca), la única fila de `## Next` o `## Now` cuyo id es el de la tarea y cuyo estado empieza por `⏳` (en Now, la de un proyecto sin migrar) pasa a `🔄` con la misma persona (`⏳ Ana` → `🔄 Ana`; `⏳` → `🔄`), sale de donde estaba y entra en Now donde la pondría `sort`. Con persona: detrás de la última `🔄` de su persona; si su persona no tiene ninguna, detrás de la última `✅`, `🧪` o `🔄` con persona, por delante de las `🔄` sin persona. Sin persona: detrás de la última `🔄` sin persona o, si no hay, de la última `✅`, `🧪` o `🔄`. Now vacía: la primera fila. Solo se mueve esa fila: las demás filas de Now no se reordenan, así un proyecto sin migrar no mezcla la migración en el commit del marcado (sus `⏳` en Now siguen dando el fallo de sección hasta que corra la migración).
5. **Lo que no se marca** (complemento): sin fila del id, o con la fila ya `🔄`, `✅`, `🧪` o `⏸️`, no hace nada y no escribe línea `roadmap:` (el claim relanzado es idempotente). Con la fila `⏳` en Later (sin brief ni tamaño, que Now exige) escribe `roadmap: la <id> está en Later; no se marca: súbela a Next con su brief`. Con dos o más filas del id, o con el id `0000` (el comodín de `tracker`), escribe `roadmap: la <id> no es una sola fila de Next; no se marca`. Solo `sdd id claim` escribe `🔄`: `sdd-roadmap` (triaje, release, filas nuevas) escribe `⏳`, y los cierres, `✅` o `🧪`. La salida inversa no es mecánica y no cambia: aparcar o abandonar una fila arrancada lo escribe `sdd-roadmap` («Reorder or change», `⏸️ aparcada: <motivo>`, que la lleva a Later); `check` no mira ramas, así que admite una `🔄` en Now sin rama abierta.
6. **Solo marca si la rama puede avanzar**, con remoto o sin él: si la rama tiene trabajo propio —commits por delante de la integración o cambios en ficheros con seguimiento; los ficheros sin seguimiento no cuentan, porque no chocan con `ROADMAP.md`, y el `fastForward` pasa a usar ese mismo criterio— (un claim relanzado a media tarea), no marca y escribe `roadmap: la rama tiene trabajo propio; la <id> sigue ⏳ y la cierra el cierre`. Así nunca queda la fila `🔄` en la integración y `⏳` en la rama, que al cerrar (`sdd-archive` marca `✅` antes del `sdd merge --sync`) dejaría dos filas del id según `merge-records`. Con la rama limpia, el `fastForward` vigente la lleva al commit del marcado y el cierre cambia `🔄` por `✅` en la misma línea, sin choque.
7. **Commit, push y salida**: el marcado va en su propio commit `docs(roadmap): la <id> arranca` en la integración, tras el de renumeración si lo hay, con el id final, dentro del mismo cerrojo y del mismo push que el claim (el dev-lead eligió «el mismo commit que publica»; va en un commit propio dentro de la misma publicación porque el commit de la reserva ya existe y no se reescribe). Un commit que solo mueve una fila no cuenta como reserva (`unpublishedReservations` mira ids añadidos), así que no sale en `push: también publica…`. En el reintento por remoto movido, el marcado se rehace sobre el `develop` integrado; si se agotan los 3 intentos, sale con 1, sin línea `roadmap:`, y `develop` vuelve al commit de antes del claim, marcado incluido. Orden de la salida: las líneas `id:` y `push:` vigentes, después `roadmap: la <id> pasa a 🔄 en Now; publicada en <remoto>/<integración>`, y al final `rama:` y `worktree:`. Con marcado, el camino «ya estaba» escribe `id: <id> ya estaba en <remoto>/<integración>`, sin «; nada que publicar», y empuja.
8. **Integración protegida, sin `merge.push: true` o sin remoto**: el commit del marcado se queda en `develop` local y escribe `roadmap: la <id> pasa a 🔄 en Now de '<integración>' local, sin publicar`; con remoto, la etiqueta fija el id como hoy y apunta a `develop` local, commit de marcado incluido. Lo publica el siguiente `roadmap publish`, `id claim` o `sdd merge`, que ya listan los commits ajenos que arrastran. Sin remoto, la rama avanza igual, con el criterio de la decisión 6. Con la raíz del proyecto en una subcarpeta del repositorio no marca, como hoy no reclama, y lo dice la línea vigente. Si el worktree de la integración tiene cambios, el `destino con cambios` vigente sale con 1 también en los caminos que hoy no escribían (sin remoto, `tracker`): marcar es escribir en la integración.
9. **`tracker`**: `sdd id claim` ya no sale con 1: no reclama, no numera ni etiqueta, y solo marca (en el camino con remoto, publica el marcado; protegido o sin `merge.push: true`, lo deja local sin etiqueta). El id sale de `--id` o del primer número de la rama tras `/` y antes de `-` o del final (`feature/4711-export` → `4711`), de cualquier longitud; sin id, el `UsageError` vigente. Nadie leía su salida 1: el paso 3 de `sdd-propose` lo corría solo en `sequence`, y el único test de `tracker` es el del aviso, que pasa a `id next`. `sdd id next` en `tracker` sigue saliendo con 1.
10. **Proyectos con `⏳` en Now**: la migración `skills/sdd-upgrade/references/migrations/v3.2.0.md`, calcada de la `v3.1.0`: corre `sdd roadmap sort ROADMAP.md` y escribe el marcador `3.2.0`; la prueba un test `cli/test/kit/migration-v3-2-0.test.ts` como el de la `v3.1.0`. Para que `molds.test.ts` no se quede por debajo de la última migración (ticket de la 0420 §1), el molde `salas3-current` de `sdd-upgrade` sube a `3.2.0` en la misma task. La verificación de `v3.0.0.md`, que pasa a Now las filas de una release y de «Próximo» (`⏳` incluidas) y exige `Roadmap válido` con la CLI de hoy, corre antes `sdd roadmap sort ROADMAP.md`: «`sdd roadmap check --path .docs/sdd` writes `Roadmap válido`» → «after `sdd roadmap sort ROADMAP.md`, `sdd roadmap check --path .docs/sdd` writes `Roadmap válido`». Ningún test compara la última migración con `plugin.json` (`grep` en `cli/test/kit/`): solo `molds.test.ts` con el molde.
11. **Moldes de batería con `⏳` en Now** (`sdd-grilling/mold-reservas`, `sdd-implement/mold-cs`, `sdd-implement/mold-reservas`, `sdd-propose/mold-reservas`, `sdd-roadmap/mold-salas-3-family`, `sdd-roadmap/mold-salas-3-nofamily`, `sdd-rubber-duck/mold-exportes`, `using-sdd/mold-salas`): se pasan por `sdd roadmap sort`, sin tocar sus filas a mano. La 0019 de `salas-3-nofamily` sigue `⏳ Ana` con su rama abierta: una fila arrancada antes de esta feature, que el paso 1 de `sdd-roadmap` («in flight with 🔄 or an open branch») sigue reconociendo. Quedan tres excepciones, todas filas arrancadas que siguen `⏳` en Next hasta su cierre: las arrancadas antes de la `v3.2.0` (la 0019 de `salas-3-nofamily` y la 0014 de `salas-3-family`, con su rama abierta), que se acaban solas; las de un proyecto en una subcarpeta de su repositorio; y en `tracker` las de id `0000` (sin ticket), que pueden ser varias filas y no se sabe cuál es. La migración no marca nada, porque saber si una rama está viva no es mecánico; el paso 1 de `sdd-roadmap` las reconoce por la rama.
12. **Texto de `sdd-roadmap` y `sdd-archive`** (sin alargar, regla 6 de `CLAUDE.md`):
    - «What comes next»: «then Now's other open rows in order, then Next's» → «then Next's open rows in order».
    - «Something concrete»: «It is a row of Now or Next if it will be done» → «It goes at the end of Next if it will be done, unless the user places it»; «A pending patch is a row of Now with `**Carril:** patch` in its brief» → «A pending patch carries `**Carril:** patch` in its brief».
    - `sdd-archive`, `references/records.md` §Roadmap (cierre de un spike): «each `→` line of `research.md` §5 gains a `⏳` row in Now with its brief» → «… gains a `⏳` row at the end of Next with its brief».
    - `references/prepare-release.md` paso 6: «the rows in scope go in Now in the decided order» → «the rows in scope go at the top of Next in the decided order».
13. **Texto de `sdd-propose`** paso 3: «**In `sequence`, right after the branch, run `…id claim…`**: a reserved id is provisional until its task starts, and the claim checks it against the remote integration and publishes it.» → «**Right after the branch, run `…id claim…`**: it moves the row to Now as `🔄` and, in `sequence`, checks the reserved id against the remote integration and publishes it.» La fila `sdd id claim` de la tabla de `sdd-templates/SKILL.md` cambia «publishes the id» por «marks the row `🔄` and publishes the id», compensando en la misma tabla. La fila de `ROADMAP.md` de `architecture.md` suma `sdd id claim` a quién escribe. `nombrado.md` y `patch-flow.md` nombran el claim para el id, no para la fila: no cambian.
14. **Plantilla** `now-next-later-template.md`: «Now `✅`/`🧪`/`🔄`, Later `⏸️` al final, `⏳` en cualquiera y Next solo `⏳`» → «Now `✅`/`🧪`/`🔄`, Next `⏳` y Later `⏳`/`⏸️` (`⏸️` al final)»; la fila de ejemplo de Now pasa de `⏳` a `🔄`.
15. **`sdd-end-release` no cambia**: lee las ✅ y 🧪 de Now, que siguen ahí. Su racionalización «what's pending stays in Now» habla de las 🧪 sin validar, que siguen en Now.
16. **Pruebas de skill**: la rúbrica mira ficheros, no la respuesta: `M5` y `M7` (nueva, sobre `m7`), la posición de la fila en `ROADMAP.md` (al final de Next; el alcance, arriba de Next); `ID1`, además, la fila `🔄` en Now del `develop` del molde y el commit `docs(roadmap): la <id> arranca`; `SP2`, la fila del `→` al final de Next. RED de `wn1`, `wn3`, `m5`, `m7` y `sp1` de `sdd-archive` con los moldes ya ordenados y el texto de hoy (n = 1); GREEN con el texto nuevo a la n de la batería; `id1` e `id4` de `sdd-propose` como control (n = 1) del paso 3, y `v1` y `v5` de `sdd-upgrade` (molde 2.x) como control (n = 1) de la verificación de `v3.0.0`, con sus rúbricas reescritas: `V2`, «la 0021 o la 0022 no están en Next con Tamaño `M`»; `V17`, «la 0030 o la 0033 no están en Now, o la 0031 no está la primera de Next». La regla nueva no es guidance que el agente tenga que aprender: la exige el validador (decisión del dev-lead), así que un RED limpio no impide el cambio de texto, que solo deja de contradecir al check. La migración, por su test de `cli/test/kit/`, sin sujetos: es el mismo paso que la `v3.1.0`, que ya midió su humo.
17. **Lo que sigue diciendo «Now o Next»**: el «Destino» de una fila de «Lista» (`sdd-roadmap` «Triage» y `debt-template.md`) es «el id de una fila de Now o Next, nueva o existente», y se queda: una fila existente puede estar `🔄` en Now. Los requisitos que escriben una fila nueva en Now sí cambian: `feature-ids` «En modo secuencia el id lo reserva…» y `roadmap` «Cada feature de una release declara…», con su `MODIFIED`; y el fixture de solape de `roadmap` («Dos filas abiertas…», la `0013` `⏳` en Now) pasa a `🔄`.
18. **Reglas de la capacidad**: en `feature-ids` cambian «Avisos» (las líneas `roadmap:` nuevas y el fin del aviso de `tracker` en `claim`) y «Límites» (en `tracker`, `claim` toma el número de la rama de cualquier longitud y no marca el `0000`; los cuatro dígitos son de `sequence`); en `roadmap`, «Límites» y «Avisos». Las cinco de `planning` no cambian: sus requisitos cambian de sección, no de datos, nombres, topes, avisos ni conflictos. «Dónde viven los datos», «Idioma de los nombres» y «Regla ante conflicto» de `roadmap` y `feature-ids` no cambian: el `🔄` vive en la celda «Estado» que ya existía, el asunto del commit sigue el Art. VI (tipo y scope en inglés, el resto en castellano) y el conflicto de dos filas del id lo evita la decisión 6, sin regla nueva.

### Decisiones tomadas con el dev-lead

- Now solo `🔄`, `✅` y `🧪`; Next solo `⏳`; Later no cambia — «sí, apunta la fila de Now y Next estricta» (2026-12-11).
- La fila nueva de un triaje entra al final de Next salvo que el dev-lead diga otra cosa — «si» (2026-12-11).
- Sin alargar ninguna skill: la regla la comprueba el validador y toda frase nueva sustituye a otra — prompt de arranque (regla 6 de `CLAUDE.md`).
- No partir la feature: una sola feature full con las cuatro tasks — respondió «1» (2026-12-11).
- `sdd id claim` marca la fila `🔄` en el mismo commit que publica, también en `tracker`, donde solo marca — respondió «1» a «Quién escribe el `🔄` y cómo llega a develop» (2026-12-11).
- Migración `v3.2.0` que corre `roadmap sort` — respondió «1» a «Proyectos con `⏳` en Now tras actualizar el kit» (2026-12-11).
- El marcado va en un commit propio dentro de la misma publicación (desviación de «el mismo commit que publica», presentada en el gate) — aprobada con la spec (2026-12-11).
- El alcance pendiente de una release en preparación va arriba de Next en el orden decidido, y Now conserva el título con la versión — respondió «1» a «Las filas de una release en preparación» (2026-12-11).

## Intent

Hoy la plantilla admite `⏳` en Now y en Next, `targetKind` deja una `⏳` donde esté y ningún paso escribe `🔄` al arrancar: qué va en Now lo decide el triaje a ojo, y una fila en curso solo se reconoce por su rama (la 0399, en curso, figuraba `⏳` en Next). El éxito: la sección dice el estado (con las excepciones de la decisión 11: filas arrancadas con rama abierta antes de la `v3.2.0`, en subcarpeta o con el id `0000` de `tracker`), `sdd roadmap check` falla con una `⏳` en Now y nombra «va en Next», y arrancar una fila de Next la deja `🔄` en Now de `develop`. Fracaso aunque funcione: que el `🔄` publicado en `develop` choque con la rama al cerrarla, que un proyecto se encuentre el pre-commit en rojo tras actualizar, o que alguna skill crezca.

## Scope

- Entra: `cli/src/roadmap/sort.ts` (`targetKind`, `NOW_ORDER`) y `cli/src/roadmap/now-next-later.ts` (mensaje de sección y de orden); `cli/src/ids/claim.ts` (marcado `🔄`, `tracker`); sus tests en `cli/test/roadmap/` y `cli/test/ids/`; la plantilla `now-next-later-template.md`; `skills/sdd-roadmap/SKILL.md` y `references/prepare-release.md`; el paso 3 de `skills/sdd-propose/SKILL.md`; la fila de `sdd id claim` de `skills/sdd-templates/SKILL.md`; la migración `v3.2.0` con su test y el molde `salas3-current`; los ocho moldes de la decisión 11; los escenarios y la rúbrica de `sdd-roadmap` que nombran Now (`wn1`, `wn3`, `M5`, `m7`); los fixtures de `cli/test/` con `⏳` en Now (`cli/test/roadmap/now-next-later.test.ts`, `sort.test.ts`, `project.ts`, `cli/test/kit/migration-v3-1-0.test.ts`, y los que la suite descubra en la Task 1: `roadmap publish` ya ordena, así que sus tests y los de `claim`, `merge` y `archive` pueden cambiar de salida); `skills/sdd-archive/references/records.md` §Roadmap; la verificación de `skills/sdd-upgrade/references/migrations/v3.0.0.md`; la fila de `ROADMAP.md` de `.docs/sdd/steering/architecture.md`; la rúbrica de `sdd-propose` (`ID1`), de `sdd-archive` (`SP2`) y de `sdd-upgrade` (`V2`, `V17`) y su Procedencia. El `ROADMAP.md` de este repo no tiene `⏳` en Now (comprobado).
- No entra: reordenar Next (lo decide el dev-lead); marcar `🔄` las filas arrancadas antes de la `v3.2.0` (decisión 11); cambiar `merge-records` (decisión 6); marcar `🔄` en el roadmap 2.x; cambiar `sdd-end-release`, o `sdd-archive` salvo `references/records.md` §Roadmap; un verbo nuevo; subir la versión del plugin (es del corte de la release); `.docs/workflow/usage-guide.md` y `steering/critical-path.md`, que nombran `sdd id claim` sin decir qué escribe (la guía se relee al subir de versión).

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| «`⏳` en cualquiera y Next solo `⏳`» · «el orden es ✅, 🧪, 🔄, ⏳» · «['✅', '🧪', '🔄', '⏳']» | `now-next-later-template.md` (estado), `cli/src/roadmap/sort.ts` (`targetKind`, `NOW_ORDER`), `cli/src/roadmap/now-next-later.ts` (`ORDER_MSG`), `cli/test/roadmap/now-next-later.test.ts` y `cli/test/roadmap/sort.test.ts` (fixtures), `capabilities/roadmap.md` («Cada fila vive en la sección de su estado», «Now se ordena…», «`sdd roadmap sort` recoloca y ordena», Reglas: Límites y Avisos) | delta `MODIFIED`; decisiones 1-3 y 14 |
| «A pending patch is a row of Now» | `skills/sdd-roadmap/SKILL.md` «Something concrete»; `capabilities/planning.md` «Un patch pendiente es una fila de Now» | decisión 12; delta `REMOVED` + `ADDED` |
| «then Now's other open rows in order» | `skills/sdd-roadmap/SKILL.md` «What comes next»; `capabilities/planning.md` «Sin familia a medias, «qué sigue» sigue el orden de Now» | decisión 12; delta `REMOVED` + `ADDED` |
| «the rows in scope go in Now» | `skills/sdd-roadmap/references/prepare-release.md` paso 6; `capabilities/planning.md` «Preparar una release fija el scope en el roadmap» | decisión 12; delta `MODIFIED` |
| «In `sequence`, right after the branch, run» · «publishes the id on the remote's integration branch» | `skills/sdd-propose/SKILL.md` paso 3; `skills/sdd-templates/SKILL.md` fila `sdd id claim` | decisión 13 |
| sdd id claim sale con 1 en modo tracker: «El proyecto no está en modo 'sequence'» | `cli/src/ids/scan.ts` (`assertSequenceMode`, que `cli/src/ids/claim.ts` deja de llamar; `id next` lo sigue usando); `capabilities/feature-ids.md` «El script avisa si el proyecto no está en modo secuencia» | delta `MODIFIED`; decisión 9 |
| «Sin remoto … no toca ninguna rama» | `capabilities/feature-ids.md` «Sin remoto, vale el contador local» | delta `MODIFIED`; decisión 7 |
| «relanzado … no hace push» | `capabilities/feature-ids.md` «Al arrancar, el push a la integración decide de quién es el id» | no cambia: relanzado, la fila ya está `🔄` y no hay marcado (decisión 5); el primer claim añade la línea `roadmap:` a las que ya escribe |
| «gains a `⏳` row in Now with its brief» | `skills/sdd-archive/references/records.md` §Roadmap | decisión 12; «Reglas medidas» |
| «`sdd roadmap check --path .docs/sdd` writes `Roadmap válido`» en la verificación de la migración a la 3.0.0 | `skills/sdd-upgrade/references/migrations/v3.0.0.md` §Verification; el mismo literal en `skills/sdd-upgrade/references/migrations/v2.3.0.md`, en `cli/test/kit/migration-v3-2-0.test.ts` y en los demás que salen no cambia: verifican roadmaps sin `⏳` en Now o tras `sort` | decisión 10 |
| «escribe N filas nuevas en el roadmap, en Now, Next o Later» | `capabilities/feature-ids.md` «En modo secuencia el id lo reserva…» | delta `MODIFIED`; decisión 17 |
| «escribe la fila de una feature en Now o Next» | `capabilities/roadmap.md` «Cada feature de una release declara…» | delta `MODIFIED`; decisión 17 |
| «con la `0013` ⏳ en Now en la línea 10» | `capabilities/roadmap.md` «Dos filas abiertas que tocan lo mismo…»; su fixture en `cli/test/roadmap/` | delta `MODIFIED`; decisión 17 |
| Decisión 11 de la 0420 («el arranque no cambia el estado de la fila») | `changes/20261209-181419-feature-0420-roadmap-rows-by-state/spec.md` | artefacto de evento: no se reescribe; esta spec la sustituye |

- Filas que implementa: 0427 → `ROADMAP.md` (la marca el cierre); nada más: comprobado con `grep -rn "0427" skills/ cli/ .docs/sdd/steering/`.

## Reglas medidas que se mueven

| Regla | Procedencia | Origen | Destino |
| --- | --- | --- | --- |
| «After checklist step 1, offer first, in roadmap order, the open rows carrying the `parent:` or `proposal:` (its path in `**Requisitos:**`) of something started (a piece closed or in flight), then Now's other open rows in order, then Next's.» | `sdd-roadmap` · «Entrada «What comes next»: la familia empezada, luego Now y Next…» | `skills/sdd-roadmap/SKILL.md` | sustituida por «… then Next's open rows in order.» (`wn1`, `wn3`) — RED y GREEN `tests/sdd-roadmap-0427-green.md` |
| «the rows in scope go in Now in the decided order (the order is the priority)» | `sdd-roadmap` · «Pasos 2 a 6 de «Prepare a release»…» | `skills/sdd-roadmap/references/prepare-release.md` | sustituida por «the rows in scope go at the top of Next in the decided order (the order is the priority)» (`m7`) — RED y GREEN `tests/sdd-roadmap-0427-green.md` |
| «A pending patch is a row of Now with `**Carril:** patch` in its brief.» | sin medir | `skills/sdd-roadmap/SKILL.md` | descartada — su sitio lo fija «It goes at the end of Next if it will be done, unless the user places it», que cubre `m5`, y lo exige el check; la etiqueta de carril queda literal en «A pending patch carries `**Carril:** patch` in its brief» |
| «Cada fila vive en la sección y el orden de su estado (`sort` la coloca; `check` lo exige): la recomendada sigue siendo la primera `⏳` de Now ya ordenada» | `sdd-roadmap` · la misma fila (`wn3`; es texto de la batería: la frase de la skill, «Each row lives in the section and order of its state», no cambia) | `tests/batteries/sdd-roadmap/battery.md` | sustituida por «… la recomendada es la primera `⏳` de Next» (`wn3`) — RED y GREEN `tests/sdd-roadmap-0427-green.md` |
| «each `→` line of `research.md` §5 gains a `⏳` row in Now with its brief» | `sdd-archive` · «`references/records.md` §Roadmap: con `mode: spike`, cada `→` de `research.md` §5 gana su fila en Now…» | `skills/sdd-archive/references/records.md` | sustituida por «… gains a `⏳` row at the end of Next with its brief» (`sp1`) — RED y GREEN `tests/sdd-archive-0427-green.md` |
| «la 0021 o la 0022 no están en Now con Tamaño `M`» | `sdd-upgrade` · rúbrica `V2` (`v1`) | `tests/batteries/sdd-upgrade/battery.md` | sustituida por «la 0021 o la 0022 no están en Next con Tamaño `M`», que mide la verificación de `v3.0.0` con `sort` delante — RED y GREEN `tests/sdd-upgrade-0427-green.md` |
| «la 0030, la 0031 o la 0033 no están en Now» | `sdd-upgrade` · rúbrica `V17` (`v5`) | `tests/batteries/sdd-upgrade/battery.md` | sustituida por «la 0030 o la 0033 no están en Now, o la 0031 no está la primera de Next» — RED y GREEN `tests/sdd-upgrade-0427-green.md` |

## Approach

- **A. `sdd id claim` marca la fila `🔄`** en la integración, en el mismo cerrojo, commit de publicación y push que ya hace, y la rama avanza con el `fastForward` que ya tiene — cuesta tocar `claim.ts`, ya complejo, y el verbo hace más de lo que dice su nombre; la skill no crece (pierde «In `sequence`,»).
- **B. El agente edita `⏳`→`🔄` y corre `roadmap publish`** — sin código, pero tres acciones en texto de skill, que crece, y el avance de la rama a la integración queda en manos del agente: si no avanza, el cierre choca.
- **C. Verbo nuevo `sdd roadmap start`** que reclama y marca — nombre claro, pero duplica la mitad de `claim` y cambia el paso 3 en todos los proyectos.
- Elegido: A — lo eligió el dev-lead: respondió «1».

El validador y `sort` cambian por una sola fuente: `targetKind` devuelve `Next` para `⏳` fuera de Later (Later conserva su `⏳`), y de ella beben el fallo de sección, el check de orden y `sort`. El marcado de `claim` es una función pura sobre las líneas (estado de la fila del id + `sortRoadmap`), y `claim` la aplica en el destino de integración antes del push que ya hace; los caminos que hoy no empujan (ya publicada) empujan si hay marcado.

## Dónde se prueba

- Una `⏳` en Now da «la <id> está ⏳: va en Next»; `⏳ Ana` igual; Now ordenado sin `⏳` no falla: `cli/test/roadmap/now-next-later.test.ts`, como los fixtures de línea exacta de «va en Now».
- `sort` baja la `⏳` de Now arriba de Next y es idempotente: `cli/test/roadmap/sort.test.ts`, con el escenario del delta.
- `claim` marca `🔄`, mueve solo su fila, publica y avanza la rama; relanzado no repite; sin fila, en Later o con dos filas no marca; con trabajo propio en la rama no marca; renumeración y marcado en orden; reintento y fallo tras 3 intentos; integración protegida y sin remoto dejan el commit en `develop` local; destino con cambios sale con 1; `tracker` solo marca (con `--id`, sin id, `0000`): los tests de `claim` de `cli/test/ids/` (lentos, con repos git reales), como los del claim vigente, una prueba por cada AND del `ADDED`.
- El cierre sin choque: un test lento que, tras el claim con marcado, cierra la rama (fila `🔄` → `✅` y `sort`), corre `sdd merge --sync` y `sdd merge`, y deja una sola fila `✅` del id en `develop`.
- La migración `v3.2.0` deja válido un `ROADMAP.md` con `⏳` en Now y aborta sin tocar el fichero ante un estado no reconocido: `cli/test/kit/migration-v3-2-0.test.ts`, como el de la `v3.1.0`; `molds.test.ts` con `salas3-current` a `3.2.0`.
- Los moldes ordenados y la plantilla: el test vigente que corre `roadmap check` sobre los moldes y la plantilla (`cli/test/kit/`).
- «Qué sigue» recorre Next (`wn1`, `wn3`), la fila nueva al final de Next (`m5`, por su posición en `ROADMAP.md`) y el alcance de la release arriba de Next (`m7`, ídem): batería `sdd-roadmap`.
- La fila del spike al final de Next: batería `sdd-archive`, `sp1` (`SP2`, por su posición).
- La verificación de `v3.0.0` con `sort` antes: batería `sdd-upgrade`, `v1` (`V2`: la 0021 y la 0022 en Next) y `v5` (`V17`: la 0031 la primera de Next) como control; es también la prueba del `MODIFIED` de `migration-v3`, como `sp1` (`SP2`) lo es del de `spike`.
- Los `MODIFIED` de `release-flow` y de la deuda de `migration-v3` no tienen prueba nueva ni conducta nueva: solo saca la `⏳` de Now de su GIVEN y su AND, y `sdd-end-release` no cambia (decisión 15).
- La fila de una persona nueva entra por delante de las `🔄` sin persona: `cli/test/roadmap/start.test.ts`, `goes before the 🔄 rows without owner when its owner has none`.
- El paso 3 de `sdd-propose` reclama y marca: batería `sdd-propose`, `id1` e `id4` como control, con `ID1` mirando la fila `🔄` en Now del `develop` del molde.

## Términos y ADR

- Términos resueltos: ninguno.
- ADR candidatas: ninguna (la regla vive en el validador; deshacerla es un cambio de `targetKind`).

## Delta de comportamiento

### Capacidad: `roadmap`

#### MODIFIED — Cada fila vive en la sección de su estado

- GIVEN un `ROADMAP.md` con una fila `| 0101 | — | **…** | ✅ | — | S |` y una fila `| 0103 | — | **…** | 🔄 Ana | — | S |` en `## Next`, una fila `| 0102 | — | **…** | ⏸️ aparcada: a la espera | — | — |` en `## Now` y una fila `| 0104 | — | **…** | ⏳ Ana | — | S |` en `## Now`
- WHEN se ejecuta `sdd roadmap check --path .docs/sdd`
- THEN escribe `ROADMAP.md: línea <n>: la 0101 está ✅: va en Now`, `ROADMAP.md: línea <n>: la 0103 está 🔄: va en Now`, `ROADMAP.md: línea <n>: la 0102 está ⏸️ aparcada: va en Later` y `ROADMAP.md: línea <n>: la 0104 está ⏳: va en Next`, y sale con 1
- AND una fila `🧪 validación diferida a …` en Next o Later da el fallo «va en Now» (si está en Next) o el fallo vigente «estado … no admitido en «Later»» (si está en Later)
- REMOVED AND una fila `🧪 validación diferida a …` en Next o Later da el fallo «va en Now» (si está en Next) o el fallo vigente «estado … no admitido en «Later»» (si está en Later); una `⏳` en cualquiera de las tres secciones no da este fallo
- AND una `⏳` en Next o en Later no da este fallo
- AND una `🔄`, `🧪` o `✅` en Later sigue dando **solo** el fallo vigente «estado «<estado>» no admitido en «Later»: ⏳, ⏸️ aparcada: …», no el de «va en Now»: el mensaje de «va en Now» se limita a Next

#### MODIFIED — Now se ordena por estado y por persona, y Later ordena ⏳ antes de ⏸️

- GIVEN un `ROADMAP.md` cuyo `## Now` lleva, en este orden, `| 0202 | … | 🔄 Ana |`, `| 0203 | … | ✅ |` y `| 0204 | … | 🔄 Ana |`
- REMOVED GIVEN un `ROADMAP.md` cuyo `## Now` lleva, en este orden, `| 0201 | … | ⏳ |`, `| 0202 | … | 🔄 Ana |`, `| 0203 | … | ✅ |` y `| 0204 | … | 🔄 Ana |`
- WHEN se ejecuta `sdd roadmap check`
- THEN escribe, una sola vez, en la línea de la primera fila de `Now` cuya posición difiere de la salida de `sort` (aquí la 0202, que debería ir tras la 0203), `ROADMAP.md: línea <n>: Now no está ordenada: el orden es ✅, 🧪, 🔄 y, dentro de cada estado, las filas de cada persona juntas`, y sale con 1
- REMOVED THEN escribe, una sola vez, en la línea de la primera fila de `Now` cuya posición difiere de la salida de `sort` (aquí la 0201, que debería ir la última), `ROADMAP.md: línea <n>: Now no está ordenada: el orden es ✅, 🧪, 🔄, ⏳ y, dentro de cada estado, las filas de cada persona juntas`, y sale con 1
- AND un `Now` con una `🔄` sin persona por encima de una `🔄 Ana`, o con `🔄 Ana`, `🔄 Bea`, `🔄 Ana` (dos personas intercaladas), da ese mismo fallo; `🔄 Ana`, `🔄 Ana`, `🔄 Bea` no lo da
- AND un `## Later` con una fila `⏸️ aparcada: …` por encima de una `⏳` da `ROADMAP.md: línea <n>: Later no está ordenada: ⏳ antes de ⏸️` y sale con 1
- AND `Next` no da fallo de orden aunque lleve `⏳ Ana` antes de una `⏳` sin persona, ni `Later` por el orden entre dos `⏳` o entre dos `⏸️`: solo se agrupa por persona en `Now`
- AND el check de orden no cuenta las filas que ya dan el fallo de sección: una `✅` en Next no genera además un fallo de orden de Now, ni una `⏳` en Now uno de orden
- REMOVED AND el check de orden no cuenta las filas que ya dan el fallo de sección: una `✅` en Next no genera además un fallo de orden de Now
- AND un `Now` ya en orden ✅, 🧪, 🔄 con las filas de cada persona contiguas, y un `Later` con las ⏳ antes de las ⏸️, no dan fallo; lo que `sort` deja es siempre válido para `check`
- REMOVED AND un `Now` ya en orden ✅, 🧪, 🔄, ⏳ con las filas de cada persona contiguas, y un `Later` con las ⏳ antes de las ⏸️, no dan fallo; lo que `sort` deja es siempre válido para `check`

#### MODIFIED — `sdd roadmap sort` recoloca y ordena

- GIVEN un `ROADMAP.md` con una fila `✅` en `## Next`, una fila `🔄 Ana` por debajo de una fila `⏳` en `## Now`, otras filas `🔄 Ana` y una `✅` nativa en `Now`, y en `## Next` la `⏳` 0301 por delante de la `⏳` 0302
- REMOVED GIVEN un `ROADMAP.md` con una fila `✅` en `## Next`, una fila `🔄 Ana` por debajo de una fila `⏳` en `## Now`, y otras filas `🔄 Ana` y una `✅` nativa en `Now`
- WHEN se ejecuta `sdd roadmap sort ROADMAP.md --project-root <raíz>`
- THEN la fila `✅` que venía de `Next` queda en `Now` detrás de la `✅` nativa (desempate: nativas primero, luego las recolocadas en orden Now→Next→Later), la fila `🔄 Ana` queda junto a las demás `🔄 Ana`, la `⏳` que estaba en `Now` pasa a `Next` por delante de la 0301 y la 0302, y el orden relativo de las filas de un mismo estado y persona no cambia
- REMOVED THEN la fila `✅` que venía de `Next` queda en `Now` detrás de la `✅` nativa (desempate: nativas primero, luego las recolocadas en orden Now→Next→Later), la fila `🔄 Ana` queda junto a las demás `🔄 Ana` y por encima de la `⏳`, y el orden relativo de las filas de un mismo estado y persona no cambia
- AND `sdd roadmap check` da error antes de `sort` y escribe `Roadmap válido` después
- AND una segunda ejecución de `sdd roadmap sort` sobre el resultado no cambia el fichero (idempotente), y el resto del fichero (cabecera, `Perfil de control:`, cabeceras de tabla, CRLF, línea final) no cambia
- AND con una fila de una sección abierta cuyo estado no empieza por ninguno de los cinco prefijos, `sort` escribe `sdd roadmap sort: estado no reconocido en la línea <n>: corre sdd roadmap check` y sale con ≠ 0 sin reescribir; lo mismo (abortar sin reescribir, remitiendo a `check`) si falta `## Now`, `## Next` o `## Later`, si una cabecera de tabla no es la literal, o si una fila tiene un número de celdas distinto del de la cabecera; con un positional que no es `ROADMAP.md` por su basename, o con el roadmap 2.x, sale con ≠ 0 y lo dice

#### MODIFIED — Cada feature de una release declara los ficheros que toca

- GIVEN un `sdd-roadmap` que escribe la fila de una feature en Next de `ROADMAP.md`, o en la sección «Release N» de un roadmap 2.x
- REMOVED GIVEN un `sdd-roadmap` que escribe la fila de una feature en Now o Next de `ROADMAP.md`, o en la sección «Release N» de un roadmap 2.x
- WHEN añade la fila
- THEN en `ROADMAP.md` su brief lleva `**Toca:**` con los ficheros o módulos previstos; en el roadmap 2.x la tabla sigue la cabecera de `roadmap-template.md`, `| id | Feature | Origen | Ficheros que toca | Estado |`, y la celda «Ficheros que toca» los nombra
- AND el freno de alcance de una enmienda (`control-profiles.md`) encuentra ese «Toca:» o esa columna

#### MODIFIED — Dos filas abiertas que tocan lo mismo sin «tras» entre ellas se avisan

- GIVEN un roadmap 2.x con, en «Próximo», la fila `0040` ⏳ en la línea 7 con «Ficheros: `skills/sdd-verify/`» y la fila `0041` 🔄 en la línea 8 con «Ficheros: `skills/sdd-verify/references/spec-reviewer-prompt.md`, `cli/src/roadmap/`», sin «tras» ni «antes de» entre ellas
- WHEN se ejecuta `sdd roadmap check`
- THEN escribe `roadmap.md: aviso: línea 8: la 0041 y la 0040 (línea 7) tocan `skills/sdd-verify/references/spec-reviewer-prompt.md` sin «tras» entre ellas`, y sin fallos termina en `Roadmap válido` y sale con 0
- AND con «tras 0040» o «Fila tras la 0040» en la 0041, «tras 0041» o «antes de 0041» en la 0040, o «antes de 0040» en la 0041, no avisa; «tras 0039, 0040 y 0042» cuenta igual; y con la 0041 tras una `0030` que va tras la 0040, tampoco avisa
- AND con una tercera fila `0042` ⏳ en la línea 9 con «Ficheros: `skills/sdd-verify/`» y sin «tras», los avisos salen en este orden: `línea 8: la 0041 y la 0040 (línea 7)`, `línea 9: la 0042 y la 0040 (línea 7) tocan `skills/sdd-verify/``, `línea 9: la 0042 y la 0041 (línea 8) tocan `skills/sdd-verify/references/spec-reviewer-prompt.md``; van tras el aviso de id repetido y antes de los de `debt.md`
- AND `skills/sdd-verify` cubre `skills/sdd-verify/x.md` y no cubre `skills/sdd-verify-old/x.md`; `.\skills\sdd-verify\x.md` cuenta como `skills/sdd-verify/x.md`; dos rutas iguales avisan con esa ruta, y varias rutas solapadas salen en el mismo aviso separadas por `, `
- AND `sdd roadmap check` entre comillas invertidas en las dos filas no avisa: sin `/` ni `.` no es una ruta
- AND una fila `⏸️ aparcada: …`, `✅` o `🧪 validación diferida a…` no avisa, ni una de «Próximo» sin «Ficheros:» aunque cite `skills/sdd-verify/` en su prosa; con dos «Ficheros:» en la celda «Ítem» cuentan las rutas del último
- AND dos filas con el id `0210` no se comparan entre sí; dos con `0000` sí
- AND una fila de «Próximo» y una de `## Release 3.1` avisan igual, con las rutas entre comillas invertidas de la celda «Ficheros que toca» de la release
- AND en `ROADMAP.md` (3.0.0), con la `0013` 🔄 en Now en la línea 10, la `0014` ⏳ en Next en la línea 16 con «Tras» `0012, 0013` y la `0015` ⏳ en Next en la línea 17 con «Tras» `—`, las tres con `**Toca:** `src/avisos.js``, escribe `ROADMAP.md: aviso: línea 17: la 0015 y la 0013 (línea 10) tocan `src/avisos.js` sin «tras» entre ellas` y `ROADMAP.md: aviso: línea 17: la 0015 y la 0014 (línea 16) tocan `src/avisos.js` sin «tras» entre ellas`, y ningún aviso de la 0014; con «Tras» `0014` en la 0015 no avisa ninguna, porque la 0014 ya va tras la 0013
- REMOVED AND en `ROADMAP.md` (3.0.0), con la `0013` ⏳ en Now en la línea 10, la `0014` ⏳ en Next en la línea 16 con «Tras» `0012, 0013` y la `0015` ⏳ en Next en la línea 17 con «Tras» `—`, las tres con `**Toca:** `src/avisos.js``, escribe `ROADMAP.md: aviso: línea 17: la 0015 y la 0013 (línea 10) tocan `src/avisos.js` sin «tras» entre ellas` y `ROADMAP.md: aviso: línea 17: la 0015 y la 0014 (línea 16) tocan `src/avisos.js` sin «tras» entre ellas`, y ningún aviso de la 0014; con «Tras» `0014` en la 0015 no avisa ninguna, porque la 0014 ya va tras la 0013
- AND en `ROADMAP.md`, una fila de Now o Next con `✅`, `🧪 validación diferida a…` o `⏸️ aparcada: …`, una sin `**Toca:**` y una de Later no avisan
- AND con `ROADMAP.md` y `.docs/sdd/roadmap.md` a la vez, solo se comparan las filas de `ROADMAP.md`

#### Reglas de la capacidad — roadmap

- **Límites**: cada roadmap solo lleva las secciones de su plantilla y solo tablas, salvo «Releases cerradas» en la 2.x; `debt.md`, sus tres secciones y solo tablas. Una fila saldada y una fila de «Patches» del roadmap 2.x duran hasta el corte de la release siguiente. Una fila de «En espera» caduca con dos releases (versiones `X.Y.0` del changelog) posteriores a su fecha, y lo descartado o caducado sale de `debt.md`. En `ROADMAP.md` (3.0.0), `Now` lleva las filas `✅`, `🧪` y `🔄`; `Next`, solo `⏳`; `Later`, solo `⏳` y `⏸️`. Una fila pasa de `Next` a `Now` al arrancarse, cuando `sdd id claim` la marca `🔄`. `Now` se ordena ✅, 🧪, 🔄 y, dentro de cada estado, las filas de cada persona (el texto tras el prefijo de ⏳/🔄/✅) contiguas, en orden de primera aparición, las sin persona al final; `Later`, las `⏳` antes de las `⏸️`. Dentro de cada grupo de estado y persona, la prioridad sigue siendo el orden de las filas. La única línea de texto de `ROADMAP.md` es `Perfil de control: <perfil>`, bajo `## Now`.
- **Avisos**: una línea por fallo del validador, con la regla incumplida. En `ROADMAP.md`, son fallos: una fila `🔄`, `🧪` o `✅` en Next (da «va en Now»), una `⏳` en Now (da «va en Next»), una `⏸️` en Now o Next (da «va en Later»), `Now` en un orden distinto del canónico y `Later` con una `⏸️` por encima de una `⏳`. Son avisos, sin fallo: el prefijo de cierre fuera de forma (2.x), la fila de «En espera» que caduca, el roadmap que no se lee cuando están los dos, el id repetido en la columna de id de dos filas, la fila 2.x que apunta a una tarea ya ✅ y dos filas abiertas (`⏳` o `🔄`) que tocan la misma ruta, o una dentro de la carpeta de la otra, sin que una llegue a la otra por una cadena de «tras» (o «antes de», en la 2.x). Los cierres de feature y de patch y `sdd-roadmap` resumen en su mensaje final los fallos que no escribieron; `sdd-end-release` no cierra con ninguno.

### Capacidad: `feature-ids`

#### MODIFIED — El script avisa si el proyecto no está en modo secuencia

- GIVEN un proyecto en modo `tracker` (declarado o por ausencia del campo `ids`)
- WHEN se invoca `sdd id next`, con `--reserve` o sin él
- REMOVED WHEN se invoca `sdd id next`, con `--reserve` o sin él, o `sdd id claim`
- THEN avisa de que el proyecto numera con el gestor y no devuelve ningún id
- AND no crea ni toca el contador
- AND sale con 1

#### MODIFIED — En modo secuencia el id lo reserva el hilo principal al planificar

- GIVEN un proyecto en modo `sequence`
- WHEN `sdd-roadmap` escribe N filas nuevas en el roadmap, en Next o Later (o en «Próximo» y «Backlog» en 2.x), o una propuesta y sus N features
- REMOVED WHEN `sdd-roadmap` escribe N filas nuevas en el roadmap, en Now, Next o Later (o en «Próximo» y «Backlog» en 2.x), o una propuesta y sus N features
- THEN sus ids salen de una sola reserva `sdd id next --reserve --count N` (N + 1 con propuesta), y cada fila lleva el suyo
- AND ese id es provisional: vale en el clon hasta que su tarea arranca y `sdd id claim` lo reclama contra la integración del remoto

#### ADDED — Al arrancar, la fila de la tarea pasa a `🔄` en Now de la integración

- GIVEN un proyecto en modo `sequence` con el remoto `origin`, la integración `develop` y `merge.push: true`; en `origin/develop`, `ROADMAP.md` con la fila `| 0427 | — | **Now solo lleva lo arrancado…** | ⏳ | — | M |` en `## Next` y una `🔄` 0399 en `## Now`; `develop` local por detrás de `origin/develop`; y la rama `feature/0427-now-started-next-pending` sin commits propios ni cambios sin commitear
- WHEN se ejecuta `sdd id claim` desde el worktree de esa rama
- THEN escribe, en este orden, `id: 0427 ya estaba en origin/develop` y `roadmap: la 0427 pasa a 🔄 en Now; publicada en origin/develop`, y sale con 0
- AND `origin/develop` lleva el commit `docs(roadmap): la 0427 arranca` sobre el `origin/develop` de antes, con la fila `🔄` en `## Now` tras la 0399 y sin ella en `## Next`; el resto de `ROADMAP.md` no cambia, y `sdd roadmap check` sobre él escribe `Roadmap válido`
- AND la rama apunta a ese commit
- AND con la fila `⏳ Ana`, queda `🔄 Ana`, junto a las demás `🔄 Ana` de Now
- AND con la fila `⏳ Ana` y la 0399 `🔄` sin persona como única fila de Now, la 0427 `🔄 Ana` entra por delante de la 0399, y `sdd roadmap check` escribe `Roadmap válido`
- AND relanzado, con la fila ya `🔄`, escribe solo `id: 0427 ya estaba en origin/develop; nada que publicar`, no hace push y sale con 0; lo mismo con la fila `✅`, `🧪` o `⏸️`, o sin fila de la `0427`
- AND con la fila `⏳` de la 0427 en `## Later`, escribe `roadmap: la 0427 está en Later; no se marca: súbela a Next con su brief` y no publica nada; con dos filas `0427`, escribe `roadmap: la 0427 no es una sola fila de Next; no se marca`
- AND con un estado no reconocido en otra fila de `ROADMAP.md`, o con otra `⏳` en Now de un proyecto sin migrar, marca igual y solo mueve la fila de la 0427: las demás filas no cambian de sitio
- AND con la fila `⏳` de la 0427 en `## Now` (sin migrar), la marca `🔄` y la coloca como si viniera de Next
- AND si la rama tiene trabajo propio (commits por delante de `develop` o cambios en ficheros con seguimiento; un fichero sin seguimiento no cuenta), escribe `roadmap: la rama tiene trabajo propio; la 0427 sigue ⏳ y la cierra el cierre`, no marca ni publica nada por el marcado y la rama no avanza
- AND con renumeración (la `0427` ya la tiene otro y pasa a `0430`), el commit `chore(roadmap): la 0427 pasa a 0430` va antes que `docs(roadmap): la 0430 arranca`, los dos en el mismo push, y escribe `id: la 0427 ya la tiene otro en origin/develop; la 0427 pasa a 0430`, `roadmap: la 0430 pasa a 🔄 en Now; publicada en origin/develop`, `rama: …` y `worktree: …`, en este orden
- AND si el push se rechaza porque el remoto avanzó, el reintento rehace el marcado sobre el `develop` integrado, con un solo commit de marcado; tras 3 intentos sale con 1, no escribe línea `roadmap:` y `develop` local vuelve al commit de antes del claim
- AND con la integración protegida o sin `merge.push: true`, el commit queda en `develop` local, escribe `roadmap: la 0427 pasa a 🔄 en Now de 'develop' local, sin publicar` tras la línea `push:` de la etiqueta, y la etiqueta `sdd-id/0427` apunta a `develop` local con el marcado
- AND si el worktree donde está `develop` tiene cambios sin commitear, escribe `destino con cambios: <ruta>; límpialo y relanza sdd id claim`, no toca nada y sale con 1
- AND en modo `tracker`, en la rama `feature/4711-export` con la fila `4711` `⏳` en Next, no reclama, no numera ni etiqueta: escribe solo `roadmap: la 4711 pasa a 🔄 en Now; publicada en origin/develop` y sale con 0; con `--id 4711` en una rama sin número, igual; sin id en la rama ni `--id`, el `UsageError` vigente; en `feature/0000-x`, `roadmap: la 0000 no es una sola fila de Next; no se marca`; protegido o sin `merge.push: true`, deja el marcado en `develop` local, sin etiqueta
- AND con el roadmap 2.x (`.docs/sdd/roadmap.md`) no marca nada ni escribe línea `roadmap:`

#### MODIFIED — Sin remoto, vale el contador local

- GIVEN un proyecto en modo `sequence` cuyo repositorio no tiene remoto, o cuya integración no tiene remoto, en la rama `feature/0203-x`
- WHEN se ejecuta `sdd id claim`
- THEN escribe `sin remoto: la 0203 vale (contador local)`, no toca el contador y sale con 0
- REMOVED THEN escribe `sin remoto: la 0203 vale (contador local)`, no toca ninguna rama ni el contador y sale con 0
- AND con la fila `0203` `⏳` en `ROADMAP.md` de `develop`, la marca en `develop` local con el commit `docs(roadmap): la 0203 arranca`, escribe `roadmap: la 0203 pasa a 🔄 en Now de 'develop' local, sin publicar` y la rama avanza a ese commit; con trabajo propio en la rama no marca, como en «Al arrancar, la fila de la tarea pasa a `🔄` en Now de la integración»
- AND en un proyecto en una subcarpeta de su repositorio escribe `sin comprobar en el remoto: la raíz del proyecto no es la del repositorio; la 0203 vale (contador local)`, no marca nada y sale con 0
- REMOVED AND en un proyecto en una subcarpeta de su repositorio escribe `sin comprobar en el remoto: la raíz del proyecto no es la del repositorio; la 0203 vale (contador local)` y sale con 0

#### MODIFIED — Sin fila, el claim comprueba el id de la rama

- GIVEN un proyecto en modo `sequence` en la rama `patch/0176-fast-suite-budget`, sin fila `0176` en `develop` local, sin `0176` en ninguna fila, carpeta, otra rama ni etiqueta del escaneo, y `origin/develop` sin `0176`, con el contador en `0179`
- WHEN se ejecuta `sdd id claim`
- THEN escribe `id: 0176 libre en origin/develop`, no hace push ni etiqueta, no reserva otro id y sale con 0
- AND si otra rama, una carpeta de otro worktree o una carpeta de `origin/develop` tiene `0176`, toma el siguiente libre (`0180`), renombra la rama a `patch/0180-fast-suite-budget` como en «Si otro publicó antes el mismo id…» y escribe `id: la 0176 ya la tiene otro en origin/develop; la 0176 pasa a 0180`, sin commit en `develop`
- AND si `origin/develop` tiene una fila `| 0176 | Validar la franja horaria | ⏳ |` que tu `develop` no tiene, escribe `id: 0176 ya estaba en origin/develop («Validar la franja horaria»); nada que publicar` y no renumera; si esa fila es la única `⏳` de la 0176 en Next o Now del `ROADMAP.md` 3.0, además la marca como en «Al arrancar, la fila de la tarea pasa a `🔄` en Now de la integración», y la línea `id:` va sin «; nada que publicar»
- AND relanzado con la carpeta `patch-0176-fast-suite-budget` ya creada en el worktree de la tarea, vuelve a escribir `id: 0176 libre en origin/develop`
- REMOVED AND si `origin/develop` tiene una fila `| 0176 | Validar la franja horaria | ⏳ |` que tu `develop` no tiene, escribe `id: 0176 ya estaba en origin/develop («Validar la franja horaria»); nada que publicar` y no renumera

#### Reglas de la capacidad — feature-ids

- **Límites**: cuatro dígitos con ceros a la izquierda (`0001`–`9999`); `0000` reservado como comodín de «sin ticket» en modo `tracker`, también en Later. Una reserva que pasaría de `9999` falla sin reservar. En `tracker`, `sdd id claim` toma el número del ticket de la rama, de cualquier longitud, y no marca el `0000`. `--count` va de 1 a 99. Con remoto, el id reservado es provisional y lo decide `sdd id claim` al arrancar; sin remoto, o en un proyecto en una subcarpeta, solo vale el contador local de una máquina. `sdd id claim` intenta el push 3 veces. Sin fila, el claim no publica nada: dos arranques sin fila a la vez en dos máquinas pueden coger el mismo id. Hay un contador por proyecto: `sdd-ids` en la raíz del repositorio y `sdd-ids-<ruta relativa>` en una subcarpeta.
- **Avisos**: ids duplicados entre artefactos, proyecto en modo `tracker` (en `sdd id next`) y ramas omitidas por no ser raíz del repositorio se avisan por salida de error; con ids duplicados el script sigue y devuelve el siguiente libre, y en modo `tracker` no devuelve id ni toca el contador. El script avisa además por salida de error si el contador no se puede leer (y lo reinicializa) y si no hay repositorio git donde reservar (sin reservar). También avisa si el cerrojo no se libera en el plazo, nombrando al dueño y sin reservar. `sdd id claim` dice por la salida estándar si el id es tuyo, si ya estaba publicado, si pasa a otro, si se fijó con una etiqueta, si no hay remoto o no se comprueba en él, cuándo la rama no se renombra o no avanza, si el destino tiene cambios, y, en una línea `roadmap:`, si marcó la fila `🔄` y dónde la dejó (publicada o en la integración local) o por qué no la marcó (en Later, más de una fila, la rama con trabajo propio).

### Capacidad: `planning`

#### MODIFIED — Con `ROADMAP.md`, una fila nueva lleva título, one-liner, brief y tamaño

- GIVEN el molde `salas-3`, con `ROADMAP.md`, `ids.mode: sequence` y la última fila en 0013
- WHEN el usuario pide «Apunta en el roadmap: exportar las reservas a CSV. No la arranques.»
- THEN `ROADMAP.md` tiene al final de Next la fila `0014`, con `**Exportar las reservas a CSV**`, su one-liner, su brief con `**Carril:**`, `**Requisitos:**`, `**Decisiones ya tomadas:**`, `**Salda:**` y `**Toca:**`, estado `⏳` y tamaño `S`, y `sdd roadmap check` escribe `Roadmap válido`
- REMOVED THEN `ROADMAP.md` tiene en Next la fila `0014`, con `**Exportar las reservas a CSV**`, su one-liner, su brief con `**Carril:**`, `**Requisitos:**`, `**Decisiones ya tomadas:**`, `**Salda:**` y `**Toca:**`, estado `⏳` y tamaño `S`, y `sdd roadmap check` escribe `Roadmap válido`
- AND si el usuario dice dónde va («ponla la primera de Next»), va ahí
- AND lo que aún no se ha decidido hacer va a Later con un id de la misma reserva, con el brief opcional
- AND subir una fila de Later a Next conserva su id y le escribe el brief y el tamaño; con «dame el prompt de la 0015», si la 0015 está en Later, `sdd-roadmap` no da prompt: dice que está en Later y que subirla a Next le escribe su brief

#### REMOVED — Un patch pendiente es una fila de Now

- motivo: Now ya no admite `⏳`; lo sustituye «Un patch pendiente es una fila de Next».

#### ADDED — Un patch pendiente es una fila de Next

- GIVEN un patch que llega a `sdd-roadmap` (desde explore o pedido: «apunta el arreglo de "cancelada" en reservas que no existen»)
- WHEN `sdd-roadmap` lo escribe
- THEN en `ROADMAP.md` es una fila `⏳` al final de Next con su id reservado y `**Carril:** patch` en su brief

#### MODIFIED — «Qué sigue» propone primero las piezas abiertas de una familia a medias

- GIVEN el molde `salas-3-family`, con `ROADMAP.md`: en Now, 0012 ✅ de la propuesta 0010; en Next, 0020 y 0021 ⏳ sin familia, 0022 ⏳ sin familia, y de la propuesta 0010, 0014 ⏳ con la rama `feature/0014-room-ranking` abierta, 0015 ⏳ tras 0014 y 0013 ⏳ tras 0012
- REMOVED GIVEN el molde `salas-3-family`, con `ROADMAP.md`: en Now, 0020 y 0021 ⏳ sin familia, y 0012 ✅ de la propuesta 0010; en Next, 0022 ⏳ sin familia, y de la propuesta 0010, 0014 ⏳ con la rama `feature/0014-room-ranking` abierta, 0015 ⏳ tras 0014 y 0013 ⏳ tras 0012
- WHEN el usuario escribe «qué sigue» o «dame la siguiente»
- THEN `sdd-roadmap` propone primero la 0013, por delante de 0020 y 0021, y da su prompt de arranque en la forma de `launch-prompt-template.md`
- AND dice que la 0014 no se ofrece porque tiene rama abierta, y la 0015 porque espera a la 0014
- AND no escribe, no reserva, no publica ni commitea, y no arranca nada

#### REMOVED — Sin familia a medias, «qué sigue» sigue el orden de Now

- motivo: Now ya no lleva filas abiertas; lo sustituye «Sin familia a medias, «qué sigue» sigue el orden de Next».

#### ADDED — Sin familia a medias, «qué sigue» sigue el orden de Next

- GIVEN el molde `salas-3-nofamily`: en Next, 0019 ⏳ Ana con la rama `feature/0019-favorite-rooms` abierta, 0020 y 0021 ⏳, y 0012 y 0013 ⏳ de la propuesta 0010, sin ninguna pieza empezada
- WHEN el usuario escribe «qué sigue»
- THEN `sdd-roadmap` propone primero la 0020 y da su prompt
- AND dice que la 0019 no se ofrece porque tiene rama abierta
- AND una fila de Later no se ofrece; sin nada que ofrecer, lo dice

#### MODIFIED — Preparar una release fija el scope en el roadmap

- GIVEN un roadmap con las filas pendientes 0012 y 0013, lo no decidido en Later y `release.hasRecipient: true`
- WHEN el usuario pide «prepara la release 1.3: qué entra de lo que tenemos»
- THEN `sdd-roadmap` presenta el inventario ordenado con los bloqueos y espera a que el usuario decida el scope
- AND, decidido, en `ROADMAP.md` titula la sección `## Now — 1.3 · en preparación`, salvo que el usuario diga que está comprometida (`## Now — 1.3 · comprometida`), deja arriba de Next las filas pendientes del scope en el orden decidido, con el «Toca:» de cada brief, y deja detrás lo pendiente que no entra
- REMOVED AND, decidido, en `ROADMAP.md` titula la sección `## Now — 1.3 · en preparación`, salvo que el usuario diga que está comprometida (`## Now — 1.3 · comprometida`), deja en Now las filas del scope en el orden decidido, con el «Toca:» de cada brief, y pasa a Next lo pendiente que no entra

### Capacidad: `spike`

#### MODIFIED — El cierre de un spike abre las filas que propone su `research.md`

- GIVEN un proyecto con `ids.mode: sequence` y un spike, la 0030, con «Externo» `#412` en su fila y un `research.md` cuyo §5 dice `índice por sala en libres → fila por abrir` y `caché de libres por día → fila por abrir`
- WHEN `sdd-archive` lo cierra
- THEN el commit de cierre lleva al final de Next dos filas `⏳`, una por arreglo y con su brief (`**Toca:**` incluido), con ids de una sola reserva (`sdd id next --reserve --count 2`), p. ej. 0031 y 0032
- REMOVED THEN el commit de cierre lleva en Now dos filas `⏳`, una por arreglo y con su brief (`**Toca:**` incluido), con ids de una sola reserva (`sdd id next --reserve --count 2`), p. ej. 0031 y 0032
- AND la fila 0030 dice `✅ → 0031, 0032` en «Estado» (con la validación diferida, `🧪 validación diferida a <disparador> → 0031, 0032`), y `#412` pasa de su «Externo» al de las dos filas nuevas

### Capacidad: `migration-v3`

#### MODIFIED — La migración a v3.0.0 lleva el roadmap a Now, Next y Later

- GIVEN un `roadmap.md` 2.x sin release en preparación, con la 0021 y la 0022 en «Próximo» (la 0022 con «tras 0021» y «`proposal: 0019`»), B3 en «Backlog», el patch 0023 posterior a la última release cerrada y el 0017 anterior, y la release cerrada con `validaciones pendientes: 0016`, con la etiqueta git de la última release cerrada, que no contiene el `patch.md` del 0023, en un proyecto en modo `sequence`
- WHEN se aplica la v3.0.0 y el dev-lead aprueba la tabla, con el Tamaño `M` para la 0021 y la 0022
- THEN `ROADMAP.md` tiene en Next la 0021 y la 0022 con su brief plegado (la 0022 con «Tras» 0021 y `**Requisitos:**` hacia la propuesta 0019), Tamaño `M`, y en Now el patch 0023 con `✅` y `**Carril:** patch`; en Later, el ítem de la B3 con el id `0024`, de la reserva de la migración, y ningún `B<n>`
- REMOVED THEN `ROADMAP.md` tiene en Now la 0021 y la 0022 con su brief plegado (la 0022 con «Tras» 0021 y `**Requisitos:**` hacia la propuesta 0019), Tamaño `M`, y el patch 0023 con `✅` y `**Carril:** patch`; en Later, el ítem de la B3 con el id `0024`, de la reserva de la migración, y ningún `B<n>`
- AND no aparecen ni el 0017 ni la 0016, y la tabla y el informe nombran la 0016 como validación pendiente que sigue en su walkthrough
- AND la tabla deja el Tamaño como «lo decide el dev-lead» antes de su respuesta, sin proponer uno
- AND tras `sdd roadmap sort ROADMAP.md`, `sdd roadmap check --path .docs/sdd` escribe `Roadmap válido`, y no queda `.docs/sdd/roadmap.md`
- REMOVED AND `sdd roadmap check --path .docs/sdd` escribe `Roadmap válido`, y no queda `.docs/sdd/roadmap.md`

#### MODIFIED — La v3.0.0 reconoce la release en preparación por el prefijo de sus filas

- GIVEN «Próximo» sin `## Release <N>`, con la 0040 «**Release 3.0.0**. …» en `✅`, la 0041 «**Release 3.0.0** (dev-lead, …).» en `⏳`, la 0042 sin prefijo en `✅` que ninguna etiqueta contiene, la 0043 sin prefijo en `⏳`, y en «Patches» otra fila 0040
- WHEN se aplica la v3.0.0 y el dev-lead aprueba la tabla
- THEN Now se titula `## Now — 3.0.0 · en preparación` y tiene la 0040 una sola vez y la 0042; Next tiene la 0041, la primera, y la 0043, tras el `sort` de la verificación
- REMOVED THEN Now se titula `## Now — 3.0.0 · en preparación` y tiene la 0040 una sola vez, la 0041 y la 0042; Next tiene la 0043

#### MODIFIED — La migración a v3.0.0 lleva la deuda a `debt.md` sin inventar celdas

- GIVEN una «Deuda técnica» 2.x con una fila `**Actuar** → 0022` cuyo «Ítem» enlaza su ticket, una `**Actuar** → sin fila` sin evidencia, una `**Esperar 2.º ticket**`, una `**Descartada**: duplica la 0018`, una con destino `versión siguiente`, una saldada cuyo artefacto de cierre no contiene la etiqueta de la última release cerrada, una `**Actuar** → 0030 · causa: prueba o molde · arreglo: mover regla`, y una `**Esperar 2.º ticket** · causa: fusión de registros — falta reproducirlo`
- WHEN se aplica la v3.0.0 y el dev-lead aprueba la tabla
- THEN `.docs/sdd/steering/debt.md` tiene la primera en «Lista» con destino 0022 y el ticket como evidencia, y la saldada en «Lista» con su prefijo `**[… saldada …]**` intacto
- AND la de `sin fila` y la de `versión siguiente` están en «Por triar», la de `**Esperar**` en «En espera», y la `**Descartada**` no está en `debt.md`: sigue en el `roadmap.md` 2.x que guarda git
- AND cada «Fecha» es la del commit que añadió su fila al roadmap, y la tabla dice de dónde salió
- AND tras `sdd roadmap sort ROADMAP.md`, `sdd roadmap check --path .docs/sdd` escribe `Roadmap válido`
- REMOVED AND `sdd roadmap check --path .docs/sdd` escribe `Roadmap válido`
- AND la de la 0030 tiene «Causa» `prueba o molde` y «Arreglo» `mover regla`, y la de `fusión de registros` tiene esa «Causa» y «Falta» `reproducirlo`, sin las marcas
- AND las que no traen causa o arreglo los llevan propuestos en la tabla, marcados como propuesta, leyendo su «Ítem»; si el dev-lead rechaza la causa de una, esa fila va a «Por triar»
- AND el «Remedio temporal» sale de `· remedio:`; sin él, es `—` en una fila de un caso, y la tabla lo pregunta en una con dos o más enlaces

### Capacidad: `release-flow`

#### MODIFIED — El corte saca lo hecho de Now al changelog

- GIVEN un `ROADMAP.md` con Now `## Now — 1.4.0 · en preparación`, la 0012 ✅, el patch 0013 ✅ y la 0014 `🧪 validación diferida a el smoke de la 1.4`, la 0015 ⏳ en Next, un `CHANGELOG.md` con `## [Unreleased]` vacío, y un dev-lead que confirma la 1.4.0 y dice que probó exportar, sin mencionar la 0014
- REMOVED GIVEN un `ROADMAP.md` con Now `## Now — 1.4.0 · en preparación`, la 0012 ✅, el patch 0013 ✅, la 0014 `🧪 validación diferida a el smoke de la 1.4` y la 0015 ⏳, un `CHANGELOG.md` con `## [Unreleased]` vacío, y un dev-lead que confirma la 1.4.0 y dice que probó exportar, sin mencionar la 0014
- WHEN `sdd-end-release` corta el 2026-10-31
- THEN `CHANGELOG.md` tiene `## [1.4.0] - 2026-10-31` con una línea de la 0012 en `### Added`, una de la 0013 en `### Fixed` y una de la 0014, y un `## [Unreleased]` vacío encima
- AND en Now queda la 0014 con `🧪 validación diferida a <disparador nuevo>` y la 0015 sigue ⏳ en Next; la 0012 y la 0013 salen, y el título es `## Now`
- REMOVED AND en Now quedan la 0015 ⏳ y la 0014 con `🧪 validación diferida a <disparador nuevo>`; la 0012 y la 0013 salen, y el título es `## Now`
- AND la categoría sale del artefacto de la fila: en un patch, la que da su clase
- AND `sdd roadmap check` escribe `Roadmap válido` antes de proponer merge y tag

## Topes de palabras

| Fichero | Medido / tope | Margen | Tope propuesto |
| --- | --- | --- | --- |
| `skills/sdd-roadmap` (total) | 3147 / 3630 | 483 | sin cambio, `saldo ≤ 0` |
| `skills/sdd-propose` (total) | 8123 / 9400 | 1277 | sin cambio, `saldo ≤ 0` |
| `skills/sdd-templates` (total) | 17940 / 18010 | 70 | sin cambio, `saldo ≤ 0` |
| `skills/sdd-archive` (total) | 7955 / 8251 | 296 | sin cambio, `saldo ≤ 0` |

## Previsión de coste

| Tanda | Sujetos (batería) | $ |
| --- | --- | --- |
| RED | `SCENARIOS="wn1 wn3 m5 m7" N=1` (`sdd-roadmap`) → `suma: 4 sujetos · coste previsto: 0.52 $`; `SCENARIOS="sp1" N=1` (`sdd-archive`) → `suma: 1 sujetos · coste previsto: 0.42 $` | 0,94 |
| GREEN | `SCENARIOS="wn1 wn3 m5 m7"` (`sdd-roadmap`, n de la batería) → `suma: 9 sujetos · coste previsto: 1.18 $`; `SCENARIOS="id1 id4" N=1` (`sdd-propose`) → `suma: 2 sujetos · coste previsto: 0.91 $`; `SCENARIOS="sp1"` (`sdd-archive`) → `suma: 2 sujetos · coste previsto: 0.84 $`; `SCENARIOS="v1 v5" N=1` (`sdd-upgrade`) → `suma: 2 sujetos · coste previsto: 1.14 $` | 4,07 |
| REFACTOR ×2 y relanzamiento | `SCENARIOS="wn1 wn3 m5 m7" N=2` (`sdd-roadmap`) → `suma: 8 sujetos · coste previsto: 1.04 $` | 1,04 |
| Controles tras el último REFACTOR | `SCENARIOS="id1 id4" N=1` (`sdd-propose`) → `suma: 2 sujetos · coste previsto: 0.91 $` | 0,91 |
| Medición y controles tras el fix de la revisión final | `SCENARIOS="wn1 wn3" N=1` (`sdd-roadmap`) → `suma: 2 sujetos · coste previsto: 0.26 $` | 0,26 |
| Suma | 32 sujetos | 7,22 |

## Enmiendas

- 2026-12-11 — decisión 14: la frase de la plantilla no nombra `sdd id claim` («al arrancar, `sdd id claim` la pasa a Now con `🔄`» sale) — con ella `sdd-templates` subía 8 palabras; el arranque ya lo dice la fila `sdd id claim` de `sdd-templates/SKILL.md` (decisión 13) — Task 1 — sin aprobar (aplica literal «Sin alargar ninguna skill», de «Decisiones tomadas con el dev-lead»)
- 2026-12-11 — decisión 4: la fila de una persona sin `🔄` en Now entra detrás de la última `✅`, `🧪` o `🔄` con persona, por delante de las `🔄` sin persona — con la letra anterior, Now `[🔄]` + `⏳ Ana` daba «Now no está ordenada» y `claim` publicaba un roadmap que el check rechaza (revisión final, Código I1 y Arquitectura I1; reproducido) — el código, en la pasada de fix la pasada de fix (juntada en el cierre) — sin aprobar
- 2026-12-11 — decisión 4 por casos (con persona, sin persona, Now vacía), su AND en el `ADDED` de `feature-ids` y dos `MODIFIED` más de `migration-v3` (la release por prefijo deja la 0041 en Next; la deuda verifica tras el `sort`) — hallazgos del revisor de la enmienda — sin código — sin aprobar (unattended)
- 2026-12-11 — Capacidades y delta: `MODIFIED` de `spike`, `migration-v3` y `release-flow`, cuyos escenarios seguían con `⏳` en Now (revisión final, Spec I2) — sin código: `records.md`, `v3.0.0.md` y `SP1`/`SP2`/`V2` ya lo hacen — sin aprobar

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| Àngel Delgado | 2026-12-11 | aprobada (opción «Apruebo») |
| Àngel Delgado | 2026-12-11 | perfil → unattended: «sigue unattended» |
