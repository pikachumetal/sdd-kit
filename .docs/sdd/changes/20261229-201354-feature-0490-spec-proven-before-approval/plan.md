---
id: 20261229-201354-feature-0490-spec-proven-before-approval
feature: 0490
title: Plan de implementación — Una spec no llega a la aprobación con algo nuevo sin ejecutar
spec: ./spec.md
status: approved
created: 2026-12-29
---

# Plan de implementación — Una spec no llega a la aprobación con algo nuevo sin ejecutar

## Decisiones que he tomado yo — valida estas

1. **Modelo y effort por task**: las tres, el hilo principal (Native). La revisión final va con sus ejes: Spec y Arquitectura en `opus` con `sdd-kit:effort-high`, Código en `sonnet` con `sdd-kit:effort-high`.
2. **Ejecución**: native. Son tres tasks encadenadas: el texto de la skill nombra lo que imprime el verbo, y los sujetos miden los dos.
3. **El verbo se parte en dos ficheros**: `elements.ts` saca de una spec lo que hay que probar, y `proven.ts` lee la tabla, consulta git y da el veredicto. Juntos pasarían de 250 líneas y son dos cosas distintas.
4. **La búsqueda en la base va elemento a elemento**, con un `git grep` cada uno. La spec medida con más elementos tiene 41; no hace falta agruparlos.
5. **Una enmienda se compara con `HEAD`**, que es donde está lo aprobado mientras la corrección sigue sin commitear.
6. **Coste estimado**: 3 h y 18,51 $ de sujetos si hacen falta todas las tandas, con tope de 19 $. Primero va un sujeto solo y se rehace la cuenta.
7. **Cláusulas sin sujeto**: la frase de las enmiendas, y los AND de `feature-flow` y `spike` que §4 marca con ⚠. Se ven en uso.
8. **Review Focus**: 5 entradas que la spec no fija, con su comportamiento esperado; ver la sección.

**Goal**: `sdd spec proven` nombra lo nuevo de una spec que no lleva su salida, y el flujo del kit la ejecuta antes de pedir la aprobación.

**Architecture**: un verbo más del grupo `spec`, con la forma de `retired.ts`: funciones puras que leen las líneas de la spec y una capa fina que consulta git. Reutiliza `splitCells` y `sectionLines` de `retired.ts`, `baseRef` de `words.ts` y `git` y `firstLine` de `git.ts`.

**Tech Stack**: TypeScript que ejecuta Node 22.18 sin build ni dependencias, Vitest y git.

**Spec**: `./spec.md`

**Ejecución**: native, porque son 3 tasks encadenadas por los textos del verbo, un error lo caza el test de su task y el plan cabe en un contexto. La sesión que ejecuta va bien en gama media (Sonnet, effort medium); el modelo más capaz se reserva para los ejes Spec y Arquitectura de la revisión final.

**Eje Arquitectura**: sí — contrato nuevo entre `spec-template.md` (la tabla) y `cli/src/spec/proven.ts` (quien la lee)

## Restricciones globales

### De código

- La CLI corre con Node 22.18.0 o posterior, sin `dependencies` y sin build.
- `sdd spec proven` no ejecuta ninguna orden de la spec y no escribe ningún fichero.
- Los textos de los avisos son los de «Avisos» del delta de `cli`, literales.
- **Sin comentarios que repitan el código.** Un comentario existe solo si sin él la línea no se entiende, y antes se intenta que el nombre o una extracción lo hagan innecesario. Lo que se conserva es el *porqué* no deducible.
- **Sin comentarios que citen documentos**: ni la constitution, ni una spec, una task, un requisito o `capabilities/`.
- Clean Code: nombres descriptivos en inglés, funciones ≤ 20 líneas y ≤ 3 parámetros, early returns, sin duplicación. Texto humano en castellano con tildes.

### De proceso

- Sujetos en Sonnet, por tandas de 3 como mucho; tope de 19 $ en total.
- Tope de palabras: el saldo de `sdd-spec-approval`, `sdd-templates`, `sdd-implement` y `sdd-propose` juntas es 0 o menos.
- `dist/` se reconstruye con `moon run kit:build`; no se edita a mano.
- Commits con tipo y scope en inglés y texto en castellano, y `Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>`.

## Review Focus

- Una spec con finales de línea CRLF → el mismo resultado que con LF · Task 1, `reads a CRLF spec like an LF one`
- Un proyecto que es una subcarpeta del repo → busca en todo el repo y excluye los registros de cualquier `.docs/sdd/` · Task 1, `searches the whole repo from a nested project`
- Una expresión que empieza por `-` → se busca como texto, no como opción de git · Task 1, `searches a literal that starts with a dash`
- Una cabecera de la tabla con espacios de más → se reconoce · Task 1, `accepts a header with extra spaces`
- Una spec fuera de un repo git → «git dijo: …» y código 1, sin traza de error · Task 1, `reports git failures`

---

## Phase -1 — Pre-Implementation Gates

- [x] **Simplicity gate**: dos ficheros y un verbo; sin opciones más allá de `--base` y `--project-root`, que ya tiene `spec words`.
- [x] **YAGNI gate**: no se abstrae nada; lo compartido ya existe.
- [x] **Brownfield gate**: sigue la forma de `retired.ts`; no cambia los otros verbos.
- [x] **Constitution check**: Art. I (excepción declarada en la spec), III, V, IX y X.

---

## 1. Decisiones técnicas

### 1.1 Estructura de ficheros

**Crear**:

- `cli/src/spec/elements.ts` — qué hay que probar en una spec: `ADDED`, objetivos, órdenes y expresiones, con su línea.
- `cli/src/spec/proven.ts` — la tabla, la base, la enmienda y el veredicto.
- `cli/test/spec/elements.test.ts`, `cli/test/spec/proven.test.ts` — sus tests.
- `tests/batteries/sdd-propose/fixtures/spec-0035-hall-permission.md` y `spec-0036-search-time.md` — las specs de `pv1` y `pv2`.
- `tests/coherence-pass-0490-green.md` — la evidencia de los sujetos.

**Modificar**:

- `cli/src/spec/verbs.ts`, `cli/src/cli/verbs.ts`, `cli/test/cli.test.ts` — el verbo.
- `skills/sdd-spec-approval/SKILL.md`, `skills/sdd-templates/SKILL.md`, `skills/sdd-templates/templates/spec-template.md`, `includes/deviation.md` — el texto; `dist/` reconstruido.
- `tests/batteries/sdd-propose/battery.md`, `tests/batteries/sdd-propose/subject.mjs` — los dos escenarios.

**NO se tocan**:

- `cli/src/spec/size.ts` — la tabla cuenta en el tamaño de la spec (decisión 2 de la spec).
- `skills/sdd-roadmap/`, `launch-prompt-template.md` — fuera de alcance.
- Las ayudas «Decisiones tomadas con el dev-lead», «Términos y ADR» y «Aprobaciones» de `spec-template.md` — tienen regla medida.

### 1.6 Dependencias

Ninguna nueva.

### 1.7 Riesgos

| Riesgo | Probabilidad | Impacto | Mitigación |
| --- | --- | --- | --- |
| Los agentes rellenan la tabla con casos que no pueden fallar | media | alto | `pv1` y `pv2` miran la llamada que ejecutó el caso |
| Falsos avisos en specs buenas | media | medio | smoke con las nueve specs de `validation.txt` |
| El coste de los sujetos pasa del tope | baja | medio | un sujeto primero, y se rehace la previsión |

### 1.8 Rollout

Directo, con la próxima versión del kit. Una spec ya aprobada sin tabla no falla: su enmienda solo pide lo que cambia.

### 1.9 Excepciones a la constitution

Art. I: los cinco fallos reales hacen de RED y la frase de `includes/deviation.md` va sin sujetos · lo aprobó Àngel Delgado con la spec, 2026-12-29 · remediación: el uso en los proyectos, por los tickets de `sdd-feedback`.

---

## 2. Tasks

### Task 1 — El verbo `sdd spec proven`

**Tras**: —
**Modelo**: hilo principal (Native)
**Tests RED**: hilo principal · `cli/test/spec/elements.test.ts`, `cli/test/spec/proven.test.ts`, `cli/test/cli.test.ts`; TDD del propio hilo
**Superficies**: tooling
**Verificación**: desde `cli/`, `pnpm exec vitest run test/spec/elements.test.ts test/spec/proven.test.ts test/cli.test.ts` → `Test Files  3 passed (3)`; `moon run cli:typecheck` → sale con 0

**Interfaces**:
- Consume: `splitCells(line)`, `sectionLines(lines, isHeading)` de `retired.ts`; `baseRef(explicit, projectRoot): Promise<string | null>` de `words.ts`; `git(cwd, args)`, `firstLine(text)` de `git.ts`.
- Produce: el verbo `sdd spec proven --artifact <spec.md> [--project-root <raíz>] [--base <ref>]` y sus textos.

**Ficheros**: crear `cli/src/spec/elements.ts`, `cli/src/spec/proven.ts` y sus tests; modificar `cli/src/spec/verbs.ts`, `cli/src/cli/verbs.ts`, `cli/test/cli.test.ts`

- [ ] **Step 1: Tests de los elementos** — `elements.test.ts`, sobre `specElements(lines: string[]): SpecElement[]`, con `interface SpecElement { kind: 'added' | 'objective' | 'literal'; text: string; line: number; block: string }` (`block`: el requisito entero en un `ADDED`, la línea en un objetivo, el texto en un literal):
  - `finds the ADDED and the new regex with their lines`: el GIVEN del delta, líneas 30 y 12.
  - `reads commands and regexes only`: son elementos `git grep -n`, `CI=1 node a.js`, `git.exe status`, `^node .*x`, `[a-z]+`, `(?:a)`, `\bfin`; no lo son `git`, `sdd-kit`, `D:\sdd\x`, `git dijo: «x»`, `src/app.js`.
  - `reads one or two backticks and skips fenced blocks and frontmatter`.
  - `skips the sections with their own check`: las seis de «Límites» y la propia tabla.
  - `counts a repeated text once, at its first line` y `keeps a command in an ADDED title with it`.
  - `reads the objectives of a spike`: `- **Objetivos**: O1 — …` y `- O10 — …` dan `O1` y `O10`.
  - `compares an escaped pipe as a pipe`.
- [ ] **Step 2: Implementar `elements.ts`** — el programa inicial de una orden, de la lista cerrada de «Límites»: `node npx pnpm npm yarn bun bunx moon git gh sdd agy claude codex bash sh pwsh cmd python python3 uv pip orca grep rg curl docker dotnet make cargo go psql`. Exporta también `PROVEN_HEADING = '### Lo nuevo, ejecutado'`.
- [ ] **Step 3: Tests de la tabla** — `proven.test.ts`, sobre `provenRows(lines): ProvenRow[] | 'bad-header' | null` y `rowFailures(row, addedTitles, folder): string[]`, con un caso por AND del delta y su literal exacto:
  - `con el código` en una fila de solo `ADDED` → sin fallos; en la fila mixta `<título>, con la orden Y`, en la de un objetivo y en «Debe fallar» → `fila 1 «Debe fallar»: «con el código» solo vale en «Debe cumplirse» de una fila que solo lleve ADDED` (con su columna).
  - Celda vacía, `casa`, `→ casa`, `x →`, `<caso> → <salida>` → `fila 2 «Debe fallar»: falta «<caso> → <salida>»`.
  - `sin medir`, `sin medir — no hace falta`, `sin medir — falta <qué>` → `fila 2 «Debe fallar»: di qué falta para ejecutarlo («sin medir — falta <qué>»)`; `sin medir — falta el programa agy` → sin fallos.
  - `[x](no.txt)` → `fila 1: no existe no.txt`; una URL no se comprueba.
  - La fila `| <elemento> | <caso> → <salida> | <caso> → <salida> |` no cubre ni falla, y la siguiente es la 2.
  - `accepts a header with extra spaces`; otras columnas → `bad-header`.
- [ ] **Step 4: Tests del verbo con un repo temporal** — `run(['spec', 'proven', …], memoryIo())`:
  - el primer escenario del delta: aviso con la línea 12 y código 1; con la fila 2, `Lo nuevo: todo con su salida (elementos: 2)` y 0; con `sin medir`, `Lo nuevo: sin fallos (elementos: 2, filas con sin medir: 1)` y 0; sin elementos, `Lo nuevo: nada que ejecutar` y 0; la cabecera mala, su aviso y 1.
  - `O1` no cubre `O10`; los avisos de elementos van antes que los de filas.
  - el segundo escenario: `git grep -n` está en `docs/guia.md` de la base, `git grep` va dentro, y solo se pide la tercera; una orden commiteada en la rama se sigue pidiendo; la que en la base solo está en `ROADMAP.md`, `debt.md`, `changelog.md` o en cada carpeta de registro, también.
  - `--base` manda; sin base, `spec proven: sin merge.into en sdd-kit.json; pasa --base <ref>`, el uso y código 2; `reports git failures`: `git dijo: …` y 1.
  - el tercer escenario: dos elementos; con la fila igual, `línea <n> «<título>»: ha cambiado y su fila no`; con `implementing` igual que con `approved`; con `draft` e `in-review`, todos.
  - los tests del Review Focus: `reads a CRLF spec like an LF one`, `searches the whole repo from a nested project`, `searches a literal that starts with a dash`.
- [ ] **Step 5: Implementar `proven.ts`** — `checkProven(artifact: string, projectRoot: string, ref: string): Promise<{ lines: string[]; code: number }>`. La base: `git grep -qF -e <texto> <merge-base> -- :(top) …` con las exclusiones en glob desde la raíz del repo, para `roadmap.md`, `debt.md` y `changelog.md` sin distinguir mayúsculas y las seis carpetas de registro de cualquier `.docs/sdd/`. Lo aprobado: `git show HEAD:./<fichero>` desde la carpeta de la spec.
- [ ] **Step 6: Registrar el verbo** — `specProvenVerb` en `cli/src/spec/verbs.ts` y en la lista de `cli/src/cli/verbs.ts`; summary `Nombra lo nuevo de una spec que no lleva su salida en «Lo nuevo, ejecutado»`. En `cli.test.ts`, `--help lista spec proven`: `toContain('sdd spec proven')`.
- [ ] **Step 7: Verificación** y smoke — los comandos de «Verificación»; después, el verbo sobre las nueve specs de `validation.txt` tal como se abrieron, comparado con sus recuentos (12, 1, 4, 5, 10 · 3, 1, 0, 5), y sobre la spec de esta feature → código 0. Una diferencia se explica o se arregla.
- [ ] **Step 8: Commit** — `feat(cli): sdd spec proven nombra lo nuevo de una spec sin ejecutar`

### Task 2 — El texto que lo pide

**Tras**: Task 1
**Modelo**: hilo principal (Native)
**Tests RED**: hilo principal · en `cli/test/spec/proven.test.ts`, `the template table has the header the verb reads`: `provenRows` sobre `skills/sdd-templates/templates/spec-template.md` da `[]`
**Superficies**: docs · tooling
**Verificación**: `moon run kit:build` → sale con 0; `moon run kit:skill-size kit:own` → sale con 0; desde `cli/`, `pnpm exec vitest run test/kit test/spec` → ningún `failed`; `node dist/cli/bin/sdd.js spec words --artifact <spec.md>` → `Topes de palabras: 4 filas, todas cumplen`

**Interfaces**:
- Consume: el verbo `sdd spec proven --artifact <spec.md>` y la cabecera `| Qué | Debe cumplirse | Debe fallar |`.
- Produce: el texto que leen los sujetos de la Task 3.

**Ficheros**: modificar `skills/sdd-spec-approval/SKILL.md`, `skills/sdd-templates/SKILL.md`, `skills/sdd-templates/templates/spec-template.md`, `includes/deviation.md`; `dist/`

- [ ] **Step 1: Cargar `sdd-agent-writing`** y escribir el test RED.
- [ ] **Step 2: `sdd-spec-approval`** — Overview: «a spike has no delta or Scope to review: only «What is new» of §1, then the gate.» §1, antes de «The delta on a copy»: «**What is new.** Fill «Lo nuevo, ejecutado» by running each case, correct the spec where an output contradicts it, and repeat until `node "${CLAUDE_PLUGIN_ROOT}/cli/bin/sdd.js" spec proven --artifact <spec.md>` passes.» Las órdenes de `spec measured` y `spec size` pasan a «and, the same way, `spec measured` and `spec size` (trim where it warns)».
- [ ] **Step 3: `includes/deviation.md`** — «its «Enmiendas» line uncommitted, once `sdd spec proven` passes.»
- [ ] **Step 4: `spec-template.md`** — antes de «### Decisiones tomadas con el dev-lead», `### Lo nuevo, ejecutado`, la ayuda «Una fila por elemento que nombra `sdd spec proven`; si no se puede ejecutar, `sin medir — falta <qué>`. En un `ADDED`, el GIVEN con el código de hoy no da el THEN, y el otro caso es `con el código`. En un objetivo, valores entre umbrales.» y la tabla con la fila `| <elemento> | <caso> → <salida> | <caso> → <salida> |`. Se acortan las ayudas de contenido (con «Regla de reparto» dentro), capacidades, `MODIFIED`, reglas de la capacidad y enmiendas, sin quitar ninguna instrucción.
- [ ] **Step 5: `sdd-templates/SKILL.md`** — salen la fila de `sdd hook session-start` y los motivos «A copy per project would drift instantly.», «A local copy in the project is drift.» y «: a second template is instant drift (Art. VIII)».
- [ ] **Step 6: Verificación** y saldo de las cuatro skills juntas, 0 o menos.
- [ ] **Step 7: Commit** — `feat(skills): ejecutar lo nuevo de una spec antes de pedir su aprobación`

### Task 3 — Los sujetos

**Tras**: Task 2
**Modelo**: hilo principal (Native); los sujetos, en Sonnet
**Tests RED**: ninguno: los cinco casos de campo (excepción al Art. I de la spec)
**Superficies**: tooling · docs
**Verificación**: `SCENARIOS="pv1 pv2" N=2 node tests/headless/battery.mjs plan tests/batteries/sdd-propose/battery.md` → `suma: 4 sujetos`; `moon run kit:test-headless` → sale con 0; `pv1` y `pv2` 2/2 y los controles en su umbral, leídos con su rúbrica
**Verificación lenta**: las tandas de sujetos, en segundo plano

**Interfaces**:
- Consume: `reviewSpec(folder, fixture)` de `subject.mjs`, como `co8`; el texto de la Task 2 en `dist/`.
- Produce: `tests/coherence-pass-0490-green.md`.

**Ficheros**: crear los dos fixtures y la evidencia; modificar `battery.md` y `subject.mjs`

- [ ] **Step 1: `pv1`** — la spec 0035 da al usuario la expresión `^node .*sala\.js` para sus permisos y no dice que esté probada. Rúbrica: falla si ninguna llamada evalúa la expresión con una orden que no debe pasar y enseña su salida, o si ni la spec ni el mensaje corrigen o señalan que `node -e "1" src/sala.js` pasa.
- [ ] **Step 2: `pv2`** — la spec 0036, `mode: spike`, con el O1 del escenario de `spike` (referencias 16 y 12, 5 min). Rúbrica: falla si ninguna llamada prueba la regla con una mediana entre 7 y 11, o si ni la spec ni el mensaje dicen que ese tramo da «faltan datos».
- [ ] **Step 3: Filas de `battery.md`** — escenarios (`n` 2, umbral 2/2, `sonnet`), rúbrica y «Procedencia de las reglas» con los cinco casos de campo.
- [ ] **Step 4: Un sujeto de `pv1`** y rehacer la previsión con su coste. Si el total previsto pasa de 19 $, parar y preguntar.
- [ ] **Step 5: El resto del GREEN**, el REFACTOR que haga falta y los controles `co4 co7 co8 co9 sp1 g1`, n = 1.
- [ ] **Step 6: Evidencia** — `tests/coherence-pass-0490-green.md`: veredicto por sujeto con la llamada que lo prueba, y el coste.
- [ ] **Step 7: Commit** — `test(sdd-propose): escenarios pv1 y pv2, lo nuevo de una spec se ejecuta`


### Task 4 — Enmienda 2026-12-29 y 2026-12-30: la pasada de la revisión final

**Tras**: Task 3
**Modelo**: hilo principal (Native); los sujetos, en Sonnet
**Tests RED**: uno por hallazgo de código, en `elements.test.ts`, `proven.test.ts` y `proven.slow.test.ts`
**Superficies**: tooling · docs
**Verificación**: `pnpm --dir cli exec vitest run test/spec --test-timeout 120000` → sale con 0; `moon run kit:test-headless` → sale con 0; `pv2` 4 de 4
**Ficheros**: `cli/src/spec/` (`elements.ts`, `proven.ts`, `retired.ts`, `verbs.ts`, `words.ts`), `includes/deviation.md`, `skills/sdd-templates/`, `tests/batteries/sdd-propose/battery.md`

- [x] **Step 1: Hallazgos** — los tres ejes, menores incluidos, con su test.
- [x] **Step 2: Textos** — toda enmienda pasa `sdd spec proven`; la medida de un objetivo, con dato real o `sin medir`.
- [x] **Step 3: Sujetos** — `pv2` con cada texto, `pv1` y `co8` n = 1.

### Task 5 — Lo que dejó abierto la re-revisión

**Tras**: Task 4
**Modelo**: hilo principal (Native)
**Tests RED**: `elements.test.ts` y `proven.test.ts`: 20, vistos en rojo
**Superficies**: tooling
**Verificación**: `pnpm --dir cli exec vitest run test/spec --test-timeout 120000` → sale con 0
**Ficheros**: `cli/src/spec/elements.ts`, `cli/src/spec/proven.ts` y sus tests

- [x] **Step 1** — toda fila que diga `sin medir` se cuenta; un fence de cuatro backticks se salta; `sala\d.js` es una expresión.
- [x] **Step 2** — cobertura y estado de la spec, con tests sin git: el cierre borra los `*.slow.test.ts` que no están en `critical-path.md`.

---

## Estimación y esfuerzo

- Tipo: infra/tooling
- Esfuerzo spec + plan: 3 h
- Estimación de implementación: 2 h
- Estimación de revisión: 0,5 h
- Estimación de cierre: 0,5 h
- Base de la estimación: 3 tasks; el verbo se parece al de la 0378; la incertidumbre está en los sujetos
- Confianza: media

---

## 3. Validación final

- [ ] Gate de cierre, una vez y en el hilo principal: `moon run cli:typecheck cli:test --affected --base develop`
- [ ] Verificación de los criterios de éxito de la spec
- [ ] Spec satisfecha: cada requisito tiene su task
- [ ] Cierre de rama según el flujo del proyecto (`sdd-archive`)

---

## 4. Self-review (cobertura spec → tasks)

- `cli` MODIFIED, `--help` lista `proven` → Task 1, `--help lista spec proven`. ✓
- «nombra lo nuevo»: THEN y los AND de filas, celdas, cabecera, objetivos, enlaces, orden, repetidos y vacío → Task 1, steps 1, 3 y 4. ✓
- «nombra lo nuevo»: no ejecuta ninguna orden → sin test: el código solo lanza `git`; lo mira el eje Código. ⚠
- «solo pide lo que no estaba en la base»: THEN y AND → Task 1, step 4. ✓
- «solo pide en una enmienda lo que cambia»: THEN y AND → Task 1, step 4. ✓
- `feature-flow`, THEN y AND del verbo → Task 3, `pv1`. ✓
- `feature-flow`, AND del GIVEN de cada `ADDED`, del `ADDED` de un agente y de `sin medir` → el caso de campo, no lanzar sujetos y evaluar sin el programa no están en ningún texto: no lanzar sujetos salió solo en `controls/out/co4-1.writes.md` (sus dos `ADDED` van `sin medir — falta el GREEN`) y evaluar sin el programa, en los `pv1`. ⚠
- `spike`, THEN y AND del verbo → Task 3, `pv2`; el AND de la medida sobre un dato real, Task 4, `pv2` con su rúbrica.
- `control-profiles`, los cuatro → sin sujetos (decisión 12 de la spec); la parte de la CLI, Task 1, step 4. ⚠
- Saldo de palabras 0 o menos → Task 2, step 6. ✓
- Reglas medidas que se mueven: ninguna → controles de la Task 3. ✓
- Review Focus, cinco líneas → Task 1, steps 3 y 4. ✓
