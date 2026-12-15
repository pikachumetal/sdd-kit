---
id: 20261214-114558-feature-0397-cost-per-phase
feature: 0397
title: Plan de implementación — Tokens y dólares por fase en timing.json y en estimation-log.md
spec: ./spec.md
status: draft
created: 2026-12-14
---

# Plan de implementación — Tokens y dólares por fase en timing.json y en estimation-log.md

## Decisiones que he tomado yo — valida estas

1. Modelo y effort: Native, la sesión implementa las cuatro tasks; sin despachos por task. Revisión final con los ejes de `sdd-verify`: Spec y Arquitectura `sdd-kit:effort-high` + `opus`, Código `sdd-kit:effort-high` + `sonnet`.
2. Ejecución: native (ver la línea `Ejecución`).
3. `sessionFiles` de `cli/src/session/session.ts` pasa a exportarse: el reparto por fase necesita los mismos ficheros que `readSession`, y duplicar el filtro de ventana sería una segunda fuente.
4. La medida del coste se factoriza en `measureCost(options)` de `cli/src/session/measure.ts`, que usan `session tokens --artifact` y `sdd merge`: una sola función para las dos medidas.
5. En el merge, el fallo de la enmienda se deshace con `git reset -q HEAD -- <fichero>` y `git checkout HEAD -- <fichero>` en el worktree destino, no con `reset --hard`: el destino ya estaba limpio (`assertNothingPending`), y así no se toca nada más.
6. El cruce con `phases.mjs` usa una copia literal de `phases.mjs` en la carpeta de esta feature (`phases-0383.mjs`), con `export` en `measureFeature` y sin llamar a `main()`, porque `main()` escribe en `out/` de la 0383, que es un artefacto de evento. El cruce pasa al módulo nuevo el selector de `phases.mjs` (`{ branch }`) y los precios del repo.
7. Riesgo alto: enmendar el commit de merge dentro de los reintentos de `sdd merge`. Lo cubre el test lento de la Task 3, de feature, que el cierre borra.
8. Coste estimado: ~1,5 h de implementación, sin subagentes salvo la revisión final (~3 $).
9. Review Focus: 4 entradas que la spec no fija, con su comportamiento esperado; ver la sección.

**Goal**: cada cierre deja en `timing.json` el coste por fase (`cost`), `sdd merge` lo vuelve a medir dentro del commit de merge y `estimation-log.md` lo enseña en `## Coste por fase`.

**Architecture**: un módulo nuevo `cli/src/session/phase-cost.ts` reparte las respuestas de los transcripts por las cinco fases con las fronteras de `phases.mjs`, reusando `kitEvents`/`phaseStarts`, `readResponses` y `costOfModel`. `buildTiming` añade su resultado como `cost`; `cli/src/merge/cost.ts` lo mide al arrancar `sdd merge` y enmienda el commit de merge; `cli/src/estimation/cost-section.ts` escribe la sección del log.

**Tech Stack**: Node 22 + TypeScript (`cli/`), Vitest, git.

**Spec**: `./spec.md`

**Ejecución**: native, porque son 4 tasks encadenadas por la interfaz `TimingCost` (la 2 y la 3 consumen lo que produce la 1), un error lo caza el test de su task antes de la siguiente y el plan cabe en un contexto. La sesión que ejecuta va bien en gama media (Sonnet, effort medium); el modelo más capaz se reserva para los ejes Spec y Arquitectura de la revisión final.

**Eje Arquitectura**: sí — módulos nuevos en `cli/src/session/`, `cli/src/merge/` y `cli/src/estimation/`, y un contrato nuevo entre ellos (`cost` de `timing.json`).

## Restricciones globales

### De código

- `timing.json` sigue en `version: 1`; `phases`, `totals` y el reloj no cambian.
- Nombres de fase del coste: `spec`, `plan`, `implementacion`, `revision`, `cierre`, sin tilde; en las tablas del log, con tilde (`implementación`, `revisión`).
- Campos de cada fase de `cost`: `name`, `measured`, `reason?`, `threadTokens`, `subagentTokens`, `threadUsd`, `subagentUsd`, `usd`; dólares sin redondear en el JSON.
- Textos literales: `sin eventos: su coste queda en <fase anterior>` · `medida por ventana: sin fases` · `timing: remedido hasta el merge (<carpeta>)` (stdout) · `timing: no remedido (<motivo>)` (stderr) · `Sin datos: ningún timing.json lleva coste.` · cabecera `| Id | spec | plan | implementación | revisión | cierre | Total ($) |` · `| **Mediana** |` · `sin precio`.
- Nunca `--no-verify` en la enmienda.
- Art. X: sin comentarios que repitan el código. Sin comentarios que citen documentos (constitution, spec, task, requisito, `capabilities/`). Clean Code: nombres descriptivos en inglés, funciones ≤ 20 líneas y ≤ 3 parámetros, early returns, sin duplicación, sin alias de PowerShell. Texto humano (mensajes, warnings) en castellano con tildes.

### De proceso

- Native: la sesión implementa; `sdd task start` / `sdd task done` por task; commit por task al quedar limpia.
- Commits: tipo/scope en inglés, título y cuerpo en castellano, con `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- `fable` y `opus xhigh`, prohibidos.

## Review Focus

- Un transcript con una respuesta del hilo sin `timestamp` → cuenta en la última fase abierta, como en `phases.mjs` (`Math.min` de nada es `Infinity`), y no se pierde de la suma · Task 1, `cuenta en la última fase una respuesta sin marca de tiempo`.
- Un `timing.json` ilegible o sin `cost` en una carpeta del log → no da fila ni rompe la sección · Task 2, `salta un timing.json ilegible`.
- `sdd merge` en un worktree cuyo `sdd-kit.json` no tiene `pricing` → remide los tokens y los `Usd` quedan `null`; el merge sigue · Task 3, cubierto por `measureCost` (unitario de la Task 1, `sin precio`).
- Una rama con dos carpetas que casan con su id (una `feature-` y otra `patch-`) → toma la que casa con el prefijo de la rama (`feature/` → `-feature-`) · Task 3, `elige la carpeta del prefijo de la rama`.

---

## Phase -1 — Pre-Implementation Gates

- [x] **Simplicity gate**: un módulo de reparto, un lector de log y un paso en el merge; sin verbo nuevo.
- [x] **YAGNI gate**: `measureCost` tiene dos usos reales (`--artifact` y `sdd merge`).
- [x] **Brownfield gate**: `version: 1` y los lectores de hoy no cambian; el merge sin `timing.json` hace lo mismo que hoy.
- [x] **Constitution check**: Art. IV (historia de la rama: la rama no gana commits), Art. X.

---

## 1. Decisiones técnicas

### 1.1 Estructura de ficheros

**Crear**:

- `cli/src/session/phase-cost.ts` — fronteras del coste y reparto por fase.
- `cli/src/estimation/cost-section.ts` — sección `## Coste por fase` del log.
- `cli/src/merge/cost.ts` — medida al arrancar `sdd merge` y enmienda del commit de merge.
- `cli/test/session/phase-cost.test.ts`, `cli/test/estimation/cost-section.test.ts`, `cli/test/merge/cost-remeasure.slow.test.ts` (de feature, se borra al cerrar).
- `.docs/sdd/changes/20261214-114558-feature-0397-cost-per-phase/phases-0383.mjs` y `cross-check.mjs` — el cruce.

**Modificar**:

- `cli/src/estimation/timing-file.ts` — `cost?: TimingCost` en `MeasuredTiming`.
- `cli/src/session/session.ts` — exporta `sessionFiles`.
- `cli/src/session/measure.ts` — `measureCost` y `timingOf` le pasa `cost` a `buildTiming`.
- `cli/src/session/timing.ts` — `TimingInput.cost` y `buildTiming` lo escribe.
- `cli/src/estimation/log.ts` — añade `costSection` tras `phaseSection`.
- `cli/src/merge/run.ts` — mide antes del cerrojo y enmienda en `integrate` y `mergeAndPush`.

**NO se tocan**:

- `cli/src/estimation/phases.ts` (`readTiming`, `phaseSection`) — el reloj no cambia.
- `cli/src/session/phases.ts` — sus fronteras del reloj se reusan tal cual.
- `skills/` — la spec no cambia texto de skills.
- `.docs/sdd/changes/20261203-142716-feature-0383-spec-plan-size-and-cost/` — artefacto de evento.

### 1.6 Dependencias

Ninguna nueva.

### 1.7 Riesgos

| Riesgo | Probabilidad | Impacto | Mitigación |
| --- | --- | --- | --- |
| La enmienda queda fuera de un reintento de `mergeAndPush` | media | `develop` sin el `cost` remedido | Se llama dentro de `mergeAndPush`, tras `mergeFeature`; test del reintento |
| Una enmienda fallida deja el índice sucio en el destino | baja | el siguiente merge falla por cambios pendientes | Deshacer del ✋ 5 y test con un hook que rechaza |

### 1.8 Rollout

Directo: llega con la próxima versión del kit.

### 1.9 Excepciones a la constitution

Ninguna.

---

## 2. Tasks

Las tasks se ejecutan en orden, sin paralelo; `Tras` dice de cuál depende cada una.

### Task 1 — Coste por fase en `timing.json`

**Tras**: —
**Modelo**: Native: la sesión.
**Tests RED**: Native, TDD del propio hilo · `cli/test/session/phase-cost.test.ts` y un caso en `cli/test/session/timing.test.ts`.
**Superficies**: tooling (CLI).
**Verificación**: `cd cli && npx vitest run test/session/` → `Tests  <n> passed (<n>)` y `npx tsc --noEmit -p cli` sin errores.

**Interfaces**:
- Consume: `kitEvents`, `phaseStarts`, `type KitEvents` de `cli/src/session/phases.ts`; `readResponses`, `tokenSum`, `type Selector`, `type Response` de `usage.ts`; `costOfModel` de `cost.ts`.
- Produce:
  - `cli/src/estimation/timing-file.ts`: `export const COST_PHASES = ['spec', 'plan', 'implementacion', 'revision', 'cierre'] as const; export type CostPhase`; `export interface PhaseCost { name: CostPhase; measured: boolean; reason?: string; threadTokens: number | null; subagentTokens: number | null; threadUsd: number | null; subagentUsd: number | null; usd: number | null }`; `export type TimingCost = { measured: true; phases: PhaseCost[] } | { measured: false; reason: string }`; `MeasuredTiming.cost?: TimingCost`.
  - `cli/src/session/phase-cost.ts`: `export function costStarts(events: KitEvents): Record<CostPhase, number | null>` (`spec` = `-Infinity`); `export function phaseCost(files: { threads: string[]; agents: string[] }, selector: Selector, context: { events: KitEvents; prices: Json | null }): TimingCost`.
  - `cli/src/session/session.ts`: `export function sessionFiles(folders: string[], selector: Selector): { files: string[]; agents: string[] }`.
  - `cli/src/session/measure.ts`: `export function measureCost(options: MeasureOptions): TimingCost` (mide con la misma selección que `measureSession`; con medición por ventana o «no medido», `{ measured: false, reason }`, con `reason` `medida por ventana: sin fases` o el motivo de «no medido").

**Ficheros**: crear `cli/src/session/phase-cost.ts`, `cli/test/session/phase-cost.test.ts`; modificar `timing-file.ts`, `session.ts`, `measure.ts`, `timing.ts`, `cli/test/session/timing.test.ts`.

- [ ] **Step 1: Tests RED** — en `phase-cost.test.ts`, con el flujo del escenario de la spec (`claude-sonnet-5`, `cacheRead` a 0,2 $/M; `sdd-propose` 13:48, `sdd-plan-writing` 14:30, `sdd-implement` 14:54, `sdd-validate` 15:20, `sdd-verify` 15:35, `sdd-retro` 15:59; lecturas de 1, 2, 3, 4 (de 15:19:50 a 15:20:30), 5 y 6 millones; subagente de 500.000 de 15:22 a 16:05):
  - `reparte el hilo por la primera marca`: `threadTokens` → `[1e6, 2e6, 7e6, 5e6, 6e6]`.
  - `cuenta el subagente donde empieza`: `subagentTokens` → `[0, 0, 0, 5e5, 0]`.
  - `da los dólares por fase`: `usd` → `[0.2, 0.4, 1.4, 1.1, 1.2]` con `toBeCloseTo(…, 10)`, suma 4,3.
  - `sin plan-writing, plan no mide`: `plan` → `{ measured: false, threadTokens: null, reason: 'sin eventos: su coste queda en spec' }` y `spec.threadTokens` incluye la respuesta de las 14:31.
  - `sin validate, la revisión empieza en verify`: sin `sdd-validate`, la revisión abre en `sdd-verify` (15:35), así que la respuesta de 15:25 y el subagente de 15:22 caen en `implementacion` → `implementacion.threadTokens` `12e6`, `implementacion.subagentTokens` `5e5`, `revision.threadTokens` `0`.
  - `sin precio`: la respuesta de 16:00 con `claude-x` sin precio → `cierre` con `threadUsd`, `subagentUsd`, `usd` `null` y `threadTokens` `6e6`; `spec.usd` sigue 0,2.
  - `cuenta en la última fase una respuesta sin marca de tiempo`: va a `cierre` y la suma de `threadTokens` no cambia.
  - En `timing.test.ts`: `escribe cost en timing.json` con `--artifact`: `timing.cost.measured === true`, `timing.version === 1`, la suma de `threadTokens` igual a la cifra de `Tokens del hilo`; y `cost` ausente sin transcripts; y con `Inicio:` en `patch.md`, las respuestas anteriores no cuentan.
- [ ] **Step 2: Implementación** — firmas de «Produce». Fronteras: `plan` = primer `sdd-plan-writing` con `time < implementacion` (o `Infinity` si `null`); `implementacion` y `cierre` de `phaseStarts`; `revision` = primer `sdd-validate` en `[implementacion, cierre)`, y si no hay, `phaseStarts(events).revision`. Fase de una marca = la última fase abierta con `start <= time`. Hilo: cada respuesta a la fase de `min(times)` (sin marcas → `Infinity`, la última fase abierta); subagente: todas sus respuestas a la fase de su primera. Una fase con `start === null` → `measured: false` y `reason` con la fase anterior medida. `timingOf` añade `cost: measureCost(options)` solo con medida (`buildTiming` recibe `cost` en `TimingInput`).
- [ ] **Step 3: Verificación** — comandos de «Verificación».
- [ ] **Step 4: Commit** — `feat(session): coste por fase en timing.json`.

### Task 2 — `## Coste por fase` en el log

**Tras**: Task 1
**Modelo**: Native: la sesión.
**Tests RED**: Native · `cli/test/estimation/cost-section.test.ts`.
**Superficies**: tooling (CLI).
**Verificación**: `cd cli && npx vitest run test/estimation/` → `Tests  <n> passed (<n>)`.

**Interfaces**:
- Consume: `COST_PHASES`, `type TimingCost`, `type PhaseCost` de `cli/src/estimation/timing-file.ts`; `formatNumber`, `median` de `numbers.ts`; `type Row` de `artifacts.ts`.
- Produce: `cli/src/estimation/cost-section.ts`: `export function costSection(rows: Row[], roots: string[]): string[]`, que `formatLog` añade tras `phaseSection`. Lee `<root>/<row.folder>/timing.json` con un lector propio (JSON inválido, `measured: false` o sin `cost.measured` → sin fila), no `readTiming`.

**Ficheros**: crear `cost-section.ts` y su test; modificar `cli/src/estimation/log.ts`.

- [ ] **Step 1: Tests RED** — con las tres carpetas del escenario de la spec (`0395` con `withinMargin: false`; `0396` con `cierre` sin precio; una tercera sin `cost`):
  - `escribe la cabecera tras Tiempos por fase`: índice de `## Coste por fase` > índice de `## Tiempos por fase`, y la línea siguiente es `| Id | spec | plan | implementación | revisión | cierre | Total ($) |`.
  - `da una fila por cierre con coste`: contiene `| 0395 | 9.4 M · 4.85 $ | — | 20 M · 6 $ | 18 M · 9 $ | 15 M · 4 $ | 23.85 $ |` y `| 0396 | 8 M · 3.15 $ | 1 M · 0.5 $ | 25 M · 7 $ | 20 M · 10 $ | 16 M · sin precio | sin precio |`.
  - `da la mediana`: contiene `| **Mediana** | 8.7 M · 4 $ | 1 M · 0.5 $ | 22.5 M · 6.5 $ | 19 M · 9.5 $ | 15.5 M · 4 $ | 23.85 $ |`.
  - `no cambia las demás secciones`: el log sin la sección es igual que el generado sin `cost` en los `timing.json`.
  - `sin datos`: sin ningún `cost` → `Sin datos: ningún timing.json lleva coste.`
  - `salta un timing.json ilegible`.
- [ ] **Step 2: Implementación** — firma de «Produce». Celda: `${formatNumber(round1(tokens / 1e6))} M · ${usd === null ? 'sin precio' : `${formatNumber(usd)} $`}`, tokens = `threadTokens + subagentTokens`, `—` si `measured: false`. `Total ($)`: suma de `usd`, `sin precio` si alguna fase medida es `null`. Mediana: tokens sobre las filas que miden la fase; dólares sobre las que además tienen `usd`; total sobre las filas con total. Fila en el orden de `rows`.
- [ ] **Step 3: Verificación** — comandos de «Verificación».
- [ ] **Step 4: Commit** — `feat(estimation): sección de coste por fase en el estimation-log`.

### Task 3 — `sdd merge` remide `cost`

**Tras**: Task 1
**Modelo**: Native: la sesión.
**Tests RED**: Native · `cli/test/merge/cost-remeasure.slow.test.ts` (de feature, se borra al cerrar), con los helpers de `cli/test/merge/helpers.ts` y transcripts escritos como en `cli/test/session/helpers.ts` (`--projects-root` no existe en merge: el test fija `CLAUDE_CONFIG_DIR` a una carpeta temporal).
**Superficies**: tooling (CLI).
**Verificación**: `cd cli && npx vitest run test/merge/cost-remeasure.slow.test.ts test/merge/` → `Tests  <n> passed (<n>)`.

**Interfaces**:
- Consume: `measureCost` de `cli/src/session/measure.ts`; `type TimingCost` de `timing-file.ts`; `git`, `gitLines` de `cli/src/git/git.ts`.
- Produce: `cli/src/merge/cost.ts`:
  - `export type CostRemeasure = { kind: 'ready'; folder: string; cost: TimingCost & { measured: true } } | { kind: 'skip' } | { kind: 'failed'; reason: string }`.
  - `export function remeasureCost(projectRoot: string, branch: string): CostRemeasure` — carpeta `.docs/sdd/changes/*-<feature|patch>-<id>-*` según el prefijo de `branch` (`feature/<id>-…`, `patch/<id>-…`); sin carpeta o sin `timing.json` → `skip`; `measureCost` sin medida o con excepción → `failed`.
  - `export async function amendWithCost(path: string, remeasure: CostRemeasure, io: Io): Promise<void>` — `skip`: nada; `failed`: `io.err('timing: no remedido (<motivo>)')`; HEAD con un solo padre → `timing: no remedido (merge en fast-forward)`; si no, sustituye `cost` en `<path>/<folder>/timing.json`, `git add` y `git commit --amend --no-edit`; si falla, `git reset -q HEAD -- <fichero>` y `git checkout HEAD -- <fichero>` y `timing: no remedido (la enmienda falló: <primera línea del error>)`; si sale, `io.out('timing: remedido hasta el merge (<carpeta>)')`.
  - `Job.cost: CostRemeasure` en `run.ts`, calculado en `mergeIntoIntegration` antes de `withLock` y solo sin `--check`; `amendWithCost` tras `mergeFeature` en `integrate` y en `mergeAndPush`. El hotfix y `--sync` no lo llaman.

**Ficheros**: crear `cli/src/merge/cost.ts` y el test; modificar `cli/src/merge/run.ts`.

- [ ] **Step 1: Tests RED** — repo temporal con `develop`, rama `feature/0123-example` con `.docs/sdd/changes/20261214-100000-feature-0123-example/timing.json` (`cost` de `cierre` con 2.000.000 `threadTokens`) y transcripts de la rama con lecturas a las 12:05 (1.000.000) y 12:15 (1.500.000) además de las del cierre:
  - `remide cost en el commit de merge`: tras `sdd merge`, `git show develop:<carpeta>/timing.json` tiene `cost.phases[4].threadTokens === 4_500_000` y `phases` igual al del cierre; la salida contiene `timing: remedido hasta el merge (20261214-100000-feature-0123-example)`.
  - `no toca la rama`: `sha(rama)` igual antes y después y `git status --porcelain` vacío en su worktree.
  - `sin timing.json no dice nada`: la salida no contiene `timing:`.
  - `en fast-forward no remide`: con `merge.noFf: false` → stderr `timing: no remedido (merge en fast-forward)`, merge hecho.
  - `un hook que rechaza deja el merge sin enmendar`: `core.hooksPath` con un `pre-commit` que sale con 1 → `timing: no remedido (`, `develop` contiene el `timing.json` del cierre y `git status --porcelain` vacío en el destino.
  - `elige la carpeta del prefijo de la rama`.
  - `con --verify, el reintento lleva el cost`: como en `push-retry.slow.test.ts`, `develop` avanza en el remoto durante el primer intento → el commit publicado tiene el `cost` remedido.
- [ ] **Step 2: Implementación** — firmas de «Produce».
- [ ] **Step 3: Verificación** — comandos de «Verificación».
- [ ] **Step 4: Commit** — `feat(merge): sdd merge vuelve a medir el coste por fase`.

### Task 4 — Cruce con `phases.mjs` y capacidades

**Tras**: Task 1
**Modelo**: Native: la sesión.
**Evidencia**: salida de `node .docs/sdd/changes/20261214-114558-feature-0397-cost-per-phase/cross-check.mjs`, que va al walkthrough.
**Superficies**: tooling, docs.
**Verificación**: `node .docs/sdd/changes/20261214-114558-feature-0397-cost-per-phase/cross-check.mjs` → última línea `features: 10 · tokens iguales: 10 · dólares al céntimo: 10` y sale con 0.

**Interfaces**:
- Consume: `phaseCost`, `costStarts` de `cli/src/session/phase-cost.ts`; `kitEvents` de `phases.ts`; `sessionFiles`, `readSession` de `session.ts`; `readPrices` de `cost.ts`.
- Produce: nada para otras tasks.

**Ficheros**: crear `phases-0383.mjs` (copia literal de `phases.mjs` de la 0383, con `export` en `measureFeature` y sin la llamada a `main()`) y `cross-check.mjs`.

- [ ] **Step 1: Script** — para cada feature de `SAMPLE`, `measureFeature(id, readPrices(REPO))` de la copia y `phaseCost` con los mismos ficheros, selector `{ branch }`, eventos y precios; compara por fase `thread`/`agents` con `threadTokens`/`subagentTokens` (`null` = 0) y `usd` al céntimo; imprime una línea por feature con las diferencias y el resumen.
- [ ] **Step 2: Verificación** — comando de «Verificación».
- [ ] **Step 3: Commit** — `test(session): cruce del coste por fase con phases.mjs de la 0383`.

---

## Estimación y esfuerzo

- Tipo: infra/tooling
- Esfuerzo spec + plan: 1 h
- Estimación de implementación: 1,5 h
- Estimación de revisión: 0,5 h
- Estimación de cierre: 0,25 h
- Base de la estimación: 4 tasks de CLI; la 3 es la de más riesgo (flujo de `sdd merge`); referencia: mediana full del log, 1,5 h y 30 $.
- Confianza: media

---

## 3. Validación final

- [ ] Gate de cierre, una vez y en el hilo principal: `moon run kit:test-headless cli:typecheck cli:test --affected --base develop`
- [ ] Verificación de los criterios de éxito de la spec (cruce de la Task 4)
- [ ] Spec satisfecha: cada requisito tiene su task (ver Self-review)
- [ ] Cierre de rama según el flujo del proyecto (`sdd-archive`)

---

## 4. Self-review (cobertura spec → tasks)

- THEN `cost.measured` y `cost.phases` en orden con sus campos → Task 1, `escribe cost en timing.json`. ✓
- AND `threadTokens` 1/2/7/5/6 M y respuesta de 15:19:50 en `implementacion`, revisión desde `sdd-validate` → Task 1, `reparte el hilo por la primera marca`. ✓
- AND subagente en `revision` → Task 1, `cuenta el subagente donde empieza`. ✓
- AND `usd` por fase y sumas iguales a las cuatro líneas → Task 1, `da los dólares por fase` y `escribe cost en timing.json`. ✓
- AND `phases` y `version: 1` sin cambios → Task 1, `escribe cost en timing.json` (los tests de reloj de hoy siguen verdes). ✓
- AND lite sin plan → Task 1, `sin plan-writing, plan no mide`. ✓
- AND sin `sdd-validate` → Task 1, `sin validate, la revisión empieza en verify`. ✓
- AND patch con `Inicio:` y rama por ventana → Task 1, `escribe cost en timing.json` (caso `Inicio:`); la ventana, en `measureCost` (`medida por ventana: sin fases`). ✓
- AND modelo sin precio → Task 1, `sin precio`. ✓
- AND sin transcripts, sin `cost` → Task 1, `escribe cost en timing.json`. ✓
- Log: cabecera, filas, mediana, fuera de margen, tercera carpeta, demás secciones, sin datos → Task 2, sus seis tests. ✓
- Merge: remedido con 4.500.000 y `phases` igual, salida → Task 3, `remide cost en el commit de merge`. ✓
- AND la rama no gana commits ni cambia su worktree → Task 3, `no toca la rama`. ✓
- AND reintento con `--verify` y push sin `--verify` → Task 3, `con --verify, el reintento lleva el cost`; sin `--verify` el push reintenta sobre el commit enmendado (no rehace el merge: `publish` no llama a `mergeFeature`). ✓
- AND patch → Task 3, `elige la carpeta del prefijo de la rama`. ✓
- AND sin `timing.json` → Task 3, `sin timing.json no dice nada`. ✓
- AND medida que falla, fast-forward, enmienda que falla → Task 3, `en fast-forward no remide` y `un hook que rechaza…`; la medida que falla sale de `remeasureCost` → `failed`. ✓
- AND `--check`, `--sync`, hotfix → Task 3: no llaman a `amendWithCost` (lectura de código en la revisión final). ⚠ sin test propio: los caminos no tocan `cost.ts`.
- Criterio «coincide con `phases.mjs`» → Task 4, `cross-check.mjs`. ✓
- Review Focus → Tasks 1, 2 y 3, los tests nombrados. ✓
