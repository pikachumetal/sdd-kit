---
id: 20261215-153423-feature-0438-validation-gate-and-diff-reviewers
feature: 0438
title: Plan de implementación — La validación vuelve al hilo
spec: ./spec.md
status: draft
created: 2026-12-15
---

# Plan de implementación — La validación vuelve al hilo

## Decisiones que he tomado yo — valida estas

1. **Modelo y effort por task**: todas en el hilo (Native). Es texto de skills, borrado de CLI y edición de baterías; no se despachan implementadores. La revisión final de rama (en `sdd-validate`) sí lleva sus ejes con el modelo de `sdd-verify`.
2. **Ejecución: Native** — un revert coherente que esta sesión conoce entero; las tasks comparten el mismo mecanismo (la sesión) y un error lo caza el gate + las baterías. Cabe en un contexto.
3. **Las capacidades se editan en la implementación, no se difieren al cierre**: en este repo `docs-claims` (dentro de `cli:test`, en el gate) comprueba `capabilities/*.md` contra los verbos de la CLI. Borrar el verbo en la Task 1 y dejar `cli.md` nombrándolo pondría el gate en rojo. Por eso la Task 2 aplica el delta a `.docs/sdd/capabilities/` y edita a mano las «Reglas de la capacidad»; `sdd-archive` lo verifica con `capability check`, no lo vuelve a fusionar.
4. **Despacho en paralelo (ejes mientras corre la gate)**: cambia el orden que medía `vf1`; es comportamiento nuevo pedido por el dev-lead, no solo revert. Riesgo alto: una regla medida que un revert dejaría caer en silencio — cubierto por el escenario `<nuevo>`, `vf1` reescrito y las filas de «Reglas medidas que se mueven».
5. **Coste estimado**: ~3 h de implementación + baterías. Baterías RED/GREEN/REFACTOR ~27 $ (proxy medido: `sdd-validate` vf1+vf11 4 sujetos 5,19 $; `sdd-verify` f1+mp1+c1 6 sujetos 7,16 $; `<nuevo>` ≈ `vf11`); total real tras `node_modules`, con `battery.mjs plan`.
6. **Review Focus**: 3 entradas que la spec implica y ningún test de task ejercita; ver la sección.

**Goal**: devolver la validación al hilo — la gate en 2º plano en paralelo con los ejes del diff y el guion — y borrar el verbo `review session` de la CLI, sin dejar código muerto ni reglas medidas sin mover.

**Architecture**: revert quirúrgico de la feature 0404 (`git show 04f5080bb^1:<ruta>` da el texto pre-0404 de las skills) más el comportamiento nuevo del despacho en paralelo. No añade módulos ni dependencias: borra `cli/src/review/`.

**Tech Stack**: Node 22.18+, TypeScript (CLI sin dependencias), Vitest, moon; skills en Markdown; baterías headless (`tests/headless/battery.mjs`).

**Spec**: `./spec.md`

**Ejecución**: native, porque es un revert coherente de una sola pieza, las tasks comparten mecanismo (la sesión), un error lo caza el gate + las baterías, y cabe en un contexto. La sesión va bien en gama media (Sonnet, effort medium); el modelo más capaz se reserva para los ejes Spec y Arquitectura de la revisión final.

**Eje Arquitectura**: no — el diff borra código y edita texto; no añade módulo, dependencia en un manifest ni contrato entre módulos.

## Restricciones globales

### De código

- Node 22.18.0 o posterior; `cli/package.json` sin `dependencies`.
- Art. X de la constitution: sin comentarios que repitan el código ni que citen documentos (constitution, spec, task, capacidad); clean code.
- Ningún cambio alarga una skill: el saldo combinado de `sdd-validate` + `sdd-verify` (y su referencia `closing-the-review.md`) queda `≤ 0`, medido con `sdd spec words --artifact spec.md`.
- Mensajes de la CLI en castellano; opciones y claves en inglés.

### De proceso

- Política de modelos: ver ✋ de la spec (ejes de la revisión final: Spec opus+high, Código sonnet+high; sin eje Arquitectura).
- Ejecución Native, del plan.
- Commits: convención del repo, en castellano, referenciando 0438; atribución `Co-Authored-By: Claude Opus 4.8`.

## Review Focus

- Un rojo del gate o del guion con los ejes ya despachados sobre `a1b2c3d` → vuelve a `sdd-implement` y la re-revisión única cubre el fix, sin doble revisión · Task 4, escenario `<nuevo>` (aserción: primer `Agent` antes de leer el resultado de la gate) y `vf1` reescrito.
- El verbo `review session` borrado pero nombrado en un `.md` o un test → `docs-claims` en rojo · Task 2, `docs-claims.test.ts` verde sin el verbo en `capabilities/` ni skills.
- Saldo de palabras de `sdd-verify` tras mover `mp1` y «en paralelo con la gate» → no pasa su tope · Task 3, `moon run kit:skill-size` + `sdd spec words`.

---

## Phase -1 — Pre-Implementation Gates

- [ ] **Simplicity gate**: es un revert; nada que simplificar más.
- [ ] **YAGNI gate**: sin abstracciones nuevas.
- [ ] **Brownfield gate**: retrocompatible (ninguna skill llama al verbo tras el cambio); respeta el patrón del repo; sin refactor oportunista.
- [ ] **Constitution check**: Art. I (evidencia RED/GREEN por skill tocada), Art. VIII (plantilla única, no se toca), Art. IX (frase que se quita → sustituida o con A/B, aquí sustituida y medida), Art. XI (documentos acotados).

---

## 1. Decisiones técnicas

### 1.1 Estructura de ficheros

**Borrar**:

- `cli/src/review/session.ts`, `cli/src/review/brief.ts`, `cli/src/review/env.ts`, `cli/src/review/verbs.ts` — la sesión `claude -p` entera.
- `cli/test/review/session.test.ts`, `cli/test/review/fake-claude.mjs`, `cli/test/kit/review-session-brief.test.ts` — sus tests.
- `tests/batteries/sdd-validate/fixtures/fake-claude/clean/{claude,claude.cmd,claude.mjs}` — el `claude` falso del molde de la sesión.

**Modificar**:

- `cli/src/cli/verbs.ts` — quitar el import y la entrada de `reviewSessionVerb` del array `VERBS`.
- `cli/src/merge/verbs.ts` — quitar el import de `REVIEW_SESSION_ENV` y la guarda que niega el merge con la variable fijada.
- `cli/src/tasks/command.ts`, `tests/headless/lib.mjs`, `cli/test/kit/headless/lib.test.ts` — inspeccionar el cambio de la 0404 y revertir solo lo específico de la sesión; si es genérico (lanzador `watch command`), se deja.
- `cli/test/merge/usage.test.ts` — quitar los dos casos «refuses to merge inside a review session».
- `cli/test/temp-dir.test.ts` — quitar el caso de `SDD_REVIEW_SESSION`; `cli/test/temp-setup.ts` — quitar el limpiado de esa variable.
- `cli/test/kit/word-budget.test.ts` — revertir el ajuste de topes de la 0404.
- `.docs/sdd/capabilities/{cli,validation,verification,closing-merge}.md` — aplicar el delta de la spec con `sdd capability merge --path .docs/sdd --artifact spec.md`; luego, a mano en `cli.md`, editar las cuatro líneas de «Reglas de la capacidad» (396, 398, 399, 400) que nombran la sesión, y cambiar el ejemplo de la regla de `docs-claims` a `sdd watch command -- node … spec words --artifact <p>` / `--artifactx`.
- `cli/test/fixtures/docs-claims/double-dash.md`, `cli/test/docs-claims.test.ts` — el mismo ejemplo nuevo.
- `.docs/sdd/decisions/0045-final-review-in-a-fresh-session.md` — `status: superseded` + puntero a la ADR nueva (no se edita su cuerpo; solo el frontmatter y el puntero, como hace el repo).
- `CHANGELOG.md` — entrada (sección `Unreleased` o la que toque) por retirar el verbo `review session`.
- `skills/sdd-validate/SKILL.md` — restaurar «Order» pre-0404 (`git show 04f5080bb^1:skills/sdd-validate/SKILL.md`), quitar «Before step 1», y editar a que la gate arranque en 2º plano con `watch command --` y, mientras corre, se despachen los ejes y se recorra el guion (orden paralelo).
- `skills/sdd-verify/SKILL.md` «Final review» — despacho desde el hilo, en 2º plano, en paralelo con la gate; recibir aquí la línea `Política de modelos:` de confirmación (mp1).
- `skills/sdd-verify/references/closing-the-review.md` — quitar las coletillas de la sesión (`:15`, `:33`).
- `tests/batteries/sdd-validate/battery.md` — sustituir `vf11` por `<nuevo>` (sin sesión, ejes desde el hilo, aserciones positivas), reescribir `vf1` al orden paralelo, quitar `vf12`/`vf13`, quitar el molde `reservas-final-session`.
- `tests/batteries/sdd-verify/battery.md` — la «Procedencia» de `mp1` (línea 136): de «`sdd-validate`, «Before step 1»» a «`sdd-verify`, «Final review»».
- `tests/batteries/sdd-archive/subject.mjs` — quitar la siembra de la sesión/`SDD_REVIEW_SESSION`.

**Crear**:

- `.docs/sdd/decisions/00NN-final-review-back-in-the-thread.md` — ADR nueva que sustituye a la 0045 (número por `sdd decision index`); cuerpo con el revert por coste y la decisión del dev-lead.
- `tests/sdd-validate-0438-red.md`, `tests/sdd-validate-0438-green.md`, `tests/sdd-verify-0438-red.md`, `tests/sdd-verify-0438-green.md` — evidencia RED/GREEN de las baterías.

**NO se tocan**:

- La política de gate-tras-rojo de `sdd-verify` «Running a gate» item 3 ni `vr1`/`vr2` — no son la regresión (decisión del dev-lead).
- La gate de línea base de `sdd-worktrees` — decisión C (viene de superpowers).
- `cli/src/merge/` del `--verified-at` — ya existe; solo se verifica en verde.

### 1.6 Dependencias

- Spec `./spec.md` y `review.md` (dos rondas dobladas). Pre-image pre-0404 vía `git show 04f5080bb^1:<ruta>`.

### 1.7 Riesgos

| Riesgo | Probabilidad | Impacto | Mitigación |
| --- | --- | --- | --- |
| Un `.md`/test deja nombrado el verbo borrado → `docs-claims` rojo | media | gate rojo | Task 2 edita capacidades y ejemplos; `git grep "review session"` al cerrar la Task 1 |
| `sdd-verify` pasa su tope de palabras al añadir `mp1` + «paralelo» | baja | Art. XI | medir con `sdd spec words`; recortar en la pasada |
| El escenario `<nuevo>` pasa sin probar el paralelismo (solo el negativo) | media | regla no medida | aserción positiva «primer `Agent` antes de leer el resultado de la gate» |
| `cli/src/tasks/command.ts`/`lib.mjs`: revertir de más y romper `watch command` genérico | baja | gate rojo | inspeccionar el diff de la 0404 antes de revertir; solo lo de la sesión |

### 1.8 Rollout

- Directo: merge a `develop` (feature) con `--verified-at`; la release lo recoge. Es un hotfix de la 3.2.0.

### 1.9 Excepciones a la constitution

- Ninguna.

---

## 2. Tasks

### Task 1 — Borrar la CLI de `review session` y sus tests

**Tras**: —
**Modelo**: hilo (Native), gama media
**Tests RED**: el propio borrado — la suite de la CLI debe quedar verde sin los tests de la sesión; `node cli/bin/sdd.js --help` no lista `review session`. No hay test nuevo: la verificación es la suite verde + el `--help` sin el verbo + `git grep -n "review session\|REVIEW_SESSION_ENV" cli/src` sin resultados.

**Superficies**: tooling (CLI), docs (tests)
**Verificación**: `moon run cli:typecheck` → sin errores; `pnpm --dir cli exec vitest run` → `Tests … passed`, sin referencias colgando; `node cli/bin/sdd.js --help` sin `review session`; `git grep -n "review session" cli/src` vacío.
**Interfaces**:
- Consume: nada.
- Produce: una CLI sin el verbo `review session` ni la guarda `REVIEW_SESSION_ENV` del merge.
**Ficheros**: borrar y modificar los de §1.1 bajo «la CLI».

- [ ] **Step 1**: borrar los cuatro ficheros de `cli/src/review/` y los tres tests de la sesión.
- [ ] **Step 2**: quitar el import y la entrada de `reviewSessionVerb` en `cli/src/cli/verbs.ts`; la guarda en `cli/src/merge/verbs.ts`; inspeccionar y revertir lo de la sesión en `cli/src/tasks/command.ts`, `tests/headless/lib.mjs`, `cli/test/kit/headless/lib.test.ts`; quitar los dos casos de `cli/test/merge/usage.test.ts`, el caso de `cli/test/temp-dir.test.ts`, el limpiado de `cli/test/temp-setup.ts`, y revertir `cli/test/kit/word-budget.test.ts`.
- [ ] **Step 3**: `moon run cli:typecheck` y la suite; `--help` y `git grep`.
- [ ] **Step 4**: commit.

### Task 2 — Capacidades, ADR y CHANGELOG (lo que comprueba el gate)

**Tras**: Task 1
**Modelo**: hilo (Native), gama media
**Tests RED**: `docs-claims.test.ts` falla tras la Task 1 (el verbo borrado sigue nombrado en `capabilities/cli.md`); pasa a verde al editar las capacidades.

**Superficies**: docs, tooling (tests de docs)
**Verificación**: `moon run cli:test` → `docs-claims` y los tests de capacidades verdes; `node cli/bin/sdd.js capability check --path .docs/sdd` → sin errores; `git grep -n "review session" .docs/sdd/capabilities` vacío.
**Interfaces**:
- Consume: el delta de `spec.md` (13 operaciones).
- Produce: `capabilities/` sin el verbo ni sus reglas; la ADR 0045 `superseded` y la nueva `accepted`.
**Ficheros**: los de §1.1 bajo capacidades, ADR, CHANGELOG, fixtures de `docs-claims`.

- [ ] **Step 1**: `sdd capability merge --path .docs/sdd --artifact spec.md`; a mano, las cuatro líneas de «Reglas de la capacidad» de `cli.md` y el ejemplo de `docs-claims` (en `cli.md`, el fixture y el test).
- [ ] **Step 2**: ADR nueva (número de `sdd decision index`) + `0045` a `superseded`; entrada en `CHANGELOG.md`.
- [ ] **Step 3**: `moon run cli:test`; `capability check`; `git grep`.
- [ ] **Step 4**: commit.

### Task 3 — Revert + paralelo en las skills

**Tras**: Task 1
**Modelo**: hilo (Native), gama media; **primero invoca `sdd-agent-writing`** (se edita una skill).
**Tests RED**: la evidencia de batería va en la Task 4; aquí la verificación es el build y los topes. El contraste de comportamiento (el texto nuevo cambia la conducta) lo miden `<nuevo>`, `vf1`, `f1`, `mp1`, `c1` en la Task 4.

**Superficies**: docs (skills), tooling (build)
**Verificación**: `moon run kit:build` → verde; `moon run kit:skill-size` → ningún `SKILL.md` ≥ 20.000 bytes; `moon run kit:own` → sin reglas repetidas ni castellano fuera de sitio; `node cli/bin/sdd.js spec words --artifact spec.md` → saldo combinado `≤ 0`; contrastar `dist/skills/*/SKILL.md` con el texto de la sesión.
**Interfaces**:
- Consume: el texto pre-0404 (`git show 04f5080bb^1:<ruta>`).
- Produce: `sdd-validate` y `sdd-verify` con la validación en el hilo, gate en 2º plano en paralelo con ejes y guion.
**Ficheros**: `skills/sdd-validate/SKILL.md`, `skills/sdd-verify/SKILL.md`, `skills/sdd-verify/references/closing-the-review.md`.

- [ ] **Step 1**: invocar `sdd-agent-writing`; restaurar «Order» pre-0404 en `sdd-validate` sin «Before step 1», con la gate en 2º plano y el despacho de ejes + guion en paralelo; `sdd-verify` «Final review» desde el hilo en 2º plano, con la línea `Política de modelos:` (mp1); quitar las coletillas de la sesión en `closing-the-review.md`.
- [ ] **Step 2**: `moon run kit:build`.
- [ ] **Step 3**: `kit:skill-size`, `kit:own`, `spec words`.
- [ ] **Step 4**: commit.

### Task 4 — Baterías y evidencia RED/GREEN

**Tras**: Task 2, Task 3
**Modelo**: hilo (Native); las baterías despachan sujetos reales (`claude`) vía `battery.mjs`.
**Evidencia**: RED contra el kit actual (con la sesión) y GREEN contra el kit editado, en `tests/sdd-validate-0438-{red,green}.md` y `tests/sdd-verify-0438-{red,green}.md`; salida en bruto de `battery.mjs run`.

**Superficies**: docs (baterías), tooling
**Verificación**: `moon run kit:test-headless` → verde (comprobaciones estáticas de moldes y baterías); baterías: RED `SCENARIOS="<nuevo> vf1 mp1 f1 c1"` falla con el flujo viejo, GREEN pasa con el editado (N y coste de `battery.mjs plan`, reconfirmado tras `node_modules`).
**Verificación lenta**: las campañas de batería (~27 $, minutos); las lanza el hilo en 2º plano.
**Interfaces**:
- Consume: las skills de la Task 3 y la CLI de la Task 1.
- Produce: los cuatro escenarios medidos y su evidencia.
**Ficheros**: `tests/batteries/sdd-validate/battery.md`, el molde `fake-claude/clean/*` (borrar), `tests/batteries/sdd-verify/battery.md`, `tests/batteries/sdd-archive/subject.mjs`, los cuatro `tests/sdd-*-0438-*.md`.

- [ ] **Step 1**: reescribir `vf1`, sustituir `vf11` por `<nuevo>`, quitar `vf12`/`vf13` y el molde `reservas-final-session`; la «Procedencia» de `mp1`; la siembra de `subject.mjs`; borrar `fake-claude/clean/*`.
- [ ] **Step 2**: `moon run kit:test-headless`.
- [ ] **Step 3**: RED (kit actual) y GREEN (kit editado) de `battery.mjs`; guardar la evidencia.
- [ ] **Step 4**: commit.

---

## Estimación y esfuerzo

- Tipo: chore (revert) + tooling
- Esfuerzo spec + plan: 2,5 h (dos rondas de review incluidas)
- Estimación de implementación: 3 h
- Estimación de revisión: 0,5 h (revisión final de rama)
- Estimación de cierre: 0,5 h + campañas de batería
- Base de la estimación: 4 tasks, revert de superficie conocida (el diff de la 0404), incertidumbre en los topes de palabras y en `command.ts`/`lib.mjs`
- Confianza: media

---

## 3. Validación final

- [ ] Gate de cierre, una vez y en el hilo: `moon run kit:test-headless cli:typecheck cli:test --affected --base develop` (tope 5 min por pasada; `operations.md` §Testing).
- [ ] Criterios de éxito de la spec: la fase `revision` del `timing.json` ≤ gate + 10 min (observación en campo); ninguna skill nombra `review session`.
- [ ] Spec satisfecha: cada requisito con su task (ver §4).
- [ ] Cierre de rama con `sdd-archive`.

---

## 4. Self-review (cobertura spec → tasks)

- `validation` «sdd-validate valida antes de pasar al cierre» (gate en 2º plano + ejes + guion) → Task 3 (skill) + Task 4, `<nuevo>`. ✓
- `validation` «Un fallo de la validación vuelve a una task…» (orden paralelo, re-revisión cubre el fix) → Task 3 + Task 4, `vf1`. ✓
- `validation` REMOVED «sesión nueva» → Task 1 (CLI) + Task 2 (capacidad). ✓
- `verification` «sale en ejes, en paralelo» / «se cierra una vez» / «Critical no se adjudica» / «arreglo de la pasada de fix es desvío» → Task 3 (skill) + Task 4, `f1`, `c1`. ✓
- `verification` ADDED «se despacha desde el hilo, en paralelo con el gate» → Task 3 + Task 4, `<nuevo>` (primer `Agent` antes de leer el resultado de la gate). ✓
- `cli` «La CLI se ejecuta con Node…» (sin `session`) y «Las skills solo nombran verbos que existen» y REMOVED del verbo → Task 1 + Task 2, `docs-claims`, `--help`. ✓
- `closing-merge` REMOVED «no fusiona desde la sesión» → Task 1 (guarda) + Task 2 (capacidad), `usage.test.ts`. ✓
- «Reglas medidas que se mueven»: `vf11`→`<nuevo>`, `vf1`, `mp1`, `f1`, `c1` → Task 4, RED/GREEN `tests/sdd-*-0438-*.md`. ✓; `vf12`/`vf13` retiradas sin destino → Task 4. ✓
- Review Focus (3 líneas) → Task 4 (`<nuevo>`, `vf1`), Task 2 (`docs-claims`), Task 3 (`spec words`). ✓
- `--verified-at` → N/A (ya existe); se verifica verde en el gate y se observa en el walkthrough. ✓
