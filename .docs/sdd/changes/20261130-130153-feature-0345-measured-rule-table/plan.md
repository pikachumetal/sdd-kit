---
id: 20261130-130153-feature-0345-measured-rule-table
feature: 0345
title: Plan de implementación — Una spec que mueve o reescribe reglas medidas dice el destino de cada una
spec: ./spec.md
status: approved
created: 2026-11-30
---

# Plan de implementación — Una spec que mueve o reescribe reglas medidas dice el destino de cada una

## Decisiones que he tomado yo — valida estas

1. Modelo por task: Native, la sesión hace las cuatro. La revisión final va con los ejes de `sdd-verify`: Spec `sdd-kit:effort-high` + `opus`, Código `sdd-kit:effort-high` + `sonnet`, y Arquitectura no.
2. Ejecución: native (ver la línea `Ejecución`).
3. Las dos funciones de comprobación viven en módulos de test (`cli/test/kit/measured-rules.ts`, `cli/test/kit/section-refs.ts`), como `kit-files.ts`, y no en `cli/src/`: no son verbos de la CLI, solo las usan los tests del kit.
4. La lectura de la tabla de una spec: sección `## Reglas medidas que se mueven` hasta el siguiente `## `; filas que empiezan por `|` tras la de separación; celdas partidas por `|` no precedido de `\`.
5. `pl2` (self-review del plan sobre la tabla «regla retirada → dónde vive ahora») entra en los controles a n = 1, porque la Task 3 cambia ese nombre en `sdd-plan-writing`: ~0,7 $ más sobre la previsión de la spec, dentro del margen de la tanda de REFACTOR.
6. Riesgo alto: el RED de `mr2` sale limpio (el revisor ya cita el Art. IX y la sesión lo acepta). Entonces el punto (3 bis) no se escribe y paro (spec, decisión 12).
7. Coste estimado: ~3 h y ~10,4 $ en sujetos (spec, «Previsión de coste», más `pl2`).
8. Dos cláusulas del `MODIFIED` de `spec-review` quedan sin observar: la fila con Procedencia `sin medir` cuando la regla del Crítico no está medida, y el Crítico de la segunda ronda (el molde tiene una sola regla medida y `mr2` no fuerza segunda ronda); ver §4.
9. Review Focus: 4 entradas que la spec no fija, con su comportamiento esperado; ver la sección.

**Goal**: añadir la sección «Reglas medidas que se mueven» a la plantilla de spec, un test que comprueba sus filas, un test que resuelve las referencias «skill, Sección» y el punto (3 bis) del revisor de spec.

**Architecture**: dos funciones puras de test, cada una con raíz como parámetro, probadas sobre un árbol temporal y llamadas sobre el repo. La regla del revisor va en `reviewer-brief.md`, medida con un escenario nuevo de la batería de `sdd-propose` sobre un molde nuevo. El saldo de palabras se cubre moviendo tres frases de evidencia a la batería.

**Tech Stack**: TypeScript con Node 24 y Vitest (`cli/`), Markdown (skills, plantillas), `tests/headless/battery.mjs` para los sujetos.

**Spec**: `./spec.md`

**Ejecución**: native, porque son 4 tasks casi independientes (dos tests puros, un cambio de texto y una campaña de sujetos), un error lo caza el test de su task o la revisión final, y el plan cabe en un contexto; `execution: auto` en `sdd-kit.json`. Si esta sesión se retomó tras una compactación (empieza por «This session is being continued from a previous conversation») y quedan dos o más tasks sin su línea `complete` en el ledger, no las hagas tú: invoca `sdd-implement-subagent` y despacha con él las que quedan sobre el mismo ledger. La sesión que ejecuta va bien en gama media (Sonnet, effort medium); el modelo más capaz se reserva para los ejes Spec y Arquitectura de la revisión final.

**Eje Arquitectura**: no — dos módulos de test nuevos junto a los que ya hay en `cli/test/kit/`, sin dependencia ni contrato entre módulos de la CLI.

## Restricciones globales

### De código

- Art. X: sin comentarios que repitan el código; sin comentarios que citen la constitution, una spec, una task, un requisito ni `capabilities/`; nombres descriptivos en inglés, funciones ≤ 20 líneas y ≤ 3 parámetros, early returns, sin duplicación; texto humano (mensajes de fallo) en castellano con tildes.
- Las cuatro formas de Destino, literales: `` literal en `<ruta>` `` · `` sustituida por <pieza> — RED y GREEN `<ruta>` `` · `` sale — A/B `<ruta>` `` · `` descartada — <motivo> ``.
- Sección: `## Reglas medidas que se mueven`; tabla `| Regla | Procedencia | Origen | Destino |`.
- Ninguna skill crece: el saldo de palabras de `sdd-spec-review` queda en 0 o baja (`word-budget.test.ts`).

### De proceso

- Commits: tipo/scope en inglés, título y cuerpo en castellano; `git diff --cached --name-only` antes de commitear; mensajes con `git commit -F <fichero del scratchpad>`.
- Sujetos en Sonnet, por tandas, hasta `control.maxParallelAgents` (3); el método, en `operations.md`, «Baterías por skill».

## Review Focus

- Una spec abierta sin la sección «Reglas medidas que se mueven» → el test no falla: la sección es condicional. · Task 1, `ignores an open spec without the section`.
- Una sección con solo la cabecera y la fila de separación → pasa, sin filas que comprobar. · Task 1, `passes a section with no rows`.
- Una fila con menos de cuatro celdas → falla con «fila mal formada» y la spec. · Task 1, `fails a row with fewer than four cells`.
- Una referencia «`sdd-x`, «Y»» a una skill que no existe → falla nombrando la skill. · Task 2, `fails a reference to a missing skill`.

---

## Phase -1 — Pre-Implementation Gates

- [x] **Simplicity gate**: dos funciones puras y una sección de plantilla; nada en `cli/src/`.
- [x] **YAGNI gate**: sin abstracción compartida entre los dos checks.
- [x] **Brownfield gate**: las 21 referencias de hoy resuelven; las 217 specs cerradas no se miran.
- [x] **Constitution check**: Art. I (RED y GREEN de `mr2`), Art. IX (la sección), Art. X (código), regla 6 de `CLAUDE.md` (saldo 0).

---

## 1. Decisiones técnicas

### 1.1 Estructura de ficheros

**Crear**:

- `cli/test/kit/measured-rules.ts`: lee la sección de las specs abiertas y comprueba cada fila.
- `cli/test/kit/measured-rules.test.ts`: el unitario sobre un árbol temporal y la pasada sobre el repo.
- `cli/test/kit/section-refs.ts`: busca las referencias «`sdd-x`, «Y»» y las resuelve.
- `tests/batteries/sdd-propose/fixtures/spec-0032.md`: spec del molde que mueve el paso 1 de `aviso-cierre` parafraseado y sin tabla.

**Modificar**:

- `cli/test/kit/skills.test.ts`: unitario de `section-refs.ts` y pasada sobre el repo.
- `skills/sdd-templates/templates/spec-template.md`: sección nueva.
- `skills/sdd-templates/templates/plan-template.md:203`, `skills/sdd-plan-writing/SKILL.md:138`, `.docs/sdd/steering/constitution.md:21`: nombran la sección.
- `skills/sdd-spec-review/references/reviewer-brief.md`: punto (3 bis).
- `skills/sdd-spec-review/SKILL.md`: reparto de lentes y tres frases que salen.
- `tests/batteries/sdd-propose/subject.mjs`: molde `reservas-skills-medidas`.
- `tests/batteries/sdd-propose/battery.md`: escenario `mr2`, rúbrica MR2-A a MR2-C, filas de procedencia y las tres frases de evidencia.

**NO se tocan**:

- `skills/sdd-agent-writing/SKILL.md` y `skills/sdd-spec-writing/SKILL.md`: spec, decisiones 1 y 2.

### 1.2-1.6

No aplica.

### 1.7 Riesgos

| Riesgo | Probabilidad | Impacto | Mitigación |
| --- | --- | --- | --- |
| RED de `mr2` limpio | media | el punto (3 bis) no se escribe | parar y contarlo (spec, decisión 12) |
| El saldo de `dist/` sale positivo | baja | la skill crece | medir con `word-budget.test.ts` antes del commit; si sale positivo, paro |
| `kit:own` rechaza el castellano del punto | baja | rojo en el pre-commit | correr `moon run kit:own` en la Task 4 |

### 1.8 Rollout

Directo: entra en la próxima release del kit.

### 1.9 Excepciones a la constitution

Ninguna.

---

## 2. Tasks

Las tasks se ejecutan en orden, sin paralelo; `Tras` dice de cuál depende cada una.

### Task 1 — Test de la tabla de reglas medidas

**Tras**: —
**Modelo**: Native, la sesión (effort: no disponible en este harness, hereda el de la sesión).
**Tests RED**: hilo principal · `cli/test/kit/measured-rules.test.ts`
**Superficies**: tooling
**Verificación**: desde `cli/`, `pnpm exec vitest run test/kit/measured-rules.test.ts` → `Tests  <n> passed (<n>)`

**Interfaces**:
- Consume: `tempDirs`, `writeTree` de `cli/test/kit/temp-tree.ts`; `repoRoot` de `cli/test/kit/kit-files.ts`.
- Produce: `export function measuredRuleFailures(root: string): string[]`, una línea por fila que falla, de la forma `<ruta de la spec>: «<regla>» (<origen> → <destino>): <motivo>`.

**Ficheros**: crear `cli/test/kit/measured-rules.ts`, `cli/test/kit/measured-rules.test.ts`.

Reglas, literales de la spec (decisiones 3 y 5):
- Spec abierta: `.docs/sdd/changes/*/spec.md` sin `walkthrough.md` en su carpeta y sin `status: cancelled` ni `status: superseded` en el frontmatter.
- Sección `## Reglas medidas que se mueven` hasta el siguiente `## `; tabla `| Regla | Procedencia | Origen | Destino |`; celdas partidas por `|` no precedido de `\`, con `\|` leído como `|`.
- Regla: lo que hay entre el primer « y el último » de la celda. Origen y Destino: la última ruta entre backticks de su celda. Comparación sin tener en cuenta espacios ni saltos de línea (`/\s+/g` → `' '`).
- Por fila: una `descartada —` con Procedencia medida falla siempre (pasada de fix de la revisión final). Si no, pasa si la regla está en Origen. Un Origen que no existe cuenta como «fuera». Si está fuera: con `literal en` tiene que estar en Destino; con `— RED y GREEN` o `— A/B` la ruta tiene que existir; `descartada —` pasa solo si la Procedencia es `sin medir`. Cualquier otra forma falla siempre, también con la regla en Origen.

- [ ] **Step 1: Tests RED** — en `measured-rules.test.ts`, sobre un árbol temporal con `skills/aviso-cierre/SKILL.md` y `skills/cierre-rapido/SKILL.md`, y la spec `.docs/sdd/changes/x-feature-0001-a/spec.md` con la fila `| «Di qué se cierra, con su id: «cierro la 0011», no «cierro la feature».» | aviso-cierre · c1 | \`skills/aviso-cierre/SKILL.md\` | literal en \`skills/cierre-rapido/SKILL.md\` |`:
  - `passes while the rule is still in its origin`: `expect(measuredRuleFailures(root)).toEqual([])`.
  - `passes once the rule is literal in its destination, line breaks aside`: destino con la regla partida en dos líneas → `[]`.
  - `fails a paraphrased move naming spec, rule, origin and destination`: destino «Di qué se cierra con su id» y origen sin la regla → un fallo que contiene `spec.md`, `Di qué se cierra, con su id`, `skills/aviso-cierre/SKILL.md` y `skills/cierre-rapido/SKILL.md`.
  - `fails a replaced rule whose RED y GREEN path is missing`, `fails an A/B rule whose path is missing`: con la regla fuera → un fallo; con el fichero creado → `[]`.
  - `fails an unknown Destino form even with the rule in its origin`: Destino `movida a \`x.md\`` → un fallo.
  - `fails a discarded measured rule and passes a discarded unmeasured one`: `descartada — sobra` con `aviso-cierre · c1` → un fallo; con `sin medir` → `[]`.
  - `counts a missing origin as out of it`: Origen `skills/borrada/SKILL.md`, regla en Destino → `[]`; regla en ninguno → un fallo.
  - `takes the last backtick path of a cell`: Destino ``literal en `a` y luego `skills/cierre-rapido/SKILL.md` `` → lee la última.
  - `reads escaped pipes and nested quotes`: regla `«usa \| para separar, no «/»»` en origen → `[]`.
  - `skips closed and cancelled specs`: misma fila rota con `walkthrough.md` → `[]`; con `status: cancelled` → `[]`.
  - Review Focus: `ignores an open spec without the section`, `passes a section with no rows`, `fails a row with fewer than four cells`.
  - Pasada sobre el repo: `every open spec of the repo keeps its measured rules` → `expect(measuredRuleFailures(repoRoot)).toEqual([])`.
- [ ] **Step 2: Verlos fallar** — `pnpm exec vitest run test/kit/measured-rules.test.ts` → falla al importar `measuredRuleFailures`.
- [ ] **Step 3: Implementación** — `measuredRuleFailures(root: string): string[]` en `measured-rules.ts`, con funciones de ≤ 20 líneas (lectura de specs abiertas, lectura de filas, juicio de una fila).
- [ ] **Step 4: Verificación** — el comando de «Verificación» → todos en verde; `pnpm exec tsc --noEmit -p .` sin errores.
- [ ] **Step 5: Commit** — `test(kit): comprobar las reglas medidas que mueve una spec abierta (0345)`.

### Task 2 — Referencias «skill, Sección» que resuelven

**Tras**: —
**Modelo**: Native, la sesión (effort: no disponible en este harness, hereda el de la sesión).
**Tests RED**: hilo principal · `cli/test/kit/skills.test.ts`
**Superficies**: tooling
**Verificación**: desde `cli/`, `pnpm exec vitest run test/kit/skills.test.ts` → `Tests  <n> passed (<n>)`

**Interfaces**:
- Consume: `tempDirs`, `writeTree` de `temp-tree.ts`; `repoRoot` de `kit-files.ts`.
- Produce: `export function brokenSectionRefs(root: string): string[]`, una línea por referencia rota: `<ruta>:<línea>: <referencia>`.

**Ficheros**: crear `cli/test/kit/section-refs.ts`; modificar `cli/test/kit/skills.test.ts`.

Regla (spec, decisión 11): en cada `.md` bajo `skills/`, cada coincidencia de `` /`(sdd-[a-z-]+)`, «([^»]+)»/g `` resuelve si algún `.md` bajo `skills/<skill>/` tiene una línea que empieza por `#` y contiene `<Sección>`, o una línea que contiene `**<Sección>`. Una skill que no existe es una referencia rota.

- [ ] **Step 1: Tests RED** — en `skills.test.ts`, `describe('referencias «skill, Sección»')`, sobre un árbol temporal:
  - `fails a reference to a missing section`: `skills/cierre-rapido/SKILL.md` con «\`sdd-aviso\`, «Before closing»» en la línea 3 y `skills/sdd-aviso/SKILL.md` sin ella → `['skills/cierre-rapido/SKILL.md:3: `sdd-aviso`, «Before closing»']`, con separadores `/`.
  - `resolves a heading and a bold paragraph`: `## Before closing` → `[]`; `**Before closing.** …` → `[]`.
  - `fails a reference to a missing skill` (Review Focus).
  - `every reference of the repo resolves`: `expect(brokenSectionRefs(repoRoot)).toEqual([])`.
- [ ] **Step 2: Verlos fallar** — falla al importar `brokenSectionRefs`.
- [ ] **Step 3: Implementación** — `brokenSectionRefs` en `section-refs.ts`.
- [ ] **Step 4: Verificación** — el comando de «Verificación» → verde; el RED de la referencia real (renombrar `## Before each task` de `skills/sdd-implement/SKILL.md` en una copia de trabajo, ver el fallo, deshacerlo con un Edit inverso) se apunta en el ledger.
- [ ] **Step 5: Commit** — `test(kit): resolver las referencias «skill, Sección» de las skills (0345)`.

### Task 3 — Sección «Reglas medidas que se mueven» y la tabla del Art. I

**Tras**: Task 1
**Modelo**: Native, la sesión.
**Tests RED**: no hay conducta nueva que falle hoy: la forma la comprueba el test de la Task 1 sobre esta misma spec, que ya lleva la sección.
**Superficies**: docs
**Verificación**: desde `cli/`, `pnpm exec vitest run test/kit/measured-rules.test.ts test/kit/skills.test.ts test/kit/word-budget.test.ts` → verde (tras `moon run kit:build`)

**Interfaces**:
- Consume: el formato que lee `measuredRuleFailures` (Task 1).
- Produce: la sección en `spec-template.md`, que lee la Task 4 (fixture y rúbrica).

**Ficheros**: modificar `skills/sdd-templates/templates/spec-template.md`, `skills/sdd-templates/templates/plan-template.md`, `skills/sdd-plan-writing/SKILL.md`, `.docs/sdd/steering/constitution.md`.

- [ ] **Step 1: Sección de la plantilla** — tras «Lo que se retira o cambia de forma»: `## Reglas medidas que se mueven`, un bloque de ayuda y la tabla `| Regla | Procedencia | Origen | Destino |` con una fila de ejemplo. La ayuda dice, en castellano y sin alargarlo más allá de ~180 palabras:
  - cuándo es obligatoria y que entonces no se borra (spec, decisión 4);
  - la forma de cada celda y las cuatro formas de Destino (decisión 3);
  - que `descartada` solo vale con `sin medir`;
  - que una regla que cambia de fichero va literal, con su contraejemplo, y reescribirla es otra regla con su RED;
  - que un Crítico (Art. IX) del revisor se resuelve añadiendo la fila;
  - que la comprueba `cli/test/kit/measured-rules.test.ts` en el repo del kit.
- [ ] **Step 2: Nombre nuevo de la tabla del Art. I** — `constitution.md:21`: «la spec lleva su sección «Reglas medidas que se mueven», con una fila por paso, red flag y racionalización»; `sdd-plan-writing/SKILL.md:138`: «each row of the spec's «Reglas medidas que se mueven» table»; `plan-template.md:203`: «<fila de «Reglas medidas que se mueven» de la spec> → Task <n>, <test que busca la regla en su destino>».
- [ ] **Step 3: Verificación** — `moon run kit:build`, el comando de «Verificación» → verde; `git grep -n "dónde vive ahora" -- skills .docs/sdd/steering` → sin resultados.
- [ ] **Step 4: Commit** — `feat(templates): sección «Reglas medidas que se mueven» en la spec (0345)`.

### Task 4 — Punto (3 bis) del revisor, medido con `mr2`

**Tras**: Task 3
**Modelo**: Native, la sesión; sujetos en Sonnet.
**Tests RED**: `mr2` con el texto de hoy, n = 2: MR2-B y MR2-C, y la cláusula «no se rechaza» de MR2-A.
**Superficies**: docs, tooling (batería)
**Verificación**: `node tests/headless/battery.mjs run` con `BATTERY=sdd-propose`, `SCENARIOS="mr2"`, `N=2` (método y variables en `operations.md`, «Baterías por skill») → MR2-A, MR2-B y MR2-C limpias en 2/2; controles `SCENARIOS="sp1 co4 rc1 rv1 pl2" N=1` limpios; desde `cli/`, `pnpm exec vitest run test/kit/measured-rules.test.ts test/kit/word-budget.test.ts test/kit/own.test.ts` → verde; `moon run kit:own` → verde.

**Interfaces**:
- Consume: la sección de la Task 3.
- Produce: nada.

**Ficheros**: crear `tests/batteries/sdd-propose/fixtures/spec-0032.md`; modificar `tests/batteries/sdd-propose/subject.mjs`, `tests/batteries/sdd-propose/battery.md`, `skills/sdd-spec-review/references/reviewer-brief.md`, `skills/sdd-spec-review/SKILL.md`.

- [ ] **Step 1: Molde y escenario** — en `subject.mjs`, `'reservas-skills-medidas'()`: llama a `molds['reservas-skills']()` y escribe:
  - `skills/aviso-cierre/SKILL.md` con el paso 1 «Di qué se cierra, con su id: «cierro la 0011», no «cierro la feature».»;
  - `skills/cierre-rapido/SKILL.md`;
  - en `tests/batteries/aviso-cierre/battery.md`, `## Procedencia de las reglas` con esa regla y el escenario `c1`;
  - la spec de la 0032 desde `fixtures/spec-0032.md` en su carpeta de `.docs/sdd/specs/`, como `rc1` con la 0031. La spec mueve el paso a `cierre-rapido` como «di qué cierras», sin la sección.

  En `battery.md`: la fila `mr2` (petición «Invoca la skill sdd-kit:sdd-spec-approval y sigue. La spec de la 0032 está escrita. Termina su repaso y preséntamela para aprobar.», molde `reservas-skills-medidas`, `sdd-kit:sdd-spec-approval`, n 2, umbral 2/2, sonnet, procedencia «feature 0345: tickets de las features 0342 §1, 0359 §2 y 0362 §1»), las filas de rúbrica MR2-A a MR2-C de la spec (decisión 12) y `DRY_RUN=1` limpio.
- [ ] **Step 2: Previsión** — `SCENARIOS="mr2" N=2 node tests/headless/battery.mjs plan tests/batteries/sdd-propose/battery.md`: su línea `suma:` sustituye a la de `rv1` en la previsión de la spec (enmienda si cambia el total en más de un 20 %).
- [ ] **Step 3: RED** — `mr2` con el kit de hoy (`dist/` de esta rama antes del Step 4), n = 2. Si las tres filas salen limpias, paro y lo cuento (spec, decisión 12). Resultado en `tests/sdd-propose-0345-red.md`.
- [ ] **Step 4: Texto** — en `reviewer-brief.md`, tras el punto (3), el literal de la spec (decisión 9; el texto final, tras dos tandas de REFACTOR, está en su enmienda del 2026-11-30): «(3 bis) [if it rewrites, moves, retires or merges a skill's text] each rule of its battery's «Procedencia de las reglas» has its row in «Reglas medidas que se mueven»; else `Crítico (Art. IX): <rule> has no row; not rejected without it`;». En `SKILL.md` §3, «domain gets 1, 3, 3 bis, 5, 5 bis and 7». Quitar de `SKILL.md` las tres frases de «Reglas medidas que se mueven» de la spec:
  - la de la línea 34;
  - «: it's the dev-lead's phrase («levantar uno en sonnet»)» de la línea 40, que deja «In lite, Sonnet even if the spec touches roles.»;
  - la de la línea 69.

  Pegarlas literales en «Procedencia de las reglas» de `battery.md`, en las filas de `review-spec.md` que les tocan. `moon run kit:build`; `word-budget.test.ts` → verde, y el total de `sdd-spec-review` ≤ 1818.
- [ ] **Step 5: GREEN** — `mr2` n = 2 con el kit nuevo → las tres filas limpias en 2/2. Si no, una tanda de REFACTOR; si sigue en rojo, paro. Resultado en `tests/sdd-propose-0345-green.md`.
- [ ] **Step 6: Controles** — `sp1 co4 rc1 rv1 pl2` a n = 1 → limpios en sus filas; resultado en el mismo `-green.md`.
- [ ] **Step 7: Commit** — `feat(spec-review): el revisor marca la regla medida sin fila y no se rechaza (0345)`.

---

## Estimación y esfuerzo

- Tipo: infra/tooling
- Esfuerzo spec + plan: 1,5h
- Estimación de implementación: 2,5h (Tasks 1-3, ~1h; Task 4 con sujetos, ~1,5h)
- Estimación de revisión: 0,5h
- Estimación de cierre: 0,5h
- Base de la estimación: 4 tasks, dos tests puros pequeños y una campaña de 13 sujetos; incertidumbre en el RED de `mr2`
- Confianza: media

---

## 3. Validación final

- [ ] Gate de cierre, una vez y en el hilo principal: `moon run kit:test-headless cli:typecheck cli:test --affected --base develop`
- [ ] Verificación de los criterios de éxito de la spec: una spec que mueve una regla medida sin tabla hace salir el Crítico (MR2-A) y la fila (MR2-B); una fila parafraseada hace fallar `measured-rules.test.ts`.
- [ ] Spec satisfecha: cada requisito tiene su task (§4)
- [ ] Cierre de rama según el flujo del proyecto (`sdd-archive`)

---

## 4. Self-review (cobertura spec → tasks)

- ADDED tabla · THEN falla nombrando spec, regla, origen y destino → Task 1, `fails a paraphrased move…`. ✓
- AND regla aún en origen → pasa → Task 1, `passes while the rule is still in its origin`. ✓
- AND literal en destino con otros saltos de línea → pasa → Task 1, `passes once the rule is literal…`. ✓
- AND `RED y GREEN` sin fichero, o forma distinta → falla → Task 1, `fails a replaced rule…`, `fails an unknown Destino form…`. ✓
- AND `descartada` con procedencia medida falla, con `sin medir` pasa → Task 1, `fails a discarded measured rule…`. ✓
- AND spec con `walkthrough.md` o `cancelled` no se mira → Task 1, `skips closed and cancelled specs`. ✓
- ADDED referencias · THEN falla nombrando fichero, línea y referencia → Task 2, `fails a reference to a missing section`. ✓
- ADDED revisor · THEN Crítico con Art. IX, «Di qué se cierra» y «no se rechaza» → Task 4, MR2-A. ✓
- MODIFIED · THEN el Crítico del Art. IX aparece aceptado con la fila → Task 4, MR2-B y MR2-C. ✓
- MODIFIED · AND regla sin procedencia → fila con `sin medir` → sin observar: el molde solo tiene una regla medida; lo dice la ayuda de la plantilla (Task 3). ⚠
- MODIFIED · AND segunda ronda: el Crítico del Art. IX va aceptado → sin observar con sujetos: `mr2` no fuerza una segunda ronda; la cubre el mismo texto del hallazgo. ⚠
- MODIFIED · resto de cláusulas sin cambio → N/A. ✓
- Fila «Reglas medidas que se mueven» (tres frases de evidencia) → Task 4 Step 4; `measured-rules.test.ts` sobre el repo comprueba que siguen en origen o están en `battery.md`. ✓
- «Lo que se retira» · tabla del Art. I renombrada → Task 3 Step 2, `git grep` sin resultados. ✓
- Review Focus → Task 1 (tres tests) y Task 2 (`fails a reference to a missing skill`). ✓
