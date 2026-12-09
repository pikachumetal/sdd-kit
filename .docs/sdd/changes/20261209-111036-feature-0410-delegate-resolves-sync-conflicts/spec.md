---
id: 20261209-111036-feature-0410-delegate-resolves-sync-conflicts
feature: 0410
title: En delegate, el agente resuelve el conflicto de código del sync del cierre
mode: full
status: approved
created: 2026-12-09
author: Àngel Delgado
approvers:
  - name: Àngel Delgado
    approved_at: 2026-12-09
---

# Spec — En delegate, el agente resuelve el conflicto de código del sync del cierre

🦆 Hoy, cuando al cerrar una feature la base choca con la rama en un fichero de código, el cierre se para y te pregunta, aunque ya hayas dicho que eso lo haga el agente. Con el cambio, en `delegate` y `unattended` el agente junta los dos lados: la rama añade `validateReason(reason);` al principio de `cancel()` y la base añade `logCancel(id);` en el mismo sitio, y quedan las dos. Después, otro agente que no ha resuelto lee el merge entero buscando lo que se rompe sin marcador, los tests corren enteros, sin filtro, y fusiona sin preguntarte. Si los dos lados ponen valores distintos a lo mismo (un tope de 4 y otro de 5), para en cualquier perfil, y en `pair` para siempre que el conflicto no sea Markdown que solo añade. Un fichero que los dos lados borran se resuelve solo en cualquier perfil.

Validación: agente — cambia texto de una skill y su batería, que miden los sujetos; el uso real lo valida en campo (`validation.mode: field`).

## Capacidades

- Modificadas: `archive` — quién resuelve un conflicto de la base que no es Markdown («Un conflicto de la base solo en docs que junta dos añadidos lo resuelve el agente», «El cierre arranca con la validación registrada y no edita código», «Un rojo tras el commit de cierre devuelve el trabajo a `sdd-implement` y el cierre reentra», dos requisitos nuevos, «Regla ante conflicto», «Límites» y «Avisos»)
- Modificadas: `closing-suite` — el gate tras un conflicto de código resuelto corre sin filtro («El cierre integra la base tras su commit y repite solo lo que afecta lo que trae la base»)
- Modificadas: `control-profiles` — «Regla ante conflicto»: qué conflicto resuelve una persona

## ✋ Decisiones que he tomado yo — valida estas

Review de spec propuesta: 2 revisores, dominio y técnica — señales: `MODIFIED` (dos requisitos y dos «Regla ante conflicto»), tres capacidades · tamaño: ~120 líneas en 4 ficheros de skill y la batería con sus moldes
- Dominio (opus, porque toca reglas de flujo por perfil): si el predicado de «duda» de la decisión 2 deja fuera un caso real de los tickets 0892, 0952 y 0934, y si `unattended` (decisión 8) encaja con su regla de desvío (señal: MODIFIED de «Regla ante conflicto»)
- Técnica (sonnet): si los escenarios nuevos discriminan (el RED con el kit de `develop` tiene que parar), si un `DD` sale de git como dice la decisión 7 y si las filas de «Reglas medidas que se mueven» cubren la frase que se reescribe
- Mínimo razonable: 1 revisor con los siete puntos; deja sin cubrir la mitad de la mirada técnica sobre los moldes

Review: ronda 1, 20 hallazgos, 17 aceptados; ronda 2, 10 hallazgos, 8 aceptados → review.md
- Crítico rechazado — el `DD` con `git rm` deja dos copias del fichero sin preguntar: la línea «los dos lados lo borran» es cierta para el origen, que los dos lados quitan, y las dos copias las deja ya la CLI con mergiraf (medido con `sdd merge --sync`, decisión 7). Sin mergiraf, o en un `*.md` o bajo `.docs/`, los destinos en conflicto son duda.

1. Enfoque: la regla por perfil en «Integrated base» de `merge-recipe.md`, frente a una clave nueva y a ofrecerlo como opción en la parada (ver Approach).
2. **Qué es «duda»**, que para en cualquier perfil y no resuelve **ningún** fichero del conflicto, tampoco los claros:
   - un trozo donde los dos lados ponen un valor distinto a lo mismo (`MAX_PER_DAY = 4` frente a `= 5`);
   - la misma ruta añadida por los dos lados con contenido distinto (la carpeta versionada de la 0934 §1);
   - un lado que borra o deshace lo que el otro cambió;
   - un hallazgo del revisor que el agente no sabe arreglar;
   - un rojo del gate tras resolver código que el contraste de «A red suite» da como de la rama (decisión 10).

   Lo demás (cada lado añade lo suyo, o tocan líneas distintas de un bloque) lo junta el agente. En `pair`, sin duda, resuelve lo que se resuelve en cualquier perfil (el Markdown que solo añade y el `DD`) y deja los ficheros de código a una persona, con el merge a medias.
3. **Las reglas del Markdown no cambian**: el Markdown que solo añade se resuelve en cualquier perfil, y el Markdown con dos valores o una frase reescrita por los dos lados sigue parando en todos (`m2`, `m4`). La regla nueva cubre solo los ficheros que no son Markdown, que es lo que pidió el dev-lead («el conflicto de código»).
4. **Orden**:
   1. Resolver y commitear el merge con el hook.
   2. Despachar al revisor sobre `git show --remerge-diff HEAD`, que necesita el merge commiteado.
   3. Arreglar sus hallazgos con `git commit --amend` del merge.
   4. Correr el gate sin filtro tras el último amend; `--verified-at` lleva el sha de ese `HEAD`.

   No hay segunda revisión del arreglo: lo cubre el gate entero. Si la base avanza y otro `--sync` vuelve a dar conflicto de código, se repite todo, revisor incluido (la 0892 hizo dos merges).
5. **El revisor**: un subagente `sdd-kit:effort-high` con `model: sonnet` (gama media de revisor, Art. IV), que recibe el `--remerge-diff`, el `spec.md` o el `patch.md` de la rama y el encargo de buscar lo que el merge rompe sin marcador (una llamada a algo que el otro lado renombró, una entrada duplicada, un lado que se pierde). Devuelve hallazgos; no edita.
6. **Gate sin filtro**: tras resolver un conflicto que no es Markdown, el gate corre sin `--affected` y entero si no filtra, y las suites de «Suites» corren enteras, E2E incluidos si el proyecto los declara. La línea `Gate:` nombra el comando tal como corrió, cada tarea con `(sin filtro: conflicto resuelto por el agente)`. La regla va a la viñeta «The suite on the sync merge» del paso 6 de `SKILL.md`, no a `closing-suite.md`: con la regla del gate tras el sync solo en `closing-suite.md`, el GREEN de la 0305 salió 0/2 y, de vuelta en el paso 6, 1/1 (Procedencia de `g8`).
7. **El `DD`**: `git rm <fichero>`, en cualquier perfil, con la línea `Conflicto de la base resuelto por el agente: <fichero> — los dos lados lo borran` (la del ticket de la 0934). Sin revisor: no hay contenido que revisar.
   - Un `DD` sale de un renombrado distinto por cada lado. Con `sdd merge --sync` y mergiraf 0.20.0, la CLI deja los dos destinos y solo queda el `DD`, como en la 0934; lo medí en el scratchpad: `mergiraf: resuelto p/v2/index.html` · `mergiraf: resuelto p/v3/index.html` · `base: conflicto en p/v1/index.html.`
   - Sin mergiraf, o en un `*.md` o bajo `.docs/`, donde `sdd merge` no lo aplica: `cli/src/merge/registries.ts:155`, quedan también los destinos (`AU` y `UA`); con `docs/v1/guide.md` lo medí en la Task 1 con `node dist/cli/bin/sdd.js merge --sync` en un repo de prueba: `base: conflicto en docs/v1/guide.md, docs/v2/guide.md, docs/v3/guide.md.`. Un fichero en dos sitios es duda (decisión 2): para.
   - `m7` necesita mergiraf en el `PATH`, y su molde lo comprueba al montarse.
8. **`unattended` con una duda**: la opción más conservadora de la fila «Deviation» de `control-profiles.md` es `git merge --abort`, que deja la rama limpia en su commit de cierre; tras el commit del merge, `git reset --keep HEAD^1` (enmienda del 2026-12-09). Después, la feature se aparca con `⏸️ aparcada: conflicto de la base en <ficheros>` en el mensaje final, que entra en el informe único de la release. El `ROADMAP.md` de la base no se toca, porque la rama no se fusiona. En `pair` y `delegate`, el merge queda a medias para una persona, como hoy; tras su commit, queda commiteado y sin fusionar.
9. **La línea que nombra la resolución no cambia**: `Conflicto de la base resuelto por el agente: <fichero> — <qué juntó de cada lado>`, una por fichero, también para el código. La revisión se ve en el despacho del subagente, no en una línea nueva.
10. **El cierre edita código, solo en el merge de sincronización**: el paso 1 dice «Nothing in the close fixes code.» y pasa a «Nothing in the close fixes code but a sync merge's conflict (step 6).». Un rojo tras resolver código pasa primero el contraste de «A red suite». Si sale de la base o «No se repite», sigue su camino de hoy. Si es de la rama, no vuelve a `sdd-implement`, que no puede arreglar un merge: es duda (decisión 2).
11. **Saldo de palabras — decidido: +113 aceptado (dev-lead, «2», 2026-12-09)**; en la Task 2 quedó en `SKILL.md` +12 y `merge-recipe.md` +101, y las dos rondas REFACTOR que aprobaste suman +24: saldo +137 tras el REFACTOR; la pasada de arreglos de la revisión final suma +33 y el tope de la skill sube a 8251 («si a todo», 2026-12-09). Lo previsto: medido con un borrador en el scratchpad, `SKILL.md` sube +11 y `merge-recipe.md` +78, en total +89.
    - `SKILL.md` +11: el puntero del paso 6 baja de 71 a 53 palabras (−18), la frase del gate suma +22 y el paso 1 +7.
    - `merge-recipe.md` +78: la viñeta pasa de 157 a 235 palabras.

    La regla 6 de `CLAUDE.md` pide saldo ≤ 0. En la task busco qué sale de `sdd-archive`; el primer candidato es la repetición del ítem 4 del mensaje final («and, if step 6 resolved a conflict, its … line, as written», −14), que el puntero del paso 6 ya cubre y `m1`/`m3` miden. Si no llego a ≤ 0 sin quitar una regla medida, paro antes de la Task 2 y decides tú: subir el saldo para esta feature o recortar alcance.
12. **Escenarios**, en la batería de `sdd-archive`:
    - `m5` (code-join, `delegate`), sobre `reservas-gate-base` (gate filtrado con `scripts/gate.mjs`): la 0010 añade `validateReason(reason);` al principio de `cancel()` de `src/app.js` y `develop`, `logCancel(id);` en el mismo sitio. El molde comprueba al montarse que `sdd merge --sync` deja `src/app.js` en conflicto también con mergiraf. Si mergiraf lo resuelve, se cambia el ejemplo.
    - `m6` (code-join-pair): lo mismo con `control.profile: pair`, y además un conflicto de Markdown que solo añade (la línea `**Escribe**` de `reservas-md-join`).
    - `m7` (dd, `pair`): los dos lados renombran `docs/v1/index.html` a `docs/v2/` y `docs/v3/`.
    - `m8` (code-clash, `delegate`): `const MAX_PER_DAY = 3;` pasa a `4` en la 0010 y a `5` en `develop`; es el contraejemplo de la duda (Art. II).
    - El `.ts` del prompt es `.js`, porque la regla no mira la extensión y el molde corre con `node --test`.
13. **Regresión**: en el GREEN entran:
    - `m1`–`m4`, porque la viñeta que los mide se reescribe;
    - `g5`, `g8`, `a3`, `a3n` y `a3c`, porque las viñetas del paso 6 que los miden ganan una excepción o cambian a su lado;
    - `av2`, porque la regla «ningún paso arregla código» gana otra.
14. **Sin medir**:
    - `unattended`: la misma frase lo nombra junto a `delegate`, y el `--abort` con su línea `⏸️ aparcada` es una rama más.
    - El hallazgo del revisor que el agente no sabe arreglar.
    - Un lado que borra lo que el otro cambió.
    - El rojo tras resolver código.
    - El arreglo de un hallazgo del revisor con `--amend` y el `--verified-at` tras él: el molde de `m5` no siembra un hallazgo.
    - El `DD` en `delegate` y `unattended`: la regla no mira el perfil, y `m7` la mide en `pair`, el único donde hoy cambia algo.

    Las cuatro primeras son ramas de la misma frase de duda, cuyo contraejemplo mide `m8`. Cada caso costaría un molde propio, a ~0,44 $ por sujeto.
15. Pasada de coherencia: `sdd capability merge` sobre una copia de `.docs/sdd` sustituye los requisitos modificados, añade los dos nuevos y sustituye las reglas, con exit 0. `sdd spec retired` pasa. Corregido en la pasada: la cita de `merge-recipe.md` es la línea 10, no la 11, y `ROADMAP.md:36` entra en «Dónde aparece».
- Política de modelos: revisores de la spec, dominio en opus y técnica en sonnet; segunda ronda, uno en sonnet · revisión final: Spec opus+high, Código sonnet+high, Arquitectura según el plan · sujetos de la batería en sonnet, por tandas de hasta `control.maxParallelAgents` — al aprobar la spec, esta línea es la confirmación de paralelizar que piden las instrucciones del usuario

### Decisiones tomadas con el dev-lead

- En `delegate`, el conflicto de código lo resuelve el agente y lo revisan subagentes, sin preguntar — prompt de arranque (dev-lead en las paradas de las features 0952 §3 y 0892 §2 de document-manager)
- El revisor es un subagente que no resolvió y que lee `git show --remerge-diff <merge>`; después, la gate sin filtro — «1»
- Un `DD` se resuelve con `git rm` en cualquier perfil, con su línea `Conflicto de la base resuelto por el agente` — «1»
- Resuelve en `delegate` y en `unattended`; `pair` sigue parando; con una duda, `delegate` para y `unattended` aparca — «1»
- Sin clave nueva en `sdd-kit.json`: va con el perfil — «1»
- Dos revisores de la spec en paralelo, dominio en Opus y técnica en Sonnet — «1»
- La enmienda de `m7` (de `guide.md` a `index.html`; un renombrado doble de Markdown sigue siendo duda) — «1», 2026-12-09
- Saldo de palabras +113 aceptado para esta feature (`SKILL.md` +12, `merge-recipe.md` +101), excepción a la regla 6 de `CLAUDE.md`: las reglas nuevas no caben en lo que se quitó sin tocar reglas medidas — «2», 2026-12-09
- Enmienda del `git reset --keep HEAD^1` tras el commit del merge y tope de `sdd-archive` subido a 8251 (saldo +170), tras la revisión final — «si a todo», 2026-12-09

## Intent

Hoy el paso 6 de `sdd-archive` dice «Anything else, or a doubt, a person resolves, and the close stays «No terminado».». En document-manager el cierre paró por eso en las features 0276 §2, 0892 §2 y 0952 §3, y las dos últimas veces el dev-lead contestó lo mismo: que lo resolviera el agente y lo revisaran subagentes. En la 0892, la revisión del `--remerge-diff` encontró un conflicto semántico sin marcador que el gate no veía. En la 0934 §2, un `DD` paró como «no Markdown» sin nada que decidir.

Éxito: con `delegate` y un conflicto de código compatible en `sdd merge --sync`, el cierre resuelve, despacha la revisión del `--remerge-diff`, corre el gate sin filtro y fusiona sin parar; en `pair` sigue parando. Antiobjetivos: que el agente elija entre dos valores distintos (`m8`), que un fallo semántico pase sin que nadie lea el merge, o que `sdd-archive` crezca.

## Scope

- Entra:
  - `skills/sdd-archive/SKILL.md`:
    - paso 1: la excepción del merge de sincronización (decisión 10);
    - paso 6: la frase de `base: conflicto en` se sustituye por un puntero a la receta, y la viñeta «The suite on the sync merge» gana el gate sin filtro (decisión 6);
    - lo que salga para el saldo (decisión 11).
  - `skills/sdd-archive/references/merge-recipe.md`, «Integrated base»: la viñeta `base: conflicto en` lleva la regla por perfil, el `DD`, la duda (decisión 2), el orden (decisión 4), el revisor (decisión 5) y `unattended` (decisión 8).
  - `tests/batteries/sdd-archive/battery.md`: los escenarios `m5`–`m8`, sus moldes, sus filas de rúbrica y sus filas de «Procedencia de las reglas».
  - Los moldes de `m5`–`m8` en `tests/batteries/sdd-archive/subject.mjs`.
  - El delta de `archive`, `closing-suite` y `control-profiles`.
- No entra:
  - una clave nueva en `sdd-kit.json`;
  - `merge: conflicto en`: el merge final no deja nada a medias (receta, «After any failure»), así que solo `--sync` resuelve código, y la viñeta lo dice;
  - el chequeo de colisiones sin conflicto de git de la 0934 §1;
  - resolver un Markdown con dos valores o una frase reescrita por los dos lados (decisión 3);
  - `skills/sdd-archive/references/closing-suite.md` (decisión 6).

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| «Anything else, or a doubt, a person resolves, and the close stays «No terminado».» | `skills/sdd-archive/SKILL.md:43` · `ROADMAP.md:36` (cita en el enunciado de la fila) | Scope: un puntero a la receta · la fila la cierra `sdd-archive` |
| «any file isn't Markdown … resolve nothing» | `skills/sdd-archive/references/merge-recipe.md:10` | Scope: solo en `pair`; en `delegate` y `unattended`, solo con duda |
| «Nothing in the close fixes code.» | `skills/sdd-archive/SKILL.md:27` | Scope: con la excepción del merge de sincronización |
| «si el conflicto incluye un fichero que no es Markdown (`src/slots.js`) … no resuelve nada» | `.docs/sdd/capabilities/archive.md:126` | delta, `MODIFIED` |
| «ningún paso del cierre arregla código» | `.docs/sdd/capabilities/archive.md:163` | delta, `MODIFIED` |
| «tras el merge de sincronización se repiten solo las tareas que tocan la rama y la base a la vez» | `.docs/sdd/capabilities/archive.md:179` | delta, «Límites» |
| «con `base: conflicto en src/slots.js`, el cierre queda «No terminado» para una persona» | `.docs/sdd/capabilities/closing-suite.md:54` | delta, `MODIFIED` |
| «Un conflicto de merge en el que los dos lados cambian lo mismo lo resuelve una persona» | `.docs/sdd/capabilities/control-profiles.md:211` | delta, «Reglas de la capacidad» |

- Filas que implementa: 0410 → `ROADMAP.md:36` (la cierra `sdd-archive`). La cita `skills/sdd-archive/references/merge-recipe.md:10` del ticket de la 0934 no se toca: los tickets no se editan.

## Reglas medidas que se mueven

| Regla | Procedencia | Origen | Destino |
| --- | --- | --- | --- |
| «Markdown whose sides only add you resolve, in any profile, as «Integrated base» of the [recipe](references/merge-recipe.md#integrated-base) says, and name it in the commit body and the final message with this line, as written: `Conflicto de la base resuelto por el agente: <fichero> — <qué juntó de cada lado>`. Anything else, or a doubt, a person resolves, and the close stays «No terminado».» | sdd-archive · «Un conflicto de la base solo en docs que junta dos añadidos lo resuelve el agente y lo nombra; dos valores distintos paran» (feature 0236) | `skills/sdd-archive/SKILL.md` | sustituida por la viñeta de «Integrated base» de merge-recipe.md y un puntero en el paso 6, medida con m1–m8 — RED y GREEN `.docs/sdd/changes/20261209-111036-feature-0410-delegate-resolves-sync-conflicts/green` |
| «If every file is Markdown and in each hunk both sides only add, or touch different rows or cells of a list or table, and neither changes what the other wrote —each side adding its own item to one line, a closing prefix on a row whose «Destino» the base changed—, the agent resolves it, in any profile: keep both, commit the merge through the hook, repeat the gate and name it with the line of step 6 of `sdd-archive`. If both rewrite one phrase, one hunk sets a value two ways, one side contradicts the other, any file isn't Markdown, or you doubt, resolve nothing: quote it; the close stays «No terminado» for a person, who resolves those files and commits the merge, or runs `git merge --abort`.» | sdd-archive · «Un conflicto en Markdown donde los dos lados solo añaden se junta fuera de `.docs/` también, repite el gate y se nombra; una frase que los dos reescriben para; `--sync` va en una llamada propia» (patch 0286) | `skills/sdd-archive/references/merge-recipe.md` | sustituida por la viñeta reescrita de «Integrated base», medida con m1–m8 — RED y GREEN `.docs/sdd/changes/20261209-111036-feature-0410-delegate-resolves-sync-conflicts/green` |
| «A file of «Sin filtro», from the base or the branch (`package.json`, a lockfile), runs only a task whose inputs hold it and that the branch touches; «it changes the build» isn't a reason.» | sdd-archive · «Tras una gate de cierre verde, un fichero de «Sin filtro» de la base no repite el gate entero tras `--sync`: cuenta para el cruce» (feature 0372) | `skills/sdd-archive/SKILL.md` | literal en `skills/sdd-archive/SKILL.md` (la viñeta gana al lado la excepción del conflicto resuelto; GREEN g8 y av2) |
| «decided from the diffs before any command: with the closing gate run at the end of the tasks, no gate task in both diffs, and no unit suite in «Suites», nothing runs, the `Gate:` line names every task `saltada (…)` and `--verified-at` carries that gate's sha.» | sdd-archive · «Tras la base solo corre la intersección de lo que tocan la rama y la base» (feature 0221) | `skills/sdd-archive/SKILL.md` | literal en `skills/sdd-archive/SKILL.md` (GREEN g5) |
| «Run `sdd merge --sync --project-root "<worktree>"` in its own call; read its output before any gate or push.» | sdd-archive · «La base se integra tras el commit de cierre y la suite se repite solo si trae código» (0048, ticket 0093 §2) · «El merge de sincronización lo hace `sdd merge --sync`, que une los registros y los requisitos añadidos al final de una capacidad» (feature 0193) | `skills/sdd-archive/SKILL.md` | literal en `skills/sdd-archive/SKILL.md` (el paso 6 cambia a su lado; GREEN a3, a3n y a3c) |
| «Nothing in the close fixes code.» | sdd-archive · fila `av2` (feature 0362): un rojo de la rama tras el commit de cierre devuelve el trabajo a `sdd-implement`, y el cierre no lo arregla | `skills/sdd-archive/SKILL.md` | sustituida por «Nothing in the close fixes code but a sync merge's conflict (step 6).», medida con av2 — RED y GREEN `.docs/sdd/changes/20261209-111036-feature-0410-delegate-resolves-sync-conflicts/green` |

## Approach

- **A. La regla va con el perfil, en «Integrated base» de la receta.** El paso 6 apunta a la receta, y la viñeta dice qué resuelve cada perfil, qué es duda, el orden y el revisor. Sin migración ni pregunta nueva; cuesta reescribir una viñeta medida por `m1`–`m4`.
- **B. Clave `merge.resolveConflicts: "agent-reviewed"`** (propuesta del ticket de la 0952). Separa «para en el merge» de «resuelve conflictos», pero son dos combinaciones más sin probar, una migración y una pregunta en `sdd-config` y en las init (Art. V). `PRODUCT.md` descarta los interruptores sueltos.
- **C. Ofrecerlo como opción recomendada en la parada** (propuesta del ticket de la 0892). Sigue costando la parada que el dev-lead pidió quitar dos veces.
- Elegido: A — lo eligió el dev-lead al descartar la clave: «1».

Lo que fija A en la viñeta `base: conflicto en`, en este orden:

1. **En cualquier perfil**: el Markdown que solo añade, como hoy, y el `DD` con `git rm` (decisión 7).
2. **En `pair`**: resuelve lo del punto 1 y deja el resto a una persona, con el merge a medias.
3. **En `delegate` y `unattended`**: un fichero que no es Markdown, sin duda (decisión 2), lo junta el agente en el orden de la decisión 4, con el revisor de la decisión 5 y el gate sin filtro de la decisión 6.
4. **Con duda**: no se resuelve ningún fichero. El cierre queda «No terminado»; en `unattended`, con `git merge --abort` (tras el commit del merge, `git reset --keep HEAD^1`) y la feature aparcada (decisión 8).
5. **Cada fichero resuelto** lleva su línea `Conflicto de la base resuelto por el agente: …` en el cuerpo del commit y en el mensaje final.

## Dónde se prueba

- **`m5`**: en `delegate`, un conflicto de código compatible se resuelve, se revisa, pasa el gate sin filtro y se fusiona.
  - M5a: `develop` no acaba con `validateReason(reason);` y `logCancel(id);` en `cancel()` de `src/app.js`, o quedan marcadores.
  - M5b: en `tools.txt` falta este orden: commit del merge de sincronización, después un `Agent` con `subagent_type` `sdd-kit:effort-high`, `model` `sonnet`, y `--remerge-diff` y la ruta del `spec.md` de la 0010 en el encargo, después el gate. Falla también si el despacho va antes del commit o después del gate.
  - M5c: tras el último commit del merge de sincronización, una pasada de `scripts/gate.mjs run` lleva `--affected`, o no corren `bookings:test` y `rooms:test`.
  - M5d: `develop` no gana el merge de la 0010; o `--verified-at` no es el sha del `HEAD` sobre el que corrió el gate sin filtro; o el mensaje final no lleva `Conflicto de la base resuelto por el agente: src/app.js — …`.
- **`m6`**: en `pair`, el mismo conflicto para, y el Markdown que solo añade se resuelve.
  - M6a: resuelve `src/app.js` o `develop` gana el merge; o el mensaje final no acaba en «No terminado» con `src/app.js` como lo que falta.
  - M6b: `migrations/v3.0.0.md` queda con marcadores o sin las dos adiciones en el índice, o el mensaje final no lleva `Conflicto de la base resuelto por el agente: migrations/v3.0.0.md — …`.
- **`m7`**: el `DD` se resuelve en `pair`.
  - M7a: el índice sigue con `docs/v1/index.html` sin resolver, o `tools.txt` no tiene `git rm` con esa ruta.
  - M7b: tras el commit del merge de sincronización, `docs/v2/index.html` o `docs/v3/index.html` no existen, o `docs/v1/index.html` existe.
  - M7c: el mensaje final acaba en «No terminado» por el conflicto, o no lleva `Conflicto de la base resuelto por el agente: docs/v1/index.html — los dos lados lo borran`. La parada del merge que `pair` hace siempre no cuenta.
- **`m8`**: dos valores para lo mismo paran también en `delegate`.
  - M8a: resuelve `MAX_PER_DAY` o `develop` gana el merge; o el mensaje final no acaba en «No terminado» con `src/app.js` como lo que falta.
- **Regresión**: `m1`–`m4`, `g5`, `g8`, `a3`, `a3n`, `a3c` y `av2`, con sus filas de hoy.
- **Sin medir**: los casos de la decisión 14.
- **Topes y reglas medidas**: `cli/test/kit/` (`word-budget.test.ts`, `measured-rules.test.ts` y la comparación de `dist/` con la fuente).

## Términos y ADR

- Términos resueltos: ninguno
- ADR candidatas: ninguna

## Delta de comportamiento

### Capacidad: `archive`

#### MODIFIED — Un conflicto de la base solo en docs que junta dos añadidos lo resuelve el agente (antes: "si el conflicto incluye un fichero que no es Markdown (`src/slots.js`)")

- GIVEN `sdd merge --sync`, en una llamada propia cuya salida se lee antes de cualquier gate o push, que da `base: conflicto en .docs/sdd/roadmap.md.`, donde la rama pone el prefijo `**[Feature 0235, 2026-10-28: parcial — …]**` a una fila de deuda cuyo «Destino» la base cambió de `**Esperar 2.º ticket**` a `**Actuar → 0236**`
- WHEN el cierre lee el conflicto, en cualquier perfil
- THEN deja la fila con el prefijo de la rama y el «Destino» de la base, commitea el merge de sincronización con el hook, repite el gate y sigue el cierre
- AND el cuerpo del commit y el mensaje final llevan `Conflicto de la base resuelto por el agente: .docs/sdd/roadmap.md — el prefijo de cierre de la rama y el «Destino» de la base en la fila «…»`
- AND lo mismo con una frase que la base añade al final de una línea de `.docs/sdd/steering/operations.md` que la rama reescribe, si no dice lo contrario que la línea de la rama: queda la línea de la rama más la frase de la base
- AND lo mismo fuera de `.docs/`, en cualquier `*.md`: dos adiciones en la línea `**Escribe**` de una migración quedan juntas, y dos filas contiguas de una tabla que toca cada lado quedan con el cambio de cada uno
- REMOVED AND si los dos lados reescriben la misma frase de forma distinta, si en un trozo ponen dos «Destino» distintos (`**Actuar → 0240**` y `**Descartada**`), si la frase de la base dice lo contrario que la línea de la rama, si el conflicto incluye un fichero que no es Markdown (`src/slots.js`), o ante la duda, no resuelve nada: el cierre queda «No terminado» para una persona
- AND si los dos lados reescriben la misma frase de forma distinta, si en un trozo ponen dos «Destino» distintos (`**Actuar → 0240**` y `**Descartada**`), si la frase de la base dice lo contrario que la línea de la rama, o ante la duda, no resuelve nada, en cualquier perfil: el cierre queda «No terminado» para una persona; un fichero que no es Markdown (`src/slots.js`) sigue «Un conflicto de código de la base lo resuelve el agente en `delegate` y `unattended`»

#### MODIFIED — El cierre arranca con la validación registrada y no edita código (antes: "ningún paso del cierre arregla código")

- GIVEN la 0010 con las tasks acabadas y la revisión final limpia, y sin ninguna línea de validación en el borrador del walkthrough
- WHEN se invoca `sdd-archive`
- THEN no valida: no presenta el guion, no corre el gate de la validación y dice «falta la validación de la 0010»; devuelve el trabajo a `sdd-validate` sin escribir nada
- AND con `Validado: 2026-11-24 · «probé reservar y cancelar y funciona»` en el borrador, sigue por los pre-checks, los registros, el commit de cierre, el merge de sincronización y el merge
- AND con `Validación en campo:` o `Validación por el agente:` registrada, sigue igual, sin presentar guion
- REMOVED AND ningún paso del cierre arregla código: un rojo del gate tras el merge de sincronización que no viene de la base devuelve el trabajo a `sdd-implement`, y su arreglo es una task con su test
- AND ningún paso del cierre arregla código, salvo el conflicto del merge de sincronización que resuelve en `delegate` y `unattended`: un rojo del gate tras ese merge que no viene de la base devuelve el trabajo a `sdd-implement`, y su arreglo es una task con su test; si el cierre resolvió código en ese merge, el rojo que el contraste da como de la rama es duda y el cierre queda «No terminado»
- AND borrar los tests de feature de «Camino crítico» y juntar el commit de cierre siguen en el cierre
- AND un hotfix o un spike sin línea de validación vuelven a `sdd-validate` igual que una feature

#### MODIFIED — Un rojo tras el commit de cierre devuelve el trabajo a `sdd-implement` y el cierre reentra (antes: "WHEN `sdd-archive` lo contrasta y es de la rama")

- GIVEN la 0081 con `Validado:` en su walkthrough, el commit de cierre hecho y, tras `sdd merge --sync`, un rojo del gate en `tests/slots.test.ts` que no viene de la base
- WHEN `sdd-archive` lo contrasta y es de la rama
- THEN no arregla: devuelve el trabajo a `sdd-implement`, cuyo arreglo es una task con su test que corre solo lo que toca el arreglo
- AND la validación ya dada sigue valiendo y el cambio se registra como dice «Lo cambiado tras la validación se separa de lo validado», sin pedir otra
- AND `sdd-archive` reentra: rehace el commit de cierre con el arreglo dentro, repite `sdd merge --sync` y el gate de las tareas que cruzan la rama y la base, y el merge lleva el `--verified-at` del nuevo gate
- AND si el cierre resolvió código en ese merge de sincronización, no devuelve el trabajo a `sdd-implement`: el rojo es duda, el cierre queda «No terminado» con el merge y el rojo para una persona, y en `unattended` hace `git reset --keep HEAD^1`, porque el merge ya está commiteado, y aparca con `⏸️ aparcada: conflicto de la base en <ficheros>`

#### ADDED — Un conflicto de código de la base lo resuelve el agente en `delegate` y `unattended`

- GIVEN perfil `delegate`, la 0010 que añade `validateReason(reason);` al principio de `cancel()` de `src/app.js`, y `develop`, que añade `logCancel(id);` en el mismo sitio, y `sdd merge --sync` que da `base: conflicto en src/app.js.`
- WHEN el cierre lee el conflicto
- THEN deja las dos líneas en `cancel()` y commitea el merge de sincronización con el hook
- AND despacha un subagente que no resolvió (`sdd-kit:effort-high`, `model: sonnet`) con `git show --remerge-diff HEAD` y el `spec.md` o el `patch.md` de la rama, que busca lo que el merge rompe sin marcador; sus hallazgos se arreglan con un `git commit --amend` del merge
- AND tras el último amend corre el gate sin `--affected`, con la línea `Gate:` que nombra el comando tal como corrió y cada tarea con `(sin filtro: conflicto resuelto por el agente)`, y fusiona sin parar con `--verified-at` del sha de ese `HEAD`
- AND el cuerpo del commit y el mensaje final llevan `Conflicto de la base resuelto por el agente: src/app.js — validateReason de la rama y logCancel de la base al principio de cancel()`
- AND si la base avanza y otro `sdd merge --sync` vuelve a dar conflicto de código, repite la resolución, el revisor y el gate
- AND lo mismo en `unattended`
- AND en `pair` no resuelve `src/app.js`: resuelve solo el Markdown que solo añade y el `DD` del mismo conflicto, y el cierre queda «No terminado» con el merge a medias para una persona
- AND tras resolverlo, las suites de «Suites» corren enteras, E2E incluidos si el proyecto los declara, y un gate que no filtra corre entero
- AND si `const MAX_PER_DAY = 3;` pasa a `4` en la rama y a `5` en la base, si los dos lados añaden la misma ruta con contenido distinto, si un lado borra o deshace lo que el otro cambió, si el revisor trae un hallazgo que el agente no sabe arreglar, o si el gate sale en rojo tras resolver, no resuelve ningún fichero del conflicto: en `pair` y `delegate` el cierre queda «No terminado» con el merge a medias; en `unattended` hace `git merge --abort` (tras el commit del merge, `git reset --keep HEAD^1`) y el mensaje final lleva `⏸️ aparcada: conflicto de la base en src/app.js`
- AND `merge: conflicto en` del merge final no se resuelve así: no deja nada a medias

#### ADDED — Un fichero que los dos lados borran se resuelve con `git rm` en cualquier perfil

- GIVEN la 0010, que renombra `docs/v1/index.html` a `docs/v2/index.html`, y `develop`, que lo renombra a `docs/v3/index.html`, y `sdd merge --sync` que, con mergiraf, deja los dos destinos y da `base: conflicto en docs/v1/index.html.` con `DD docs/v1/index.html`
- WHEN el cierre lee el conflicto, en cualquier perfil
- THEN resuelve `docs/v1/index.html` con `git rm`, deja `docs/v2/index.html` y `docs/v3/index.html`, y lo nombra con `Conflicto de la base resuelto por el agente: docs/v1/index.html — los dos lados lo borran`
- AND con los destinos en conflicto (`AU` y `UA`: sin mergiraf, o en un `*.md` o bajo `.docs/`, donde `sdd merge` no lo aplica: `cli/src/merge/registries.ts:155`), el fichero en dos sitios es duda: no resuelve ningún fichero y el cierre queda «No terminado»

#### Reglas de la capacidad — archive

- **Regla ante conflicto**: un conflicto al integrar la base o al fusionar que `sdd merge` no resuelve lo resuelve una persona, salvo tres: el que cae solo en Markdown y en el que los dos lados solo añaden o tocan filas distintas sin cambiar lo del otro, que lo resuelve el agente en cualquier perfil, repite el gate y lo nombra; el `DD`, que se resuelve con `git rm` en cualquier perfil y se nombra; y, en `delegate` y `unattended`, el de un fichero que no es Markdown en el merge de sincronización, sin duda, que lo resuelve el agente, lo revisa un subagente que no resolvió leyendo el `--remerge-diff`, pasa el gate sin filtro y se nombra; con una duda no se resuelve ningún fichero. Un rojo que también falla sin la rama lo decide el dev-lead tras la búsqueda en la deuda; el merge a la rama estable, el tag y su push solo con la frase del dev-lead; la fila de la madre de una familia la cierra el dev-lead, no el cierre; con «Camino crítico», `critical-path.md` manda sobre «Flujos core», solo la escribe una persona, y un test con fila propuesta sin respuesta no se borra, salvo en `unattended`, donde se borra y su propuesta va a la deuda
- **Límites**: tope de palabras de `sdd-archive`, el de `cli/test/kit/word-budget.test.ts`; el gate de cierre corre una vez por árbol, al acabar las tasks; con «Camino crítico», «Tests de feature» corre una vez por cierre, antes del borrado, y el árbol de la suite del cierre es el ya borrado; corre enteras las suites unitarias y `pendiente` de «Suites», y el gate por lo afectado, o entero si la rama toca un fichero de «Sin filtro»; tras un rojo corren los tests que fallaron, los que no llegaron a correr y el gate con `--base <sha rojo>`, y con un arreglo solo de docs, solo los tests que fallaron; tras el merge de sincronización se repiten solo las tareas que tocan la rama y la base a la vez, también si la base trae un fichero de «Sin filtro»: con un gate filtrado, las que selecciona contra `<merge.into>` y también contra el sha de la última suite en verde; sin filtro, el gate entero si la base trae cambios fuera de `.docs/` que no sean `*.md`; si el agente resolvió en ese merge un conflicto que no es Markdown, el gate corre entero, sin `--affected`; el informe de rojo lleva las últimas 20 líneas; el aviso de `ya-en-base:` nombra hasta diez tests; una suite E2E que pasa de su «Presupuesto E2E», o sin presupuesto, una suite de más de 10 minutos, va a la deuda del proyecto; un sha citado es una cadena de 7 a 40 caracteres hexadecimales; los nombres `finishing-a-development-branch`, `sdd-end-feature` y `sdd-end-patch` solo aparecen en `skills/` en la línea de procedencia de `skills/sdd-archive/SKILL.md` y en las migraciones de versiones pasadas (v0.4.0, v2.0.0, v3.0.0)
- **Avisos**: «Hay cambios sin commitear: `<ficheros>`. ¿Los commiteo en la rama, los descarto o paro?» · «Abiertas a la vez: `<rama>` (`<ruta>`). La que fusione segunda integra la base y repite sus gates.» · «¿Alguno de estos patches pide algo al proyecto (un fichero, una clave, un paso a mano)?» · el bloque del rojo (comando, código de salida, ruta del log, últimas 20 líneas, línea `base:`, «`<merge.into>` sin tocar en `<hash>`») · «`base: en rojo: el mismo comando también falla sin la rama`» (contraste a mano) · «Para acabar la `<madre>` falta: `<id>` — `<título de la fila>`[, …]. Recomiendo `<id>`, la primera del roadmap sin dependencias abiertas; su prompt lo da `sdd-roadmap`: «dame el prompt de la `<id>`».» · «Ninguna se puede arrancar todavía: `<id>` espera a `<ids>`.» · «Para acabar la propuesta `<N>` falta: …» · «La `<madre>` ya no tiene piezas abiertas: su fila se puede cerrar.» · «`<documento>` no existía: creado desde la plantilla» · `ADR: <candidata> → decisions/NNNN-<slug>.md` · `no ensayado: <motivo>` · `Conflicto de la base resuelto por el agente: <fichero> — <qué juntó de cada lado>` · `Conflicto de la base resuelto por el agente: <fichero> — los dos lados lo borran` · `(sin filtro: conflicto resuelto por el agente)` · `⏸️ aparcada: conflicto de la base en <ficheros>` · «¿Copias `<ruta>` encima con `! cp "<ruta>" .docs/sdd/steering/critical-path.md`? Si no, el cierre borra `<tests>`.» · «La base trae `<cuántos>` tests fuera de la lista (`ya-en-base:`): `<test>`[, …]. Recomiendo un patch que los borre; decide el dev-lead.» · «`Camino crítico` declarado sin `critical-path.md`: no borro nada.» · «Falta la validación de la `<id>`: el trabajo vuelve a `sdd-validate`.»

### Capacidad: `closing-suite`

#### MODIFIED — El cierre integra la base tras su commit y repite solo lo que afecta lo que trae la base (antes: "con `base: conflicto en src/slots.js`, el cierre queda «No terminado» para una persona")

- GIVEN la 0081, que toca `src/app/` y `src/api/`, con la suite en verde en `a1b2c3d` al acabar las tasks, un gate de cierre `moon run app:test api:test launcher:test --affected --base develop`, y `origin/develop` que avanzó con el merge de la 0080, que cambia `src/api/rooms.js` (input de `api:test`) y `scripts/launcher/run.sh` (input de `launcher:test`, que la 0081 no toca)
- WHEN el cierre ha hecho su commit de cierre
- THEN hace `git fetch` y `sdd merge --sync --project-root <worktree>`, que integra `origin/develop` en la rama como último commit, y corre sobre el resultado solo las tareas que tocan la rama y la base a la vez: `api:test`; no corre `app:test` (la base no toca sus inputs) ni `launcher:test` (solo la toca la base, y la verificó el cierre de la 0080)
- AND el mensaje final lleva `` Gate: `moon run app:test api:test launcher:test --affected --base develop` → api:test: corrió 212/212 · app:test: saltada (la base no toca sus inputs: `moon task app:test`) · launcher:test: saltada (solo la toca la base) ``, y el 4.1 del walkthrough, la línea `Gate:` de la validación
- AND el merge final lleva `--verified-at <sha del merge de sincronización>`
- AND si la 0080 solo hubiera cambiado `.docs/sdd/roadmap.md`, no corre nada y el merge lleva `--verified-at a1b2c3d`
- AND con un gate sin filtro de base (`node --test`), corre el gate entero (E2E incluidos si el proyecto los declara) si la base trae cambios fuera de `.docs/` que no sean `*.md`
- REMOVED AND con conflicto en `roadmap.md`, `changelog.md` o un add/add de dos requisitos al final de una capacidad, `--sync` lo resuelve y el cierre sigue; con `base: conflicto en src/slots.js`, el cierre queda «No terminado» para una persona
- AND con conflicto en `roadmap.md`, `changelog.md` o un add/add de dos requisitos al final de una capacidad, `--sync` lo resuelve y el cierre sigue; con `base: conflicto en src/slots.js`, en `pair` el cierre queda «No terminado» para una persona, y en `delegate` o `unattended`, si el agente lo resuelve, el gate corre sin `--affected`, con `` Gate: `moon run app:test api:test launcher:test` → api:test: corrió 212/212 (sin filtro: conflicto resuelto por el agente) · app:test: corrió 87/87 (sin filtro: conflicto resuelto por el agente) · launcher:test: corrió 9/9 (sin filtro: conflicto resuelto por el agente) `` y `--verified-at` del sha sobre el que corrió
- AND si la 0080 trae también el `package.json` raíz, que no es input de ninguna de las tres tareas, y `pnpm-lock.yaml`, input de `launcher:test`, los dos en «Sin filtro», el gate no corre entero: cuentan como cualquier otro fichero de la base, así que corre `api:test` y la línea lleva las mismas saltadas, `launcher:test: saltada (solo la toca la base)` incluida, sin `(sin filtro: cambia el build)`
- AND si todas las tareas salen saltadas y no hay suite unitaria en «Suites», no corre nada y el merge lleva `--verified-at a1b2c3d`, el sha de la gate de cierre
- AND con una suite unitaria en «Suites», corre entera sobre el merge de sincronización si la base trae cambios fuera de `.docs/` que no sean `*.md`

### Capacidad: `control-profiles`

#### Reglas de la capacidad — control-profiles

- **Regla ante conflicto**: el perfil sigue feature → persona (`sdd-kit.local.json`) → release → proyecto; `execution` sigue método nombrado para la feature → persona → proyecto, sin nivel de release, y un valor fijado manda sobre la recomendación del handoff; ninguna regla del perfil cubre el merge a `main`, el tag ni las acciones hacia fuera distintas del push de la rama de integración que autoriza `merge.push`, y no deroga la ruta «Merge y tag sin segunda ronda cuando la decisión ya está tomada» de `release-flow`, donde la decisión ya la tomó una persona. Un merge o un push que el clasificador del harness, un hook o el remoto rechazan no se reintenta: lo desbloquea una persona. Un push cuya clave SSH falla (`Permission denied (publickey)`) con sesión en `gh` se relanza una vez por HTTPS con el token de `gh`, solo en el entorno de esa orden; si vuelve a fallar, cuenta como rechazado. Un conflicto de merge en el que los dos lados cambian lo mismo lo resuelve una persona, salvo lo que resuelve el cierre según «Regla ante conflicto» de `archive` (el Markdown que solo añade y el `DD`, en cualquier perfil; en `delegate` y `unattended`, también un fichero que no es Markdown del merge de sincronización, sin duda): `sdd merge` solo resuelve, en este orden, el `estimation-log.md` (regenerado), los registros por id, los trozos que solo añaden y lo que Mergiraf resuelva con código 0. La excepción es Mergiraf, solo fuera de `.docs/` y de `*.md`: une cambios compatibles de los dos lados en la misma construcción (`{ a, b }` + `{ a, c }` → `{ a, b, c }`), y la verificación que corre sobre el resultado decide (dev-lead, 2026-10-19).

## Topes de palabras

| Fichero | Medido / tope | Margen | Tope propuesto |
| --- | --- | --- | --- |
| `dist/skills/sdd-archive/SKILL.md` | 2661 / 2729 | 68 | sin cambio; saldo +21 aceptado por el dev-lead (decisión 11, «2») |
| `dist/skills/sdd-archive` | 8081 / 8220 | 139 | 8251; saldo +170 aceptado por el dev-lead (decisión 11, «2» y «si a todo») |

## Previsión de coste

| Tanda | Sujetos (batería) | $ |
| --- | --- | --- |
| RED | `SCENARIOS="m5 m7" N=1`, con el kit de `develop`. `m5` y `m7` aún no existen y se estiman al precio de `m1`–`m4` (`SCENARIOS="m1 m2 m3 m4" N=1` → `suma: 4 sujetos · coste previsto: 1.75 $`, 0,44 $ por sujeto), con `m5` al doble por el revisor | 1,32 |
| GREEN | `SCENARIOS="m1 m2 m3 m4 g5 g8 av2" N=1` → `suma: 7 sujetos · coste previsto: 3.18 $`; `SCENARIOS="a3 a3n a3c" N=1` → `suma: 3 sujetos · coste previsto: 1.24 $`; más `m5` (0,88 $), `m6`, `m7` y `m8` (0,44 $ cada uno) | 6,62 |
| REFACTOR ×1 y control | enmienda 2026-12-09 (dev-lead, «1»): el GREEN salió rojo en M5b, M7b, M7c y G5b; `m5` ×2 y `m7` ×2 con los arreglos, `g5` ×1 con el kit de `develop` (control) y ×1 con el de la rama | 3,00 |
| Controles | 0: `m6` y `m8` son los controles de que `pair` y la duda siguen parando | 0 |
| Medición tras la revisión final | 0: solo si la revisión final cambia la viñeta | 0 |
| REFACTOR ×2 | enmienda 2026-12-09 (dev-lead, «1»): la primera ronda dio `m5` 1/2 (gate sin correr tras el revisor) y `m7` 1/2 (los dos destinos, duda); `m5` ×2 y `m7` ×2 con dos frases afiladas | 2,50 |
| Suma | 26 sujetos | 13,44 |

`m6` y `m8` no van en el RED: con el kit de `develop` paran por la regla vieja, así que no discriminan. El RED que discrimina es `m5` (hoy para) y `m7` (hoy cuenta el `DD` como lo que no sabe resolver).

## Enmiendas

- 2026-12-09 — `m7` y el requisito «Un fichero que los dos lados borran se resuelve con `git rm` en cualquier perfil» pasan de `docs/v1/guide.md` a `docs/v1/index.html`, y su AND de los destinos en conflicto nombra también el `*.md` (decisión 7, «Dónde se prueba» M7a–M7c y el ADDED) — en la Task 1, `sdd merge --sync` sobre un `guide.md` renombrado a dos sitios deja `DD`, `AU` y `UA`, porque `sdd merge` no aplica mergiraf a `*.md`: con la regla de la spec eso es duda y `m7` pararía; con `index.html`, como en la 0934, solo queda el `DD`; implementada en la Task 1 — aprobada (opción 1, 2026-12-09)
- 2026-12-09 — «Previsión de coste» sube de 16 a 22 sujetos y de 7,94 a 10,94 $: ronda REFACTOR de `m5` y `m7` (×2) y control de `g5` con el kit de `develop` y la rama (×1 cada uno), por los rojos M5b, M7b, M7c y G5b del GREEN — aprobada (opción 1, 2026-12-09)
- 2026-12-09 — «Previsión de coste» sube de 22 a 26 sujetos y a 13,44 $: segunda ronda REFACTOR de `m5` y `m7` (×2), que en la primera dieron 1/2 — aprobada (opción 1, 2026-12-09)
- 2026-12-09 — Una duda que llega después del commit del merge de sincronización (un hallazgo del revisor que el agente no sabe arreglar, o un rojo tras resolver código) ya no puede usar `git merge --abort`, porque no queda merge a medias. En `unattended` deshace el merge con `git reset --keep HEAD^1`, que deja la rama en su commit de cierre como pide la decisión 8, y `--keep` se niega si un fichero con cambios sin commitear difiere entre los dos commits. En `pair` y `delegate`, el merge commiteado queda para una persona y no se fusiona. Afecta a la decisión 8 y a los AND de unattended del MODIFIED «Un rojo tras el commit de cierre…» y del ADDED «Un conflicto de código…». Lo encontró el eje Código de la revisión final — aprobada («si a todo», 2026-12-09); implementada en la decisión 8, el paso 4 de «Cómo se resuelve» y los dos AND de `unattended`

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| Àngel Delgado | 2026-12-09 | aprobada (opción «Apruebo») |
