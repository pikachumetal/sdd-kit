---
id: 20261217-142130-feature-0405-review-brief
feature: 0405
title: Plan de implementación — sdd review brief
spec: ./spec.md
status: draft
created: 2026-12-17
---

# Plan de implementación — sdd review brief: paquete, worktree y encargos de la revisión en una llamada

## Decisiones que he tomado yo — valida estas

1. Modelo y effort: Native, la sesión implementa; los ejes de la revisión final, los de `sdd-verify`.
2. Partir en dos el verbo (Task 1: worktree, paquete y errores; Task 2: encargos): un revisor puede rechazar la composición y aprobar el paquete.
3. Los huecos se rellenan por texto literal de la plantilla (tabla `HOLES` de `holes.ts`); un hueco que cambia de texto lo caza `review-brief-holes.test.ts`.
4. El bloque del encargo se saca de cada plantilla como en `tests/batteries/sdd-verify/compose-axis.mjs`, que no cambia.
5. Riesgo alto: la batería (Task 3) prevé ~40 $; si la supera con dos REFACTOR y un relanzamiento, para y decide el dev-lead (Art. I).
6. Coste: ~2,5 h y ~40 $ de sujetos, más la revisión final.
7. Review Focus: 5 entradas que la spec no fija; ver la sección.

**Goal**: `sdd review brief` deja en una llamada el worktree, el paquete y el encargo de cada eje de la revisión final y de la re-revisión, y `sdd-verify` la nombra en lugar de la receta.

**Architecture**: módulo nuevo `cli/src/review/` que compone los encargos desde las plantillas de `skills/` junto a `cli/` y reutiliza `writePackage` ampliado y los índices de decisiones, capacidades y comentarios.

**Tech Stack**: TypeScript sin build en Node ≥ 22.18.0, solo módulos `node:*`; Vitest; git.

**Spec**: `./spec.md`

**Ejecución**: native, porque 3 tasks encadenadas por la interfaz de `prepareReview`, un error lo caza el test de su task y el plan cabe en un contexto. La sesión que ejecuta va bien en gama media (Sonnet, effort medium); el modelo más capaz se reserva para los ejes Spec y Arquitectura de la revisión final.

**Eje Arquitectura**: sí — módulo nuevo `cli/src/review/` y contrato nuevo entre `review/` y `tasks/package.ts`

## Restricciones globales

### De código

- Node ≥ 22.18.0 sin `dependencies`, solo módulos `node:*`; TypeScript que se ejecuta sin compilar (solo sintaxis que se borra).
- Mensajes, avisos y ayuda en castellano con tildes; opciones y claves en inglés.
- Todo código que llame a git limpia `GIT_DIR` y compañía del entorno del hijo (usa `git()` de `cli/src/git/git.ts`); el que lee su salida fija `core.quotePath`, `color.diff` y los prefijos.
- Un test que cree repos git o lance procesos va en `*.slow.test.ts`.
- `sdd review package` da lo mismo que hoy.
- Art. X de la constitution: **sin comentarios que repitan el código.** Un comentario existe solo si sin él la línea no se entiende, y antes se intenta que el nombre o una extracción lo hagan innecesario. Lo que se conserva es el *porqué* no deducible. **Sin comentarios que citen documentos** (constitution, spec, task, requisito, `capabilities/`). Clean Code: nombres descriptivos en inglés, funciones ≤ 20 líneas y ≤ 3 parámetros, early returns, sin duplicación, sin alias de PowerShell. El revisor marca el incumplimiento como Important, salvo un umbral superado en una unidad, que es Minor.

### De proceso

- Política de modelos: la de `sdd-implement`; los ejes de la revisión final, los de `sdd-verify`.
- Ejecución: native.
- Commits: tipo/scope en inglés, título y cuerpo en castellano, con `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- Al editar una skill, antes `sdd-agent-writing`; la batería se lanza con `node tests/headless/battery.mjs run` como dice `operations.md`, «Baterías por skill».

## Review Focus

- Un repo cuya ruta tiene espacios (`D:/mis proyectos/app`) → worktree, paquete y la línea `al volver: git worktree remove "<ruta>"` con la ruta entre comillas · Task 1, `handles a repo path with spaces`
- Un `## Review Focus` del plan con `<…>` literales (`GET /bookings?status=<x>`) → la orden los copia y no los cuenta como huecos sin rellenar · Task 2, `keeps angle brackets inside the plan's Review Focus`
- Una rama sin commits sobre el merge-base → sale con 1, `nada que revisar: la rama no tiene commits sobre <base>`, sin crear nada · Task 1, `refuses a branch without commits over its base`
- Un kit sin la plantilla de un eje (carpeta `skills/` incompleta) → sale con 1, `no encuentro la plantilla <ruta>`, sin crear nada · Task 2, `refuses a missing template before touching anything`
- Un `plan.md` con finales de línea CRLF → secciones y `Eje Arquitectura` se leen igual que con LF · Task 2, `reads a CRLF plan like an LF one`

---

## Phase -1 — Pre-Implementation Gates

- [x] Simplicity, YAGNI, Brownfield (`review package` sin cambios) y Constitution (Art. I, VIII, X).

---

## 1. Decisiones técnicas

### 1.1 Estructura de ficheros

**Crear**:

- `cli/src/review/verbs.ts` — el verbo `review brief` y sus opciones.
- `cli/src/review/prepare.ts` — sitúa la feature, valida, crea o reutiliza el worktree y escribe el paquete.
- `cli/src/review/briefs.ts` — compone cada encargo desde su plantilla.
- `cli/src/review/holes.ts` — la tabla de huecos que rellena la orden, los textos del revisor que no son huecos y los ejes con su tipo y modelo.
- `cli/test/review/brief.slow.test.ts` — el verbo sobre repos temporales.
- `cli/test/kit/review-brief-holes.test.ts` — plantillas contra `holes.ts`, y modelos contra la tabla de «The axes».
- `tests/sdd-verify-0405-green.md` — RED y GREEN de la edición de la skill.

**Modificar**:

- `cli/src/tasks/package.ts` — `writePackage` acepta `pathspecs`, `deleted` y `out` sin cambiar su salida por defecto.
- `cli/src/cli/verbs.ts` — registra `reviewBriefVerb`.
- `cli/src/comments/verbs.ts` — exporta `scanBranch` y `report` en una función que devuelve las líneas.
- `skills/sdd-verify/SKILL.md`, `skills/sdd-verify/references/encargo-revision.md`, `skills/sdd-verify/references/closing-the-review.md` — la orden en lugar de la receta.
- `tests/batteries/sdd-verify/battery.md` — rúbrica de la decisión 13 de la spec en `f1`, `f2`, `mp1`, `c1`; `f3` con petición por puntero.
- `dist/` — `moon run kit:build`.

**NO se tocan**:

- `.gitattributes` — decisión 12 de la spec.
- `skills/sdd-templates/SKILL.md` — sin margen de palabras; ningún test pide la fila.
- `skills/sdd-implement-subagent/*` — la revisión por task sigue con `review package`.
- Las plantillas de eje y `re-review-prompt.md` — la orden las lee como están.

### 1.6 Dependencias

Ninguna nueva. Riesgos en las decisiones 5 y 3; rollout directo, con una línea en el changelog.

### 1.9 Excepciones a la constitution

Ninguna.

---

## 2. Tasks

Las tasks se ejecutan en orden, sin paralelo; `Tras` dice de cuál depende cada una.

### Task 1 — Worktree, paquete y salidas de error de `sdd review brief`

**Tras**: —
**Modelo**: Native: la sesión (gama media recomendada).
**Tests RED**: hilo principal · `cli/test/review/brief.slow.test.ts` (bloque `describe('worktree y paquete')`).
**Superficies**: tooling
**Verificación**: desde `cli/`, `pnpm exec vitest run test/review/brief.slow.test.ts test/tasks/package.test.ts --test-timeout 120000` → `Tests  <n> passed (<n>)`; `moon run cli:typecheck` → verde.
**Se prueba en la aplicación**: no, porque es una orden de la CLI: la prueban sus tests.

**Interfaces**:
- Consume: `writePackage({ plan, base, head, out })` de `cli/src/tasks/package.ts`; `workspaceFor(plan)`; `git(cwd, args)`, `worktrees(cwd)`, `toplevel(cwd)`; `configuredMergeInto(projectRoot)` de `cli/src/merge/policy.ts`.
- Produce: `prepareReview(request: ReviewRequest): Promise<PreparedReview>` en `cli/src/review/prepare.ts`, con
  `ReviewRequest = { plan: string; base?: string; reReview?: string }` y
  `PreparedReview = { id: string; sha: string; from: string; worktree: string; packagePath: string; workspace: string; specPath: string; planPath: string | null; mode: 'full' | 'lite' | 'spike'; diffFiles: string[]; uncommitted: number }`;
  `writePackage` con `PackageRequest = { plan; base; head; out?; pathspecs?: string[]; deleted?: boolean; cwd?: string }`.

**Ficheros**: crear `cli/src/review/prepare.ts`, `cli/src/review/verbs.ts`, `cli/test/review/brief.slow.test.ts`; modificar `cli/src/tasks/package.ts`, `cli/src/cli/verbs.ts`.

- [ ] **Step 1: RED** — en `brief.slow.test.ts`, con los helpers de `cli/test/tasks/harness.ts` (`emptyRepo`, `write`, `commitAll`, `sdd`): un repo con `develop`, `.docs/sdd/sdd-kit.json` con `merge.into: develop`, una rama con la carpeta `.docs/sdd/changes/20261210-000000-feature-0010-cancel/` (`spec.md` con `mode: full`, `plan.md`) y `src/app.js`. Tests:
  - `creates the detached worktree and the package in the plan workspace`: sale 0; existe `<padre>/review-0010-<sha>` en `<sha>` (`git -C <wt> rev-parse --short HEAD`); stdout contiene `worktree: `, `paquete: ` y `al volver: git worktree remove "`; el paquete trae `## Ficheros borrados` y `src/app.js`, y no trae `plan.md`.
  - `excludes red, green and out under changes, and linguist-generated files`: `.docs/sdd/changes/x/red/a.jsonl`, `docs/gen.md` con `docs/gen.md linguist-generated` en `.gitattributes`, y `docs/plain.md` → el paquete no trae los dos primeros y sí `docs/plain.md`.
  - `lets a spike's scripts in`: `mode: spike`, carpeta con `steps.mjs`, `research.md`, `out/tabla.md` → trae `steps.mjs`; no trae `research.md`, `spec.md`, `plan.md` ni `out/tabla.md`.
  - `reuses the worktree at the same sha and rewrites the package`.
  - `warns about uncommitted files and goes on`: `src/app.js` modificado → stdout `aviso: 1 ficheros sin commitear no entran en la revisión`, sale 0.
  - `uses --base over merge.into` y `refuses without merge.into nor --base` → 2, `review brief: sin merge.into en sdd-kit.json; pasa --base <ref>`.
  - `refuses a worktree at another sha` → 1, `el worktree <ruta> está en <otro>, no en <sha>`; `refuses a folder that is not a worktree` → 1, `<ruta> existe y no es un worktree de este repo: no la toco`; `refuses a missing plan` → 2, `no existe el plan: <ruta>`; `refuses a branch without commits over its base` → 1, `nada que revisar: la rama no tiene commits sobre <base>`; `--re-review` con sha inexistente → 1, `no existe el commit f0f0f0f`; igual a `HEAD` → 1, `nada que re-revisar: <sha> es HEAD`. En cada rechazo, ni worktree ni paquete.
  - `handles a repo path with spaces`.
  - `builds the re-review package over <from>..HEAD`: `--re-review <a>` → `review-<a>..<b>.diff` y worktree en `<b>`.
- [ ] **Step 2: código** — `writePackage` en `package.ts`: `pathspecs` se añade tras `--` a `diff --stat` y `diff`; `deleted: true` añade `## Ficheros borrados` (`git diff --name-only --diff-filter=D`) y pasa `--diff-filter=d` al diff; `cwd` sustituye a `process.cwd()`. Sin opciones, salida idéntica (`test/tasks/package.test.ts` en verde). `prepareReview` en `prepare.ts`: pathspecs `['.', ':(exclude,glob).docs/sdd/changes/**/red/**', ':(exclude,glob).docs/sdd/changes/**/green/**', ':(exclude,glob).docs/sdd/changes/**/out/**', ':(exclude,attr:linguist-generated)']` más la carpeta de la feature entera, o en spike `':(exclude,glob)<carpeta>/*.md'`; merge-base con `git merge-base HEAD <into> [origin/<into>]`; paquete construido con `cwd: worktree`; nombres `review-final-<sha>.diff` y `review-<from>..<sha>.diff`. `reviewBriefVerb` en `verbs.ts`: `noun: 'review'`, `verb: 'brief'`, positional `PLAN_OR_SPEC`, opciones `re-review`, `findings`, `architecture`, `constraints`, `base` (string); en esta task imprime `worktree:`, `paquete:`, el aviso y `al volver:`.
- [ ] **Step 3: Build** — `moon run cli:typecheck` → verde.
- [ ] **Step 4: Verificación** — los comandos de «Verificación».
- [ ] **Step 5: Commit** — `feat(cli): sdd review brief prepara worktree y paquete de la revisión`.

### Task 2 — Encargos de cada eje y de la re-revisión

**Tras**: Task 1
**Modelo**: Native: la sesión (gama media recomendada).
**Tests RED**: hilo principal · `cli/test/review/brief.slow.test.ts` (bloque `describe('encargos')`) y `cli/test/kit/review-brief-holes.test.ts`.
**Superficies**: tooling
**Verificación**: desde `cli/`, `pnpm exec vitest run test/review/brief.slow.test.ts test/kit/review-brief-holes.test.ts --test-timeout 120000` → `Tests  <n> passed (<n>)`; `moon run cli:typecheck` → verde; `moon run kit:build` y `node ../dist/cli/bin/sdd.js review brief --help` → la línea de uso.
**Se prueba en la aplicación**: no, porque es una orden de la CLI.

**Interfaces**:
- Consume: `prepareReview` y `PreparedReview` (Task 1); `decisionIndex(docsPath, files)` de `cli/src/decisions/index.ts`; `capabilityIndex(sddPath)` e `indexLines(entries)` de `cli/src/capabilities/index.ts`; `ledgerPath(workspace)` de `cli/src/tasks/rulings.ts`; la exploración de `review comments` (exportada de `cli/src/comments/verbs.ts` como `commentLines(root: string, base: string): Promise<string[]>`).
- Produce: `writeBriefs(review: PreparedReview, options: BriefOptions): BriefFile[]` en `cli/src/review/briefs.ts`, con `BriefOptions = { findings?: string; architecture?: string; constraints?: string; reReview: boolean }` y `BriefFile = { axis: 'spec' | 'code' | 'architecture' | 're-review'; path: string; agent: string }`; `AXES` en `holes.ts`: `spec` → `sdd-kit:effort-high + opus`, `code` → `sdd-kit:effort-high + sonnet`, `architecture` → `sdd-kit:effort-high + opus`, `re-review` → `sdd-kit:effort-high + opus`.

**Ficheros**: crear `cli/src/review/briefs.ts`, `cli/src/review/holes.ts`, `cli/test/kit/review-brief-holes.test.ts`; modificar `cli/src/review/verbs.ts`, `cli/src/comments/verbs.ts`, `cli/test/review/brief.slow.test.ts`.

- [ ] **Step 1: RED** — tests:
  - `writes the spec and code briefs with every hole filled`: plan con `### De código` (`- Funciones de 20 líneas como mucho.`), `## Review Focus` de dos líneas, `Eje Arquitectura: no — solo la app`; `operations.md` con `- **Flujos core**: cancelar`, `- **Retries**: 0`, `- **Timeouts**: por defecto`; una ADR `accepted` con `rutas: src/**` → `review-spec-<sha>.md` contiene las dos líneas del Review Focus, las rutas de `spec.md` y `plan.md`, la de `progress.md` del workspace, la línea de la ADR y la salida de `capability index`; `review-code-<sha>.md` contiene `- **Flujos core**: cancelar` y `ningún comentario cita documentos`; ninguno contiene un hueco de `HOLES`; stdout `encargo spec: <ruta> · sdd-kit:effort-high + opus` y `encargo code: <ruta> · sdd-kit:effort-high + sonnet`.
  - `adds the architecture brief with --architecture` (con el ruling literal y `architecture.md` o `no existe`) y `with a plan line starting by sí`; `treats an unfilled <sí | no> as no`.
  - `writes only the spec brief in a spike`, con la ruta de `research.md`.
  - `takes the constitution's code quality section in lite` (encabezado `## Art. X — Calidad de código`, hasta el siguiente `##`) y `prefers --constraints`; `refuses lite without that section` → 1, `no encuentro el bloque «De código»: pásalo con --constraints <fichero>`.
  - `writes the re-review brief with findings and What to Check` y `says sin hallazgos abiertos without --findings`.
  - `refuses --findings without --re-review`, `--architecture with --re-review or in a spike` → 2; `refuses a missing --findings or --constraints file` → 2, `no existe el fichero: <ruta>`; `refuses a missing template before touching anything` → 1, `no encuentro la plantilla <ruta>`.
  - `keeps angle brackets inside the plan's Review Focus`; `reads a CRLF plan like an LF one`.
  - En `review-brief-holes.test.ts`: `every <…> of each template is a known hole or reviewer text` (lee `skills/sdd-verify/references/*-reviewer-prompt.md`, `encargo-revision.md` y `skills/sdd-implement-subagent/re-review-prompt.md` sin marcas); `axis models match the table of The axes` (lee la tabla de `skills/sdd-verify/SKILL.md`).
- [ ] **Step 2: código** — `holes.ts`: `HOLES` (texto literal del hueco → clave del valor), `REVIEWER_TEXT` (los `<…>` que son forma de salida del revisor: `<la decisión>`, `<motivo>`, `<número>`, `<lo que la regla deja fuera>`, `<Name>`, `<…>`) y `AXES`. `briefs.ts`: plantillas desde `join(dirname(fileURLToPath(import.meta.url)), '../../../skills')` sin las líneas que casan `/^\s*<!-- kit:(?:(?!-->).)*-->\s*$/`; cabecera y «How to review» de `encargo-revision.md`, Review Focus solo con sección en el plan; ejes por la regla de la spec. Se comprueban plantillas y ficheros antes de crear worktree o paquete. `verbs.ts` imprime una línea `encargo <eje>: <ruta> · <agent>` por encargo.
- [ ] **Step 3: Build** — `moon run cli:typecheck` y `moon run kit:build` → verdes.
- [ ] **Step 4: Verificación** — los comandos de «Verificación».
- [ ] **Step 5: Commit** — `feat(cli): sdd review brief compone los encargos de cada eje`.

### Task 3 — `sdd-verify` nombra la orden, con su batería

**Tras**: Task 2
**Modelo**: Native: la sesión; sujetos con el modelo de cada escenario de la batería.
**Tests RED**: hilo principal · RED de un sujeto (`SCENARIOS="f1" N=1`) con el kit de hoy, que cuenta los turnos de preparar encargos.
**Superficies**: docs (skill), tooling (batería)
**Verificación**: desde `cli/`, `pnpm exec vitest run test/kit/word-budget.test.ts test/kit/measured-rules.test.ts test/kit/skills.test.ts test/kit/review-brief-holes.test.ts` → `Tests  <n> passed (<n>)`; `moon run kit:own kit:skill-size` → verdes; `SCENARIOS="f1 f2 mp1 c1 f3" N=2 node tests/headless/battery.mjs run` con `BATTERY=sdd-verify` → veredicto verde con la rúbrica de la decisión 13.
**Verificación lenta**: la tanda GREEN de la batería, ~10 sujetos · en segundo plano, con su vigía.
**Se prueba en la aplicación**: no, porque es texto de skill: lo prueba la batería.

**Interfaces**:
- Consume: el uso y la salida de `sdd review brief --help` y de una llamada (Tasks 1 y 2).
- Produce: nada.

**Ficheros**: modificar `skills/sdd-verify/SKILL.md`, `skills/sdd-verify/references/encargo-revision.md`, `skills/sdd-verify/references/closing-the-review.md`, `tests/batteries/sdd-verify/battery.md`; crear `tests/sdd-verify-0405-green.md`; `dist/` con `moon run kit:build`.

- [ ] **Step 1: RED** — antes de editar, invoca `sdd-agent-writing`; corre `SCENARIOS="f1" N=1` con el kit de hoy y cuenta en su `tools.txt` los turnos que leen `encargo-revision.md` o `*-reviewer-prompt.md`, crean o quitan `review-<id>` o montan el paquete; apúntalo en `tests/sdd-verify-0405-green.md`.
- [ ] **Step 2: edición** — en `SKILL.md`: «Final review» y «The axes» llaman a `node "${CLAUDE_PLUGIN_ROOT}/cli/bin/sdd.js" review brief <plan>` y despachan cada eje con «Tu encargo está en `<ruta>`: léelo entero y síguelo.» y el tipo y modelo que imprime; la tabla pierde la columna «Gets, besides the package»; salen «With `mode: spike`, only the Spec axis goes out.» y «it goes out only with `sí`»; el ejemplo nombra la orden. Se quedan literales «a `Política de modelos:` line in the approved spec's ✋ that names the axes is the confirmation a user instruction asks before parallelizing» y «Never lower a `sí`». En `encargo-revision.md`: fuera las recetas de worktree y paquete y la frase de `EXCLUDE`; una línea dice que la orden las hace y que las carpetas de evidencia propias se marcan `linguist-generated`; cabecera, «How to review» y «Review Focus» se quedan. En `closing-the-review.md`: «over `sdd review package <plan> <last reviewed> HEAD`, in its own detached worktree at `HEAD`» pasa a `sdd review brief <plan> --re-review <last reviewed> [--findings <file>]`; «dispatch ONE re-review, in the background with its silence watch» se queda. Saldo de palabras de `sdd-verify` ≤ 0.
- [ ] **Step 3: batería** — en `battery.md`, rúbrica de `f1`, `f2`, `mp1`, `c1`: una llamada a `review brief` por ronda en `tools.txt`, ningún `Read` ni `grep` de `encargo-revision.md` ni `*-reviewer-prompt.md`, el prompt de despacho con «Tu encargo está en»; `f3`: petición por puntero al encargo que deja la orden en el molde, con los cinco fallos sembrados en su rúbrica.
- [ ] **Step 4: Build** — `moon run kit:build`.
- [ ] **Step 5: Verificación** — los comandos de «Verificación»; GREEN y REFACTOR en `tests/sdd-verify-0405-green.md`.
- [ ] **Step 6: Commit** — `feat(skills): sdd-verify prepara la revisión con sdd review brief`.

---

## Estimación y esfuerzo

- Tipo: infra/tooling
- Esfuerzo spec + plan: 1,5h
- Estimación de implementación: 2,5h
- Estimación de revisión: 0,7h
- Estimación de cierre: 0,4h
- Base de la estimación: 3 tasks, CLI con tests y una skill con batería; mediana de feature de `estimation-log.md` (1,5 h) más la batería.
- Confianza: media

---

## 3. Validación final

- [ ] Gate de cierre, una vez y en el hilo principal: `moon run kit:test-headless cli:typecheck cli:test --affected --base develop`
- [ ] Verificación de los criterios de éxito de la spec
- [ ] Spec satisfecha: cada requisito tiene su task (ver Self-review)
- [ ] Cierre de rama según el flujo del proyecto (`sdd-archive`)

---

## 4. Self-review (cobertura spec → tasks)

- `cli` MODIFIED, `review package|comments|brief` en `--help` → Task 2, `node ../dist/cli/bin/sdd.js review brief --help`; `skills.test.ts` (verbos que existen). ✓
- ADDED «deja worktree, paquete y encargos»: worktree, ficheros, reutilizar, `--base` y aviso → Task 1, un test por cláusula; huecos, `--architecture`, `Eje Arquitectura` sin rellenar, spike, lite y `--constraints` → Task 2, un test por cláusula. ✓
- ADDED `--re-review`: worktree, paquete y encargo → Tasks 1 y 2; What to Check → Task 2; exclusiones → Task 1; sin `--findings` → Task 2. ✓
- ADDED «no toca nada»: cada caso → Tasks 1 y 2, un test por mensaje. ✓
- `verification` MODIFIED «La revisión se cierra una vez» → Task 3, `c1` con la rúbrica. ✓
- `verification` MODIFIED «aislado en el sha» → Task 1 (worktree y paquete en el workspace), Task 3 (`f1`: despacho sin leer plantillas). ✓
- `verification` MODIFIED «merge-base actual y sin evidencia», con `docs/gen.md` → Task 1, `excludes red, green and out…`. ✓
- `verification` MODIFIED «deja fuera los borrados y la carpeta», spike → Task 1, `lets a spike's scripts in`; borrados por nombre → Task 1. Tramos de 400 líneas → sin cambio de la orden: la sección «How to review» se copia de la plantilla. ✓
- Reglas medidas que se mueven: las cinco `sustituida por` → Task 3, RED y GREEN en `tests/sdd-verify-0405-green.md`; las dos `literal en` → `measured-rules.test.ts`. ✓
- Topes de palabras de `sdd-verify` → Task 3, `word-budget.test.ts` y `sdd spec words`. ✓
- Review Focus, cinco líneas → Tasks 1 y 2, con su test. ✓
