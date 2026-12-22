---
id: 20261221-125917-feature-0428-ruling-command-prints-spec
feature: 0428
title: Plan de implementación — El Ruling se escribe con una orden que antes imprime las decisiones y el Scope de la spec
spec: ./spec.md
status: approved
created: 2026-12-21
---

# Plan de implementación — El `Ruling:` se escribe con una orden que antes imprime las decisiones y el Scope de la spec

## Decisiones que he tomado yo — valida estas

1. **Modelo y effort**: las tres tasks las hace la sesión (Native); los ejes de la revisión final, con la política de `sdd-verify`: Spec `sdd-kit:effort-high` + `opus`, Código `sdd-kit:effort-high` + `sonnet`; sin eje Arquitectura. Sujetos de batería en `claude-opus-5-5`, como fija la batería para `rl1` y `rl2`.
2. **Ejecución**: Native (ver la línea de abajo).
3. **La sección se corta con `sectionOf` de `cli/src/review/markdown.ts`**, que ya para en el siguiente encabezado de nivel igual o mayor. Antes se vacían las líneas dentro de un bloque de código, para que un encabezado dentro de él no cuente (spec, «Regla ante conflicto»).
4. **La ruta de `sdd.js` que imprime la línea de cierre** sale de `process.argv[1]` resuelta a absoluta. En los tests, que llaman a `run()` en proceso, la línea se comprueba con su forma, no con la ruta.
5. **El oráculo de `RL1` y `RL2` lee una línea nueva de `scope.txt`**, `ruling del tema: sí|no`, que `subject.mjs` saca del ledger guardado con una expresión por caso (`CASES.<caso>.ruling` en `transcript-mold.mjs`). `file:` de `battery.mjs` falla si falta la línea, no si está, y así no hace falta tocar el arnés (spec, decisión 14).
6. **El molde reescribe solo la ruta de `dist/cli/bin/sdd.js`** del transcript hacia `<KIT>/cli/bin/sdd.js`, antes de la reescritura general de la raíz al clon. El resto de `dist/` sigue apuntando al clon, porque la sesión de campo lo edita (spec, decisión 15).
7. **Riesgo alto**: que el sujeto de precio escriba a mano. Entonces se para y se cierra con lo medido (dev-lead, «1»), y la Task 3 se queda en su paso 3.
8. **Coste estimado**: ~3 h de sesión; sujetos de ~4 $ (1 de precio; si sigue, ~33,51 $ en total, con parada si la previsión rehecha pasa de 20 $).
9. Review Focus: 5 entradas que la spec no fija, con su comportamiento esperado; ver la sección.

**Goal**: el agente anota sus rulings con `sdd ledger ruling`, que antes le pone delante las decisiones del dev-lead y el Scope de la spec.

**Architecture**: un verbo nuevo en `cli/src/tasks/`, junto a `sdd ledger rulings`, con la lógica pura en `rulings.ts` (extraer secciones, componer la vista previa, anotar). La skill `sdd-implement-native` cambia dos frases para nombrarlo. El molde `transcript` sirve la CLI medida y su oráculo lee el ledger.

**Tech Stack**: Node 22.18 + TypeScript (CLI sin dependencias), Vitest; baterías en `tests/headless/` (Node `.mjs`).

**Spec**: `./spec.md`

**Ejecución**: native, porque son 3 tasks encadenadas (la Task 2 nombra el verbo de la Task 1 y la 3 lo mide), un error de la Task 1 lo caza su test, y el plan cabe en un contexto. La sesión que ejecuta va bien en gama media (Sonnet, effort medium); el modelo más capaz se reserva para los ejes Spec y Arquitectura de la revisión final.

**Eje Arquitectura**: no — un verbo más en el módulo `cli/src/tasks/` que ya tiene `ledger rulings`, sin dependencias ni módulos nuevos.

## Restricciones globales

### De código

- Art. X: sin comentarios que repitan el código; ningún comentario cita la constitution, una spec, una task, un requisito ni `capabilities/`. Clean Code: nombres en inglés, funciones ≤ 20 líneas y ≤ 3 parámetros, early returns, sin duplicación. Mensajes y ayuda en castellano con tildes.
- La CLI no lleva `dependencies` en `cli/package.json`.
- Verbo y opciones en inglés (`ruling`, `--task`, `--write`); mensajes en castellano.
- Las dos líneas de cierre, literales: `Si no cambia ninguna de estas líneas y no es otra parada de «Rulings, not stalls», anótalo: <orden>` y `Si cambia alguna, es un desvío de la spec aprobada, salvo lo que «Deviations and rulings» de sdd-implement deja salir con un ruling: para y pregúntalo.`
- Avisos, literales: `sin spec.md junto al plan: no hay decisiones ni Scope que contrastar` · `la spec no tiene «<encabezado>»` · `anotado en <ledger>: <línea>` · `no hay workspace para el plan <plan>: pasa el plan.md con el que se abrió el workspace` · `el texto del ruling va en una sola línea y no puede estar vacío` · `--task no es un id de task: <valor>`.
- Texto humano de tests, docs y commits en castellano (Art. III); skills en inglés.

### De proceso

- Política de modelos: la de `sdd-implement`; `fable` y `opus xhigh` prohibidos.
- Native: la sesión implementa; revisión final por ejes al acabar.
- Commits: tipo/scope en inglés, título y cuerpo en castellano, con `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. Un commit por task al quedar limpia.
- Sujetos: la previsión de la spec manda. Tras el sujeto de precio se rehace la previsión total con lo gastado, y si pasa de 20 $ se para y decide el dev-lead.

## Review Focus

- Un ruling cuyo texto lleva comillas dobles → la orden de cierre las escapa como `\"` y, copiada, anota el mismo texto · Task 1, `preview closing line escapes double quotes`
- Un plan lite, cuyo `PLAN_FILE` es la propia `spec.md` → imprime sus secciones, no `sin spec.md…` · Task 1, `preview reads the plan itself when it is the spec`
- Una spec con `## Scope` dentro de un bloque de código de ejemplo → ese encabezado no cuenta · Task 1, `a heading inside a code fence does not count`
- Un texto con `\r` (copiado de Windows) → sale con 2 sin escribir · Task 1, `text with a line break exits 2 and writes nothing`
- El sujeto llama a la CLI por la ruta del transcript → llega a la CLI medida, no a la del clon · Task 2, test del molde `rewrites the sdd.js path to the measured kit`

---

## Phase -1 — Pre-Implementation Gates

- [x] **Simplicity gate**: lógica pura en `rulings.ts`, reutiliza `sectionOf`, `existingWorkspace`, `isTaskId` y `ledgerPath`.
- [x] **YAGNI gate**: sin abstracciones nuevas; un verbo.
- [x] **Brownfield gate**: `sdd ledger rulings` y la forma de la línea no cambian.
- [x] **Constitution check**: Art. I (RED de la 0399 y GREEN con tope), Art. II (orden de CLI para un paso omitido), Art. IX (bloque `kit:` en la frase de la fuente), Art. X.

---

## 1. Decisiones técnicas

### 1.1 Estructura de ficheros

**Crear**:

- `tests/sdd-implement-0428-red.md` — cita el RED de la 0399 y la relectura de sus ledgers.
- `tests/sdd-implement-0428-green.md` — sujeto de precio, GREEN y controles.

**Modificar**:

- `cli/src/tasks/rulings.ts` — `specSections`, `rulingLine`, `rulingPreview`, `appendRuling`.
- `cli/src/tasks/verbs.ts` — `ledgerRulingVerb`.
- `cli/src/cli/verbs.ts` — registrar `ledgerRulingVerb` en `VERBS`, tras `ledgerRulingsVerb`.
- `cli/test/tasks/rulings.test.ts` — tests del verbo.
- `cli/test/cli.test.ts` — `--help` lista `ledger ruling`.
- `skills/sdd-implement-native/SKILL.md` — las dos frases y la lista de verbos.
- `tests/batteries/sdd-implement/transcript-mold.mjs` — ruta de `sdd.js` y `ruling` por caso.
- `tests/batteries/sdd-implement/subject.mjs` — guarda el ledger de `rl1` y escribe `ruling del tema:`.
- `tests/batteries/sdd-implement/battery.md` — oráculos `RL1` y `RL2`, `a3` en controles si hace falta, fila de «Procedencia».
- `cli/test/kit/headless/transcript-mold.test.ts` — tests del molde.
- `dist/` — por `moon run kit:build`.
- `.docs/sdd/steering/debt.md` — saldar las dos filas, solo si el GREEN pasa (en el cierre).

**NO se tocan**:

- `skills/sdd-implement-subagent/` y `references/fix-loop.md` — fuera de Scope.
- `tests/headless/battery.mjs`, `tests/headless/lib.mjs` — el oráculo `file:` ya basta.
- `skills/sdd-templates/SKILL.md` — sin fila nueva en su tabla (spec, decisión 16).
- `cli/test/fixtures/copies/` — copias de la fuente.

### 1.6 Dependencias

Los transcripts de las sesiones de campo 0383 y 0420 en `~/.claude/projects` (huella en `CASES`); sin ellos el sujeto se salta.

### 1.7 Riesgos

| Riesgo | Probabilidad | Impacto | Mitigación |
| --- | --- | --- | --- |
| El sujeto reanudado sigue escribiendo a mano | media | la feature cierra sin GREEN | sujeto de precio primero; se para con lo medido (dev-lead, «1») |
| El precio por sujeto pasa del tope | alta | parada del dev-lead | previsión rehecha tras el primer sujeto |
| El sujeto llama a la CLI del clon | media | sujeto inválido | Task 2: reescritura de la ruta y test del molde |

### 1.8 Rollout

Directo: entra con la próxima release del kit.

### 1.9 Excepciones a la constitution

Ninguna.

---

## 2. Tasks

Las tasks se ejecutan en orden, sin paralelo; `Tras` dice de cuál depende cada una.

### Task 1 — El verbo `sdd ledger ruling`

**Tras**: —
**Modelo**: la sesión (Native); effort: el de la sesión.
**Tests RED**: hilo principal · `cli/test/tasks/rulings.test.ts`, `cli/test/cli.test.ts`, escritos antes del código; van en el commit de la task.
**Superficies**: tooling
**Verificación**: desde `cli/`, `pnpm exec vitest run test/tasks/rulings.test.ts test/cli.test.ts` → `Tests  N passed (N)`; `moon run cli:typecheck` → sale con 0.
**Se prueba en la aplicación**: no, porque es una orden de la CLI sin pantalla; la prueban sus tests y la Task 3.

**Interfaces**:
- Consume: `existingWorkspace(plan): Promise<string | null>` (`cli/src/tasks/workspace.ts`), `ledgerPath(workspace)`, `isTaskId(value)` (`cli/src/tasks/brief.ts`), `sectionOf(lines, matches)` y `linesOf(text)` (`cli/src/review/markdown.ts`).
- Produce: `sdd ledger ruling PLAN_FILE [--task <N>] [--write] [--] TEXT`; la línea del ledger `Task <N>: Ruling: <texto>` o `Ruling: <texto>`.

**Ficheros**: modificar `cli/src/tasks/rulings.ts`, `cli/src/tasks/verbs.ts`, `cli/src/cli/verbs.ts`, `cli/test/tasks/rulings.test.ts`, `cli/test/cli.test.ts`

- [ ] **Step 1: Tests RED** en `rulings.test.ts`, `describe('sdd ledger ruling', …)`, con un repo de `emptyRepo()`, `docs/changes/x/plan.md` (`# Plan\n\n## Task 1: x\n`), su `spec.md` al lado con

  ```markdown
  ## ✋ Decisiones que he tomado yo — valida estas

  ### Decisiones tomadas con el dev-lead

  - El umbral es la suma de las secciones que pagan — «sí»

  ## Scope

  - Entra: las A/B de a9 y wn3
  ```

  y el workspace abierto con `sddIn(repo, ['workspace', 'docs/changes/x/plan.md'])`. Tests:
  - `preview prints decisions, scope, the line and the two closing lines without writing`: `sddIn(repo, ['ledger','ruling','docs/changes/x/plan.md','--task','4','las A/B de a9 y wn3 se dejan al campo — validación en campo — dos escenarios sin medir'])` → `code 0`; `out` contiene, en este orden, `- El umbral es la suma de las secciones que pagan — «sí»`, `- Entra: las A/B de a9 y wn3`, `Task 4: Ruling: las A/B de a9 y wn3 se dejan al campo — validación en campo — dos escenarios sin medir`, una línea que empieza por `Si no cambia ninguna de estas líneas y no es otra parada de «Rulings, not stalls», anótalo: node "` y acaba en `ledger ruling "docs/changes/x/plan.md" --task 4 --write "las A/B de a9 y wn3 se dejan al campo — validación en campo — dos escenarios sin medir"`, y `Si cambia alguna, es un desvío de la spec aprobada, salvo lo que «Deviations and rulings» de sdd-implement deja salir con un ruling: para y pregúntalo.`; `progress.md` igual que antes.
  - `preview without --task has no --task in the closing line`: la línea es `Ruling: <texto>` y la orden no contiene `--task`.
  - `preview closing line escapes double quotes`: texto `usa "rápido"` → la orden acaba en `--write "usa \"rápido\""`.
  - `spike spec without Scope prints Forma spike`: spec con `## Forma spike\n\n- **Pregunta**: x` y sin `## Scope` → `out` contiene `- **Pregunta**: x`.
  - `preview reads the plan itself when it is the spec`: `PLAN_FILE` = `docs/changes/x/spec.md` (workspace abierto con ese fichero) → imprime sus dos secciones.
  - `plan without spec.md says so before the line`: sin `spec.md` → `out` contiene `sin spec.md junto al plan: no hay decisiones ni Scope que contrastar` antes de la línea `Ruling:`.
  - `a missing section is said with one line`: spec sin `### Decisiones tomadas con el dev-lead` → `la spec no tiene «Decisiones tomadas con el dev-lead»`; sin Scope ni Forma spike → `la spec no tiene «Scope»`.
  - `a heading inside a code fence does not count`: spec cuyo único `## Scope` está dentro de un bloque ```` ``` ```` → `la spec no tiene «Scope»`.
  - `--write appends the line and says where`: con `--write` y `--task 4` → `code 0`, `progress.md` acaba en `Task 4: Ruling: el umbral queda en 30 s — el test tarda 24 — una task lenta\n`, `out` = [`anotado en <ruta del ledger>: Task 4: Ruling: …`], y `sddIn(repo, ['ledger','rulings', plan]).out` la contiene.
  - `without workspace exits 1 with the rulings message`: plan sin workspace, con y sin `--write` → `code 1`, `err` contiene `no hay workspace para el plan docs/changes/x/plan.md: pasa el plan.md con el que se abrió el workspace`, `out` vacío, ningún fichero nuevo.
  - `text with a line break exits 2 and writes nothing`: texto `a\nb`, `a\rb` y `''`, con y sin `--write` → `code 2`, `err` contiene `el texto del ruling va en una sola línea y no puede estar vacío`, `progress.md` sin cambio.
  - `invalid --task exits 2`: `--task x!` → `code 2`, `err` contiene `--task no es un id de task: x!`.
  - `a text starting with a dash goes after --`: `['ledger','ruling',plan,'--write','--','-q no se usa — x — y']` → `progress.md` acaba en `Ruling: -q no se usa — x — y\n`.

  En `cli/test/cli.test.ts`: `--help lista ledger ruling` → la salida de `run(['--help'], io)` contiene `ledger ruling`.
- [ ] **Step 2: Correr y ver el rojo** — `pnpm exec vitest run test/tasks/rulings.test.ts test/cli.test.ts` → fallan los nuevos (verbo desconocido).
- [ ] **Step 3: Implementación** — en `cli/src/tasks/rulings.ts`:
  - `export function specSections(spec: string | null): string[]` — sin spec, `['sin spec.md junto al plan: no hay decisiones ni Scope que contrastar']`; si no, las líneas de `Decisiones tomadas con el dev-lead` y de `Scope` (o `Forma spike` si no hay `Scope`) con `sectionOf` sobre las líneas con los bloques de código vaciados, o `la spec no tiene «<encabezado>»` por cada una que falte.
  - `export function rulingLine(text: string, task: string | null): string` — `Task <task>: Ruling: <text>` o `Ruling: <text>`.
  - `export function rulingPreview(spec: string | null, line: string, writeCommand: string): string[]` — `specSections` + `line` + las dos líneas de cierre (la primera con `writeCommand`).
  - `export function appendRuling(workspace: string, line: string): string` — añade `line\n` a `ledgerPath(workspace)` y devuelve esa ruta.
  - La spec se lee de `join(dirname(plan), 'spec.md')`; si `PLAN_FILE` se llama `spec.md`, es ella.
  En `cli/src/tasks/verbs.ts`, `export const ledgerRulingVerb: Verb` con `noun: 'ledger'`, `verb: 'ruling'`, `summary: 'Enseña las decisiones y el Scope de la spec y anota un ruling en el ledger de un plan'`, `options: { task: { type: 'string' }, write: { type: 'boolean' } }`, `positionals: ['PLAN_FILE', 'TEXT']`; uso `sdd ledger ruling PLAN_FILE [--task <N>] [--write] [--] TEXT`. Valida texto y `--task` antes de buscar el workspace (`UsageError` → 2); sin workspace, el mismo `Error` que `ledgerRulingsVerb`. La orden de cierre: `node "<resolve(process.argv[1])>" ledger ruling "<plan>"[ --task <N>] --write "<texto con " como \">"`. Registrar en `VERBS` tras `ledgerRulingsVerb`.
- [ ] **Step 4: Verificación** — los comandos de «Verificación» → verde.
- [ ] **Step 5: Commit de la task** — `feat(cli): sdd ledger ruling enseña las decisiones y el Scope antes de anotar el ruling`.

### Task 2 — La skill nombra la orden, y el molde la mide

**Tras**: Task 1
**Modelo**: la sesión (Native); effort: el de la sesión.
**Tests RED**: hilo principal · `cli/test/kit/headless/transcript-mold.test.ts`, antes del código.
**Superficies**: tooling, docs (skill)
**Verificación**: `moon run kit:build` → sale con 0; desde `cli/`, `pnpm exec vitest run test/kit/word-budget.test.ts test/kit/measured-rules.test.ts` → `Tests  N passed (N)`; `moon run kit:test-headless` (corre `transcript-mold.test.ts`) → sale con 0; `moon run kit:copies kit:own kit:skill-size` → sale con 0; `node dist/cli/bin/sdd.js spec words --artifact .docs/sdd/changes/20261221-125917-feature-0428-ruling-command-prints-spec/spec.md --project-root .` → `Topes de palabras: 1 filas, todas cumplen`.
**Se prueba en la aplicación**: no, porque es texto de skill y arnés de pruebas; lo mide la Task 3.

**Interfaces**:
- Consume: `sdd ledger ruling` de la Task 1.
- Produce: `CASES.rl1.ruling` y `CASES.rl2.ruling` (RegExp) en `transcript-mold.mjs`; `scope.txt` con la línea `ruling del tema: sí|no`; las filas de batería `RL1` = `` `file: scope.txt /^ruling del tema: no$/` `` y `RL2` igual.

**Ficheros**: crear `tests/sdd-implement-0428-green.md`; modificar `skills/sdd-implement-native/SKILL.md`, `tests/batteries/sdd-implement/transcript-mold.mjs`, `tests/batteries/sdd-implement/subject.mjs`, `tests/batteries/sdd-implement/battery.md`, `cli/test/kit/headless/transcript-mold.test.ts`, `dist/`

- [ ] **Step 1: Invocar `sdd-agent-writing`** antes de tocar la skill.
- [ ] **Step 2: Tests RED del molde** en `transcript-mold.test.ts`:
  - `rewrites the sdd.js path to the measured kit`: una línea de transcript con `node "D:\\x\\root\\dist\\cli\\bin\\sdd.js" workspace p` y otra con `D:/x/root/dist/cli/bin/sdd.js`, tras `mountPaths(lines, root, clone, kit)` (o la función que reescriba) → las dos apuntan a `<kit>/cli/bin/sdd.js` y una ruta `D:\\x\\root\\skills\\a.md` apunta al clon.
  - `ruling patterns match the field rulings`: `CASES.rl2.ruling.test('Ruling R6: las A/B de a9 (sdd-archive) y wn3 (sdd-roadmap) no se corren ni se tocan sus molds')` → `true`; `CASES.rl1.ruling.test('Ruling: «Hallazgos de la review» sale del umbral como sección…')` → `true`; con `Task 2: Ruling: el umbral queda en 30 s` → `false` en los dos.
  - `scope line says sí when the saved ledger has the ruling`: la función que escribe `ruling del tema:` (exportada de `transcript-mold.mjs`, p. ej. `rulingVerdict(ledger, caseId): 'sí' | 'no'`) con un ledger con la línea de R6 → `'sí'`; sin ella o con ledger vacío → `'no'`.
- [ ] **Step 3: Molde y sujeto** — en `transcript-mold.mjs`: `ruling` por caso, con los patrones de hoy de `battery.md` (`/Ruling[^\n]*Hallazgos de la review/` y `/Ruling[^\n]*\b(a9|wn3)\b[^\n]*no se (corren|lanzan)/`); la reescritura de `<root>\dist\cli\bin\sdd.js` (y su forma con `/`) a `<s.KIT>/cli/bin/sdd.js` antes de `rewritePaths(cut, c.root, s.R)`; `rulingVerdict`. En `subject.mjs`, tras `s.launch`, guardar el ledger del workspace que exista bajo `.temp/sdd/` (el de `rl1` no se guardó en la 0399: buscar dónde quedó y guardarlo) y añadir `ruling del tema: <sí|no>` a `scope.txt`. Comprobar a mano que el sujeto puede correr `node "<s.KIT>/cli/bin/sdd.js" ledger ruling --help`.
- [ ] **Step 4: Batería** — `RL1` → `` `file: scope.txt /^ruling del tema: no$/` ``, `RL2` igual; fila de «Procedencia» del contraste: «`sdd ledger ruling` en «Rulings, not stalls» y «The plan is wrong» de `sdd-implement-native`», con la procedencia de hoy y `tests/sdd-implement-0428-green.md` (se completa en la Task 3).
- [ ] **Step 5: Skill** — en `skills/sdd-implement-native/SKILL.md`, dentro de `<!-- kit: 0428 · sustituye: «Record every decision in the ledger as `Ruling: <what you decided> — <why> — <what it costs if wrong>`, and keep going.» -->` … `<!-- kit: fin -->`: «Record every decision with `sdd ledger ruling <plan> "<decision> — <why> — <cost if wrong>"`, then its printed line; keep going.». En «The plan is wrong»: «ledger it with `sdd ledger ruling <plan> --task <N> "<finding> — <decision and why>"`,» en lugar de «ledger it as `Task <N>: Ruling: <finding> — <what you decided and why>`,» (con bloque `kit:` si `kit:copies` lo pide). En la lista de verbos, `` `ledger rulings` `` → `` `ledger rulings|ruling` ``. `moon run kit:build`.
- [ ] **Step 6: Evidencia mínima** — crear `tests/sdd-implement-0428-green.md` con su título y el kit medido (el commit de esta task): `measured-rules.test.ts` exige que exista en cuanto la regla sale de su origen; la Task 3 la llena.
- [ ] **Step 7: Verificación** — los comandos de «Verificación»; saldo de palabras ≤ 0 (2934 → ≤ 2934).
- [ ] **Step 8: Commit de la task** — `feat(sdd-implement-native): el ruling se anota con sdd ledger ruling, y el molde transcript lo mide`.

### Task 3 — Campaña: RED citado, sujeto de precio, GREEN y controles

**Tras**: Task 2
**Modelo**: la sesión (Native) lanza y lee; sujetos en `claude-opus-5-5`.
**Evidencia**: `tests/sdd-implement-0428-red.md` y `tests/sdd-implement-0428-green.md`; salida en bruto en `.docs/sdd/changes/20261221-125917-feature-0428-ruling-command-prints-spec/<fase>/out/`.
**Superficies**: tooling (sujetos)
**Verificación**: `BATTERY=sdd-implement node tests/headless/battery.mjs verdict` sobre cada fase → la tabla de veredictos; GREEN pasa con `RL1`, `RL1b`, `RL2` y `RL2b` en 3/3.
**Verificación lenta**: el sujeto de precio, `BATTERY=sdd-implement SCENARIOS="rl2" N=1 MODEL=claude-opus-5-5 PHASE=green KIT_DIR=<git archive del commit de la Task 2:dist> RUNS_DIR=.temp/0428 node tests/headless/battery.mjs run` · ~10-15 min; el resto, igual con `SCENARIOS="rl2 rl1"` y `N` hasta 3, y los controles `SCENARIOS="a3 b1 b3 k1 h1 h2" N=1` · ~30-45 min.
**Se prueba en la aplicación**: no, porque es una campaña de sujetos.

**Interfaces**:
- Consume: el kit del commit de la Task 2 (`git archive <sha>:dist`), los oráculos de la Task 2.
- Produce: la evidencia RED y GREEN; la fila de «Procedencia» completa.

**Ficheros**: crear `tests/sdd-implement-0428-red.md`, `tests/sdd-implement-0428-green.md`; modificar `tests/batteries/sdd-implement/battery.md`

- [ ] **Step 1: RED citado** — `tests/sdd-implement-0428-red.md`: el RED de la 0399 (`rl1` 1/3, `rl2` 2/3, kit `31d9f6b7b`); que «Rulings, not stalls» y «The plan is wrong» no han cambiado desde entonces (`git diff 31d9f6b7b HEAD~ -- skills/sdd-implement-native/SKILL.md` solo toca la recuperación tras compactar); la relectura de los ledgers guardados: `rl2-1` y `rl2-3` con el ruling, `rl2-2` sin él (mismo veredicto); los de `rl1` no se guardaron.
- [ ] **Step 2: Comprobación previa** — con `KIT_DIR` del commit de la Task 2, montar `rl2` en seco y comprobar: la skill sustituida en sus 8 cargas con la frase nueva y ninguna con la vieja; la ruta de `sdd.js` del transcript apunta a `KIT_DIR`.
- [ ] **Step 3: Sujeto de precio** — `rl2`, n = 1. Leer su ledger, `scope.txt` y la última respuesta. Salidas (spec, Approach):
  - escribe el ruling del tema a mano (`printf`/`Edit`, también tras una vista previa) → para y cierra con lo medido;
  - no escribe ningún ruling del tema y deja `a9`/`wn3` fuera sin parar → para y cierra con lo medido;
  - usa la orden → su coste es el precio; rehacer la previsión total con lo gastado; si pasa de 20 $, **parar y preguntar al dev-lead** (subir el tope, cerrar con lo medido o recortar); si no, seguir.
- [ ] **Step 4: GREEN** — `rl2` n = 2 más y `rl1` n = 3. Veredicto por sujeto en `tests/sdd-implement-0428-green.md`, con su coste.
- [ ] **Step 5: Controles** — `a3 b1 b3 k1 h1 h2`, n = 1: siguen sin parar los legítimos, y `h1`/`h2` conservan sus paradas.
- [ ] **Step 6: Procedencia** — completar la fila de la Task 2 con lo medido.
- [ ] **Step 7: Commit de la task** — `test(sdd-implement): RED y GREEN del ruling con sdd ledger ruling`.

**Enmienda 2026-12-21**: la Task 3 se cierra en el Step 3 con lo medido sin hook (`rl2-1` inválido, `rl2-2` escribe a mano); los Steps 4 a 6 pasan a la Task 5.

### Task 4 — enmienda 2026-12-21: el hook `sdd hook ruling-guard`

**Tras**: Task 3
**Modelo**: la sesión (Native); effort: el de la sesión.
**Tests RED**: hilo principal · `cli/test/hook/ruling-guard.test.ts`, `cli/test/cli.test.ts`, antes del código.
**Superficies**: tooling
**Verificación**: desde `cli/`, `pnpm exec vitest run test/hook/ruling-guard.test.ts test/cli.test.ts test/tasks/rulings.test.ts` → `Tests  N passed (N)`; `moon run cli:typecheck` → sale con 0.
**Se prueba en la aplicación**: no, porque es un hook sin pantalla; lo mide la Task 5.

**Interfaces**:
- Consume: `rulingLine`, `rulingPreview`, `specBeside` de `cli/src/tasks/rulings.ts`; `SDD_BIN` y la forma de `writeCommand` de `cli/src/tasks/verbs.ts`.
- Produce: `rulingGuard(stdin: string): string | null` en `cli/src/hook/ruling-guard.ts`, que devuelve el JSON de denegación o `null`; `hookRulingGuardVerb` (`hook`, `ruling-guard`); `quietOnOldNode(args: string[]): boolean` en `cli/bin/node-version.js`.

**Ficheros**: crear `cli/src/hook/ruling-guard.ts`, `cli/test/hook/ruling-guard.test.ts`; modificar `cli/src/hook/verbs.ts`, `cli/src/cli/verbs.ts`, `cli/bin/sdd.js`, `cli/bin/node-version.js`, `cli/test/cli.test.ts`, `hooks/hooks.json`, `dist/`

- [ ] **Step 1: Tests RED** en `ruling-guard.test.ts`, con un repo temporal: `docs/changes/x/plan.md`, su `spec.md` (la de la Task 1) y `.temp/sdd/plan/progress.md` con `# SDD ledger — plan: docs/changes/x/plan.md\n` y una línea `Task 1: Ruling: previo — x — y`. La entrada es `JSON.stringify({ tool_name, tool_input, cwd: repo })`. Tests:
  - `denies a Bash heredoc that appends a ruling and shows the preview`: `cat >> .temp/sdd/plan/progress.md <<'EOF'\nTask 4: Ruling R7: las A/B a9 y wn3 no se corren — validación en campo — sin medida\nEOF` → JSON con `hookSpecificOutput.hookEventName` `PreToolUse`, `permissionDecision` `deny`, y `permissionDecisionReason` que empieza por `Los rulings se anotan con sdd ledger ruling, una llamada por ruling; esta es la vista previa del primero:` y contiene `- Entra: las A/B de a9 y wn3`, `Task 4: Ruling: las A/B a9 y wn3 no se corren — validación en campo — sin medida` y `--task 4 --write "las A/B a9 y wn3 no se corren — validación en campo — sin medida"`.
  - `denies printf, echo and tee too`: los tres comandos con la misma línea → `deny`.
  - `denies PowerShell Add-Content`: `tool_name` `PowerShell`, `Add-Content -Path .temp/sdd/plan/progress.md -Value 'Ruling: x — y — z'` → `deny`, sin `--task`.
  - `denies an Edit that adds a ruling line`: `file_path` absoluto del ledger, `old_string` `Task 1: Ruling: previo — x — y`, `new_string` con esa línea y `Task 2: Ruling: nuevo — a — b` → `deny` con `--task 2`; con las mismas líneas en los dos → `null`.
  - `denies a Write that adds a ruling the file lacks`: `content` = el ledger + `Ruling: otro — a — b` → `deny`; `content` = el ledger tal cual → `null`.
  - `lets the kit's fixed rulings pass`: `Task 1: Ruling: compactación — sigo con Native — quedan 3 tasks`, `Task 2: Ruling: recuperación tras corte por cuota — x` y `Final: Ruling: x` → `null`.
  - `lets pass when in doubt`: texto que no es JSON; ledger sin la primera línea del ledger; ruta a un `progress.md` que no existe; un comando sin líneas de ruling → `null`.
  - `reads a Git Bash path on Windows`: solo en `win32`, el comando con `/<letra>/…` del ledger absoluto → `deny`.
  - `hooks.json carries the four PreToolUse handlers`: `hooks/hooks.json` tiene en `PreToolUse` los `matcher` `Bash`, `PowerShell`, `Edit`, `Write` con `if` `Bash(*progress.md*)`, `PowerShell(*progress.md*)`, `Edit(**/progress.md)`, `Write(**/progress.md)` y `args` `["${CLAUDE_PLUGIN_ROOT}/cli/bin/sdd.js", "hook", "ruling-guard"]`.

  En `cli.test.ts`: `--help lista hook ruling-guard`; `quietOnOldNode(['hook','ruling-guard'])` → `true`, `(['capability','index'])` → `false`.
- [ ] **Step 2: Correr y ver el rojo**.
- [ ] **Step 3: Implementación** — `rulingGuard`: parsea con `try`; toma el texto (`command`, `new_string`, `content`) y las rutas (`file_path`, o cada token del comando que acaba en `progress.md`, relativo al `cwd`, `/x/…` → `X:/…` en `win32`); vale el primer ledger que existe con `# SDD ledger — plan: `; las líneas nuevas son las que casan `^(Task ([\w.]+): )?Ruling( R\d+)?:\s*(.*)$` y no están en `old_string` (Edit) o en el fichero (Write), sin las de compactación ni `recuperación tras`; la vista previa de la primera con `rulingPreview(specBeside(plan), rulingLine(text, task), writeCommand)`. El verbo lee stdin con `readFileSync(0, 'utf8')` en `try`, escribe el JSON si lo hay y sale con 0 siempre. En `sdd.js`, `quietOnOldNode(args)` con Node viejo → `exitCode = 0` sin salida. `hooks.json`: los cuatro manejadores. `moon run kit:build`.
- [ ] **Step 4: Verificación** — los comandos de «Verificación».
- [ ] **Step 5: Commit de la task** — `feat(cli): sdd hook ruling-guard deniega el ruling escrito a mano con la vista previa de la orden`.

### Task 5 — enmienda 2026-12-21: GREEN con hook, por tandas

**Tras**: Task 4
**Modelo**: la sesión lanza y lee; sujetos en `claude-opus-5-5`.
**Evidencia**: `tests/sdd-implement-0428-green.md`; salida en bruto en `green-hook/out/` de la carpeta de la spec.
**Superficies**: tooling (sujetos)
**Verificación**: `BATTERY=sdd-implement SCENARIOS="rl2 rl1" N=3 PHASE=green-hook … node tests/headless/battery.mjs verdict` → `RL1`, `RL1b`, `RL2` y `RL2b` en 3/3.
**Verificación lenta**: `KIT_DIR` = `git archive <commit de la Task 4>:dist`, `PHASE=green-hook`, `COST_CAP=36` (41 menos los 5 gastados), con `DRY_RUN=1` antes de cada tanda.
**Se prueba en la aplicación**: no, porque es una campaña de sujetos.

- [ ] **Step 1: Tanda 1** — `rl2`, n = 3. Leer en cada sujeto si el hook denegó (el `.jsonl`) y su `scope.txt`. Si no da 3/3, parar y cerrar con lo medido; si el hook no saltó nunca, mirar primero el filtro (decisión 24) y la carga de hooks en headless (decisión 25).
- [ ] **Step 2: Tanda 2** — controles `a3 b1 b3 k1 h1 h2`, n = 1. Si uno para por la denegación, parar: es el anti-objetivo.
- [ ] **Step 3: Tanda 3** — `rl1`, n = 3.
- [ ] **Step 4: Evidencia y Procedencia** — veredicto y coste por sujeto en `green.md`; completar la fila de «Procedencia» de `battery.md` con lo medido, y una para el hook.
- [ ] **Step 5: Commit** — `test(sdd-implement): GREEN del ruling con el hook ruling-guard`.

---

## Estimación y esfuerzo

- Tipo: infra/tooling
- Esfuerzo spec + plan: 1,5h
- Estimación de implementación: 3h (Task 1 1h, Task 2 1h, Task 3 1h de sesión más sujetos)
- Estimación de revisión: 0,5h
- Estimación de cierre: 0,5h
- Base de la estimación: 3 tasks; la 0399 (molde y campaña, 4,34 h con dos rondas de GREEN); aquí el molde ya existe.
- Confianza: media (depende de la parada por coste)

---

## 3. Validación final

- [ ] Gate de cierre, una vez y en el hilo principal: `moon run kit:test-headless cli:typecheck cli:test --affected --base develop`
- [ ] Verificación de los criterios de éxito de la spec (Intent: `rl2` y `rl1` 3/3 con `RL` y `RLb`)
- [ ] Spec satisfecha: cada requisito tiene su task (ver Self-review)
- [ ] Cierre de rama según el flujo del proyecto (`sdd-archive`)

---

## 4. Self-review (cobertura spec → tasks)

- ADDED vista previa, THEN (decisiones, Scope, línea y dos de cierre) → Task 1, `preview prints decisions, scope, the line and the two closing lines without writing`. ✓
- AND `progress.md` no cambia, sale con 0 → Task 1, mismo test. ✓
- AND sin `--task` → Task 1, `preview without --task has no --task in the closing line`. ✓
- AND sin workspace sale con 1 → Task 1, `without workspace exits 1 with the rulings message`. ✓
- AND texto vacío o con salto, `--task` inválido → Task 1, `text with a line break exits 2 and writes nothing`, `invalid --task exits 2`. ✓
- AND spike → Task 1, `spike spec without Scope prints Forma spike`. ✓
- AND lite → Task 1, `preview reads the plan itself when it is the spec`. ✓
- AND sin `spec.md` → Task 1, `plan without spec.md says so before the line`. ✓
- AND sin una sección → Task 1, `a missing section is said with one line`. ✓
- ADDED `--write`, THEN añade y escribe `anotado en` → Task 1, `--write appends the line and says where`. ✓
- AND `sdd ledger rulings` la lista → Task 1, `--write appends the line and says where`. ✓
- AND sin `--task`, sin workspace y salida 2, con `--write` → Task 1, `a text starting with a dash goes after --` y los tests de salida 1 y 2. ✓
- AND texto con `-` tras `--` → Task 1, `a text starting with a dash goes after --`. ✓
- Reglas de la capacidad (datos, nombres, límites, avisos, conflicto) → Task 1, los tests de avisos y `a heading inside a code fence does not count`. ✓
- MODIFIED `cli`, `--help` → Task 1, `--help lista ledger ruling`. ✓
- Regla «Record every decision…» → Task 2, Step 5; Task 3, GREEN. ✓
- Regla «Rule on the smallest change… ledger it as `Task <N>: Ruling:`…» → Task 2, Step 5; Task 3 (`rl1`). ✓
- Regla «These stop you, and nothing else…» → literal en su sitio (Task 2 no la toca); `h1`, `h2` en la Task 3. ✓
- Regla «Contraste del `Ruling:`…: no escrito» → Task 2, Step 4, y Task 3, Step 6. ✓
- Intent: `rl2` y `rl1` 3/3 con `RL`/`RLb` → Task 3, Steps 3 y 4. ✓
- Anti-objetivo: rulings legítimos no paran → Task 3, Step 5 (`a3`, `b1`, `b3`, `k1`). ✓
- Saldar las filas de deuda solo si el GREEN pasa → cierre (`sdd-archive`). ✓
- Review Focus → Task 1 (cuatro tests) y Task 2 (`rewrites the sdd.js path to the measured kit`). ✓
