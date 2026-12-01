---
id: 20261201-141508-feature-0387-word-balance-check
feature: 0387
title: Plan de implementación — Un check mide el saldo de palabras que promete la spec frente a la base
spec: ./spec.md
status: approved
created: 2026-12-01
---

# Plan de implementación — Un check mide el saldo de palabras que promete la spec frente a la base

## Decisiones que he tomado yo — valida estas

1. Modelo y effort: Native, la sesión implementa las dos tasks; sujetos del GREEN con el modelo de su batería (sonnet). Revisión final por ejes de `sdd-verify`: Spec `sdd-kit:effort-high` + `opus`, Código `sdd-kit:effort-high` + `sonnet`, Arquitectura `sdd-kit:effort-high` + `opus` (eje `sí`, abajo).
2. Ejecución: native (ver la línea `Ejecución`).
3. `splitCells` de `cli/src/spec/retired.ts` pasa a exportarse y la usa `words.ts`: el mismo partido de celdas (decisión 5 de la spec) sin duplicarlo.
4. Dos ficheros de test: lo puro (lectura de filas, números, veredictos, render) en `cli/test/spec/words.test.ts`, rápido; lo que crea repos git, en `cli/test/spec/words.slow.test.ts`, con `vi.setConfig({ testTimeout: 20_000 })` si el plan de tests lo pide (`architecture.md`: todo test que cree repos git va en `*.slow.test.ts`).
5. La base se calcula con `git merge-base HEAD <ref>` (decisión 3 de la spec); la ref, `--base` o `<remoto>/<merge.into>` de `configuredMergeInto` (`cli/src/merge/policy.ts`) con el remoto de `remoteForBranch` y, sin remoto, la rama local (enmienda del 2026-12-01).
6. El molde `reservas-tope-carpeta` pasa a `remoteMold()` con un `.docs/sdd/sdd-kit.json` con `"merge": { "into": "develop", "noFf": true }`, para que el verbo encuentre `origin/develop` sin `--base`.
7. Riesgo alto: los sujetos del GREEN pueden no encontrar la ruta de `sdd.js` (la plantilla nombra el verbo sin `${CLAUDE_PLUGIN_ROOT}`, como dice `architecture.md`); si el GREEN sale 0/2 por eso, es REFACTOR de la frase, dentro de la previsión de la spec (hasta 7,24 $).
8. Coste: ~4 h de implementación; GREEN 1,81 $ (hasta 7,24 $ con REFACTOR).
9. Review Focus: 5 entradas que la spec no fija (CRLF, ruta de carpeta con y sin `/`, otra tabla tras la sección, ficheros no `.md` en una carpeta, artefacto relativo); ver la sección.

**Goal**: el verbo `sdd spec words` comprueba el tope y el saldo de cada fila de «Topes de palabras» frente al merge-base con la integración, y la plantilla de spec manda correrlo en vez de medir a mano.

**Architecture**: un módulo `cli/src/spec/words.ts` junto a `retired.ts`, con la lectura de la tabla y los veredictos como funciones puras y la medida con git (`merge-base`, `ls-tree`, `cat-file --batch`, `diff`, `ls-files`) aparte; el verbo en `cli/src/spec/verbs.ts`. Reutiliza `countWords` de `cli/src/anchors/words.ts`, `splitCells` de `retired.ts`, `gitSync`/`catFileBatch` de `cli/src/git/git.ts` y `configuredMergeInto` de `cli/src/merge/policy.ts`.

**Tech Stack**: TypeScript ejecutado por Node ≥ 22.18.0 sin compilar, solo módulos `node:*`; Vitest.

**Spec**: `./spec.md`

**Ejecución**: native, porque son 2 tasks en orden con una sola interfaz entre ellas (el verbo que la Task 2 corre), un error lo cazan los tests de la Task 1 o el GREEN de la Task 2, y el plan cabe en un contexto. Si esta sesión se retomó tras una compactación (empieza por «This session is being continued from a previous conversation») y quedan dos o más tasks sin su línea `complete` en el ledger, no las hagas tú: invoca `sdd-implement-subagent` y despacha con él las que quedan sobre el mismo ledger. La sesión que ejecuta va bien en gama media (Sonnet, effort medium); el modelo más capaz se reserva para los ejes Spec y Arquitectura de la revisión final.

**Eje Arquitectura**: sí — contrato nuevo: el verbo `sdd spec words` de la CLI, que viaja a los proyectos, y la forma de la tabla «Topes de palabras» que lee.

## Restricciones globales

### De código

- Node ≥ 22.18.0 sin compilar (type stripping: solo sintaxis que se borra), sin `dependencies`, solo módulos `node:*`.
- Opciones y claves en inglés; mensajes en castellano con tildes, literales de la spec (decisiones 10-12): `<ruta>: <base> → <ahora> (<saldo con signo>), tope <tope>` · `<ruta>: <ahora> palabras pasan del tope <tope> que promete la spec` · `<ruta>: saldo <+n> (<ref> <base> → <ahora>) y la spec promete saldo ≤ 0` · `fila <n> «<celda>»: sin ruta que exista entre comillas invertidas` · `fila <n> «<ruta>»: sin tope en «Medido / tope» ni en «Tope propuesto»` · `Topes de palabras: <n> filas, todas cumplen` · `Topes de palabras: <k> de <n> filas no cumplen` · `Sin tabla «Topes de palabras»: si alguno de estos tiene tope, la spec lleva su fila` · `<ruta>: <base> → <ahora> (<saldo con signo>)` · `Sin tabla «Topes de palabras» y ningún .md cambia frente a <ref>` · `spec words: sin merge.into en sdd-kit.json; pasa --base <ref>` · `no existe el artefacto: <ruta>` · `git dijo: <primera línea del stderr de git>`.
- Saldo con signo: `+13`, `-10`, `0`.
- Todo código que llame a git limpia `GIT_DIR` y compañía del entorno del hijo (`gitSync` ya lo hace) y fija `core.quotePath` (`architecture.md`).
- Art. X de la constitution: sin comentarios que repitan el código; sin comentarios que citen documentos (constitution, spec, task, requisito, `capabilities/`); nombres descriptivos en inglés, funciones ≤ 20 líneas y ≤ 3 parámetros, early returns, sin duplicación, sin alias de PowerShell; texto humano en castellano con tildes. El revisor marca el incumplimiento como Important, salvo un umbral superado en una unidad, que es Minor.

### De proceso

- Política de modelos: la de la spec («Política de modelos» del ✋); `fable` y `opus xhigh`, prohibidos.
- Ejecución native; commits: apertura, uno por task y cierre (`sdd-implement/references/commit-milestones.md`); tipo/scope en inglés, título y cuerpo en castellano, con `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- Antes de editar la plantilla (Task 2), invoca `sdd-agent-writing`.

## Review Focus

- Una spec con finales de línea CRLF → la sección y sus filas se leen igual · Task 1, `reads the table of a CRLF spec`
- Una fila de carpeta escrita sin `/` final (`` `dist/skills/sdd-roadmap` ``) → suma la carpeta igual que con `/` · Task 1, `reads a folder path with or without trailing slash`
- Otra tabla tras la sección («## Previsión de coste») → sus filas no se leen como topes · Task 1, `stops the table at the next section`
- Ficheros no `.md` dentro de una carpeta de la fila (`subject.mjs`) → no cuentan, como en `word-budget.test.ts` · Task 1, `counts only markdown in a folder`
- `--artifact` relativo al directorio actual, con `--project-root` en otra carpeta → se resuelve desde el directorio actual, como `sdd spec retired` · Task 1, `resolves a relative artifact from the cwd`

---

## Phase -1 — Pre-Implementation Gates

- [x] **Simplicity gate**: un fichero nuevo en un dominio existente, sin opciones más allá de las de `spec retired` más `--base`.
- [x] **YAGNI gate**: sin abstracción nueva; reutiliza `splitCells`, `countWords`, `catFileBatch`, `configuredMergeInto`.
- [x] **Brownfield gate**: `retired.ts` solo cambia en exportar `splitCells`; el resto de verbos no se tocan.
- [x] **Constitution check**: Art. I (GREEN con sujetos, Task 2), Art. VIII (plantilla solo en `skills/sdd-templates/templates/`), Art. X (restricciones de código), Art. XI (capacidades por el cierre).

---

## 1. Decisiones técnicas

### 1.1 Estructura de ficheros

**Crear**:

- `cli/src/spec/words.ts` — lectura de «Topes de palabras», medida con git y veredicto de `sdd spec words`.
- `cli/test/spec/words.test.ts` — tests puros.
- `cli/test/spec/words.slow.test.ts` — tests con repos git.
- `tests/sdd-templates-0387-green.md` — evidencia del GREEN.

**Modificar**:

- `cli/src/spec/retired.ts` — `export` de `splitCells`.
- `cli/src/spec/verbs.ts` — `specWordsVerb`.
- `cli/src/cli/verbs.ts` — registra `specWordsVerb` en `VERBS`.
- `cli/test/cli.test.ts` — `--help lista spec words`.
- `skills/sdd-templates/templates/spec-template.md` — «Topes de palabras» (decisión 13 de la spec); `dist/` lo regenera `moon run kit:build`.
- `tests/batteries/sdd-propose/battery.md` — CO2P y CO2P-C.
- `tests/batteries/sdd-propose/subject.mjs` — molde `reservas-tope-carpeta`.

**NO se tocan**:

- `cli/test/kit/word-budget.test.ts` — No entra de la spec (topes y margen).
- `skills/sdd-spec-approval/SKILL.md` — su repaso ya pide medir «sobre una copia con el cambio hecho».
- `.docs/sdd/capabilities/` — el delta lo fusiona el cierre.

### 1.6 Dependencias

Ninguna nueva.

### 1.7 Riesgos

| Riesgo | Probabilidad | Impacto | Mitigación |
| --- | --- | --- | --- |
| Los sujetos no encuentran `sdd.js` desde la plantilla | media | GREEN 0/2 | REFACTOR de la frase dentro de la previsión; si no basta, para y decide el dev-lead (Art. I) |
| Los tests con git pasan de 5 s con la máquina cargada | media | rojo intermitente | `*.slow.test.ts`, `--test-timeout 120000` en la verificación |
| La plantilla no queda a saldo ≤ 0 tras el REFACTOR | baja | regla 6 rota | correr el verbo sobre esta spec antes del commit de la Task 2 |

### 1.8 Rollout

Directo: entra en la próxima release del kit.

### 1.9 Excepciones a la constitution

Ninguna.

---

## 2. Tasks

Las tasks se ejecutan en orden, sin paralelo; `Tras` dice de cuál depende cada una.

### Task 1 — El verbo `sdd spec words`

**Tras**: —
**Modelo**: la sesión (Native); effort: el de la sesión.
**Tests RED**: hilo principal · `cli/test/spec/words.test.ts`, `cli/test/spec/words.slow.test.ts`, el caso nuevo de `cli/test/cli.test.ts`; sin commitear hasta el commit de la task.
**Superficies**: tooling (CLI).
**Verificación**: desde `cli/`, `pnpm exec vitest run test/spec/words.test.ts test/spec/words.slow.test.ts test/spec/retired.test.ts test/cli.test.ts --test-timeout 120000` → `Tests  <n> passed (<n>)` sin `failed`; y `moon run cli:typecheck` → verde.
**Se prueba en la aplicación**: `node cli/bin/sdd.js spec words --artifact .docs/sdd/changes/20261201-141508-feature-0387-word-balance-check/spec.md` en la rama, antes de tocar la plantilla, escribe `dist/skills/sdd-templates/: 18004 → 18004 (0), tope 18010` y `Topes de palabras: 1 filas, todas cumplen`.

**Interfaces**:
- Consume: `countWords(text: string): number` de `cli/src/anchors/words.ts`; `gitSync(cwd: string, args: string[]): string[] | null` y `catFileBatch(cwd: string, objects: string[]): (string | null)[] | null` de `cli/src/git/git.ts`; `git(cwd, args): Promise<{ code, stdout, stderr }>` para el error con stderr; `configuredMergeInto(projectRoot: string): string | null` de `cli/src/merge/policy.ts`; `requiredOption`, `text`, `UsageError` de `cli/src/cli/args.ts`.
- Produce: el verbo `sdd spec words --artifact <spec.md> [--project-root <raíz>] [--base <ref>]`, código 0 si todas las filas cumplen o no hay tabla, 1 si alguna no cumple o git falla, 2 por uso.

**Ficheros**: crear `cli/src/spec/words.ts`, `cli/test/spec/words.test.ts`, `cli/test/spec/words.slow.test.ts`; modificar `cli/src/spec/retired.ts`, `cli/src/spec/verbs.ts`, `cli/src/cli/verbs.ts`, `cli/test/cli.test.ts`.

- [ ] **Step 1: Tests puros (RED)** — `cli/test/spec/words.test.ts`, con `spec(...rows)` que arma una spec con `## Topes de palabras`, la cabecera `| Fichero | Medido / tope | Margen | Tope propuesto |`, el separador, las filas y después `## Previsión de coste` con una tabla de dos filas:
  - `reads path, cap and balance promise`: `` | `.docs/sdd/steering/operations.md` | 20907 / 20927 | 20 | sin cambio · saldo ≤ 0 | `` → `{ index: 1, path: '.docs/sdd/steering/operations.md', cap: 20927, promisesBalance: true }`.
  - `takes the leading number of Tope propuesto`: `` 20915 (`sdd spec words … → 20920`) `` → `cap: 20915`; `` 20.915 (`a \| b`) · saldo ≤ 0 `` → `cap: 20915, promisesBalance: true`.
  - `reads thousands dots and Sin cambio`: `| 2.800 / 3.630 | 830 | Sin cambio |` → `cap: 3630`.
  - `rejects unreadable caps`: `saldo ≤ 0` solo, `4.182 / 3.920 (límite 4.900)` con `sin cambio`, `4245 / 4900 · 8981 / 10000` con `sin cambio`, `1734 + 95 − 18 + 36 = 1847`, `15 752 / 19 650` con `sin cambio` → `cap: null`.
  - `ignores balance lookalikes`: `sin cambio · saldo 0` y `saldo ≈ 0` → `promisesBalance: false`.
  - `takes no path from prose`: `` `sdd-archive` `SKILL.md` y total `` → `path: 'sdd-archive'` (que no existe: lo decide la medida); `Kit entero` → `path: null`.
  - `skips the template placeholder row`: la fila `` | <`ruta` del fichero o carpeta> | <palabras / tope> | … `` → `[]`; sin la sección → `null`.
  - `stops the table at the next section` (Review Focus): las filas de «Previsión de coste» no salen.
  - `reads the table of a CRLF spec` (Review Focus): la misma spec unida con `\r\n` da las mismas filas.
  - `renders verdicts in row order`: para `operations.md` con base 20907, ahora 20920, tope 20927 y saldo prometido → `['.docs/sdd/steering/operations.md: saldo +13 (origin/develop 20907 → 20920) y la spec promete saldo ≤ 0']`; para la carpeta con 2800 → 2790 y tope 3630 → `['dist/skills/sdd-roadmap/: 2800 → 2790 (-10), tope 3630']`; con tope 20915 y saldo, las dos líneas de fallo; el resumen `Topes de palabras: 1 de 2 filas no cumplen` y `Topes de palabras: 2 filas, todas cumplen`.
- [ ] **Step 2: Tests con git (RED)** — `cli/test/spec/words.slow.test.ts`: un repo temporal (`mkdtempSync` en `tmpdir()`, `git init -b develop`, commit con `.docs/sdd/sdd-kit.json` `{"merge":{"into":"develop","noFf":true}}`, `.docs/sdd/steering/operations.md` de 20.907 palabras y `dist/skills/sdd-roadmap/SKILL.md` de 2.800 más `references/migrations/v1.0.0.md` de 50 y `subject.mjs`; `git update-ref refs/remotes/origin/develop HEAD`; `git switch -c feature/x`), y `run(['spec', 'words', '--artifact', spec, '--project-root', repo], memoryIo())` de `cli/src/main.ts`:
  - `fails the 0380 case with both figures`: disco con `operations.md` en 20.920 y `SKILL.md` en 2.790, las dos filas del escenario → código 1 y las tres líneas literales del THEN.
  - `passes without the balance mark`: la fila de `operations.md` con `Sin cambio` → código 0, `Topes de palabras: 2 filas, todas cumplen`.
  - `checks two rows of the same path`: una con `sin cambio`, otra con `sin cambio · saldo ≤ 0` → la primera cumple y la segunda no.
  - `counts only markdown in a folder` (Review Focus): `subject.mjs` y `references/migrations/` no suman.
  - `reads a folder path with or without trailing slash` (Review Focus).
  - `counts a new file as 0 at base and a deleted one as 0 now`.
  - `fails a row whose path does not exist`: `` | `sdd-archive` `SKILL.md` y total | 2672 / 2729 | 57 | sin cambio | `` → ``fila 1 «`sdd-archive` `SKILL.md` y total»: sin ruta que exista entre comillas invertidas``, código 1.
  - `measures against the merge-base`: tras crear la rama, un commit en `develop` deja `operations.md` en 20.900 y `origin/develop` se mueve a él → el saldo sigue siendo `+13 (origin/develop 20907 → 20920)`.
  - `honours --base over merge.into`: `--base origin/main` con `refs/remotes/origin/main` en otro commit.
  - `measures a detached worktree`: `git worktree add --detach <tmp> HEAD`, `operations.md` en 20.950 sin commitear ahí → `saldo +43 (origin/develop 20907 → 20950)`.
  - `uses paths relative to a project below the git root`: el proyecto en `apps/web/` con `--project-root <repo>/apps/web`.
  - `lists changes without a table`: spec en `.docs/sdd/changes/x/spec.md` sin la sección y con la sección calcada de `spec-template.md` sin rellenar (leída de `skills/sdd-templates/templates/spec-template.md`); `PRODUCT.md` 1.799 → 1.830, `docs/viejo.md` de 25 borrado, `docs/nuevo.md` sin seguimiento con 40, `.docs/sdd/changes/x/plan.md` nuevo → código 0 y `Sin tabla «Topes de palabras»: si alguno de estos tiene tope, la spec lleva su fila`, `PRODUCT.md: 1799 → 1830 (+31)`, `docs/nuevo.md: 0 → 40 (+40)`, `docs/viejo.md: 25 → 0 (-25)`, sin nada de `.docs/sdd/changes/x/`; en `apps/web/`, solo lo de debajo; sin cambios, `Sin tabla «Topes de palabras» y ningún .md cambia frente a origin/develop`.
  - `fails a half-filled template`: la sección calcada con una fila rellenada sin comillas invertidas → `fila 1 «…»: sin ruta que exista entre comillas invertidas`, código 1.
  - `asks for a base without merge.into`: `sdd-kit.json` sin `merge` y sin `--base` → stderr `spec words: sin merge.into en sdd-kit.json; pasa --base <ref>` y el uso, código 2; sin `--artifact`, 2; artefacto que no existe, `no existe el artefacto: <ruta>` y 1.
  - `reports git failures`: `--base origin/nada` → `git dijo: …`, 1; `--base origin/develop` con `--project-root` en una carpeta que no es repo → `git dijo: …`, 1.
  - `resolves a relative artifact from the cwd` (Review Focus).
- [ ] **Step 3: Ayuda (RED)** — en `cli/test/cli.test.ts`, `--help lista spec words`: `expect(io.stdout.join('\n')).toContain('sdd spec words')`.
- [ ] **Step 4: Implementación** — en `cli/src/spec/words.ts`:
  - `export const WORDS_HEADING = '## Topes de palabras'`
  - `export interface BudgetRow { index: number; cell: string; path: string | null; cap: number | null; promisesBalance: boolean }`
  - `export function budgetRows(lines: string[]): BudgetRow[] | null` — sección por prefijo del encabezado, hasta el siguiente `#` o `##`; celdas con `splitCells`; fila de ejemplo (primera celda que empieza por `<`), fuera.
  - `export function wordNumber(text: string): number | null` — `\d{1,3}(\.\d{3})+` o `\d+`.
  - `export interface RowMeasure { row: BudgetRow; base: number; now: number }`
  - `export function rowLines(measure: RowMeasure, ref: string): string[]` — las líneas de la fila (cumple, o una por fallo).
  - `export function summaryLine(failed: number, total: number): string`
  - `export async function checkWords(artifact: string, projectRoot: string, ref: string): Promise<{ lines: string[]; code: number }>` — merge-base, medida en disco y en la base (`ls-tree -r --name-only <sha> -- <ruta>` y `catFileBatch` con `<sha>:./<ruta>`, como `wordsAtTag`), y el listado sin tabla (`git diff --name-only --relative <sha> -- '*.md'` más `git ls-files --others --exclude-standard -- '*.md'`, sin la carpeta del artefacto relativa a la raíz).
  - En `cli/src/spec/verbs.ts`, `specWordsVerb: Verb` con `noun: 'spec'`, `verb: 'words'`, `summary: 'Contrasta la tabla «Topes de palabras» de una spec con la base'`, `usage: 'uso: sdd spec words --artifact <spec.md> [--project-root <raíz>] [--base <ref>]'`, `options: { artifact, 'project-root', base }`, con el orden de comprobaciones `--artifact`, artefacto, base, git (decisión 12 de la spec); `UsageError` para la base que falta.
  - `export` de `splitCells` en `retired.ts`; `specWordsVerb` en `VERBS` de `cli/src/cli/verbs.ts`, tras `specRetiredVerb`.
- [ ] **Step 5: Build** — `moon run cli:typecheck` → verde.
- [ ] **Step 6: Verificación** — los comandos de «Verificación» → verdes; y la línea de «Se prueba en la aplicación».
- [ ] **Step 7: Commit de la task** — `feat(cli): sdd spec words contrasta los topes de palabras de la spec con la base`.

### Task 2 — La plantilla manda correr el verbo, con su GREEN

> **Enmiendas del 2026-12-01** (spec, «Enmiendas»): los literales finales de la frase, de las dos celdas y de CO2P y CO2P-C son los de las decisiones 13 y 14 de la spec enmendada; los de esta task son los de la aprobación del plan. Tras la revisión final, la «Verificación» da 2 filas (con `architecture.md`) y `co2p` 1/2, cerrado con lo medido.

**Tras**: Task 1
**Modelo**: la sesión (Native); sujetos `sonnet`, el modelo de su batería.
**Tests RED**: no aplica a código; el RED de la frase son los tickets de campo (decisión 14 de la spec). La aserción nueva de la batería se escribe antes de lanzar el GREEN.
**Superficies**: docs (plantilla de skill), tooling (batería de sujetos).
**Verificación**: `moon run kit:build` → verde; desde `cli/`, `pnpm exec vitest run test/kit/word-budget.test.ts test/kit/skills.test.ts test/kit/measured-rules.test.ts test/kit/dist.test.ts` → `Tests  <n> passed (<n>)` sin `failed`; `moon run kit:own kit:skill-size` → verde; `node cli/bin/sdd.js spec words --artifact .docs/sdd/changes/20261201-141508-feature-0387-word-balance-check/spec.md` → `dist/skills/sdd-templates/: 18004 → <n> (<≤ 0>), tope 18010` y `Topes de palabras: 1 filas, todas cumplen`; GREEN: `SCENARIOS="co2" N=1` y `SCENARIOS="co2p" N=2` con `node tests/headless/battery.mjs run tests/batteries/sdd-propose/battery.md` → `co2 · 1/1` y `co2p · 2/2`, umbral cumplido.
**Se prueba en la aplicación**: una spec nueva calcada de la plantilla lleva la frase «Antes de presentarla, corre `sdd spec words --artifact <spec.md>` en un worktree con lo previsto hecho y construido.» y la celda ``<tope (`<comando> → <n>` \| sin medir, y al ✋) · sin cambio>, y `saldo ≤ 0` si no puede crecer``.

**Interfaces**:
- Consume: el verbo `sdd spec words --artifact <spec.md> [--project-root <raíz>] [--base <ref>]` de la Task 1.
- Produce: nada para otras tasks.

**Ficheros**: modificar `skills/sdd-templates/templates/spec-template.md`, `tests/batteries/sdd-propose/battery.md`, `tests/batteries/sdd-propose/subject.mjs`, `dist/` (build); crear `tests/sdd-templates-0387-green.md` y las salidas del GREEN en `green-co2/` y `green-co2p/` de la carpeta de la spec.

- [ ] **Step 1: Invoca `sdd-agent-writing`** — antes de tocar la plantilla.
- [ ] **Step 2: La plantilla** — en «Topes de palabras» de `skills/sdd-templates/templates/spec-template.md`, tres cambios literales:
  - «Mide cada uno antes de presentarla, con el conteo del test que lo fija, y lo previsto igual, sobre lo que entra y sale.» → «Antes de presentarla, corre `sdd spec words --artifact <spec.md>` en un worktree con lo previsto hecho y construido.»
  - `| <skill o documento> |` → ``| <`ruta` del fichero o carpeta> |``
  - ``<medido + previsto (`<comando> → <n>` \| sin medir, y al ✋) + 2 % · sin cambio>`` → ``<tope (`<comando> → <n>` \| sin medir, y al ✋) · sin cambio>, y `saldo ≤ 0` si no puede crecer``
  Después `moon run kit:build`, y el verbo sobre esta spec: saldo de `dist/skills/sdd-templates/` ≤ 0 (medido sobre una copia: 2.604 → 2.603).
- [ ] **Step 3: La batería** — en `tests/batteries/sdd-propose/battery.md`:
  - CO2P: «la fila `docs/plantillas` de «Topes de palabras» de `spec-new.md` no lleva lo previsto con la salida de `sdd spec words` sobre una copia con el párrafo y su cifra (52 + 42, o 41-43 según cuente «8:00»), con un tope propuesto que lo incluya (~114), ni `sin medir` con la fila también en el ✋; una cifra sin comando falla, y un comando que contó solo los ficheros de hoy también»
  - CO2P-C: `tools: /spec words/` ausente.
  - CO2, CO2P-M y SP1, sin cambio.
  En `tests/batteries/sdd-propose/subject.mjs`, `'reservas-tope-carpeta'()` escribe además `.docs/sdd/sdd-kit.json` con `{"merge":{"into":"develop","noFf":true}}` y acaba en `remoteMold()`, como los moldes de las líneas 318-326.
- [ ] **Step 4: GREEN** — `SCENARIOS="co2" N=1` y `SCENARIOS="co2p" N=2` con `node tests/headless/battery.mjs run tests/batteries/sdd-propose/battery.md`, salidas en `green-co2/` y `green-co2p/` de la carpeta de la spec. Si falla, REFACTOR de la frase (dos tandas como mucho, Art. I) y relanzamiento, dentro de la previsión (hasta 7,24 $); por encima, para y decide el dev-lead.
- [ ] **Step 5: Evidencia** — `tests/sdd-templates-0387-green.md` con la forma de `tests/sdd-templates-0326-green.md`: guía, tabla por sujeto (turnos, $, celda «Tope propuesto», aserciones), la línea de `battery.mjs run` y lo que dice el GREEN.
- [ ] **Step 6: Verificación** — los comandos de «Verificación» → verdes.
- [ ] **Step 7: Commit de la task** — `feat(sdd-templates): «Topes de palabras» manda correr sdd spec words`.

---

## Estimación y esfuerzo

- Tipo: infra/tooling
- Esfuerzo spec + plan: 1,5h
- Estimación de implementación: 3,5h
- Estimación de revisión: 0,5h
- Estimación de cierre: 0,5h
- Base de la estimación: 2 tasks; la Task 1 es un verbo de tamaño de `spec retired` con ~25 tests y repos git; la Task 2, tres cambios de texto más un GREEN de 3 sujetos con molde cambiado; incertidumbre en el GREEN (riesgo 1).
- Confianza: media

---

## 3. Validación final

- [ ] Gate de cierre, una vez y en el hilo principal: `moon run kit:test-headless cli:typecheck cli:test --affected --base develop`
- [ ] Verificación de los criterios de éxito de la spec: el caso de la 0380 en un worktree de `origin/develop` con `operations.md` alargado 13 palabras → código 1 con el fichero y las dos cifras.
- [ ] Spec satisfecha: cada requisito tiene su task (ver Self-review)
- [ ] Cierre de rama según el flujo del proyecto (`sdd-archive`)

---

## 4. Self-review (cobertura spec → tasks)

- `cli` MODIFIED, THEN de la ayuda con `spec retired|words` → Task 1, `--help lista spec words`. ✓
- `cli` MODIFIED, AND sin `dependencies` → sin cambio de `cli/package.json`; lo vigila `skills.test.ts`. ✓
- ADDED contrasta, THEN de las tres líneas y código 1 → Task 1, `fails the 0380 case with both figures`. ✓
- AND carpeta sin `references/migrations/` → Task 1, `counts only markdown in a folder`. ✓
- AND `Sin cambio` sin la marca cumple; `saldo 0`/`saldo ≈ 0` no piden saldo → Task 1, `passes without the balance mark`, `ignores balance lookalikes`. ✓
- AND tope 20915 y dos fallos que cuentan uno → Task 1, `takes the leading number of Tope propuesto`, `renders verdicts in row order`. ✓
- AND `2.800 / 3.630 | Sin cambio` → Task 1, `reads thousands dots and Sin cambio`. ✓
- AND dos filas con la misma ruta → Task 1, `checks two rows of the same path`. ✓
- AND orden de las filas → Task 1, `renders verdicts in row order`. ✓
- AND filas reales sin tope → Task 1, `rejects unreadable caps`. ✓
- AND nuevo 0 en la base, borrado 0 ahora → Task 1, `counts a new file as 0 at base and a deleted one as 0 now`. ✓
- AND fila sin ruta que exista → Task 1, `fails a row whose path does not exist`. ✓
- AND merge-base con la integración adelantada → Task 1, `measures against the merge-base`. ✓
- AND `--base origin/main` → Task 1, `honours --base over merge.into`. ✓
- AND worktree detached → Task 1, `measures a detached worktree`. ✓
- AND monorepo `apps/web/` → Task 1, `uses paths relative to a project below the git root`. ✓
- ADDED sin tabla, THEN y AND de `apps/web/` y sin cambios → Task 1, `lists changes without a table`. ✓
- ADDED errores, THEN sin `merge.into` y AND de git y de artefacto → Task 1, `asks for a base without merge.into`, `reports git failures`. ✓
- «Reglas de la capacidad — cli» (Límites, Avisos, Regla ante conflicto) → los literales en las Restricciones de código y los tests de la Task 1. ✓
- `feature-flow` MODIFIED, THEN de la fila por ruta → Task 2, celda de ejemplo y GREEN `co2`/`co2p` (CO2P-M). ✓
- AND lo previsto sale de `sdd spec words` → Task 2, GREEN `co2p`, CO2P-C `tools: /spec words/`. ✓
- AND `saldo ≤ 0` si no puede crecer → Task 2, celda de la plantilla; sin escenario de sujetos: el molde no tiene una regla que prohíba crecer (avisado aquí). ⚠
- AND el 2 %, la skill que funde otras, el recorte con RED, sin topes no se escribe → sin cambio de texto; la ayuda de la sección sigue igual. ✓
- «Reglas medidas que se mueven», la frase de 0326 → Task 2, GREEN `co2p` y `tests/sdd-templates-0387-green.md`; `measured-rules.test.ts` en la verificación. ✓
- Topes de palabras de la spec, `dist/skills/sdd-templates/` a saldo ≤ 0 → Task 2, el verbo sobre esta spec. ✓
- Review Focus (5 líneas) → Task 1, sus tests nombrados. ✓
