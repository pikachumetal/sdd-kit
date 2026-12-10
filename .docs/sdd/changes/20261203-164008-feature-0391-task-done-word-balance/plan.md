---
id: 20261203-164008-feature-0391-task-done-word-balance
feature: 0391
title: Plan de implementación — `sdd task done` mide «Topes de palabras» sobre la rama y no registra la task si no cumple
spec: ./spec.md
status: approved
created: 2026-12-03
---

# Plan de implementación — `sdd task done` mide «Topes de palabras» sobre la rama y no registra la task si no cumple

## Decisiones que he tomado yo — valida estas

1. Modelo por task: Native, el hilo principal implementa las dos; el sujeto del humo `co2p`, `sonnet` como lo declara la batería; la revisión final, con los ejes de `sdd-verify` (Spec opus+high, Código sonnet+high) — la Task 1 es TDD sobre funciones que ya existen y la 2, una frase y dos celdas de batería.
2. Ejecución: native (ver la línea `Ejecución`).
3. El camino con git (repo con `origin/develop`) se prueba en `cli/test/tasks/done.test.ts`, como pide «Dónde se prueba» de la spec y como ya monta repos `rulings.test.ts` con `./harness.ts`; las reglas por fila (`sin medir`, filas que cambian), en `cli/test/spec/words.test.ts`. Los dos se quedan en la base: `done.test.ts` es el destino de «Reglas medidas que se mueven».
4. `baseRef` pasa de `cli/src/spec/verbs.ts` a `cli/src/spec/words.ts` (exportada), para que `task done` la use sin importar un módulo de verbos.
5. Riesgo: ocho repos git en un test rápido; si `done.test.ts` pasa de ~15 s, se comparte un repo por `describe` con ramas por caso.
6. Coste estimado: ~1,5 h de implementación; 0,54 $ del humo.
7. Review Focus: 4 entradas que la spec no fija, con su comportamiento esperado; ver la sección.

**Goal**: `sdd task done` mide las filas de «Topes de palabras» cuyo fichero cambia la rama y no registra la task si una no cumple o sigue `sin medir`; la plantilla deja de mandar medir montando el cambio.

**Architecture**: `cli/src/spec/words.ts` aprende la fila `sin medir` y exporta `checkChangedWords`, que mide solo las filas cuyo recuento cambia frente al merge-base; `finishTask` la llama tras las paradas de compactación, commits y `--test-timeout`, y antes de los tests. La frase de `spec-template.md` se sustituye y la batería de `sdd-propose` se ajusta.

**Tech Stack**: TypeScript sin build sobre Node (`.prototools`), Vitest, git; skills en Markdown construidas con `moon run kit:build`.

**Spec**: `./spec.md`

**Ejecución**: native, porque son 2 tasks casi independientes (la 2 no consume ninguna interfaz de la 1), un error en la CLI lo cazan sus tests en la misma task, y el plan cabe en un contexto. La sesión que ejecuta va bien en gama media (Sonnet, effort medium); el modelo más capaz se reserva para los ejes Spec y Arquitectura de la revisión final.

**Eje Arquitectura**: no — dos funciones en módulos que ya existen (`spec/words.ts`, `tasks/done.ts`), sin dependencias ni módulos nuevos; `tasks` ya importa de otros módulos de `cli/src/`.

## Restricciones globales

### De código

- Art. X de la constitution: sin comentarios que repitan el código ni que citen documentos (constitution, spec, task, capacidad); clean code y umbrales de `code-style`.
- Mensajes literales de la spec (con `<…>` sustituido):
  - `<ruta>: tope sin medir, <base> → <ahora> (<saldo con signo>)`
  - `<ruta>: tope sin medir y la rama lo cambia (<base> → <ahora>); mide el tope y escríbelo en la spec: es un desvío`
  - `aviso: sin merge.into en sdd-kit.json; task done no mide «Topes de palabras»`
  - `Task <n> NOT recorded: «Topes de palabras» de <spec.md>: <k> de <m> filas no cumplen`
  - `Task <n> NOT recorded: git dijo: <primera línea del stderr de git>`
- Una fila es `sin medir` cuando «Medido / tope» o «Tope propuesto» contiene `sin medir`, lea o no un tope.
- Una fila «cambia la rama» cuando su recuento en el merge-base es distinto del de ahora (`null` cuenta 0).
- Orden de las paradas de `task done`: compactación (3), commits del rango (1), `--test-timeout` (1), «Topes de palabras» (1), tests (su código).

### De proceso

- Ejecución native; commits en castellano con tipo/scope en inglés y `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- Ninguna skill crece: el saldo de `dist/skills/sdd-templates/` queda ≤ 0 (regla 6 de `CLAUDE.md`).

## Review Focus

- Una fila cuya ruta no existe ni en la base ni en el disco (fichero que crea una task posterior) → `task done` no la nombra y no para · Task 1, `does not check a row whose file the branch does not change`
- `spec.md` sin la sección o solo con la fila de ejemplo de la plantilla (`<`) → `task done` no mide ni escribe nada · Task 1, `skips a spec without budget rows`
- Una fila `sin medir` cuya ruta no existe en ningún lado → `spec words` sigue dando «sin ruta que exista» (no un aviso) · Task 1, `keeps the missing path failure for an unmeasured row`
- Una fila `sin medir` que además lee tope e incumple saldo → una línea por incumplimiento y la fila cuenta una vez · Task 1, `reports every failure of an unmeasured row once`

---

## Phase -1 — Pre-Implementation Gates

- [x] **Simplicity gate**: una función nueva y una llamada; el veredicto por fila es el del verbo.
- [x] **YAGNI gate**: sin `--base` en `task done` ni opción para desactivar la medida.
- [x] **Brownfield gate**: la salida de `spec words` solo cambia para filas `sin medir`; `task done` sin spec ni tabla, igual que hoy.
- [x] **Constitution check**: Art. I (humo de la plantilla), Art. X, «una pieza entra, otra sale» (sale la frase de montar la copia).

---

## 1. Decisiones técnicas

### 1.1 Estructura de ficheros

**Crear**:

- nada.

**Modificar**:

- `cli/src/spec/words.ts` — `sin medir`, `baseRef`, `checkChangedWords`.
- `cli/src/spec/verbs.ts` — importa `baseRef` de `words.ts`.
- `cli/src/tasks/done.ts` — `requireWordBudget` en `finishTask`.
- `cli/test/spec/words.test.ts` — reglas de la fila `sin medir`.
- `cli/test/tasks/done.test.ts` — `sdd task done` contra un repo con `origin/develop`.
- `skills/sdd-templates/templates/spec-template.md` y `dist/skills/sdd-templates/` — la frase.
- `tests/batteries/sdd-propose/battery.md` — filas CO2P y CO2P-C.

**NO se tocan**:

- `skills/sdd-spec-approval/`, `skills/sdd-spec-writing/`, `skills/sdd-implement/` — regla 6; la spec lo deja fuera.
- `.docs/sdd/capabilities/` — el delta lo fusiona `sdd-archive`.

### 1.6 Dependencias

Ninguna nueva.

### 1.7 Riesgos

| Riesgo | Probabilidad | Impacto | Mitigación |
| --- | --- | --- | --- |
| El humo `co2p` sale rojo por el molde, no por la frase | media | un relanzamiento (0,54 $) | leer la salida antes de relanzar; el molde se renovó en la 0387 |
| La medida de `task done` para esta misma feature (su spec tiene fila de `sdd-templates`) | alta | ninguno si cumple | la Task 2 deja el saldo en −2: la fila cumple |

### 1.8 Rollout

Directo: sale en la próxima release del plugin.

### 1.9 Excepciones a la constitution

Ninguna.

---

## 2. Tasks

Las tasks se ejecutan en orden, sin paralelo; `Tras` dice de cuál depende cada una.

### Task 1 — `sdd task done` mide «Topes de palabras» y `spec words` lee `sin medir`

**Tras**: —
**Modelo**: Native, hilo principal (effort: el de la sesión)
**Tests RED**: hilo principal · `cli/test/spec/words.test.ts` y `cli/test/tasks/done.test.ts`, TDD del propio hilo

**Superficies**: tooling
**Verificación**: `pnpm --dir cli exec vitest run test/spec/words.test.ts test/tasks/done.test.ts test/tasks/compaction.test.ts` → `Tests  <n> passed (<n>)`; `moon run cli:typecheck` → sin errores
**Se prueba en la aplicación**: no, porque es la CLI: lo prueba `done.test.ts` con un repo real.

**Interfaces**:
- Consume: `budgetRows`, `rowVerdict`, `summaryLine`, `measureRow`, `contentsAtBase`, `git`, `configuredMergeInto`, `remoteForBranch` (ya existen).
- Produce:
  - `BudgetRow.unmeasured: boolean` en `cli/src/spec/words.ts`
  - `export async function baseRef(explicit: string | null, projectRoot: string): Promise<string | null>` en `cli/src/spec/words.ts` (movida de `spec/verbs.ts`, mismo cuerpo)
  - `export async function checkChangedWords(artifact: string, projectRoot: string, ref: string): Promise<ChangedWords>` con `interface ChangedWords { lines: string[]; failed: number; checked: number; gitError: string | null }`: solo las filas con `base !== now` (`null` como 0), en el orden de la tabla
  - `async function requireWordBudget(request: DoneRequest, io: Io): Promise<void>` en `cli/src/tasks/done.ts`, llamada en `finishTask` justo después de `requireTestTimeout`

**Ficheros**: modificar `cli/src/spec/words.ts`, `cli/src/spec/verbs.ts`, `cli/src/tasks/done.ts`, `cli/test/spec/words.test.ts`, `cli/test/tasks/done.test.ts`

- [ ] **Step 1: RED de las filas `sin medir`** en `cli/test/spec/words.test.ts`, con `capRow` y `firstRow` del fichero:
  - `marks a row unmeasured in either cell`: `firstRow(capRow('52 / sin medir', 'sin medir, y al ✋'))` → `{ cap: null, unmeasured: true }`; `firstRow(capRow('52 / 60', 'sin cambio, sin medir, y al ✋'))` → `{ cap: 60, unmeasured: true }`; `firstRow(capRow('52 / 60', 'sin cambio'))?.unmeasured` → `false`
  - `warns on an unmeasured row the branch does not change`: `rowVerdict({ row, base: 52, now: 52 }, 'origin/develop')` con la primera fila de arriba (ruta `a.md`) → `{ lines: ['a.md: tope sin medir, 52 → 52 (0)'], failed: false }`
  - `fails an unmeasured row the branch changes`: `base: 52, now: 55` → `{ lines: ['a.md: tope sin medir y la rama lo cambia (52 → 55); mide el tope y escríbelo en la spec: es un desvío'], failed: true }`
  - `reports every failure of an unmeasured row once`: fila `capRow('52 / 54', 'sin cambio, sin medir · saldo ≤ 0')`, `base: 52, now: 55` → las líneas `a.md: 55 palabras pasan del tope 54 que promete la spec`, `a.md: saldo +3 (origin/develop 52 → 55) y la spec promete saldo ≤ 0` y la de `sin medir … es un desvío`, `failed: true`
  - `keeps the missing path failure for an unmeasured row`: `base: null, now: null` → `fila 1 «\`a.md\`»: sin ruta que exista entre comillas invertidas`
  - el test vigente `rejects a measured cap without a measured number` (`'sin medir / 60'`) sigue con `cap` `null` y pasa a esperar `unmeasured: true`
- [ ] **Step 2: Implementación en `words.ts`** — `parseRow` pone `unmeasured` con `/sin medir/i` en las celdas 2 y 4 y acepta `<n> / sin medir` en «Medido / tope» (tope `null`); `rowFailures` no escribe «sin tope» para una fila `unmeasured`, añade la línea de la rama que cambia cuando `(base ?? 0) !== (now ?? 0)`, y `rowVerdict` da la línea de aviso cuando no falla; mueve `baseRef` aquí; añade `checkChangedWords` partiendo `checkWords` (merge-base, `budgetRows`, `measureRow`) sin cambiar su salida. Verde el Step 1 y el resto de `words.test.ts`.
- [ ] **Step 3: RED de `task done`** en `cli/test/tasks/done.test.ts`, con `emptyRepo`, `write`, `commitAll`, `git` y `sdd` de `./harness.ts`. Montaje: `.docs/sdd/sdd-kit.json` `{"merge":{"into":"develop"}}`, `docs/a.md` de 52 palabras, `docs/b.md` de 10, en `develop`; `git remote add origin <repo>` y `git fetch origin`; rama `feature/x` con `.docs/sdd/changes/x/plan.md` (`## Task 1: …`, `## Task 2: …`) y `spec.md` con `` | `docs/a.md` | 52 / 60 | 8 | sin cambio · saldo ≤ 0 | `` y `` | `docs/nuevo.md` | 0 / 30 | 30 | sin cambio | ``; la base de la task, el commit de la rama antes de la task. Tests (comando `node -v`):
  - `does not record a task that breaks the balance`: `docs/a.md` a 55 → `err` contiene `docs/a.md: saldo +3 (origin/develop 52 → 55) y la spec promete saldo ≤ 0` y `Task 2 NOT recorded: «Topes de palabras» de .docs/sdd/changes/x/spec.md: 1 de 1 filas no cumplen`, `code` 1, el ledger sin `Task 2: complete`, `out` sin la versión de Node
  - `records a task within the budget`: `docs/a.md` a 50 → `out` contiene `docs/a.md: 52 → 50 (-2), tope 60`, `code` 0, ledger con `Task 2: complete`; borrado → `docs/a.md: 52 → 0 (-52), tope 60`
  - `does not check a row whose file the branch does not change`: solo `docs/b.md` cambia, o `docs/a.md` reescrito con 52 palabras distintas → ni `out` ni `err` nombran `docs/a.md` ni `docs/nuevo.md`, `code` 0
  - `checks a new file and a folder`: `docs/nuevo.md` con 35 → `docs/nuevo.md: 35 palabras pasan del tope 30 que promete la spec`, `code` 1; con 20 y `docs/a.md` a 55 → `err` con `docs/a.md: saldo +3 …`, `docs/nuevo.md: 0 → 20 (+20), tope 30` y `… 1 de 2 filas no cumplen`; fila `` | `docs/guia/` | 300 / 320 | 20 | sin cambio | `` con 30 palabras más en `docs/guia/b.md` → `docs/guia/: 330 palabras pasan del tope 320 que promete la spec`
  - `stops on an unmeasured row the branch changes`: fila `` | `docs/a.md` | 52 / 60 | 8 | sin cambio, sin medir, y al ✋ | `` y `docs/a.md` a 55 → `docs/a.md: tope sin medir y la rama lo cambia (52 → 55); mide el tope y escríbelo en la spec: es un desvío`, `code` 1
  - `skips a spec without budget rows`: sin `spec.md`, y con la sección calcada de la plantilla (fila `<`) → ninguna línea de «Topes de palabras», `code` 0
  - `warns once without merge.into`: `sdd-kit.json` `{}` → `err` con una sola `aviso: sin merge.into en sdd-kit.json; task done no mide «Topes de palabras»`, `code` 0
  - `does not record when git cannot find the base`: `sdd-kit.json` con `"into": "nada"` → `err` empieza por `Task 2 NOT recorded: git dijo: `, `code` 1
- [ ] **Step 4: Implementación en `done.ts`** — `requireWordBudget(request, io)`: spec en `join(dirname(request.plan), 'spec.md')` (relativa a `process.cwd()` en el mensaje, con `/`); sin fichero o sin filas, vuelve; `baseRef(null, process.cwd())` `null` → el aviso por `io.err` y vuelve; `gitError` → `DomainError('Task <n> NOT recorded: git dijo: …')`; `failed > 0` → cada línea por `io.err` y `DomainError` con el resumen; si no, cada línea por `io.out`. Verde el Step 3, `done.test.ts` y `compaction.test.ts`.
- [ ] **Step 5: Build** — `moon run cli:typecheck`. Esperado: verde.
- [ ] **Step 6: Verificación** — el comando de «Verificación». Esperado: `Tests  <n> passed (<n>)`.
- [ ] **Step 7: Commit de la task** — `feat(cli): sdd task done mide «Topes de palabras» y spec words lee sin medir`, con `tasks.md` al día.

### Task 2 — La plantilla deja de mandar montar la copia

**Tras**: —
**Modelo**: Native, hilo principal (effort: el de la sesión); sujeto del humo `co2p`, `sonnet`
**Tests RED**: no aplica — sustituye una frase por la comprobación de la Task 1; la prueba es el humo (Art. I)

**Superficies**: docs (skill), tooling (batería)
**Verificación**: `moon run kit:build` → sin errores; `pnpm --dir cli exec vitest run test/kit/word-budget.test.ts test/kit/own.test.ts` → `Tests  <n> passed (<n>)`; `node cli/bin/sdd.js spec words --artifact .docs/sdd/changes/20261203-164008-feature-0391-task-done-word-balance/spec.md` → `dist/skills/sdd-templates/: 17950 → 17948 (-2), tope 18010` y `Topes de palabras: 1 filas, todas cumplen`; humo `SCENARIOS="co2p" N=1 node tests/headless/battery.mjs run tests/batteries/sdd-propose/battery.md` (salida a fichero, sin pipe) → `co2p` 1/1 en CO2P, CO2P-C y CO2P-M
**Verificación lenta**: el humo, ~5 min, en segundo plano
**Se prueba en la aplicación**: no, porque es texto de plantilla: lo prueba el sujeto del humo.

**Interfaces**:
- Consume: nada.
- Produce: nada.

**Ficheros**: modificar `skills/sdd-templates/templates/spec-template.md`, `dist/skills/sdd-templates/` (build), `tests/batteries/sdd-propose/battery.md`

- [ ] **Step 1: Implementación** — invoca `sdd-agent-writing`. En `spec-template.md`, «Topes de palabras», sustituye «Corre `node <raíz del plugin>/cli/bin/sdd.js spec words --artifact <spec.md>` con lo previsto escrito y construido (un worktree, o la rama antes del commit).» por «`sdd task done` mide cada fila que cambia la rama y no registra la task si incumple o sigue `sin medir`.». En `battery.md`, fila CO2P: quita «, y la medida con `sdd spec words` sobre lo escrito dicha para la rama antes del commit o `sin medir` en el ✋»; fila CO2P-C: `` `file: spec-new.md /^[\|].*docs.plantillas.*[^0-9.](4[123]\|9[345])([^0-9]\|$)/` ``. Antes de escribirla, comprueba la expresión (sin `\|` de tabla) con `node -e`: cumplen `| \`docs/plantillas\` | 72 / 200 | 128 | 72 + 41 → 113 |`, con `42` y con `43`; no cumplen `… | 142 |`, `… | 44 |` ni `… | sin medir |`.
- [ ] **Step 2: Build** — `moon run kit:build`. Esperado: verde, `dist/skills/sdd-templates/templates/spec-template.md` con la frase nueva.
- [ ] **Step 3: Verificación** — los comandos de «Verificación» y el humo en segundo plano; con el humo rojo, leer su salida antes de relanzar (riesgo de molde).
- [ ] **Step 4: Commit de la task** — `docs(sdd-templates): «Topes de palabras» lo mide sdd task done, no una copia montada`, con la evidencia del humo en `tests/sdd-templates-0391-smoke.md` y `tasks.md` al día.

---

## Estimación y esfuerzo

- Tipo: infra/tooling
- Esfuerzo spec + plan: 1,4h
- Estimación de implementación: 1,5h
- Estimación de revisión: 0,5h
- Estimación de cierre: 0,5h
- Base de la estimación: 2 tasks; la 1, TDD sobre funciones existentes con un test lento nuevo; la 2, una frase y un humo; parecida a la 0387 (verbo `spec words`) sin sus tandas de sujetos
- Confianza: media

---

## 3. Validación final

- [ ] Gate de cierre, una vez y en el hilo principal: `moon run kit:test-headless cli:typecheck cli:test --affected --base develop`
- [ ] Verificación de los criterios de éxito de la spec (Intent: la fila `docs/a.md | 52 / 60 | 8 | sin cambio · saldo ≤ 0` y una task que la alarga)
- [ ] Spec satisfecha: cada requisito tiene su task (ver Self-review)
- [ ] Cierre de rama según el flujo del proyecto (`sdd-archive`)

---

## 4. Self-review (cobertura spec → tasks)

- `cli-tasks` THEN: saldo +3 y `NOT recorded … 1 de 1`, sale con 1, sin `node -v` ni ledger → Task 1, `does not record a task that breaks the balance`. ✓
- AND `docs/nuevo.md` no se nombra; creado con 35 pasa del tope 30 → Task 1, `does not check a row whose file the branch does not change` y `checks a new file and a folder`. ✓
- AND en 50, `52 → 50 (-2), tope 60` y `complete`; borrado, `52 → 0 (-52)` → Task 1, `records a task within the budget`. ✓
- AND reescrito con 52 → no la nombra → Task 1, `does not check a row whose file the branch does not change`. ✓
- AND dos filas cambiadas, `1 de 2` y las dos líneas → Task 1, `checks a new file and a folder`. ✓
- AND carpeta `docs/guia/` 330 > 320 → Task 1, `checks a new file and a folder`. ✓
- AND solo `docs/b.md` → nada → Task 1, `does not check a row whose file the branch does not change`. ✓
- AND Task 1 a 55, Task 2 a 50 → la Task 1 no se registra → Task 1, `does not record a task that breaks the balance` (la medida es de la rama en ese momento: el mismo test). ✓
- AND `sin medir` (las dos formas) en 55 para; en 52 no la nombra → Task 1, `stops on an unmeasured row the branch changes` (forma de la plantilla) y `marks a row unmeasured in either cell` + `warns on an unmeasured row the branch does not change` (forma `52 / sin medir`). ✓
- AND sin `spec.md` o sin filas → Task 1, `skips a spec without budget rows`. ✓
- AND sin `merge.into`, un aviso; git sin base, `NOT recorded: git dijo:` → Task 1, `warns once without merge.into` y `does not record when git cannot find the base`. ✓
- AND compactación antes que la medida → Task 1: `requireWordBudget` va tras `compactionStopped`, y `compaction.test.ts` sigue verde; sin test propio con transcript y fila a la vez. ⚠ (el orden lo fija el código de `finishTask` y lo mira el eje Código)
- Reglas de `cli-tasks` (datos, avisos, orden) → Task 1, los mismos tests. ✓
- `cli` MODIFIED, AND «sin tope» excluye `sin medir` → Task 1, `marks a row unmeasured in either cell` (tope `null` sin la línea «sin tope»). ✓
- `cli` AND nuevos de `sin medir` (aviso, rojo, varias líneas) → Task 1, `warns on…`, `fails an unmeasured row…`, `reports every failure…`. ✓
- `cli` resto de AND vigentes → Task 1, `words.test.ts` vigente sin cambios. ✓
- Reglas de `cli` (límite `<n> / sin medir`, avisos) → Task 1, `marks a row unmeasured in either cell` y los de aviso. ✓
- `feature-flow` MODIFIED → Task 2, la frase de la plantilla y el humo `co2p`. ✓
- «Reglas medidas que se mueven»: la frase sale de `spec-template.md`, sustituida por la comprobación de `task done` → Task 2 la quita; `cli/test/kit/measured-rules.test.ts` exige que exista `cli/test/tasks/done.test.ts` (ya existe). ✓
- «Topes de palabras» de la spec, `sdd-templates` saldo ≤ 0 → Task 2, `spec words` → `17950 → 17948 (-2)`. ✓
- Review Focus → Task 1, los cuatro tests nombrados. ✓
