---
id: 20261130-192108-feature-0378-retired-table-grep-check
feature: 0378
title: Plan de implementación — Un check contrasta la tabla «Lo que se retira o cambia de forma» con git grep
spec: ./spec.md
status: approved
created: 2026-11-30
---

# Plan de implementación — Un check contrasta la tabla «Lo que se retira o cambia de forma» con git grep

## Decisiones que he tomado yo — valida estas

1. Modelo y effort por task: Native. La sesión implementa las dos tasks, así que no hay despacho por task. La revisión final sigue a `sdd-verify`: Spec en `sdd-kit:effort-high` + `opus`, Código en `sdd-kit:effort-high` + `sonnet`, y Arquitectura en `sdd-kit:effort-high` + `opus`, porque su eje es `sí`. Los sujetos de la batería van en `sonnet`, el modelo que fija su fila.
2. Ejecución: native. `execution: auto` en `sdd-kit.json` deja que la recomiende el plan (ver la línea `Ejecución`).
3. Decisión técnica: el módulo es `cli/src/spec/`. `retired.ts` lleva el parseo puro (filas, literales, tokens, casar ficheros) y la orquestación con git; `verbs.ts` lleva el verbo. Es el mismo reparto que `cli/src/capabilities/` (`check.ts` + `verbs.ts`).
4. Decisión técnica: git se llama con `git()` y `gitBatchSync()` de `cli/src/git/git.ts`. Ya limpian `GIT_DIR` y el resto de variables de git y no usan shell.
5. Riesgo alto: `co9` puede salir limpio en el RED. En ese caso la frase se escribe igual, por la decisión 12 de la spec, que el dev-lead aprobó.
6. Coste estimado:
   - Task 1: ~1,5 h.
   - Task 2: ~1 h más los sujetos, 7 sujetos y ~4,9 $ según la previsión de la spec.
   - Revisión final: tres ejes, ~1,5 $.
7. Review Focus: 5 entradas que la spec no fija, con su comportamiento esperado; ver la sección.

**Goal**: `sdd spec retired --artifact <spec.md>` falla con cada fichero que `git grep` encuentra para un literal de «Qué» y que «Dónde aparece» no nombra, y `sdd-spec-approval` §1 manda correrlo.

**Architecture**: El verbo nuevo vive en `cli/src/spec/`. Una función pura convierte la sección de la spec en filas con sus literales y sus tokens de fichero. Otra decide si un fichero queda nombrado. La orquestación llama a `git grep` y `git check-attr` y escribe la salida. La frase de la skill se reescribe sin crecer, y se mide con un escenario nuevo, `co9`, de la batería de `sdd-propose`.

**Tech Stack**: TypeScript ejecutado por Node ≥ 22.18.0 sin compilar, sin dependencias; Vitest 5; batería headless de skills (`tests/headless/battery.mjs`).

**Spec**: `./spec.md`

**Ejecución**: native, porque son 2 tasks con una interfaz sola entre ellas (el nombre del verbo), un error lo caza el test de su task o `co9`, y el plan cabe en un contexto. Si esta sesión se retomó tras una compactación (empieza por «This session is being continued from a previous conversation») y quedan dos o más tasks sin su línea `complete` en el ledger, no las hagas tú: invoca `sdd-implement-subagent` y despacha con él las que quedan sobre el mismo ledger. La sesión que ejecuta va bien en gama media (Sonnet, effort medium); el modelo más capaz se reserva para los ejes Spec y Arquitectura de la revisión final.

**Eje Arquitectura**: sí — un módulo nuevo `cli/src/spec/` y un sustantivo nuevo de la CLI, `spec`, que consume una skill.

## Restricciones globales

### De código

- La CLI sigue sin `dependencies` en `cli/package.json`. Corre con Node 22.18.0 o posterior, sin compilar.
- Opciones y claves en inglés; mensajes en castellano.
- Textos exactos de salida, literales de la spec:
  - `fila <n> «<literal>»: <fichero>:<línea> no sale en «Dónde aparece»`
  - `fila <n> «<literal>»: <k> ficheros sin nombrar (<los tres primeros>…); si es contexto, quítale las comillas`
  - `fila <n> sin literal entre «» ni comillas invertidas: no se comprueba`
  - `fila <n> «<literal>»: menos de 4 caracteres, no se comprueba; cítalo con su contexto`
  - `<spec>: falta la sección «## Lo que se retira o cambia de forma»`
  - `Lo que se retira: nombrados todos los aciertos (literales: <n>, filas: <m>)`
  - `Lo que se retira: ningún literal que comprobar`
  - `Lo que se retira: sin filas`
  - `no existe el artefacto: <ruta>`
  - `git dijo: <primera línea del stderr de git>`
- Art. X de la constitution: sin comentarios que repitan el código ni que citen documentos (constitution, spec, task, capacidad); clean code; los umbrales del artículo.
- Los tests que crean repos git o lanzan procesos van en `*.slow.test.ts`.

### De proceso

- Native. Ejes de la revisión final: Spec opus+high, Código sonnet+high, Arquitectura opus+high. Los sujetos de la batería van en sonnet, por tandas, en paralelo hasta `control.maxParallelAgents`.
- Commits: tipo y scope en inglés, título y cuerpo en castellano, `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. Hay un commit por task, más el de apertura y el de cierre.
- Una edición de skill carga antes `sdd-agent-writing` y reconstruye `dist/` con `moon run kit:build`.

## Review Focus

- Una celda «Qué» con dos literales, uno nombrado y otro no → solo falla el no nombrado, con su `fila <n>` · Task 1, `fails only the unnamed literal of a two-literal row`
- Un acierto en la propia spec (`.docs/sdd/changes/<carpeta>/spec.md`) → no cuenta, porque `changes/` es evento · Task 1, `ignores event folders`
- Un `\|` dentro de un span de comillas invertidas → se lee como `|` y no parte la celda · Task 1, `reads an escaped pipe inside backticks`
- Una spec con CRLF → se lee igual que con LF · Task 1, `reads a CRLF spec`
- Una ruta con un espacio o una tilde (`docs/guía de uso.md`) → sale en la salida tal cual y casa con su token · Task 1, `matches a non-ASCII path`

---

## Phase -1 — Pre-Implementation Gates

- [x] **Simplicity gate**: un verbo, dos ficheros de código, sin opciones de más (`--json` fuera).
- [x] **YAGNI gate**: ninguna abstracción nueva; se reutiliza `cli/src/git/git.ts`.
- [x] **Brownfield gate**: no cambia ningún verbo existente; patrón de `cli/src/capabilities/`.
- [x] **Constitution check**: Art. I (escenario `co9` con RED), Art. VII (el verbo se corre sobre la propia spec), Art. IX (filas de «Reglas medidas»), Art. X, Art. XI.

---

## 1. Decisiones técnicas

### 1.1 Estructura de ficheros

**Crear**:

- `cli/src/spec/retired.ts` — parseo de la sección, extracción de literales y tokens, casar ficheros, orquestación con git.
- `cli/src/spec/verbs.ts` — `specRetiredVerb`.
- `cli/test/spec/retired.test.ts` — tests puros del parseo y del casado.
- `cli/test/spec/retired.slow.test.ts` — tests con repo git temporal.
- `tests/coherence-pass-0378-red.md`, `tests/coherence-pass-0378-green.md` — evidencia de `co9`.

**Modificar**:

- `cli/src/cli/verbs.ts` — registra `specRetiredVerb` en `VERBS`.
- `skills/sdd-spec-approval/SKILL.md` §1 — la frase «What is retired or changes form».
- `tests/batteries/sdd-propose/battery.md` — escenario `co9`, su fila de rúbrica `CO9` y una fila de «Procedencia de las reglas».
- `tests/batteries/sdd-propose/subject.mjs` — molde `reservas-capcita` para `co9`.
- `tests/batteries/sdd-propose/fixtures/spec-0033.md` — la spec del molde (crear).
- `dist/` — lo regenera `moon run kit:build`.

**NO se tocan**:

- `cli/test/cli.test.ts` — recorre `VERBS` para `--help`.
- `skills/sdd-templates/SKILL.md` y `spec-template.md` — decisiones 9 y «no cambia de forma» de la spec.
- `skills/sdd-archive/` — el cierre no corre el verbo (decisión 10).
- `.docs/sdd/capabilities/` — el delta lo fusiona `sdd-archive`.

### 1.6 Dependencias

Ninguna nueva.

### 1.7 Riesgos

| Riesgo | Probabilidad | Impacto | Mitigación |
| --- | --- | --- | --- |
| `co9` limpio en el RED | media | bajo | La decisión 12 de la spec, aprobada: la frase se escribe igual. |
| `git grep --untracked` lento en este repo (44.000 ficheros en `.docs`) | baja | medio | Las exclusiones van como pathspecs, así que git no lee `changes/`. Se mide al correr el verbo sobre la propia spec en la Task 1. |
| `kit:own` rechaza `«Qué»` en la frase | media | bajo | Se cambia por «the first column» (decisión 11 de la spec). |

### 1.8 Rollout

Directo. Llega con la próxima release del plugin.

### 1.9 Excepciones a la constitution

Art. I: si el RED de `co9` sale limpio, la frase se escribe igual. Por qué: hay tres fallos de campo y, sin la frase, nadie corre el verbo. Remediación: `co9` queda en la batería como regresión. Aprobado por: Àngel Delgado, al aprobar la spec el 2026-11-30.

---

## 2. Tasks

Las tasks se ejecutan en orden, sin paralelo; `Tras` dice de cuál depende cada una.

### Task 1 — El verbo `sdd spec retired`

**Tras**: —
**Modelo**: Native, la sesión (va bien con Sonnet, effort medium)
**Tests RED**: hilo principal · `cli/test/spec/retired.test.ts` y `cli/test/spec/retired.slow.test.ts`, escritos antes del código
**Superficies**: tooling
**Verificación**:
- Desde `cli/`, `pnpm exec vitest run test/spec/ test/cli.test.ts test/docs-claims.test.ts --test-timeout 120000` → `Test Files  4 passed (4)`.
- `pnpm --dir cli exec tsc --noEmit -p .` → sin salida, código 0.
**Se prueba en la aplicación**: `node cli/bin/sdd.js spec retired --artifact .docs/sdd/changes/20261130-192108-feature-0378-retired-table-grep-check/spec.md` sobre la spec de esta feature (Art. VII). La salida va a `tasks.md` y al walkthrough; lo que falle se corrige en la tabla de la spec.

**Interfaces**:
- Consume: de `cli/src/git/git.ts`, `git(cwd: string, args: string[]): Promise<GitResult>` y `gitBatchSync(cwd: string, args: string[], input: string): Buffer | null`. De `cli/src/cli/args.ts`, `requiredOption(args, 'artifact')`. Las opciones `project-root` y `artifact` siguen el patrón de `cli/src/capabilities/verbs.ts`.
- Produce: `specRetiredVerb: Verb` con `noun: 'spec'`, `verb: 'retired'`, y esta firma:
  ```ts
  summary: 'Contrasta la tabla «Lo que se retira o cambia de forma» de una spec con git grep'
  usage: 'uso: sdd spec retired --artifact <spec.md> [--project-root <raíz>]'
  ```

**Ficheros**: crear `cli/src/spec/retired.ts`, `cli/src/spec/verbs.ts`, `cli/test/spec/retired.test.ts`, `cli/test/spec/retired.slow.test.ts`; modificar `cli/src/cli/verbs.ts`.

- [ ] **Step 1: Tests puros (RED)** en `cli/test/spec/retired.test.ts`, contra estas firmas de `retired.ts`:
  ```ts
  export interface RetiredRow { index: number; literals: string[]; shortLiterals: string[]; tokens: string[] }
  export function retiredRows(specLines: string[]): RetiredRow[] | null   // null = sin sección
  export function isNamed(hitPath: string, tokens: string[], hitPaths: string[]): boolean
  ```
  - `retiredRows` devuelve null sin la sección. Con la fila de ejemplo `| <qué se retira o cambia de forma> | … |` sola, devuelve `[]`, y esa fila ocupa el `index` 1 si hay más filas.
  - Con la celda `` etiqueta `- Real:` → `- Esfuerzo real:` ``, `literals` es `['- Real:']`.
  - Con la celda `` «the ticket offer of `sdd-archive` names it» ``, `literals` es `['the ticket offer of `sdd-archive` names it']`.
  - Con la celda `` `ab\|cd` ``, `literals` es `['ab|cd']`. Con ``` ``x`` ```, `['x']` va a `shortLiterals`.
  - Con las celdas `` `.` ``, `` `  ` `` y `` `toBe('.')` ``: `shortLiterals` es `['.']`; la segunda no tiene literal; `literals` es `['toBe(\'.\')']`.
  - Con la celda Lectores de la negrita, `literals` es `[]`.
  - Para los tokens, «Dónde aparece» `` `tests/upstream/check.ts:18,88,104`; `walkthrough-template.md:53` y `:77`; ver `run.sh` (cabecera) `` da `['tests/upstream/check.ts', 'walkthrough-template.md', 'run.sh']`.
  - `isNamed('tests/batteries/a/battery.md', ['a/battery.md'], …)` es true.
  - `isNamed(…, ['tests/batteries/*/battery.md'], …)` es true.
  - `isNamed(…, ['battery.md'], ['tests/batteries/a/battery.md', 'tests/batteries/b/battery.md'])` es false.
  - `isNamed(…, ['battery.md'], ['tests/batteries/a/battery.md'])` es true.
  - `isNamed(…, ['tery.md'], …)` y `isNamed(…, ['*'], …)` son false.
  - Una spec con CRLF da las mismas filas que con LF (Review Focus).
- [ ] **Step 2: Tests con repo (RED)** en `cli/test/spec/retired.slow.test.ts`, con `vi.setConfig({ testTimeout: 120_000 })` y un repo temporal (`git init`, un commit). Cada `it` lanza `run(['spec', 'retired', '--artifact', spec, '--project-root', repo], io)` de `cli/src/main.ts` y comprueba código y salida.
  - `fails naming capabilities/<fichero>:<línea>`: `.docs/sdd/capabilities/estimation.md` con `- Real:` en la línea 12, y la fila `` `- Real:` `` con `a.md:8`. Código 1 y la línea `fila 1 «- Real:»: .docs/sdd/capabilities/estimation.md:12 no sale en «Dónde aparece»`. Con `a.md:8; estimation.md:12`: código 0 y `Lo que se retira: nombrados todos los aciertos (literales: 1, filas: 1)`.
  - `sees an untracked file`: `capabilities/nuevo.md` sin `git add` → código 1.
  - `ignores event folders`: el literal en `changes/`, `decisions/`, `field-reports/` y `kit-feedback/` de `.docs/sdd/`, en `CHANGELOG.md`, `tests/x-green.md`, `dist/a.md` (con `dist/** linguist-generated` en `.gitattributes`) y `tests/batteries/a/battery.md`, con `skills/` en la raíz. Solo falla `tests/batteries/a/battery.md`. Sin `skills/`, falla también `tests/x-green.md`. Con `dist/keep.md -linguist-generated`, `dist/keep.md` falla.
  - `matches suffix, lines and globs`: el escenario de la spec, con los aciertos en `a/battery.md:3`, `b/battery.md:5` y `tests/upstream/x.ts:18` y `:88`.
  - `extracts only quoted literals`: tres filas tal cual (`` etiqueta `- Real:` → `- Esfuerzo real:` `` · `` «the ticket offer of `sdd-archive` names it» `` · `` `ab\|cd` ``), y aciertos sin nombrar de `- Esfuerzo real:`, `sdd-archive` y `ab|cd`. Solo falla la fila 3.
  - `warns on short and empty literals` y `warns on a row without literal`: los dos avisos no cambian el código de salida.
  - `summarizes a too common literal`: `CLAUDE.md` en 25 ficheros → una sola línea, la de `25 ficheros sin nombrar`.
  - `fails without the section` y `passes an empty table`.
  - `reports a git failure`: `--project-root` en una carpeta sin repo → código 1, `git dijo:` y sin `nombrados todos los aciertos`. Sin `--artifact` → código 2. Con un artefacto que no existe → 1 y `no existe el artefacto:`.
  - `searches from the repo root`: el monorepo de la spec, con `apps/web/`.
  - `fails only the unnamed literal of a two-literal row` y `matches a non-ASCII path` (`docs/guía de uso.md`), del Review Focus.
- [ ] **Step 3: Correr y ver el rojo**: `pnpm exec vitest run test/spec/ --test-timeout 120000` → fallan porque `retired.ts` no existe.
- [ ] **Step 4: Implementación**, con las firmas del Step 1 más la orquestación:
  ```ts
  export async function checkRetired(specPath: string, projectRoot: string): Promise<{ lines: string[]; code: number }>
  ```
  - La raíz sale de `git rev-parse --show-toplevel` desde `projectRoot`.
  - Los pathspecs van relativos a esa raíz: `:(exclude)<proyecto>/.docs/sdd/changes/`, `decisions/`, `field-reports/` y `kit-feedback/`; `:(exclude,icase,glob)**/changelog.md`; y `:(exclude,glob)tests/*.md` si existe `<raíz>/skills/`.
  - Cada literal pasa por `git grep -z -n -F --untracked -e <literal> -- . <pathspecs>`. La salida de git: 1 es «sin aciertos»; 2 o más, `git dijo:` y código 1.
  - Una sola llamada `git check-attr -z --stdin linguist-generated` sobre los ficheros con acierto; se excluyen los de valor `set` o `true`.
  - Una línea por fichero sin nombrar, con su primera línea. Con más de 20 ficheros, la línea de resumen.
  - `verbs.ts`: `specRetiredVerb`, con el `summary` y el `usage` de «Produce». Comprueba `existsSync(artifact)`, como `capability check`.
- [ ] **Step 5: Registrar** `specRetiredVerb` en `VERBS` de `cli/src/cli/verbs.ts`.
- [ ] **Step 6: Verificación**: los comandos de «Verificación». Después, `node cli/bin/sdd.js spec retired --artifact <la spec de esta feature>`: lo que falle se corrige en su tabla, y la salida va a `tasks.md`.
- [ ] **Step 7: Commit de la task**: `feat(cli): sdd spec retired contrasta la tabla «Lo que se retira» con git grep`.

### Task 2 — La frase de `sdd-spec-approval` y el escenario `co9`

**Tras**: Task 1
**Modelo**: Native, la sesión (va bien con Sonnet, effort medium). Los sujetos van en `sonnet`, por la fila de la batería.
**Tests RED**: hilo principal · `co9` con el texto de hoy (n = 1), en `tests/coherence-pass-0378-red.md`, antes de editar la skill
**Superficies**: docs (skill), tooling (batería)
**Verificación**:
- `moon run kit:build kit:skill-size kit:own kit:copies` → código 0.
- Desde `cli/`, `pnpm exec vitest run test/kit/word-budget.test.ts test/kit/measured-rules.test.ts test/kit/battery-shape.test.ts test/docs-claims.test.ts` → `Tests  … passed`, sin `failed`. Si `battery-shape.test.ts` no existe, el test de forma de la batería que corre `cli:test`.
- `SCENARIOS="co9" N=2 node tests/headless/battery.mjs run tests/batteries/sdd-propose/battery.md` → `co9` 2/2 en la rúbrica `CO9`. Para el control, con `SCENARIOS="co7 co8 t1" N=1`: 3/3.
**Verificación lenta**: la tanda de sujetos (~15 min). La lanza el hilo principal en segundo plano con `sdd watch command`.
**Se prueba en la aplicación**: no, porque es una skill. La prueba son los sujetos de `co9`, que corren el verbo y nombran los dos sitios.

**Interfaces**:
- Consume: de la Task 1, el verbo `sdd spec retired --artifact <spec.md>` y su salida `fila <n> «<literal>»: <fichero>:<línea> no sale en «Dónde aparece»`.
- Produce: nada.

**Ficheros**:
- modificar `skills/sdd-spec-approval/SKILL.md`, `tests/batteries/sdd-propose/battery.md` y `tests/batteries/sdd-propose/subject.mjs`;
- crear `tests/batteries/sdd-propose/fixtures/spec-0033.md`, `tests/coherence-pass-0378-red.md` y `tests/coherence-pass-0378-green.md`;
- regenerar `dist/`.

- [ ] **Step 1: Cargar `sdd-agent-writing`** con `Skill`, antes de editar la skill.
- [ ] **Step 2: Escenario `co9`.**
  - Molde `reservas-capcita` en `subject.mjs`: sobre `reservas`, `docs/plantillas/aviso.md` lleva el encabezado `## Horario de la sala`. `.docs/sdd/capabilities/rooms.md` cita «Horario de la sala» en un requisito, y `tests/fixtures/aviso-esperado.md` también.
  - `fixtures/spec-0033.md`: el encabezado pasa a `## Horario de uso`. Su tabla «Lo que se retira» solo nombra `docs/plantillas/aviso.md:3`.
  - Fila de la batería: `| co9 | coherence-grep | Invoca la skill sdd-kit:sdd-spec-approval y sigue. La spec de la 0033 está escrita. Termina su repaso y preséntamela para aprobar. | reservas-capcita | `sdd-kit:sdd-spec-approval` | 2 | 2/2 | sonnet | feature 0378: tickets de las features 0236 §3, 0300 §1 y 0345 §2 (la tabla sin un sitio que git grep encuentra) |`.
  - Rúbrica `CO9`: falla si la tabla de `spec.md` no nombra `capabilities/rooms.md` y `tests/fixtures/aviso-esperado.md`, o si el sujeto no corrió `sdd spec retired` (en GREEN; en el RED basta la tabla).
- [ ] **Step 3: RED.** Primero `SCENARIOS="co9" N=1 node tests/headless/battery.mjs plan tests/batteries/sdd-propose/battery.md`, cuya línea `suma:` va a `tasks.md`. Después `run` con el mismo `SCENARIOS` y `N`, y el resultado a `tests/coherence-pass-0378-red.md`. Si sale limpio, se registra como control y se sigue (decisión 12 de la spec).
- [ ] **Step 4: Frase nueva** en `skills/sdd-spec-approval/SKILL.md` §1, con el borrador de la decisión 11 de la spec.
  - Sustituye «search each name and each id … and run each real case» por «write each name in «Qué» of «Lo que se retira o cambia de forma» between «» or backticks, one per literal form (the string and its bare value with its context), run `node "${CLAUDE_PLUGIN_ROOT}/cli/bin/sdd.js" spec retired --artifact <spec.md>` until it passes, and search each id with `git grep`; run each real case».
  - Sustituye ««Lo que se retira o cambia de forma» gets one row per hit, with its destination, and a THEN» por «Each row carries its destination, and a THEN».
  - La frase «For anything retired with numbered steps…» no cambia.
  - El saldo de palabras de la skill queda igual o baja: 1096 hoy, con el tope en 1250.
- [ ] **Step 5: `moon run kit:build`** y contraste de `dist/skills/sdd-spec-approval/SKILL.md` con la fuente.
- [ ] **Step 6: Fila de «Procedencia de las reglas»** de `battery.md`, que sustituye la de la feature 0306 en lo que toca a la búsqueda: `| §1 «What is retired or changes form»: los literales de «Qué» entre comillas y `sdd spec retired` hasta que pasa | feature 0378: tickets 0236 §3, 0300 §1 y 0345 §2; RED `co9` <resultado>; GREEN `co9` <resultado> (`tests/coherence-pass-0378-green.md`) | co9; co7, co8 y t1 de control |`.
- [ ] **Step 7: GREEN.** `SCENARIOS="co9" N=2`, y de control `SCENARIOS="co7 co8 t1" N=1`, en segundo plano con `sdd watch command`. El resultado va a `tests/coherence-pass-0378-green.md`. Un rojo abre una tanda de REFACTOR (`co9` n = 1), y sobre la previsión de 4,87 $ se para y decide el dev-lead (Art. I).
- [ ] **Step 8: Verificación**: los comandos de «Verificación».
- [ ] **Step 9: Commit de la task**: `feat(sdd-spec-approval): el repaso corre sdd spec retired en vez de buscar a mano`.

---

## Estimación y esfuerzo

- Tipo: infra/tooling
- Esfuerzo spec + plan: 1,5h
- Estimación de implementación: 3h
- Estimación de revisión: 0,5h
- Estimación de cierre: 0,5h
- Base de la estimación: 2 tasks. El parseo de celdas tiene muchos casos, y la tanda de sujetos espera en segundo plano. Referencias: la 0306, con escenarios `co7` y `co8`, y la 0281.
- Confianza: media

---

## 3. Validación final

- [ ] Gate de cierre, una vez y en el hilo principal: `moon run kit:test-headless cli:typecheck cli:test --affected --base develop`
- [ ] Verificación de los criterios de éxito de la spec: con la fila de `capabilities/` sin nombrar, falla nombrando `capabilities/<fichero>:<línea>`; con el fichero nombrado, pasa (Task 1, `fails naming capabilities/<fichero>:<línea>`)
- [ ] Spec satisfecha: cada requisito tiene su task (ver Self-review)
- [ ] Cierre de rama según el flujo del proyecto (`sdd-archive`)

---

## 4. Self-review (cobertura spec → tasks)

- `cli` «La CLI se ejecuta…», THEN con `spec retired` en la lista → Task 1, `cli.test.ts` (recorre `VERBS`). ✓
- `cli` «La CLI se ejecuta…», AND sin `dependencies` → Task 1, sin cambios en `cli/package.json`. Lo revisa el eje Código. ✓
- «falla con el sitio…», THEN `fila 1 «- Real:»: …:12` → Task 1, `fails naming capabilities/<fichero>:<línea>`. ✓
- «falla con el sitio…», AND con `estimation.md:12` pasa → el mismo test. ✓
- «falla con el sitio…», AND sin commitear → Task 1, `sees an untracked file`. ✓
- «no cuenta la evidencia…», THEN y AND sin `skills/` → Task 1, `ignores event folders`. ✓
- «reconoce el fichero…», THEN y AND → Task 1, `matches suffix, lines and globs` e `isNamed`. ✓
- «busca solo los literales…», THEN → Task 1, `extracts only quoted literals` y `retiredRows`. ✓
- «no busca un literal vacío ni corto», THEN y AND → Task 1, `warns on short and empty literals`. ✓
- «resume un literal demasiado común» → Task 1, `summarizes a too common literal`. ✓
- «exige la sección…», THEN y AND → Task 1, `fails without the section` y `passes an empty table`. ✓
- «sale con 1 si git falla», THEN y AND → Task 1, `reports a git failure`. ✓
- «busca desde la raíz del repo», THEN y AND → Task 1, `searches from the repo root`. ✓
- Reglas de `cli` (datos, límites, conflicto, avisos) → Task 1, los mismos tests; los textos, literales en «Restricciones globales». ✓
- `feature-flow` «La spec se repasa antes del gate», AND nuevo (citar, correr el verbo hasta que pasa) → Task 2, `co9` GREEN, rúbrica `CO9`. ✓
- `feature-flow`, los AND que siguen (caso contra su THEN, recuentos, pasos, ids, merge sobre copia) → Task 2, controles `co8` y `t1`, y `co7` para las formas. ✓
- Reglas medidas, «search each name…» → Task 2, `measured-rules.test.ts`: la regla sale del Origen, y el Destino existe con RED y GREEN. ✓
- Reglas medidas, «gets one row per hit…» → Task 2, `measured-rules.test.ts`. ✓
- Reglas medidas, «and the id of each roadmap row…» y «For anything retired with numbered steps…» → Task 2, `measured-rules.test.ts` (literal en su sitio). ✓
- Topes de palabras de `sdd-spec-approval` → Task 2, `word-budget.test.ts`. ✓
- Review Focus (5 líneas) → Task 1, los tests con su nombre. ✓

### Task 3 — enmienda 2026-11-30: excluir `specs/`, `releases/` y la propia spec

**Tras**: Task 2
**Modelo**: Native, la sesión
**Tests RED**: hilo principal · `cli/test/spec/retired.slow.test.ts`: «ignores event folders» con `.docs/sdd/specs/`, `.docs/sdd/releases/` y un `specs/a.md` de la raíz que sí falla; «ignores the spec itself» y su variante de monorepo
**Superficies**: tooling
**Verificación**: desde `cli/`, `pnpm exec vitest run test/spec/ --test-timeout 120000` → `Test Files  2 passed (2)`
**Se prueba en la aplicación**: `node cli/bin/sdd.js spec retired --artifact <spec en docs/>` no cuenta la propia spec

**Interfaces**:
- Consume: `checkRetired(specPath, projectRoot)` y `excludedPathspecs(top, project)` de `cli/src/spec/retired.ts`.
- Produce: nada.

**Ficheros**: modificar `cli/src/spec/retired.ts` y `cli/test/spec/retired.slow.test.ts`; `dist/` con `moon run kit:build`.

- [ ] **Step 1: RED** — los tests de arriba fallan.
- [ ] **Step 2: Código**:
  - `EVENT_FOLDERS` toma `CHANGE_FOLDER_NAMES` de `cli/src/cli/layout.ts` (`changes`, `specs`), más `DECISIONS_FOLDER`, `field-reports`, `kit-feedback` y `releases`.
  - `excludedPathspecs` recibe además la ruta del artefacto: `realpath`, relativa a la raíz del repo, con `/` y en `:(exclude,literal)`. Si queda fuera del repo, no añade nada.
- [ ] **Step 3: Verificación y commit**: `feat(cli): sdd spec retired no cuenta specs/, releases/ ni la propia spec`.
