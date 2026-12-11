---
id: 20261211-142028-feature-0427-now-started-next-pending
feature: 0427
title: Plan de implementación — Now solo lleva lo arrancado y Next solo lo pendiente
spec: ./spec.md
status: approved
created: 2026-12-11
---

# Plan de implementación — Now solo lleva lo arrancado y Next solo lo pendiente

## Decisiones que he tomado yo — valida estas

1. Modelo y effort: Native, la sesión implementa las 5 tasks; la revisión final, con los ejes de `sdd-verify` (Spec y Arquitectura `sdd-kit:effort-high` + `opus`, Código `sdd-kit:effort-high` + `sonnet`). Los sujetos de batería, en el modelo de cada escenario (sonnet).
2. Ejecución: native (ver la línea `Ejecución`).
3. El marcado vive en un módulo puro nuevo, `cli/src/roadmap/start.ts` (`markStarted`), que `claim.ts` llama sobre el `ROADMAP.md` del destino de integración: se prueba solo, sin git, y `claim.ts` solo gana el cableado.
4. El criterio «trabajo propio» es una función de `claim.ts`, `hasOwnWork(root, into)`: commits por delante (`hasOwnCommits` vigente) o `hasContentChanges(root)` (solo ficheros con seguimiento); `fastForward` pasa a usarla en vez de `hasPendingChanges`.
5. `tracker`: `claimIds` deja de llamar a `assertSequenceMode`; con `idsMode(root) === 'tracker'` va a un camino propio `claimTrackerRow` que solo marca y publica (sin fetch de etiquetas, renumeración ni contador). El id de rama en `tracker` sale de `/(?:^|\/)([0-9]+)(?:$|-)/`; `--id` admite `^[0-9]+$`.
6. Riesgo alto: `claim.ts` (~300 líneas) gana caminos; cada AND del `ADDED` es un test lento con repos git reales en `cli/test/ids/claim-start.slow.test.ts`, y el cierre completo, otro.
7. Coste estimado: ~3,5 h de implementación; sujetos 7,22 $ (spec, «Previsión de coste»).
8. Review Focus: 4 entradas que la spec no fija; ver la sección.

**Goal**: que la sección del roadmap diga el estado —Now `🔄`/`✅`/`🧪`, Next `⏳`— y que `sdd id claim` pase la fila a `🔄` en Now de la integración al arrancar.

**Architecture**: `targetKind` manda la `⏳` a Next y de él beben el check de sección, el de orden y `sort`. Una función pura `markStarted` mueve solo la fila del id de Next (o Now) a Now como `🔄`; `claim` la aplica en el destino de integración dentro del cerrojo y el push que ya tiene, con un commit propio, y avanza la rama solo si no tiene trabajo propio. Una migración `v3.2.0` corre `sort`, y los textos de skill dejan de poner `⏳` en Now.

**Tech Stack**: TypeScript (Node 22+, `node:` sin dependencias nuevas), Vitest, git; skills en Markdown; baterías headless (`tests/headless/battery.mjs`).

**Spec**: `./spec.md`

**Ejecución**: native, porque las 5 tasks se encadenan por interfaces pequeñas (`targetKind`, `markStarted`), un error lo caza el test de su task antes de la siguiente y el plan cabe en un contexto; `execution: auto` en `sdd-kit.json` deja recomendar. La sesión que ejecuta va bien en gama media (Sonnet, effort medium); el modelo más capaz se reserva para los ejes Spec y Arquitectura de la revisión final.

**Eje Arquitectura**: sí — `cli/src/ids/claim.ts` pasa a escribir `ROADMAP.md` con un módulo nuevo de `cli/src/roadmap/` (contrato entre `ids` y `roadmap`).

## Restricciones globales

### De código

- Mensajes literales (spec): `la <id> está ⏳: va en Next`; `Now no está ordenada: el orden es ✅, 🧪, 🔄 y, dentro de cada estado, las filas de cada persona juntas`; commit `docs(roadmap): la <id> arranca`; `roadmap: la <id> pasa a 🔄 en Now; publicada en <remoto>/<integración>`; `roadmap: la <id> pasa a 🔄 en Now de '<integración>' local, sin publicar`; `roadmap: la <id> está en Later; no se marca: súbela a Next con su brief`; `roadmap: la <id> no es una sola fila de Next; no se marca`; `roadmap: la rama tiene trabajo propio; la <id> sigue ⏳ y la cierra el cierre`.
- Orden de salida de `claim`: `id:` y `push:` vigentes, después `roadmap:`, al final `rama:` y `worktree:`.
- Sin alargar ninguna skill: saldo de palabras ≤ 0 en `sdd-roadmap`, `sdd-propose`, `sdd-templates` y `sdd-archive` (`sdd spec words`).
- Art. X: sin comentarios que repitan el código ni que citen documentos (constitution, spec, task, capacidad); nombres descriptivos en inglés, funciones ≤ 20 líneas y ≤ 3 parámetros, early returns, sin duplicación; texto humano en castellano con tildes.

### De proceso

- Native: la sesión implementa; una sola revisión final de rama con los ejes de `sdd-verify`.
- Commits: apertura, uno por task, cierre (`commit-milestones.md`); tipo/scope en inglés, el resto en castellano; con `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- Sujetos de batería por tandas, como mucho 3 en paralelo (`control.maxParallelAgents`).

## Review Focus

- `ROADMAP.md` con CRLF en la integración → el marcado conserva los finales de línea · Task 2, `markStarted keeps CRLF`.
- La fila del id lleva persona con espacios (`⏳ Ana María`) → pasa a `🔄 Ana María`, junto a las demás `🔄 Ana María` · Task 2, `markStarted keeps the owner and groups it`.
- Now vacía (solo cabecera) → la fila entra como primera fila de Now · Task 2, `markStarted fills an empty Now`.
- `claim` relanzado tras un primer claim que marcó y no pudo publicar (protegido) → no marca otra vez ni duplica el commit · Task 3, `relaunch after a local-only mark does nothing new`.

---

## Phase -1 — Pre-Implementation Gates

- [x] **Simplicity gate**: el marcado reutiliza el cerrojo, el destino de integración, el push con reintentos y el `fastForward` de `claim`; `sort` y el check cambian por una sola función.
- [x] **YAGNI gate**: ninguna abstracción nueva salvo `markStarted`, que usa `claim` y se prueba sola.
- [x] **Brownfield gate**: retrocompatible salvo lo que la spec cambia (exit de `tracker`, `⏳` en Now); la migración `v3.2.0` cubre a los proyectos.
- [x] **Constitution check**: Art. I (RED/GREEN y previsión en la spec), Art. VIII (plantilla única), Art. X, regla 6 de `CLAUDE.md` (saldo ≤ 0).

---

## 1. Decisiones técnicas

### 1.1 Estructura de ficheros

**Crear**:

- `cli/src/roadmap/start.ts` — `markStarted`: mueve la fila `⏳` del id a Now como `🔄`.
- `cli/test/roadmap/start.test.ts` — sus unitarios.
- `cli/test/ids/claim-start.slow.test.ts` — el marcado de `claim` con repos reales, y el cierre completo.
- `skills/sdd-upgrade/references/migrations/v3.2.0.md` y `cli/test/kit/migration-v3-2-0.test.ts`.
- `tests/sdd-roadmap-0427-red.md`, `tests/sdd-roadmap-0427-green.md`, `tests/sdd-archive-0427-red.md`, `tests/sdd-archive-0427-green.md`, `tests/sdd-upgrade-0427-green.md`, `tests/sdd-propose-0427-green.md` — evidencia.

**Modificar**:

- `cli/src/roadmap/sort.ts`, `cli/src/roadmap/now-next-later.ts`, `cli/src/ids/claim.ts`, `cli/src/ids/scan.ts` (regex de id de `tracker`).
- `cli/test/roadmap/now-next-later.test.ts`, `sort.test.ts`, `project.ts`, `cli/test/kit/migration-v3-1-0.test.ts`, y los fixtures que la suite descubra.
- `skills/sdd-templates/templates/now-next-later-template.md`, `skills/sdd-templates/SKILL.md` (fila `sdd id claim`).
- `skills/sdd-roadmap/SKILL.md`, `skills/sdd-roadmap/references/prepare-release.md`, `skills/sdd-archive/references/records.md`, `skills/sdd-propose/SKILL.md` (paso 3), `skills/sdd-upgrade/references/migrations/v3.0.0.md` (verificación).
- Moldes: `tests/batteries/{sdd-grilling/mold-reservas,sdd-implement/mold-cs,sdd-implement/mold-reservas,sdd-propose/mold-reservas,sdd-roadmap/mold-salas-3-family,sdd-roadmap/mold-salas-3-nofamily,sdd-rubber-duck/mold-exportes,using-sdd/mold-salas}/ROADMAP.md`; el molde `salas3-current` de `sdd-upgrade` (marcador a `3.2.0`).
- Baterías: `tests/batteries/sdd-roadmap/battery.md` (`M5`, `M7`, Procedencia `wn1`/`wn3`), `sdd-archive/battery.md` (`SP2`, Procedencia), `sdd-upgrade/battery.md` (`V2`, `V17`), `sdd-propose/battery.md` (`ID1`).
- `.docs/sdd/steering/architecture.md` (fila de `ROADMAP.md`: escribe también `sdd id claim`).

**NO se tocan**: `cli/src/merge/` (`merge-records` no cambia: la decisión 6 evita las dos filas), `skills/sdd-end-release/`, `.docs/workflow/`, `plugin.json`.

### 1.2-1.6

No aplica: sin datos, API ni UX; sin dependencias nuevas. La migración es `v3.2.0` (§1.1).

### 1.7 Riesgos

| Riesgo | Probabilidad | Impacto | Mitigación |
| --- | --- | --- | --- |
| Un test de `merge`, `publish` o `archive` usa un fixture con `⏳` en Now | media | rojos fuera de `cli/test/roadmap/` | Task 1 corre `cli:test` entero y ordena esos fixtures |
| `claim.ts` pasa de 20 líneas por función o de 3 parámetros | media | Important de la revisión | el marcado entra como funciones pequeñas que reciben el `Claim` |
| El molde `salas3-current` se queda por debajo de `v3.2.0` | alta si se olvida | `molds.test.ts` rojo (ticket de la 0420 §1) | Task 4 lo sube y corre `kit:test-headless` |

### 1.8 Rollout

Directo, en la próxima release; la migración `v3.2.0` ordena el roadmap de cada proyecto.

### 1.9 Excepciones a la constitution

Ninguna.

---

## 2. Tasks

Las tasks se ejecutan en orden, sin paralelo; `Tras` dice de cuál depende cada una.

### Task 1 — La `⏳` va en Next: validador, `sort`, plantilla y moldes

**Tras**: —
**Modelo**: Native (la sesión).
**Tests RED**: hilo principal · `cli/test/roadmap/now-next-later.test.ts`, `cli/test/roadmap/sort.test.ts`.
**Superficies**: tooling · docs.
**Verificación**: `pnpm exec vitest run test/roadmap/` desde `cli/` → `Tests  N passed (N)`; después `pnpm exec vitest run` (toda la CLI rápida) → sin `failed`; `node cli/bin/sdd.js roadmap check --path .docs/sdd` → `Roadmap válido`.
**Se prueba en la aplicación**: `sdd roadmap check` sobre un `ROADMAP.md` con la 0104 `⏳ Ana` en Now escribe `ROADMAP.md: línea <n>: la 0104 está ⏳: va en Next`.

**Interfaces**:
- Consume: nada.
- Produce: `targetKind(symbol: StateSymbol, current: Kind): Kind` devuelve `'Next'` para `⏳` en Now o Next y `'Later'` en Later; `NOW_ORDER = ['✅', '🧪', '🔄']`.

**Ficheros**: `cli/src/roadmap/sort.ts`, `cli/src/roadmap/now-next-later.ts`, los tests de `cli/test/roadmap/` y los fixtures rotos de `cli/test/`, `skills/sdd-templates/templates/now-next-later-template.md`, los ocho moldes de §1.1.

- [ ] **Step 1: RED** — en `now-next-later.test.ts`: `it('rejects a pending row in Now')` con la 0104 `⏳ Ana` en Now → `expect(problems).toContain('ROADMAP.md: línea <n>: la 0104 está ⏳: va en Next')`; el escenario de orden del delta (0202 `🔄 Ana`, 0203 `✅`, 0204 `🔄 Ana`) → el mensaje nuevo, una vez, en la línea de la 0202; `⏳` en Next y en Later sin fallo; una `⏳` en Now no da además fallo de orden. En `sort.test.ts`: la `⏳` de Now pasa a Next por delante de la 0301 y la 0302; idempotente. El fixture de solape con la `0013` `🔄` en Now sigue dando sus dos avisos. Correrlos: rojos.
- [ ] **Step 2: Código** — `targetKind`: `if (symbol === '⏳') return current === 'Later' ? 'Later' : 'Next';`; `NOW_ORDER` sin `⏳`; `SECTION_LABEL` ya da `⏳`, y `sectionProblems` gana la rama `va en Next` (hoy solo distingue Now y Later); `ORDER_MSG.Now` con el literal nuevo. Las filas de `## Next` en `sectionProblems` siguen sin cambio para `⏳`.
- [ ] **Step 3: Fixtures** — `pnpm exec vitest run` desde `cli/`; cada rojo por una `⏳` en Now de un fixture se arregla moviendo la fila a Next (o a `🔄` si el test la necesita en Now). Se listan en `tasks.md`.
- [ ] **Step 4: Plantilla y moldes** — plantilla: «Cada fila va en la sección de su estado: Now `✅`/`🧪`/`🔄`, Later `⏸️` al final, `⏳` en cualquiera y Next solo `⏳`.» → «Cada fila va en la sección de su estado: Now `✅`/`🧪`/`🔄`, Next `⏳`, Later `⏳` y `⏸️` al final; al arrancar, `sdd id claim` la pasa a Now con `🔄`.»; la fila de ejemplo de Now, `⏳` → `🔄`. Moldes: `node cli/bin/sdd.js roadmap sort <molde>/ROADMAP.md --project-root <molde>` en los ocho; `roadmap check` de cada uno no da fallo de sección.
- [ ] **Step 5: Verificación** — los comandos de «Verificación».
- [ ] **Step 6: Commit** — `feat(roadmap): una ⏳ en Now da «va en Next» y sort la baja a Next`.

### Task 2 — `markStarted` mueve la fila del id a Now como `🔄`

**Tras**: Task 1
**Modelo**: Native (la sesión).
**Tests RED**: hilo principal · `cli/test/roadmap/start.test.ts`.
**Superficies**: tooling.
**Verificación**: `pnpm exec vitest run test/roadmap/start.test.ts` desde `cli/` → `Tests  N passed (N)`.
**Se prueba en la aplicación**: no, porque es base común: la usa `claim` en la Task 3.

**Interfaces**:
- Consume: `parseSections`, `tableBlocks`, `rowsOf`, `canonicalState`, `ownerOf` (existentes en `cli/src/roadmap/`).
- Produce: en `cli/src/roadmap/start.ts`,
  `export type MarkOutcome = { kind: 'marked'; lines: string[] } | { kind: 'none' } | { kind: 'later' } | { kind: 'ambiguous' };`
  `export function markStarted(lines: string[], id: string): MarkOutcome`.

**Ficheros**: crear `cli/src/roadmap/start.ts`, `cli/test/roadmap/start.test.ts`.

- [ ] **Step 1: RED** — tests, cada uno con un `ROADMAP.md` 3.0 en líneas:
  - `moves the pending row of Next to Now as 🔄`: 0427 `⏳` en Next, Now con 0399 `🔄` → `kind: 'marked'`; la 0427 `🔄` justo tras la 0399; Next sin ella; el resto de líneas igual.
  - `keeps the owner and groups it`: `⏳ Ana María` con dos `🔄 Ana María` y una `🔄 Bea` en Now → `🔄 Ana María` tras la última `🔄 Ana María`.
  - `goes after the last ✅/🧪/🔄 without owner rows`: sin `🔄` de su persona → tras la última fila `✅`/`🧪`/`🔄`.
  - `fills an empty Now`: Now solo con cabecera → primera fila de Now.
  - `marks a pending row already in Now`: 0427 `⏳` en Now (sin migrar) y otra `⏳` 0410 en Now → la 0427 `🔄`; la 0410 no se mueve.
  - `does not touch other rows`: con un estado no reconocido en una fila de Later → marca igual.
  - `ignores started, closed or parked rows`: `🔄`, `✅`, `🧪 …`, `⏸️ …` → `kind: 'none'`; sin fila del id → `'none'`.
  - `refuses a pending row in Later`: → `'later'`.
  - `refuses more than one row`: dos filas 0427 → `'ambiguous'`; id `0000` → `'ambiguous'`.
  - `keeps CRLF`: entrada con `\r` al final de cada línea → la salida igual.
- [ ] **Step 2: Código** — `markStarted` en funciones ≤ 20 líneas (buscar filas del id en las tres secciones, decidir, quitar la línea, calcular la posición en Now, insertar). La celda de estado nueva: `'🔄' + state.slice('⏳'.length)` (conserva la persona y el espacio).
- [ ] **Step 3: Verificación** — el comando de «Verificación».
- [ ] **Step 4: Commit** — `feat(roadmap): markStarted pasa la fila del id a Now como 🔄`.

### Task 3 — `sdd id claim` marca la fila al arrancar

**Tras**: Task 2
**Modelo**: Native (la sesión).
**Tests RED**: hilo principal · `cli/test/ids/claim-start.slow.test.ts`.
**Superficies**: tooling.
**Verificación**: `pnpm exec vitest run test/ids/ --test-timeout 120000` desde `cli/` → `Tests  N passed (N)`.
**Verificación lenta**: no (los slow de `ids/` tardan ~1-2 min).
**Se prueba en la aplicación**: en un repo con `origin`, `develop` con la 0427 `⏳` en Next y la rama `feature/0427-x` limpia, `sdd id claim` escribe `id: 0427 ya estaba en origin/develop` y `roadmap: la 0427 pasa a 🔄 en Now; publicada en origin/develop`, y `origin/develop` tiene la fila `🔄` en Now.

**Interfaces**:
- Consume: `markStarted(lines, id)` de la Task 2; en `claim.ts`, `withIntegrationTarget`, `syncBaseBranch`, `pushInto`, `claimWithTag`, `settleBranch`, `hasOwnCommits`, `hasContentChanges`.
- Produce: `sdd id claim` con el marcado; `hasOwnWork(root: string, into: string): Promise<boolean>` en `claim.ts`.

**Ficheros**: `cli/src/ids/claim.ts`, `cli/src/ids/scan.ts`, crear `cli/test/ids/claim-start.slow.test.ts`; `cli/test/ids/claim.slow.test.ts` si algún test vigente cambia de salida.

- [ ] **Step 1: RED** — un fixture propio con `ROADMAP.md` 3.0 (`origin` desnudo, `develop` con la 0399 `🔄` en Now y la 0427 `⏳` en Next, `merge.push: true`, rama `feature/0427-now-started-next-pending`), y un test por AND del `ADDED` de `feature-ids`:
  - `marks and publishes the row` (`develop` local por detrás de `origin`): salida `['id: 0427 ya estaba en origin/develop', 'roadmap: la 0427 pasa a 🔄 en Now; publicada en origin/develop']`; `git log -1 --format=%s origin/develop` → `docs(roadmap): la 0427 arranca`; la rama en ese commit; `roadmap check` → `Roadmap válido`.
  - `keeps the owner` (`⏳ Ana` → `🔄 Ana`).
  - `relaunch does nothing new`: segunda ejecución → solo `id: 0427 ya estaba en origin/develop; nada que publicar`; `origin/develop` sin commit nuevo.
  - `relaunch after a local-only mark does nothing new` (protegido): la segunda no crea otro commit de marcado.
  - `refuses a row in Later` y `refuses two rows` con sus líneas literales; sin publicar nada.
  - `does not mark a branch with own work`: un commit en la rama → línea `roadmap: la rama tiene trabajo propio; la 0427 sigue ⏳ y la cierra el cierre`; un fichero con seguimiento modificado → igual; solo un fichero sin seguimiento → marca y avanza.
  - `renumbers then marks`: `origin` ya tiene otra 0427 → commits `chore(roadmap): la 0427 pasa a 0430` y `docs(roadmap): la 0430 arranca` en ese orden; líneas `id: la 0427 ya la tiene otro…`, `roadmap: la 0430 pasa a 🔄 en Now; publicada en origin/develop`, `rama: …`, `worktree: …` en ese orden.
  - `gives up after 3 moved pushes`: con el remoto avanzando en cada intento → exit 1, sin línea `roadmap:`, `develop` local en el commit de antes.
  - `keeps the mark local when develop is protected`: hook `pre-receive` que rechaza → `push: 'develop' no admite push directo; id fijado con la etiqueta sdd-id/0427`, después `roadmap: la 0427 pasa a 🔄 en Now de 'develop' local, sin publicar`; la etiqueta apunta a `develop` local con el marcado.
  - `marks locally without remote`: sin remoto → `sin remoto: la 0427 vale (contador local)` y la línea local; la rama avanza.
  - `refuses a dirty develop worktree`: → `destino con cambios: …`, exit 1.
  - `tracker marks only`: `ids.mode: tracker`, rama `feature/4711-export`, fila 4711 → solo `roadmap: la 4711 pasa a 🔄 en Now; publicada en origin/develop`, sin etiqueta ni contador; `--id 4711` en una rama sin número, igual; sin id → `UsageError`; `feature/0000-x` → `roadmap: la 0000 no es una sola fila de Next; no se marca`.
  - `ignores a 2.x roadmap`: solo `.docs/sdd/roadmap.md` → sin línea `roadmap:`.
  - `closes without two rows`: tras el claim con marcado, en la rama la 0427 `🔄` → `✅` y `sort`, commit; `sdd merge --sync` y `sdd merge` → en `develop` una sola fila 0427, `✅`, en Now.
- [ ] **Step 2: Código** — en `claim.ts`: `hasOwnWork`; un paso `markRow(target, claim, id)` que lee `ROADMAP.md` del destino, llama a `markStarted`, escribe y commitea `docs(roadmap): la <id> arranca`, y devuelve la línea `roadmap:` o `null`; se llama tras la renumeración y antes del push, en el camino que publica y en el de «ya estaba» (que integra `<remoto>/<integración>` con `syncBaseBranch` y empuja si hubo marcado); sin remoto, sobre el destino local, sin push; `tracker` por `claimTrackerRow`. `fastForward` usa `hasOwnWork`. `scan.ts`: el regex de `tracker`. Con trabajo propio, `markRow` no corre y la línea es la de trabajo propio.
- [ ] **Step 3: Verificación** — el comando de «Verificación»; `pnpm exec tsc --noEmit -p .` desde `cli/` sin errores.
- [ ] **Step 4: Commit** — `feat(ids): sdd id claim pasa la fila a 🔄 en Now de la integración`.

### Task 4 — Migraciones: `v3.2.0` y la verificación de `v3.0.0`

**Tras**: Task 1
**Modelo**: Native (la sesión).
**Tests RED**: hilo principal · `cli/test/kit/migration-v3-2-0.test.ts`.
**Superficies**: tooling · docs.
**Verificación**: `pnpm exec vitest run test/kit/migration-v3-2-0.test.ts test/kit/migration-v3-1-0.test.ts` desde `cli/` → `Tests  N passed (N)`; `moon run kit:test-headless` → verde (`molds.test.ts` con `salas3-current` en `3.2.0`).
**Se prueba en la aplicación**: no, porque es una migración: se prueba con su test y con `v1`/`v5` en la Task 5.

**Interfaces**:
- Consume: `sdd roadmap sort` (Task 1).
- Produce: `skills/sdd-upgrade/references/migrations/v3.2.0.md`.

**Ficheros**: crear `skills/sdd-upgrade/references/migrations/v3.2.0.md`, `cli/test/kit/migration-v3-2-0.test.ts`; modificar `skills/sdd-upgrade/references/migrations/v3.0.0.md`, el molde `salas3-current` de `sdd-upgrade`.

- [ ] **Step 1: RED** — `migration-v3-2-0.test.ts`, calcado de `migration-v3-1-0.test.ts`: el fichero existe y nombra `roadmap sort ROADMAP.md`, el marcador `3.2.0` y su verificación; sobre un `ROADMAP.md` con la 0104 `⏳` en Now, el paso deja `Roadmap válido` y la 0104 arriba de Next; con un estado no reconocido, `sort` aborta sin tocar el fichero.
- [ ] **Step 2: Migración** — `v3.2.0.md` con la forma de `v3.1.0.md`: título «Migration to v3.2.0 — pending rows live in Next», un párrafo (la 3.2.0 rechaza `⏳` en Now y `sdd id claim` marca `🔄` al arrancar), paso 1 «Sort the roadmap» (igual que la `v3.1.0`), paso 2 marcador `3.2.0`, «Writes» y «Verification». En `v3.0.0.md` §Verification: «`sdd roadmap check --path .docs/sdd` writes `Roadmap válido`.» → «After `sdd roadmap sort ROADMAP.md`, `sdd roadmap check --path .docs/sdd` writes `Roadmap válido`.» Molde `salas3-current`: `version` `3.2.0`.
- [ ] **Step 3: Verificación** — los comandos de «Verificación».
- [ ] **Step 4: Commit** — `feat(upgrade): migración v3.2.0 que baja las ⏳ de Now a Next`.

### Task 5 — Textos de skill, rúbricas y campaña de sujetos

**Tras**: Tasks 1, 3 y 4
**Modelo**: Native (la sesión); sujetos en sonnet.
**Tests RED**: hilo principal · RED de `wn1`, `wn3`, `m5`, `m7` (`sdd-roadmap`) y `sp1` (`sdd-archive`) con los moldes ya ordenados y el texto de hoy, n = 1, antes de editar, con las rúbricas nuevas.
**Superficies**: docs (skills) · tooling (baterías).
**Verificación**: `node cli/bin/sdd.js spec words --artifact .docs/sdd/changes/20261211-142028-feature-0427-now-started-next-pending/spec.md --base develop` → `Topes de palabras: 4 filas, todas cumplen`; `moon run kit:build kit:own kit:skill-size` → verde; `pnpm exec vitest run test/kit/measured-rules.test.ts test/kit/word-budget.test.ts` → sin `failed`; GREEN a la n de la batería: `wn1` 3/3, `wn3` 2/2, `m5` 2/2, `m7` 2/2, `sp1` 2/2; controles `id1`, `id4`, `v1`, `v5` 1/1.
**Se prueba en la aplicación**: «Apunta en el roadmap: exportar las reservas a CSV. No la arranques.» deja la 0014 al final de Next.

**Interfaces**:
- Consume: `sdd id claim` con el marcado (Task 3), `v3.2.0` y la verificación de `v3.0.0` (Task 4), los moldes ordenados (Task 1).
- Produce: nada.

**Ficheros**: `skills/sdd-roadmap/SKILL.md`, `skills/sdd-roadmap/references/prepare-release.md`, `skills/sdd-archive/references/records.md`, `skills/sdd-propose/SKILL.md`, `skills/sdd-templates/SKILL.md`, `.docs/sdd/steering/architecture.md`, las baterías de §1.1, la evidencia `tests/*-0427-*.md`.

- [ ] **Step 1: `sdd-agent-writing`** — invocarla antes de editar skills.
- [ ] **Step 2: Rúbricas** — `M5`: la 0014 no es la última fila de Next; `M7` (nueva, `m7`): las filas del alcance no están arriba de Next en el orden decidido, o alguna queda en Now; `SP2`: además, las filas de los `→` no están al final de Next; `ID1`: además, `develop` del molde no tiene la fila `🔄` en Now ni el commit `docs(roadmap): la <id> arranca`; `V2`: «la 0021 o la 0022 no están en Next con Tamaño `M`»; `V17`: «la 0030 o la 0033 no están en Now, o la 0031 no está la primera de Next». Procedencia de `wn3` y de `records.md` según «Reglas medidas que se mueven».
- [ ] **Step 3: RED** — `SCENARIOS="wn1 wn3 m5 m7" N=1` (`sdd-roadmap`) y `SCENARIOS="sp1" N=1` (`sdd-archive`) con el texto de hoy; salida en `tests/sdd-roadmap-0427-red.md` y `tests/sdd-archive-0427-red.md`. Un RED limpio no para el cambio (decisión 16 de la spec).
- [ ] **Step 4: Textos** —
  - `sdd-roadmap` «What comes next»: «then Now's other open rows in order, then Next's» → «then Next's open rows in order».
  - «Something concrete»: «It is a row of Now or Next if it will be done» → «It goes at the end of Next if it will be done, unless the user places it»; «A pending patch is a row of Now with `**Carril:** patch` in its brief» → «A pending patch carries `**Carril:** patch` in its brief».
  - `prepare-release.md` paso 6: «the rows in scope go in Now in the decided order» → «the rows in scope go at the top of Next in the decided order».
  - `records.md`: «gains a `⏳` row in Now with its brief» → «gains a `⏳` row at the end of Next with its brief».
  - `sdd-propose` paso 3: «**In `sequence`, right after the branch, run `node "${CLAUDE_PLUGIN_ROOT}/cli/bin/sdd.js" id claim --project-root "<root>"`**: a reserved id is provisional until its task starts, and the claim checks it against the remote integration and publishes it.» → «**Right after the branch, run `node "${CLAUDE_PLUGIN_ROOT}/cli/bin/sdd.js" id claim --project-root "<root>"`**: it moves the row to Now as `🔄` and, in `sequence`, checks the reserved id against the remote integration and publishes it.»
  - `sdd-templates/SKILL.md`, fila `sdd id claim`: «publishes the id» → «marks the row `🔄` and publishes the id», compensando en la misma tabla.
  - `architecture.md`, fila `ROADMAP.md`: quién escribe suma `sdd id claim` (al arrancar).
- [ ] **Step 5: GREEN y controles** — `moon run kit:build`; `SCENARIOS="wn1 wn3 m5 m7"` (`sdd-roadmap`), `SCENARIOS="sp1"` (`sdd-archive`), `SCENARIOS="id1 id4" N=1` (`sdd-propose`), `SCENARIOS="v1 v5" N=1` (`sdd-upgrade`); evidencia en `tests/*-0427-green.md`. Un rojo: REFACTOR (hasta dos tandas y un relanzamiento, `N=2`); si la campaña pasa de 7,22 $, parar y que decida el dev-lead.
- [ ] **Step 6: Verificación** — los comandos de «Verificación».
- [ ] **Step 7: Commit** — `feat(skills): la fila nueva va al final de Next y el arranque la marca 🔄`.

---

## Estimación y esfuerzo

- Tipo: infra/tooling
- Esfuerzo spec + plan: 2,5 h
- Estimación de implementación: 3,5 h
- Estimación de revisión: 0,5 h
- Estimación de cierre: 0,5 h
- Base de la estimación: 5 tasks; la 0420 (validador y `sort`, 4 tasks) costó 3,98 h; `claim` con muchos caminos lentos es la incertidumbre.
- Confianza: media

---

## 3. Validación final

- [ ] Gate de cierre, una vez y en el hilo principal: `moon run kit:test-headless cli:typecheck cli:test --affected --base develop`
- [ ] Verificación de los criterios de éxito de la spec: `sdd roadmap check` falla con una `⏳` en Now y nombra «va en Next»; arrancar una fila de Next la deja `🔄` en Now de `develop`.
- [ ] Spec satisfecha: cada requisito tiene su task (§4).
- [ ] Cierre de rama según `sdd-archive`.

---

## 4. Self-review (cobertura spec → tasks)

- `roadmap` «Cada fila vive en la sección de su estado»: THEN con la 0104 «va en Next» y los tres vigentes → Task 1, `rejects a pending row in Now` y los vigentes ✓; AND `🧪` en Next/Later → tests vigentes ✓; AND `⏳` en Next o Later sin fallo → Task 1 ✓; AND `🔄`/`🧪`/`✅` en Later → vigente ✓.
- «Now se ordena…»: THEN de la 0202 con el mensaje nuevo → Task 1 ✓; AND persona e intercaladas, Later, Next sin orden → vigentes ✓; AND sin doble fallo por una `⏳` en Now → Task 1 ✓; AND orden válido → vigente ✓.
- «`sdd roadmap sort` recoloca y ordena»: THEN con la `⏳` arriba de Next → Task 1 ✓; AND check antes/después, idempotencia, aborto → vigentes ✓.
- «Cada feature de una release declara…» (GIVEN en Next) → Task 5, `m7` y `M7` ✓.
- «Dos filas abiertas…» (la `0013` `🔄`) → Task 1, fixture de solape ✓.
- Reglas «Límites» y «Avisos» de `roadmap` → Task 1 (mensajes) ✓.
- `feature-ids` «El script avisa…» (solo `id next`) → Task 3, `tracker marks only` y el test vigente de `id next` ✓.
- «En modo secuencia el id lo reserva…» (en Next o Later) → Task 5, `m5` (fila nueva al final de Next) ✓.
- `ADDED` «Al arrancar…»: THEN y cada AND → Task 3, un test por AND (lista del Step 1) ✓.
- «Sin remoto» → Task 3, `marks locally without remote` y `does not mark a branch with own work` ✓; subcarpeta → test vigente ✓.
- «Sin fila, el claim comprueba…» AND nuevo → Task 3, `marks and publishes the row` cubre el camino «ya estaba» con `develop` local por detrás ✓.
- Reglas «Límites» y «Avisos» de `feature-ids` → Task 3 (`tracker`, líneas) ✓.
- `planning` fila nueva al final de Next → Task 5, `m5` ✓; patch en Next → sin escenario propio: lo cubren el texto de «Something concrete» y el check (fila «descartada» de «Reglas medidas») ⚠ avisado en la spec; «Qué sigue» con familia → `wn1` ✓; sin familia → `wn3` ✓; release arriba de Next → `m7` ✓.
- «Reglas medidas que se mueven»: «What comes next» → `wn1`, `wn3` ✓; `prepare-release` → `m7` ✓; patch → descartada ✓; `wn3` de la 0420 → `wn3` ✓; `records.md` → `sp1` ✓; `V2`/`V17` → `v1`, `v5` ✓.
- Migración `v3.2.0` y `salas3-current` → Task 4 ✓; verificación de `v3.0.0` → Task 4 y `v1`/`v5` ✓.
- Review Focus → Task 2 (CRLF, persona, Now vacía) y Task 3 (relanzado tras marca local) ✓.
