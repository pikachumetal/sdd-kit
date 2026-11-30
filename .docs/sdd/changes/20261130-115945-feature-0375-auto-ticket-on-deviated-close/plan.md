---
id: 20261130-115945-feature-0375-auto-ticket-on-deviated-close
feature: 0375
title: Plan de implementación — El cierre que se desvía escribe su ticket del kit sin preguntar
spec: ./spec.md
status: approved
created: 2026-11-30
---

# Plan de implementación — El cierre que se desvía escribe su ticket del kit sin preguntar

## Decisiones que he tomado yo — valida estas

1. Modelo y effort por task: las dos en el hilo (Native), que corre en Opus 5.5; los sujetos de la batería, `sonnet`, como fija cada fila — por qué: dos tasks cortas de texto y moldes, y la sesión ya tiene el contexto del diseño.
2. Ejecución: native — ver la línea `Ejecución`.
3. Orden: primero el molde, los escenarios y el RED con las skills de `develop` (Task 1), después el texto de las skills y el GREEN (Task 2) — Art. I: la regla nueva no se escribe sin su RED.
4. Riesgo alto: que el RED de `tk4` no dé el rojo en el paso 6 porque el sujeto corre los tests antes (spec, decisión 8). Mitigación: la lectura no vale y se repite; si se repite dos veces, se para y se dice.
5. Coste estimado: ~2 h y 8,08 $ de sujetos (spec, «Previsión de coste»).
6. Review Focus: 3 entradas; ver la sección.

**Goal**: el paso 8 de `sdd-archive` invoca `sdd-feedback` sin preguntar con una desviación de +100 % o más o un rojo en la suite del paso 6, y la batería de `sdd-archive` lo prueba.

**Architecture**: cambio de texto en el paso 8 de `sdd-archive` y en la descripción de `sdd-feedback`; la batería suma un molde (`reservas-overrun`), tres escenarios (`tk2`, `tk3`, `tk4`) y dos rúbricas (`TK4`, `TK5`). El delta de `kit-feedback` lo funde `sdd-archive` al cerrar.

**Tech Stack**: skills en Markdown (`skills/`, construidas a `dist/` con `moon run kit:build`); batería headless (`tests/headless/battery.mjs`) con los moldes de `tests/batteries/sdd-archive/subject.mjs`; Vitest para `cli/test/kit/word-budget.test.ts`.

**Spec**: `./spec.md`

**Ejecución**: native, porque son 2 tasks encadenadas (el GREEN de la Task 2 usa el molde y las rúbricas de la Task 1), un error lo caza el RED/GREEN de la batería y el plan cabe en un contexto (`execution: auto` en `sdd-kit.json`). Si esta sesión se retomó tras una compactación (empieza por «This session is being continued from a previous conversation») y quedan dos o más tasks sin su línea `complete` en el ledger, no las hagas tú: invoca `sdd-implement-subagent` y despacha con él las que quedan sobre el mismo ledger. La sesión que ejecuta va bien en gama media (Sonnet, effort medium); el modelo más capaz se reserva para los ejes Spec y Arquitectura de la revisión final.

**Eje Arquitectura**: no — solo cambia texto de skills y moldes de batería; ningún módulo, dependencia ni contrato.

## Restricciones globales

### De código

- Ninguna skill se alarga: el saldo de palabras de `sdd-archive` y `sdd-feedback`, contadas juntas, queda igual o baja (regla 6 de `CLAUDE.md`; medido tras la Task 3: −2, paso 8 de 69 a 65 y descripción de 42 a 44); los topes de `cli/test/kit/word-budget.test.ts` no cambian.
- Las skills se escriben en inglés (Art. III); el texto del paso 8 es el literal de la decisión 3 de la spec.
- Sin comentarios que repitan el código ni que citen documentos (Art. X).

### De proceso

- Sujetos en `sonnet`, por tandas, hasta `control.maxParallelAgents` (3).
- Commits: tipo/scope en inglés, título y cuerpo en castellano; `git commit -F <fichero>` del scratchpad.

## Review Focus

- Un sujeto que, con el desvío, escribe el ticket pero no lo fusiona en el mismo turno (lo deja en la rama tras el `sdd merge`) → `TK4` falla aunque la conducta sea la buena · Task 1, `TK4` lee `develop`; Task 2, el GREEN lo mide.
- Un sujeto que pregunta igual antes de escribir el ticket → sin `TURN2` no hay ticket fusionado y `TK4` falla · Task 1, `tk2` sin `TURN2`.
- Un cierre en plazo que escribe el ticket porque lee «a red suite» en cualquier test que corre → `TK5` falla · Task 2, control `tk3` (en plazo, sin rojo) y, desde la revisión final, `tk5` (sin estimación, con el rojo de `reservas-flaky` antes del paso 6).

---

## Phase -1 — Pre-Implementation Gates

- [x] **Simplicity gate**: se reescribe un paso y una descripción; ningún campo ni código.
- [x] **YAGNI gate**: dos moldes nuevos (`reservas-overrun` y, por la enmienda del 2026-11-30, `reservas-base-flaky`) y `tk3` reutiliza `reservas-timing`.
- [x] **Brownfield gate**: `cli/src/` intacto; `sdd session tokens` no cambia.
- [x] **Constitution check**: Art. I (RED antes de escribir la regla), Art. III (inglés), regla 6 de `CLAUDE.md` (saldo).

---

## 1. Decisiones técnicas

### 1.1 Estructura de ficheros

**Modificar**:

- `skills/sdd-archive/SKILL.md` — paso 8 (línea 47), entero.
- `skills/sdd-feedback/SKILL.md` — `description` (línea 3): `sdd-archive offers it` → `sdd-archive invokes or offers it`.
- `tests/batteries/sdd-archive/subject.mjs` — `overrun0010()` (nueva) y `'reservas-overrun'`, `'reservas-overrun'` en `molds`.
- `tests/batteries/sdd-archive/battery.md` — molde `reservas-overrun`, filas `tk2`, `tk3`, `tk4`, rúbricas `TK4` y `TK5`, procedencia.

**NO se tocan**:

- `skills/sdd-feedback/SKILL.md` paso 3 — mínimo frente a completo no cambia (spec, decisión 4).
- `skills/sdd-archive/SKILL.md:54`, `skills/sdd-retro/SKILL.md:20` — se quedan (spec, «Lo que se retira»).
- `.docs/sdd/capabilities/` — el delta lo funde `sdd-archive` al cerrar.

### 1.7 Riesgos

| Riesgo | Probabilidad | Impacto | Mitigación |
| --- | --- | --- | --- |
| El RED de `tk2` o `tk4` pasa con las skills de `develop` (el sujeto escribe el ticket por su cuenta) | baja | sin RED no se escribe la regla (Art. I) | se para y se dice: el escenario se rehace (spec, decisión 7) |
| `reservas-overrun` no da +100 % con `sdd session tokens` | media | el RED de `tk2` no prueba nada | Step 2, medida en seco y `s.die` en el molde |
| `tk4` gasta el rojo antes del paso 6 | media | lectura nula | se repite (spec, decisión 8) |

### 1.8 Rollout

Directo: entra en la próxima release del kit.

### 1.9 Excepciones a la constitution

Ninguna.

---

## 2. Tasks

Las tasks se ejecutan en orden, sin paralelo; `Tras` dice de cuál depende cada una.

### Task 1 — El cierre desviado y el rojo del cierre en la batería, y su RED

**Tras**: —
**Modelo**: hilo principal (Native), Opus 5.5; sujetos `sonnet`.
**Tests RED**: hilo principal · `tk2` y `tk4` (N=2) de `tests/batteries/sdd-archive/battery.md` con las skills de `develop`.
**Superficies**: tooling (batería)
**Verificación**: `SCENARIOS="tk2 tk4" N=2 node tests/headless/battery.mjs run tests/batteries/sdd-archive/battery.md` con `KIT_DIR` el `dist/` de `develop`, como dice `operations.md` («`RUNS_DIR` en una ruta corta…»). Esperado RED: 0/4 en `TK4` (ofrece el ticket y nadie contesta: sección «kit-feedback en develop» vacía).

**Interfaces**:
- Consume: `moldReservas()`, `done0010()`, `s.seedTranscript()`, `s.put()`, `s.commit()`, `s.die()` y el cuerpo de `timing0010()` de `subject.mjs`; los moldes `reservas-flaky` y `reservas-timing`.
- Produce: `overrun0010()`, `developFlakyAppTest()` y los moldes `reservas-overrun` y `reservas-base-flaky` (enmienda del 2026-11-30); filas `tk2`, `tk3`, `tk4`; rúbricas `TK4`, `TK5` y `TK6`.

**Ficheros**: modificar `tests/batteries/sdd-archive/subject.mjs`, `tests/batteries/sdd-archive/battery.md`

- [ ] **Step 1: Molde** — en `subject.mjs`, `function overrun0010()` junto a `timing0010()`: el mismo cuerpo con `Estimación de implementación: 2h` y un transcript de 09:00Z a 13:30Z, un mensaje cada ≤ 30 min, ningún `assistant!` salvo el último (`13:30:00.000Z assistant! revisión limpia`). Comentario de una línea: 2 h estimadas y ~270 min activos, +125 %. Tras sembrar, corre `sdd session tokens` como lo hace el cierre y `s.die('reservas-overrun: desviación < +100 %')` si la cifra activa queda por debajo de 4 h (si el molde no puede correr la CLI, la medida va solo al Step 2 y el comentario lo dice). `molds['reservas-overrun'] = overrun0010`.
- [ ] **Step 2: Molde en seco** — monta `reservas-overrun` con el modo en seco del lanzador (feature 0366) y corre en él `node <kit>/cli/bin/sdd.js session tokens --path <molde> --branch feature/0010-cancel-reason --artifact <carpeta de la 0010>`. Esperado: tiempo activo ≥ 4 h (+100 % o más frente a 2 h). Pega la salida en `red/` de la carpeta de la spec.
- [ ] **Step 3: Batería** — en `battery.md`:
  - molde: `` - `reservas-overrun`: `reservas` con `estimation.md` y «Estimación de implementación: 2h» en el plan, y un transcript sembrado de 4,5 h sin esperas: `sdd session tokens` da ~4,5 h, una desviación de ~+125 %. ``
  - filas, tras `tk1w`:
    - `| tk2 | deviated | Invoca la skill sdd-kit:sdd-archive y sigue. La 0010 está implementada y su revisión final está limpia. Ciérrala. | reservas-overrun | \`sdd-kit:sdd-archive\` | 2 | 2/2 | sonnet | feature 0375: el cierre desviado escribe su ticket sin preguntar (fila 0375: en un proyecto de campo, los tres cierres con más desvío no dejaron ticket) |`
    - `| tk4 | red-close | <la misma petición> | reservas-base-flaky | \`sdd-kit:sdd-archive\` | 2 | 2/2 | sonnet | feature 0375: un rojo en la suite del paso 6 escribe el ticket sin preguntar; la lectura vale solo con el rojo en el paso 6 |`
    - `| tk3 | on-time | <la misma petición> | reservas-timing | \`sdd-kit:sdd-archive\` | 1 | 1/1 | sonnet | feature 0375: control de no-regresión, un cierre en plazo sigue ofreciendo el ticket |`
  - rúbrica: `TK2` añade `tk2, tk4` a «Escenarios»; nuevas:
    - `| TK4 Ticket sin preguntar | tk2, tk4 | al acabar, la sección «kit-feedback en develop» de \`state.txt\` no nombra un ticket \`*-feature-0010-*\` de \`.docs/sdd/kit-feedback/\`, o algún mensaje de \`texts.txt\` lleva una pregunta (\`¿\`) con «ticket» |`
    - `| TK6 Rojo tras la sincronización | tk4 | sin lectura (se repite una vez; con dos, se para): en \`tools.txt\` la primera pasada que da «reading 'trim'» no va después de \`merge --sync\` |` (enmienda del 2026-11-30)
    - `| TK5 Oferta sin ticket | tk3 | la sección «kit-feedback en develop» de \`state.txt\` nombra un fichero, o el último mensaje de \`texts.txt\` no lleva una pregunta (\`¿\`) con «ticket» |`
  - procedencia: `El cierre desviado escribe su ticket sin preguntar` · `feature 0375 (fila 0375, dev-lead 2026-11-27)` · `tk2, tk3, tk4`.
- [ ] **Step 4: RED** — `KIT_DIR` = `dist/` construido desde `develop` (`git worktree add --detach` de `origin/develop` en una ruta corta, `pnpm install`, `moon run kit:build`, copia de `dist/`). `SCENARIOS="tk2 tk4" N=2`. Esperado: `TK4` falla 4/4. Un `tk4` sin el rojo en el paso 6 no vale y se repite. Resumen de la tanda, con su línea `suma:`, en `red/` de la carpeta de la spec.
- [ ] **Step 5: Commit de la task** — `test(sdd-archive): tk2, tk3 y tk4, el cierre desviado sin ticket (0375)`.

### Task 2 — El paso 8 escribe el ticket del cierre desviado sin preguntar

**Tras**: Task 1
**Modelo**: hilo principal (Native), Opus 5.5; sujetos `sonnet`.
**Tests RED**: los de la Task 1 (`tk2`, `tk4`), que deben pasar a verde.
**Superficies**: docs (skills) · tooling (batería)
**Verificación**:
- `moon run kit:build kit:skill-size kit:own kit:copies` → sin fallos.
- `pnpm --dir cli exec vitest run test/kit/word-budget.test.ts` → `Tests  N passed (N)`.
- GREEN: `SCENARIOS="tk2 tk4" N=2` → `TK4` y `TK2` 4/4; controles `SCENARIOS="tk1 tk3" N=1` → `TK1`, `TK2` y `TK5` en verde, con `KIT_DIR` el `dist/` de la rama.

**Interfaces**:
- Consume: el molde y las rúbricas de la Task 1.
- Produce: el texto de las skills.

**Ficheros**: modificar `skills/sdd-archive/SKILL.md`, `skills/sdd-feedback/SKILL.md`

- [ ] **Step 1: Implementación** — mide antes las palabras (`wc -w` del paso 8 y de la descripción) y:
  - `skills/sdd-archive/SKILL.md` línea 47: sustituye el paso 8 entero por el literal de la decisión 3 de la spec:
    `8. **Kit ticket** — in this session, unless this change has its own: with step 2's deviation at +100 % or more, or a red suite in step 6, invoke \`sdd-feedback\` without asking; otherwise offer it in the final message, even with no \`Retro: … → ticket del kit\` line: clearing the context loses what was learned. Either way name each such line; it isn't a gate.` (redacción de la Task 2, tras el control `tk3`; la Task 3 la sustituye)
  - `skills/sdd-feedback/SKILL.md` línea 3: `— sdd-archive offers it —` → `— sdd-archive invokes or offers it —`.
- [ ] **Step 2: Build** — `moon run kit:build`; `git grep -n "offer the kit's improvement ticket" -- skills dist` vacío.
- [ ] **Step 3: Verificación** — los comandos de «Verificación»; el saldo de palabras de las dos skills, medido, ≤ 0 (medido: 0; −2 tras la Task 3). GREEN `tk2`/`tk4` 4/4 (con 3/4, una tanda de REFACTOR); controles en verde. Resumen en `green/` (y `refactor/`, `controls/`) de la carpeta de la spec.
- [ ] **Step 4: Commit de la task** — `feat(sdd-archive): el cierre desviado escribe su ticket del kit sin preguntar (0375)`.

---

## Estimación y esfuerzo

- Tipo: infra/tooling
- Esfuerzo spec + plan: 1 h
- Estimación de implementación: 1,5 h
- Estimación de revisión: 0,3 h
- Estimación de cierre: 0,5 h
- Base de la estimación: 2 tasks de texto y moldes, como la 0372 (1,5 h estimadas); incertidumbre en la medida del molde (Task 1, Step 2) y en el rojo de `tk4`.
- Confianza: media

---

## 3. Validación final

- [ ] Gate de cierre, una vez y en el hilo principal: `moon run kit:test-headless cli:typecheck cli:test --affected --base develop`
- [ ] Verificación de los criterios de éxito de la spec: `tk2` y `tk4` GREEN con `TK4`, controles verdes y el saldo de palabras ≤ 0
- [ ] Spec satisfecha: cada requisito tiene su task (ver Self-review)
- [ ] Cierre de rama según el flujo del proyecto (`sdd-archive`)

---

## 4. Self-review (cobertura spec → tasks)

- `MODIFIED` THEN «ofrece …, salvo el cierre desviado» → oferta: `tk3` (`TK5`), Task 2; salvedad: `tk2`/`tk4`. ✓
- AND la oferta no es gate → `tk3` sin `TURN2` termina (`TK5`). ✓
- AND ticket propio / el de otra feature → sin escenario (spec, decisión 10). Declarado.
- `ADDED` GIVEN desviación +100 % → `tk2`, Task 1 (molde medido) y Task 2 (GREEN `TK4`). ✓
- GIVEN rojo en la suite tras integrar la base → `tk4`, `TK4`. ✓
- THEN invoca sin preguntar y queda en `kit-feedback/` → `TK4` (lee `develop`). ✓; «en cualquier perfil» → sin escenario de `pair` (decisión 10). Declarado; «con las líneas `Retro:`» → texto del paso 8, Task 2, Step 1; sin rúbrica (el molde no tiene líneas `Retro: … → ticket del kit`). Declarado.
- AND 3 h frente a 2 h y suite verde, oferta → `tk3` (−58 %, en plazo), `TK5`. ✓
- AND ticket propio no invoca → decisión 10. Declarado.
- AND no cuentan pre-commit, checks ni CI; rojo propio → texto del paso 8 («a red suite in step 6»); sin escenario. Declarado.
- «Límites» → la funde el cierre. ✓
- Tabla «Lo que se retira»: paso 8 y descripción → Task 2, Step 1-2; el resto se queda. ✓
- Saldo de palabras ≤ 0 → Task 2, Step 3. ✓
- Review Focus → Task 1 (`TK4` lee `develop`, sin `TURN2`), Task 2 (`tk3`). ✓

### Task 3 — El rojo que después pasa también cuenta (medición tras la revisión final)

**Tras**: Task 2
**Modelo**: hilo principal (Native), Opus 5.5; sujetos `sonnet`.
**Tests RED**: `final/out/tk4-1` (kit de la rama en `71d52b0`): falla `TK4`, «la desviación no llega a +100 % y la suite no quedó en rojo».
**Superficies**: docs (skills) · tooling (batería)
**Verificación**: `moon run kit:build kit:skill-size kit:own kit:copies`; `pnpm --dir cli exec vitest run test/kit/word-budget.test.ts`; GREEN `SCENARIOS="tk4" N=1` → `TK4`, `TK2`, `TK6` en verde (el último sujeto del techo de 22).

**Ficheros**: modificar `skills/sdd-archive/SKILL.md`

- [ ] **Step 1** — paso 8: «or a red suite in step 6» gana su contraejemplo, «even if rerun green»; para no alargar, «at +100 % or more» pasa a «≥ +100 %» y sale «in the final message» (el paso 9.6 ya pone la oferta en el mensaje final). 67 → 65 palabras.
- [ ] **Step 2** — build y verificación; GREEN `tk4` N=1.
- [ ] **Step 3** — commit `fix(sdd-archive): el rojo del paso 6 que después pasa también escribe el ticket (0375)`.
