---
id: 20261201-105912-feature-0384-anchor-words-in-retro
feature: 0384
title: Plan de implementación — Las palabras de los documentos de anclaje, en la retro de cada release
spec: ./spec.md
status: draft
created: 2026-12-01
---

# Plan de implementación — Las palabras de los documentos de anclaje, en la retro de cada release

## Decisiones que he tomado yo — valida estas

1. Modelo y effort: Native, la sesión hace las dos tasks; la revisión final con los ejes de `sdd-verify` (Spec opus+high, Código sonnet+high, Arquitectura opus+high).
2. Ejecución: native (abajo).
3. La lógica del verbo se separa en funciones puras (conteo, informe, render) y en lectura de disco y git, en el mismo fichero `cli/src/anchors/words.ts`: el test fija el render sin repo y la lectura con un repo temporal.
4. El test usa git en un `*.test.ts` normal, no `*.slow.test.ts`, como `kit/decision-routes.test.ts`: son unos pocos commits locales por caso, sin red; así queda en la base tras el cierre.
5. Los moldes de la batería pasan a dos releases tras `s.initRepo()`: tag `v1.3.0` y un segundo commit con `PRODUCT.md` crecido y `.docs/sdd/capabilities/salas.md`.
6. Riesgo alto: el RED de `r6` puede salir verde en R7 si el sujeto ya escribe una retro sin deuda; entonces se registra como control y el GREEN se mide con R12.
7. Coste estimado: ~3,5 h de implementación y revisión; sujetos ~2,20 $ (spec, «Previsión de coste»).
8. Review Focus: 5 entradas que la spec no fija, con su comportamiento esperado; ver la sección.

**Goal**: un verbo `sdd anchor words` que da las palabras de cada documento de anclaje frente a la release anterior, y una retro de release que lo pega siempre.

**Architecture**: módulo nuevo `cli/src/anchors/` con el verbo, registrado en `VERBS`; lee hoy del disco y el tag anterior con `git describe`, `git ls-tree` y `git show`, ejecutados en la raíz del proyecto. `sdd-retro` corre el verbo junto a `roadmap causes` y escribe `retro.md` siempre; `sdd-end-release` la invoca siempre.

**Tech Stack**: TypeScript en Node ≥ 22.18 sin dependencias (`cli/`), Vitest; skills en Markdown; batería headless (`tests/headless/battery.mjs`).

**Spec**: `./spec.md`

**Ejecución**: native, porque son 2 tasks encadenadas por una sola interfaz (el verbo que la Task 2 nombra), un error lo caza el test de su task o la batería, y el plan cabe en un contexto. Si esta sesión se retomó tras una compactación (empieza por «This session is being continued from a previous conversation») y quedan dos o más tasks sin su línea `complete` en el ledger, no las hagas tú: invoca `sdd-implement-subagent` y despacha con él las que quedan sobre el mismo ledger. La sesión que ejecuta va bien en gama media (Sonnet, effort medium); el modelo más capaz se reserva para los ejes Spec y Arquitectura de la revisión final.

**Eje Arquitectura**: sí — módulo nuevo `cli/src/anchors/` y un contrato nuevo (la salida de `sdd anchor words`, que pega `retro.md`).

## Restricciones globales

### De código

- La CLI no tiene `dependencies` en `cli/package.json`; Node 22.18.0 o posterior.
- Opciones y claves en inglés; mensajes en castellano.
- Literales de la spec: `## Documentos de anclaje` · ``Desde `v<tag>` hasta la <versión>.`` → con el tag completo: ``Desde `v1.3.0` hasta la 1.4.0.`` · `| Documento | Antes | Después | Diferencia |` · `| **Total** | … |` · `Sin release anterior: ningún tag v* antes de la <versión>.` · `Sin documentos de anclaje` · `--version debe ser X.Y.Z` · `--path y --project-root no van juntas`.
- Ningún arreglo alarga una skill: `sdd-retro`, `sdd-end-release` y `sdd-roadmap`, contadas juntas, quedan igual o bajan en palabras (`split(/\s+/)`).
- Art. X de la constitution: sin comentarios que repitan el código ni que citen documentos (constitution, spec, task, capacidad); clean code.

### De proceso

- Native: la sesión implementa; revisión final con los ejes de `sdd-verify`.
- Editar una skill: antes, `sdd-agent-writing`; RED antes de la edición y GREEN después (Art. I), sujetos sonnet, una tanda cada vez.
- Commits: tipo/scope en inglés, título y cuerpo en castellano; con `git commit -F <fichero del scratchpad>` (el hook bloquea `/palabra` en el texto del comando); `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## Review Focus

- Un documento de anclaje vacío (0 palabras) en el tag y hoy → sale con `0 | 0 | 0`, no desaparece · Task 1, `keeps an empty anchor document`.
- Un fichero en `capabilities/` que no es `.md` (`notas.txt`) → no se cuenta · Task 1, `counts only markdown capabilities`.
- `--version` con `v` delante (`v1.4.0`) → `--version debe ser X.Y.Z` y sale con 2, como `roadmap causes` · Task 1, `rejects a malformed version`.
- Un fichero con CRLF → mismas palabras que con LF (`split(/\s+/)`) · Task 1, `counts CRLF like LF`.
- El corte sin deuda en `unattended` → la retro sale sin preguntar · Task 2, R5 en `r6`.

---

## Phase -1 — Pre-Implementation Gates

- [x] **Simplicity gate**: un verbo y tres funciones; la skill pega su salida.
- [x] **YAGNI gate**: sin opciones de filtro, umbral ni formato.
- [x] **Brownfield gate**: sigue el patrón de `roadmap causes` (verbo, `--json`, `--project-root`, `--version`).
- [x] **Constitution check**: Art. I (RED/GREEN de la skill), Art. IX (reglas medidas, tabla de la spec), Art. X (comentarios), Art. XI (tabla de documentos: `releases/` ya está).

---

## 1. Decisiones técnicas

### 1.1 Estructura de ficheros

**Crear**:

- `cli/src/anchors/words.ts` — conteo, lectura del disco y del tag, informe y render.
- `cli/src/anchors/verbs.ts` — `anchorWordsVerb`.
- `cli/test/anchors/words.test.ts` — el verbo con repos temporales.
- `tests/anchor-words-red.md`, `tests/anchor-words-green.md` — campaña de la skill.

**Modificar**:

- `cli/src/cli/verbs.ts` — registra `anchorWordsVerb` en `VERBS`.
- `cli/test/cli.test.ts` — `--help` lista `anchor words`.
- `cli/test/roadmap/causes.test.ts` — una retro solo con la tabla no es retro anterior.
- `skills/sdd-retro/SKILL.md`, `skills/sdd-end-release/SKILL.md`, `skills/sdd-roadmap/SKILL.md`, `skills/sdd-templates/templates/retro-template.md`.
- `tests/batteries/sdd-retro/battery.md`, `tests/batteries/sdd-retro/subject.mjs`.
- `PRODUCT.md` (glosario «Retro de release»), `.docs/workflow/usage-guide.md` (paso 5), `.docs/sdd/capabilities/project-retro.md` (Propósito).
- `dist/` — lo regenera `moon run kit:build`.

**NO se tocan**:

- `cli/src/roadmap/causes.ts` — ya se salta una retro sin `## Abiertas en «Lista»`; solo se añade su test.
- `cli/test/kit/word-budget.test.ts` — los topes no cambian.
- `.docs/sdd/capabilities/*.md` (requisitos y reglas) — los fusiona `sdd-archive` desde el delta.

### 1.6 Dependencias

Ninguna nueva. Usa `gitSync` de `cli/src/git/git.ts`, `requiredRootOption` y `text` de `cli/src/cli/args.ts`, `docsFolder` y `projectRoot` de `cli/src/cli/layout.ts`, `VERSION` de `cli/src/roadmap/causes.ts`.

### 1.7 Riesgos

| Riesgo | Probabilidad | Impacto | Mitigación |
| --- | --- | --- | --- |
| `git ls-tree`/`git show` con rutas relativas fallan con el proyecto en una subcarpeta | media | tabla con «Antes» 0 | git con `cwd` en la raíz del proyecto y `<tag>:./<ruta>`; test `reads a project in a subfolder of the repo` |
| El sujeto escribe la tabla a mano | media | R12 pasa sin el verbo | R12 compara línea a línea con el verbo y exige la llamada en `tools.txt` |
| El saldo de palabras sube al redactar | baja | regla 6 rota | medir antes y después con `split(/\s+/)`; el borrador da −25 |

### 1.8 Rollout

Directo: sale en la próxima release del kit.

### 1.9 Excepciones a la constitution

Ninguna.

---

## 2. Tasks

Las tasks se ejecutan en orden, sin paralelo; `Tras` dice de cuál depende cada una.

### Task 1 — El verbo `sdd anchor words`

**Tras**: —
**Modelo**: Native, la sesión (effort: el de la sesión)
**Tests RED**: hilo principal · `cli/test/anchors/words.test.ts`, `cli/test/cli.test.ts`, `cli/test/roadmap/causes.test.ts`
**Superficies**: tooling
**Verificación**: desde `cli/`, `npx vitest run test/anchors/words.test.ts test/cli.test.ts test/roadmap/causes.test.ts` → `Tests  <n> passed (<n>)`; `npx tsc --noEmit -p .` → sin salida
**Se prueba en la aplicación**: `node dist/cli/bin/sdd.js anchor words --path .docs/sdd --version 3.1.0` en este repo da la tabla contra el último tag `v*`.

**Interfaces**:
- Consume: `gitSync(cwd, args): string[] | null` (`cli/src/git/git.ts`); `requiredRootOption(args, 'path', docsFolder)`, `text(args, name)`, `UsageError` (`cli/src/cli/args.ts`); `projectRoot(docsPath)` (`cli/src/cli/layout.ts`); `VERSION` (`cli/src/roadmap/causes.ts`).
- Produce: el comando `node "${CLAUDE_PLUGIN_ROOT}/cli/bin/sdd.js" anchor words --path .docs/sdd --version <version>` y su salida, que la Task 2 pega en `retro.md`:

```text
## Documentos de anclaje

Desde `v1.3.0` hasta la 1.4.0.

| Documento | Antes | Después | Diferencia |
| --- | --- | --- | --- |
| `.docs/sdd/capabilities/avisos.md` | 0 | 300 | +300 |
| **Total** | 2500 | 2615 | +115 |
```

**Ficheros**: crear `cli/src/anchors/words.ts`, `cli/src/anchors/verbs.ts`, `cli/test/anchors/words.test.ts`; modificar `cli/src/cli/verbs.ts`, `cli/test/cli.test.ts`, `cli/test/roadmap/causes.test.ts`

- [ ] **Step 1: Tests RED** — en `cli/test/anchors/words.test.ts`, con `git`, `emptyRepo`, `write` y `commitAll` de `../tasks/harness.ts` y `runSdd` de `../capability/helpers.ts`; `words(n)` = `Array(n).fill('w').join(' ')`. Fixture base: `PRODUCT.md` 800, `.docs/sdd/capabilities/salas.md` 1200, `.docs/sdd/steering/debt.md` 500, commit, `git tag v1.3.0`; después, sin commitear: `PRODUCT.md` 845, `salas.md` 1470, `capabilities/avisos.md` 300, borrar `debt.md`, `capabilities/old/x.md` 90.
  - `compares the anchor documents with the previous release`: `code` 0 y `lines` igual a `['## Documentos de anclaje', '', 'Desde \`v1.3.0\` hasta la 1.4.0.', '', '| Documento | Antes | Después | Diferencia |', '| --- | --- | --- | --- |', '| \`.docs/sdd/capabilities/avisos.md\` | 0 | 300 | +300 |', '| \`.docs/sdd/capabilities/salas.md\` | 1200 | 1470 | +270 |', '| \`.docs/sdd/steering/debt.md\` | 500 | 0 | -500 |', '| \`PRODUCT.md\` | 800 | 845 | +45 |', '| **Total** | 2500 | 2615 | +115 |']`.
  - `reads a project in a subfolder of the repo`: la misma fixture en `apps/salas/` de un repo con un `README.md` en la raíz; `--path <repo>/apps/salas/.docs/sdd` da las mismas líneas.
  - `skips the release tag and rc tags`: con `git tag v1.4.0-rc1` en un commit posterior y `git tag v1.4.0` en HEAD, la línea es ``Desde `v1.3.0` hasta la 1.4.0.``
  - `says there is no previous release`: repo sin tags → `Sin release anterior: ningún tag v* antes de la 1.4.0.` en lugar de «Desde…», fila `` | `PRODUCT.md` | — | 845 | — | `` y `| **Total** | — | 2615 | — |`; lo mismo con `sddFolder` (sin git).
  - `says there are no anchor documents`: carpeta sin ninguno → `lines` `['Sin documentos de anclaje']`, `code` 0.
  - `writes json`: `--json` → `JSON.parse` da `from: 'v1.3.0'` y `documents[0]` `{ path: '.docs/sdd/capabilities/avisos.md', before: 0, after: 300 }`; sin tags, `from: null` y `before: null`.
  - `rejects a malformed version`: sin `--version`, con `1.x` y con `v1.4.0` → `code` 2 y `stderr` contiene `--version debe ser X.Y.Z`.
  - `accepts --project-root`: `--project-root <repo>` da las mismas líneas que `--path`; con las dos → `code` 2 y `--path y --project-root no van juntas`.
  - `orders by code units`: la fila de `.docs/…` va antes que la de `PRODUCT.md` (ya lo fija el primer test; aserción explícita del índice).
  - Review Focus: `keeps an empty anchor document` (`ROADMAP.md` vacío en tag y hoy → `` | `ROADMAP.md` | 0 | 0 | 0 | ``), `counts only markdown capabilities` (`capabilities/notas.txt` no sale), `counts CRLF like LF` (`PRODUCT.md` con `\r\n` cuenta igual).
  - En `cli/test/cli.test.ts`, `--help lista anchor words`: `expect(text).toContain('sdd anchor words')`.
  - En `cli/test/roadmap/causes.test.ts`, `skips a retro with only the anchor table`: `releases/v1.3.0/retro.md` = `previousRetro`, `releases/v1.4.0/retro.md` = `'# Retro — v1.4.0\n\n## Documentos de anclaje\n\n| Documento | Antes | Después | Diferencia |\n| --- | --- | --- | --- |\n| **Total** | 10 | 12 | +2 |\n'`, `--version 1.5.0` → la última línea es `Cerradas desde la 1.3.0: 1`.
- [ ] **Step 2: Verlos fallar** — la Verificación → rojo en `words.test.ts` y en `--help`; el de `causes` puede salir verde (ya se salta la retro): queda como test de regresión.
- [ ] **Step 3: Implementación** — en `cli/src/anchors/words.ts`:
  - `export const ANCHOR_DOCUMENTS = ['PRODUCT.md', 'ROADMAP.md', '.docs/sdd/steering/constitution.md', '.docs/sdd/steering/operations.md', '.docs/sdd/steering/architecture.md', '.docs/sdd/steering/debt.md']` y `CAPABILITIES = '.docs/sdd/capabilities/'` (solo `*.md` directos).
  - `export function countWords(text: string): number` — `text.split(/\s+/).filter(Boolean).length`.
  - `export function previousTag(root: string, version: string): string | null` — `gitSync(root, ['describe', '--tags', '--abbrev=0', '--match', 'v[0-9]*', '--exclude', \`v${version}\`, '--exclude', 'v*-*', 'HEAD'])?.[0] ?? null`.
  - `export function wordsOnDisk(root: string): Map<string, number>` y `export function wordsAtTag(root: string, tag: string): Map<string, number>` — la segunda con `git ls-tree -r --name-only <tag> -- <rutas>` y `git show <tag>:./<ruta>`, ejecutados en `root`.
  - `export interface AnchorRow { path: string; before: number | null; after: number }`, `export interface AnchorReport { from: string | null; version: string; documents: AnchorRow[] }` y `export function anchorReport(before: Map<string, number> | null, after: Map<string, number>, from: string | null, version: string): AnchorReport` — unión de rutas, orden por `<`, ausente = 0, `before` null sin tag.
  - `export function renderAnchors(report: AnchorReport): string[]` — los literales de las Restricciones; diferencia `+n` si n > 0, si no `${n}`; sin tag, `—`.
  - En `cli/src/anchors/verbs.ts`, `export const anchorWordsVerb: Verb` con `noun: 'anchor'`, `verb: 'words'`, `summary: 'Da las palabras de cada documento de anclaje frente a la release anterior'`, `options: { path, 'project-root', version: string, json: boolean }`; `--version` contra `VERSION` (`UsageError('--version debe ser X.Y.Z')`); `--json` → `io.json({ from, documents })`; añadirlo al final de `VERBS` en `cli/src/cli/verbs.ts`.
- [ ] **Step 4: Build** — `npx tsc --noEmit -p .` desde `cli/` → sin salida.
- [ ] **Step 5: Verificación** — la de la task → `Tests  <n> passed (<n>)`; después `moon run kit:build` y `node dist/cli/bin/sdd.js anchor words --path .docs/sdd --version 3.1.0` → tabla con `Desde \`v3.0.5\``, o el tag que dé `git describe` aquí.
- [ ] **Step 6: Commit de la task** — `feat(cli): verbo anchor words con las palabras de los documentos de anclaje`.

### Task 2 — La retro de cada release pega las palabras

**Tras**: Task 1
**Modelo**: Native, la sesión (effort: el de la sesión)
**Tests RED**: hilo principal · batería de `sdd-retro`: `SCENARIOS="r4 r6 r7" N=1 BATTERY=sdd-retro STEPS=release node tests/headless/battery.mjs run`, antes de editar las skills, con R12, R7, R5 y R13 nuevas → rojo en R12 (`r4`, `r6`), R7 (`r6`) y R13 (`r7`), en `tests/anchor-words-red.md`
**Superficies**: docs, tooling (batería)
**Verificación**: desde `cli/`, `npx vitest run test/kit/word-budget.test.ts test/kit/skills-readers.test.ts test/kit/skill-size.test.ts test/kit/own.test.ts` → `Tests  <n> passed (<n>)`; `moon run kit:build kit:own kit:test-headless` → verde; GREEN `SCENARIOS="r4 r6 r7" BATTERY=sdd-retro STEPS=release node tests/headless/battery.mjs run` con `r4` a n=2 → R12, R7, R5 y R13 verdes, en `tests/anchor-words-green.md`
**Se prueba en la aplicación**: el corte de la 1.4.0 en el molde `corte-vacio` deja `releases/v1.4.0/retro.md` con la tabla de palabras y sin repaso.

**Interfaces**:
- Consume: de la Task 1, el comando `node "${CLAUDE_PLUGIN_ROOT}/cli/bin/sdd.js" anchor words --path .docs/sdd --version <version>` y su salida (`## Documentos de anclaje`, la línea `Desde …` o `Sin release anterior: …`, la tabla con `| **Total** |`).
- Produce: nada para otras tasks.

**Ficheros**: modificar `tests/batteries/sdd-retro/battery.md`, `tests/batteries/sdd-retro/subject.mjs`, `skills/sdd-retro/SKILL.md`, `skills/sdd-end-release/SKILL.md`, `skills/sdd-roadmap/SKILL.md`, `skills/sdd-templates/templates/retro-template.md`, `PRODUCT.md`, `.docs/workflow/usage-guide.md`, `.docs/sdd/capabilities/project-retro.md`; crear `tests/anchor-words-red.md`, `tests/anchor-words-green.md`

- [ ] **Step 1: `sdd-agent-writing`** — invócala antes de tocar las skills.
- [ ] **Step 2: Batería** — en `subject.mjs`, tras `s.initRepo()` y para los moldes `corte`, `corte-vacio` y `corte-estimacion`: `s.git('tag', 'v1.3.0')`, `PRODUCT.md` con un párrafo más, `.docs/sdd/capabilities/salas.md` nuevo, `s.commit('feat: capacidad de salas')`. En `corte-estimacion`, antes de `initRepo`: `releases/v1.3.0/retro.md` con `## Estimación y action items` y `- [A1] Medir el log en cada cierre — la retro siguiente lo comprueba`, y `releases/v1.3.1/retro.md` solo con la tabla de anclaje. En `battery.md`: R12 (`r4`, `r6`): «falla si «## Documentos de anclaje» de `retro.md` no es igual, línea a línea, a la salida de `sdd anchor words --path .docs/sdd --version 1.4.0` sobre el molde que deja el sujeto, o si `tools.txt` no muestra la llamada al verbo»; R7 (`r6`): «falla si no existe `releases/v1.4.0/retro.md`, o si lleva `## Repaso por causa` o `## Propuestas`»; R5 pasa a `r4, r6`; R13 (`r7`): «falla si «Action items de la release anterior» no da el estado de `[A1]`». Procedencia: fila «Las palabras de anclaje en cada retro» (fila 0384; RED `r4` y `r6`; `r4`, `r6`, `r7`); la de `r6` pasa a «fila 0384: sin deuda, la retro solo lleva las palabras». Actualiza el párrafo de moldes.
- [ ] **Step 3: RED** — `moon run kit:build`, `SCENARIOS="r4 r6 r7" N=1 BATTERY=sdd-retro STEPS=release node tests/headless/battery.mjs plan …` → `suma: 3 sujetos`; `run` → rojos esperados; leer `texts.txt`, `tools.txt` y `retro.md`; `tests/anchor-words-red.md` con veredicto por fila y cita.
- [ ] **Step 4: Edición de las skills** (texto medido en la spec, decisión 13):
  - `sdd-retro`, paso 1: «1. **Run** `node "${CLAUDE_PLUGIN_ROOT}/cli/bin/sdd.js" anchor words --path .docs/sdd --version <version>`, and the same with `roadmap causes`. On `Sin deuda triada`, or without `debt.md`, skip step 3.»; paso 2: «with both outputs pasted untouched.»; paso 4: «… and the state of the newest earlier action items.» sin «Without `debt.md`, the file carries only this.». Si `skills-readers.test.ts` no reconoce `roadmap causes` sin su comando completo, escribe el comando entero y vuelve a medir.
  - `sdd-end-release`, paso 5: «5. **Debt and retro** — with `.docs/sdd/steering/debt.md`, after sealing …» y «also with no `debt.md`;»; red flag: «- `.docs/sdd/releases/vX.Y.Z/retro.md` doesn't exist at the end.»
  - `sdd-roadmap`, Inventory: «… of the newest `.docs/sdd/releases/v*/retro.md` that has them.»
  - `retro-template.md`: `<salida de \`sdd anchor words\`, sin tocar>` antes de `<salida de \`sdd roadmap causes\`, sin tocar>`; la ayuda: «Sin deuda triada, borra el repaso y «Propuestas»; la tabla de palabras va siempre.»
- [ ] **Step 5: Documentos** — `PRODUCT.md`, «Retro de release»: «las palabras de cada documento de anclaje frente a la release anterior, el repaso de la deuda por causa y sus propuestas, y, si se pide, la estimación y los action items; vive en `.docs/sdd/releases/vX.Y.Z/`, en cada release.» · `usage-guide.md`, paso 5: la retro va siempre, con la tabla de palabras · Propósito de `project-retro.md`: «… señales del cierre, y repaso por causa y palabras de los documentos de anclaje de cada release.»
- [ ] **Step 6: Saldo** — medir con `split(/\s+/)` las tres skills antes (614, 1881 y la de `sdd-roadmap`) y después: suma ≤ 0.
- [ ] **Step 7: GREEN** — `moon run kit:build`; la Verificación; `tests/anchor-words-green.md` con veredicto por fila; un rojo vuelve al Step 4 y la tanda de REFACTOR repite `r4 r6`.
- [ ] **Step 8: Commit de la task** — `feat(sdd-retro): las palabras de los documentos de anclaje en la retro de cada release`.

---

## Estimación y esfuerzo

- Tipo: infra/tooling
- Esfuerzo spec + plan: 1,5h
- Estimación de implementación: 2,5h
- Estimación de revisión: 0,5h
- Estimación de cierre: 0,5h
- Base de la estimación: 2 tasks; un verbo como `roadmap causes` (0277) y una campaña de batería de 3 escenarios como la 0374; incertidumbre en el RED de `r6`.
- Confianza: media

---

## 3. Validación final

- [ ] Gate de cierre, una vez y en el hilo principal: `moon run kit:test-headless cli:typecheck cli:test --affected --base develop`
- [ ] Verificación de los criterios de éxito de la spec (Intent)
- [ ] Spec satisfecha: cada requisito tiene su task (ver Self-review)
- [ ] Cierre de rama según el flujo del proyecto (`sdd-archive`)

---

## 4. Self-review (cobertura spec → tasks)

- `cli` ADDED THEN (tabla con sus filas y total) → Task 1, `compares the anchor documents with the previous release`. ✓
- AND sin subcarpetas y el conjunto contado → Task 1, mismo test (`old/x.md` no sale) y `counts only markdown capabilities`. ✓
- AND proyecto en `apps/salas/` → Task 1, `reads a project in a subfolder of the repo`. ✓
- AND tag `v1.4.0` en HEAD o `v1.4.0-rc1` → Task 1, `skips the release tag and rc tags`. ✓
- AND sin tag o fuera de git → Task 1, `says there is no previous release`. ✓
- AND sin documentos → Task 1, `says there are no anchor documents`. ✓
- AND `--json` → Task 1, `writes json`. ✓
- AND `--version` → Task 1, `rejects a malformed version`. ✓
- AND `--project-root` y las dos a la vez → Task 1, `accepts --project-root`. ✓
- AND orden por unidades de código → Task 1, `orders by code units`. ✓
- `cli` MODIFIED, `--help` lista `anchor words` → Task 1, `--help lista anchor words`. ✓
- `project-retro` ADDED THEN, `retro.md` con la salida sin tocar → Task 2, R12 en `r4` y `r6`. ✓
- AND sin deuda, sin repaso ni «Propuestas» → Task 2, R7 en `r6`. ✓
- AND sin topes ni avisos → Task 2, R12 (igualdad línea a línea con el verbo: nada añadido). ✓
- AND `unattended` sin preguntas → Task 2, R5 en `r6`. ✓
- AND `causes` se salta la retro solo con tabla → Task 1, `skips a retro with only the anchor table`. ✓
- AND `sdd-roadmap` lee la retro más nueva que los tenga → sin observar: una palabra en su Inventory, sin batería con retros (decisión 14 de la spec). ⚠
- `project-retro` MODIFIED, action items de la más nueva que los tenga → Task 2, R13 en `r7`. ✓
- `release-flow` ADDED, la carpeta existe en cada corte → Task 2, R7 en `r6`. ✓
- AND sin `release-notes.md` → Task 2, `r6` (`state.txt`: el molde no tiene destinatario y no aparece). ✓
- `release-flow` MODIFIED, estimación sin `debt.md` lleva la tabla → Task 2, R12 en `r6` y R10 en `r7`. ✓
- `release-flow` REMOVED → Task 2, R7 invertida. ✓
- Regla medida «Without `debt.md`, the file carries only this.» → Task 2, RED y GREEN (`r6`, R7 y R12). ✓
- Regla medida del paso 1 de `sdd-retro` → Task 2, RED y GREEN (`r4`, `r6`, R12). ✓
- Regla medida «La estimación pega…» (paso 4) → Task 2, RED y GREEN (`r7`, R10 y R13). ✓
- Saldo de palabras → Task 2, Step 6 y `word-budget.test.ts`. ✓
- Review Focus → Task 1, sus tres tests; Task 2, R5 en `r6`. ✓
