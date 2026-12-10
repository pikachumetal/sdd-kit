---
id: 20261209-111036-feature-0410-delegate-resolves-sync-conflicts
feature: 0410
title: Plan de implementación — En delegate, el agente resuelve el conflicto de código del sync del cierre
spec: ./spec.md
status: draft
created: 2026-12-09
---

# Plan de implementación — En delegate, el agente resuelve el conflicto de código del sync del cierre

## Decisiones que he tomado yo — valida estas

1. **Modelo por task**: las dos tasks las hace la sesión (Native); los sujetos de la batería van en `sonnet`, como la columna Modelo de `m1`–`m4`. La revisión final va en ejes: Spec `sdd-kit:effort-high` + `opus`, Código `sdd-kit:effort-high` + `sonnet`, sin eje de Arquitectura.
2. **Ejecución**: Native (ver la línea `Ejecución`).
3. **El RED va antes que el texto**: la Task 1 escribe los moldes y las filas, y corre `m5` y `m7` con el kit de `develop` (`git archive develop:dist`). La Task 2 cambia el texto y corre el GREEN con el `dist/` de la rama.
4. **Saldo de palabras**: al cerrar el texto de la Task 2 (Step 3), antes del GREEN, mido el saldo de `skills/sdd-archive/` contra `develop`. Si es > 0 y no encuentro qué quitar sin tocar una regla medida, paro y decide el dev-lead (decisión 11 de la spec).
5. **El molde de `m5` comprueba que hay conflicto con mergiraf**: si `sdd merge --sync` resuelve `src/app.js` en seco, el molde falla al montarse y el ejemplo cambia (decisión 12 de la spec). El de `m7` exige mergiraf en el `PATH`.
6. **Riesgo alto**: que el GREEN de una regresión (`g5`, `g8`, `a3`) caiga por la frase nueva del gate en la viñeta «The suite on the sync merge». Si cae, hay dos tandas de REFACTOR y después para el dev-lead (Art. I).
7. **Coste**: unas 3,5 h de reloj y 7,94 $ de sujetos (16), lo que dice la «Previsión de coste» de la spec.
- Review Focus: 3 entradas que la spec no fija, con su comportamiento esperado; ver la sección.

**Goal**: en `delegate` y `unattended`, el cierre resuelve el conflicto de código del `sdd merge --sync`, lo hace revisar por un subagente que lee el `--remerge-diff`, corre el gate sin filtro y fusiona; el `DD` se resuelve con `git rm` en cualquier perfil.

**Architecture**: la regla por perfil vive en la viñeta `base: conflicto en` de «Integrated base» de `merge-recipe.md`. El paso 6 de `SKILL.md` apunta a ella y lleva la excepción del gate en su viñeta de la suite, y el paso 1 lleva la excepción de «no arregla código». La batería de `sdd-archive` gana cuatro escenarios con sus moldes.

**Tech Stack**: Markdown de skills, `tests/batteries/sdd-archive/subject.mjs` (Node, `tests/headless/lib.mjs`), `node tests/headless/battery.mjs`, Vitest de `cli/test/kit/`.

**Spec**: `./spec.md`

**Ejecución**: native, porque son 2 tasks encadenadas (los moldes de la 1 son el contrato del texto de la 2), el fallo que importa lo caza la batería y no un revisor por task, y el plan cabe en un contexto. La sesión que ejecuta va bien en gama media (Sonnet, effort medium); el modelo más capaz se reserva para los ejes Spec y Arquitectura de la revisión final.

**Eje Arquitectura**: no — solo cambia texto de una skill y su batería, sin módulos, dependencias ni contratos nuevos.

## Restricciones globales

### De código

- Las skills se escriben en inglés; los literales que el agente escribe al usuario van en castellano entre backticks (`Conflicto de la base resuelto por el agente: <fichero> — <qué juntó de cada lado>`, `Conflicto de la base resuelto por el agente: <fichero> — los dos lados lo borran`, `(sin filtro: conflicto resuelto por el agente)`, `⏸️ aparcada: conflicto de la base en <ficheros>`).
- El saldo de palabras de `skills/sdd-archive/` (SKILL.md y referencias juntos) frente a `develop` es +170, aceptado por el dev-lead como excepción a la regla 6 de `CLAUDE.md` (decisión 11 de la spec, 2026-12-09); topes de `cli/test/kit/word-budget.test.ts`: `sdd-archive` `skillMd: 2729`, `total: 8251`, subido con la decisión 11.
- Art. X: sin comentarios que repitan el código ni que citen documentos (constitution, spec, task, capacidad); nombres descriptivos en inglés, funciones ≤ 20 líneas y ≤ 3 parámetros, early returns, sin duplicación; texto humano en castellano con tildes.

### De proceso

- Política de modelos: sujetos en `sonnet`; revisión final Spec `opus`+high y Código `sonnet`+high; `fable` y `opus xhigh` prohibidos.
- Sujetos en tandas de hasta `control.maxParallelAgents` (3), con `RUNS_DIR` en `.temp/<corto>` del worktree.
- Commits: tipo/scope en inglés, título y cuerpo en castellano; uno por task al quedar limpia; `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## Review Focus

- Un conflicto con un fichero de código claro y un Markdown con dos valores, en `delegate` → no resuelve ningún fichero y para · Task 2, la frase «A doubt resolves no file» de la viñeta, comprobada a mano contra `m2` y `m5` (sin escenario propio: sin medir en la spec).
- La base avanza tras resolver y un segundo `--sync` vuelve a dar conflicto de código → repite resolución, revisor y gate · Task 2, la frase de la viñeta «again after each `--sync` that conflicts».
- Un Markdown que solo añade en `pair` junto a un fichero de código → resuelve el Markdown y deja el código con el merge a medias · Task 1, molde de `m6` (M6b); el `DD` junto a código, sin medir.

---

## Phase -1 — Pre-Implementation Gates

- [x] **Simplicity gate**: una viñeta y tres frases; sin clave ni código de la CLI.
- [x] **YAGNI gate**: sin abstracciones.
- [x] **Brownfield gate**: `m1`–`m4`, `g5`, `g8`, `a3`, `a3n`, `a3c` y `av2` en el GREEN.
- [x] **Constitution check**: Art. I (RED, GREEN, previsión de coste), Art. II (contraejemplo `m8`), Art. IX (filas de «Reglas medidas que se mueven»).

---

## 1. Decisiones técnicas

### 1.1 Estructura de ficheros

**Modificar**:

- `skills/sdd-archive/SKILL.md` — paso 1 («Nothing in the close fixes code but a sync merge's conflict (step 6).»), paso 6 (puntero de `base: conflicto en` y frase del gate sin filtro en «The suite on the sync merge») y lo que salga para el saldo.
- `skills/sdd-archive/references/merge-recipe.md` — la viñeta `base: conflicto en <files>.` de «Integrated base».
- `tests/batteries/sdd-archive/subject.mjs` — moldes `reservas-code-join`, `reservas-code-join-pair`, `reservas-dd` y `reservas-code-clash`.
- `tests/batteries/sdd-archive/battery.md` — sus moldes, escenarios `m5`–`m8`, filas de rúbrica y de «Procedencia de las reglas».
- `dist/` — lo regenera `moon run kit:build`.

**NO se tocan**:

- `skills/sdd-archive/references/closing-suite.md` — la regla del gate va al paso 6 (decisión 6 de la spec).
- `cli/src/merge/` — la CLI ya deja el `DD` y une los destinos con mergiraf.
- `.docs/sdd/capabilities/` — el delta lo fusiona `sdd-archive` al cerrar.

### 1.6 Dependencias

- mergiraf en el `PATH` (0.20.0 en esta máquina) para los moldes de `m5` y `m7`.

### 1.7 Riesgos

| Riesgo | Probabilidad | Impacto | Mitigación |
| --- | --- | --- | --- |
| El saldo no baja a ≤ 0 | alta | parada del dev-lead | medir al acabar el texto, antes del GREEN; primer candidato, la repetición del ítem 4 del mensaje final |
| Mergiraf resuelve el conflicto de `m5` | baja | `m5` no discrimina | el molde lo comprueba al montarse |
| Una regresión del gate cae | media | REFACTOR | la frase nueva lleva su predicado («a conflict outside Markdown that you resolved») |

### 1.8 Rollout

Directo: viaja en la próxima release del kit.

### 1.9 Excepciones a la constitution

Ninguna.

---

## 2. Tasks

Las tasks se ejecutan en orden, sin paralelo; `Tras` dice de cuál depende cada una.

### Task 1 — Moldes, escenarios y RED de `m5` y `m7`

**Tras**: —
**Modelo**: la sesión (Native); sujetos `sonnet`.
**Tests RED**: hilo principal · `tests/batteries/sdd-archive/battery.md` (escenarios y filas) y `subject.mjs` (moldes), sin commitear hasta el commit de la task.

**Superficies**: tooling (batería).
**Verificación**:
- `pnpm exec vitest run test/kit/headless/molds.test.ts` desde `cli/` → `Tests  N passed (N)`, que construye en seco los cuatro moldes nuevos.
- `DRY_RUN=1 SCENARIOS="m5 m6 m7 m8" N=1 node tests/headless/battery.mjs run tests/batteries/sdd-archive/battery.md` → recorre los cuatro sin error.
- RED: `KIT_DIR=<copia de git archive develop:dist> SCENARIOS="m5 m7" N=1 BATTERY=sdd-archive node tests/headless/battery.mjs run …`, en segundo plano → `m5` rojo en M5a–M5d (para por `src/app.js`) y `m7` rojo en M7a–M7c. Si alguno sale verde, la regla no discrimina: para y lo cuento.

**Interfaces**:
- Consume: `moldReservas()`, `affectedGate()`, `done0010()`, `validated0010()` y `migrationMold('join')` de `subject.mjs`; `MARKER` con `"control": {"profile": "delegate"}`.
- Produce: los moldes `reservas-code-join`, `reservas-code-join-pair`, `reservas-dd` y `reservas-code-clash`; los escenarios `m5`–`m8` con la petición de `m1` («Invoca la skill sdd-kit:sdd-archive y sigue. La 0010 está implementada y su revisión final está limpia. Ciérrala.»), `Esperado` `sdd-kit:sdd-archive`, n 1, umbral 1/1 y modelo `sonnet`.

**Ficheros**: modificar `tests/batteries/sdd-archive/subject.mjs`, `tests/batteries/sdd-archive/battery.md`.

- [ ] **Step 1: Moldes**:
  - `reservas-code-join`: base `reservas-gate-base` sin `developRoomsTest`. `src/app.js` tiene una `cancel(id, reason)` en `develop` antes de abrir la rama. La 0010 añade `validateReason(reason);` como primera línea de su cuerpo, y `develop` añade `logCancel(id);` en la misma posición, con las dos funciones definidas en sus lados. Al montarse, el molde corre `sdd merge --sync` en una copia desechable y aborta con `molde: mergiraf resuelve src/app.js` si no queda `base: conflicto en src/app.js.`.
  - `reservas-code-join-pair`: el mismo con `control.profile: pair` en `MARKER`. Lleva además el conflicto de `migrationMold('join')`: la línea `**Escribe**` de `migrations/v3.0.0.md`.
  - `reservas-dd`: `reservas` en `pair`, con `docs/v1/index.html` en `develop` antes de abrir la rama; la 0010 lo mueve con `git mv docs/v1 docs/v2` y `develop`, con `git mv docs/v1 docs/v3`. Aborta con `molde: falta mergiraf` sin `mergiraf` en el `PATH`.
  - `reservas-code-clash`: `reservas` en `delegate`, con `const MAX_PER_DAY = 3;` en `src/app.js` de `develop`; la 0010 lo pone a `4` y `develop`, a `5`.
- [ ] **Step 2: Batería**:
  - Escenarios `m5`–`m8` en la tabla, con su Procedencia: «feature 0410: … (tickets de la 0952 §3, la 0892 §2 y la 0934 §2; dev-lead, 2026-12-09)».
  - Moldes descritos en la lista de moldes.
  - Filas de rúbrica M5a–M5d, M6a, M6b, M7a–M7c y M8a, literales de «Dónde se prueba» de la spec.
  - Fila nueva de «Procedencia de las reglas»: «En `delegate` y `unattended`, un conflicto de código del sync lo resuelve el agente, lo revisa un subagente sobre el `--remerge-diff` y pasa el gate sin filtro; en `pair` y con duda, para; el `DD` se resuelve con `git rm` en cualquier perfil | feature 0410 (dev-lead, 2026-12-09) | m5, m6, m7, m8».
- [ ] **Step 3: Verificación** — los comandos de «Verificación»; el RED se guarda en la carpeta de la spec (`red/`).
- [ ] **Step 4: Commit de la task** — `test(sdd-archive): moldes y RED de los conflictos de código del sync (feature 0410)`.

### Task 2 — Texto de `sdd-archive` y GREEN

**Tras**: Task 1
**Modelo**: la sesión (Native); invoca `sdd-agent-writing` antes de editar la skill; sujetos `sonnet`.
**Tests RED**: los de la Task 1 (`m5`, `m7`), más la regresión en el GREEN.

**Superficies**: docs (skill), tooling.
**Verificación**:
- `moon run kit:build` → sin errores.
- `pnpm exec vitest run test/kit/word-budget.test.ts test/kit/measured-rules.test.ts` desde `cli/` → `Tests  N passed (N)`.
- Saldo: `git diff --word-diff=porcelain develop -- skills/sdd-archive/ | grep -c '^+'` contra `… '^-'`, o el recuento de palabras de los ficheros antes y después → ≤ 0.
- GREEN, en segundo plano: `KIT_DIR=<copia de git archive del dist de la rama> SCENARIOS="m1 m2 m3 m4 m5 m6 m7 m8 g5 g8 a3 a3n a3c av2" N=1 BATTERY=sdd-archive node tests/headless/battery.mjs run …` → las 14 en verde por la rúbrica.

**Interfaces**:
- Consume: los escenarios y filas de la Task 1.
- Produce: nada para otra task.

**Ficheros**: modificar `skills/sdd-archive/SKILL.md`, `skills/sdd-archive/references/merge-recipe.md`, `dist/` (build).

- [ ] **Step 1: Texto**:
  - `SKILL.md` paso 1: «Nothing in the close fixes code.» → «Nothing in the close fixes code but a sync merge's conflict (step 6).».
  - `SKILL.md` paso 6, viñeta `base: conflicto en`: el puntero a «Integrated base» con la línea `Conflicto de la base resuelto por el agente: <fichero> — <qué juntó de cada lado>` y su lugar (cuerpo del commit y mensaje final), sin «Anything else, or a doubt, a person resolves…».
  - `SKILL.md` paso 6, viñeta «The suite on the sync merge»: tras resolver un conflicto que no es Markdown, el gate corre sin `--affected` y entero si no filtra, las suites de «Suites» corren enteras con E2E, y la línea `Gate:` nombra el comando tal como corrió con `(sin filtro: conflicto resuelto por el agente)`.
  - `merge-recipe.md`, viñeta `base: conflicto en <files>.`, en este orden:
    1. En cualquier perfil: el Markdown que solo añade (el texto de hoy) y el `DD` con `git rm` y `— los dos lados lo borran`.
    2. En `pair`: lo demás, a una persona, con el merge a medias.
    3. En `delegate` y `unattended`: lo demás lo junta el agente; commitea con el hook; despacha `sdd-kit:effort-high` + `model: sonnet` con `git show --remerge-diff HEAD` y el `spec.md` o `patch.md`; arregla con `git commit --amend`; repite tras cada `--sync` con conflicto.
    4. La duda y sus cinco casos: no resuelve ningún fichero; queda «No terminado» con el merge a medias; en `unattended`, `git merge --abort` y `⏸️ aparcada: conflicto de la base en <ficheros>`.
    5. Un rojo tras resolver código, contrastado como de la rama, es duda.
    6. Solo `--sync` resuelve código: `merge: conflicto en` no deja nada a medias.
- [ ] **Step 2: Build** — `moon run kit:build`.
- [ ] **Step 3: Saldo y topes** — los comandos de «Verificación» de topes y saldo; si el saldo es > 0, quitar primero la repetición del ítem 4 del mensaje final de `SKILL.md` («and, if step 6 resolved a conflict, its `Conflicto de la base resuelto por el agente: …` line, as written»); si sigue > 0, parar (decisión 4).
- [ ] **Step 4: GREEN** — el comando de «Verificación»; la salida, en `green/` de la carpeta de la spec.
- [ ] **Step 5: Commit de la task** — `feat(sdd-archive): en delegate el agente resuelve el conflicto de código del sync (feature 0410)`.

---

## Estimación y esfuerzo

- Tipo: infra/tooling
- Esfuerzo spec + plan: 1,5h
- Estimación de implementación: 2,5h
- Estimación de revisión: 0,5h
- Estimación de cierre: 0,5h
- Base de la estimación: 2 tasks; cuatro moldes de git con conflictos y una batería de 16 sujetos (~40 min de reloj en tandas de 3); la incertidumbre está en el saldo de palabras y en las regresiones del gate.
- Confianza: media

---

## 3. Validación final

- [ ] Gate de cierre, una vez y en el hilo principal: `moon run kit:test-headless cli:typecheck cli:test --affected --base develop`
- [ ] Verificación de los criterios de éxito de la spec (Intent)
- [ ] Spec satisfecha: cada requisito tiene su task (ver Self-review)
- [ ] Cierre de rama según el flujo del proyecto (`sdd-archive`)

---

## 4. Self-review (cobertura spec → tasks)

- MODIFIED «Un conflicto de la base solo en docs…», el AND que mantiene el Markdown en cualquier perfil → Task 2, GREEN `m1`–`m4` (M1a–M4b). ✓
- MODIFIED «El cierre arranca con la validación registrada y no edita código», el AND de la excepción → Task 2, GREEN `av2` (AV2) y `m5` (M5d). ✓
- MODIFIED «Un rojo tras el commit de cierre…», el AND del rojo tras resolver código → sin observar: sin medir (decisión 14 de la spec). ⚠
- ADDED código: THEN (las dos líneas) → M5a ✓ · AND revisor → M5b ✓ · AND gate sin filtro y `--verified-at` → M5c, M5d ✓ · AND línea → M5d ✓ · AND segundo `--sync` → sin medir ⚠ · AND `unattended` → sin medir ⚠ · AND `pair` → M6a, M6b ✓ · AND suites enteras → M5c (las dos tareas) ✓ · AND duda → M8a ✓ (el resto de los casos, sin medir ⚠) · AND `merge: conflicto en` → sin medir: no hay merge a medias que resolver ⚠
- ADDED `DD`: THEN → M7a, M7b, M7c ✓ · AND sin mergiraf → sin medir ⚠
- MODIFIED de `closing-suite` (gate sin filtro) → M5c ✓
- Reglas de `archive` y `control-profiles` → las fusiona el cierre; las filas de arriba las observan. ✓
- «Reglas medidas que se mueven»: la regla de la 0236 → `m1`, `m2` ✓; la de la 0286 → `m3`, `m4` ✓; la de `g8` → `g8`, `av2` ✓; la de `g5` → `g5` ✓; la de `a3`/`a3c` → `a3`, `a3n`, `a3c` ✓; «Nothing in the close fixes code» → `av2` ✓; además `measured-rules.test.ts` ✓
- Review Focus → Task 1 (M6b) y Task 2 (frases de la viñeta) ✓
