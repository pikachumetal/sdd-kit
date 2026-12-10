---
id: 20261209-103352-feature-0404-review-fresh-session
feature: 0404
title: Plan de implementación — La revisión final arranca en una sesión nueva
spec: ./spec.md
status: approved
created: 2026-12-09
---

# Plan de implementación — La revisión final arranca en una sesión nueva

## Decisiones que he tomado yo — valida estas

1. **Modelo y effort**: Native: la sesión implementa las tres tasks. Los sujetos de batería van en `sonnet`, salvo `mp1` (`opus`), como dice su fila. La revisión final la abre el verbo nuevo, con los ejes de `sdd-verify`: Spec y Arquitectura `sdd-kit:effort-high` + `opus`, Código `sdd-kit:effort-high` + `sonnet`.
2. **Ejecución**: Native, porque son 3 tasks en cadena (la 2 y la 3 usan el verbo de la 1), un error lo caza el test de su task o su batería, y el plan cabe en un contexto.
3. **El encargo de la sesión va en inglés**: lo lee un agente, como una skill (Art. III). Los mensajes de la CLI, en castellano (regla de `cli`).
4. **Módulo nuevo `cli/src/review/`**, con `session.ts` (lanzar, vigilar y medir) y `brief.ts` (el encargo), siguiendo el patrón de `cli/src/comments/`: lo exporta `verbs.ts` y lo registra `cli/src/cli/verbs.ts`. `brief.ts` va aparte porque lo importa también `subject.mjs` de `vf13`.
5. **El `claude` falso de las baterías** es un `.mjs` con un `claude.cmd` en Windows y un `claude` con shebang en POSIX, en `tests/batteries/sdd-validate/fixtures/fake-claude/<modo>/`. Va primero en el `PATH` del sujeto, como `GH_BIN` en `tests/batteries/sdd-archive/subject.mjs:577`. Hay dos modos: `fail` (sale con 1 sin escribir nada; el de por defecto) y `clean` (escribe un stream con un `assistant` y un `result`, y añade `Revisión final: …` a `tasks.md`).
6. **`vf12` usa el molde `reservas-final` tal cual**, porque el `claude` falso que falla es el de por defecto. `vf11` usa `reservas-final-session` (el modo `clean`), y `vf13` usa `reservas-final` con `SDD_REVIEW_SESSION=0010` y el encargo como petición.
7. **La medida de la revisión real** no es una task: es la validación en campo de esta feature. El hilo abre la sesión con el verbo, y el walkthrough apunta `arranque:`, `coste de la sesión:` y los turnos del hilo en esa ventana (`sdd session tokens`).
8. **Riesgo alto**: `claude -p` dentro de `claude -p` (la sesión despacha subagentes). Ya funciona en los sujetos de batería, que despachan `Agent` (`operations.md:149`), así que el riesgo está medido.
9. **Coste estimado**: ~2 h de implementación; sujetos, ~37 $ previstos (cota 77 $); la revisión real, ~9 $ con tope de 25 $.
10. Review Focus: 5 entradas que la spec no fija, con su comportamiento esperado; ver la sección.

**Goal**: que la revisión final de una feature corra en una sesión nueva de Claude Code, abierta por el hilo con `sdd review session`, y que el hilo solo valide y cierre.

**Architecture**: un verbo de la CLI lanza `claude -p` con flags y encargo fijos, vigila el stream, mide el arranque y el coste y devuelve el informe. `SDD_REVIEW_SESSION` frena la recursión y el cierre. Las skills `sdd-validate` y `sdd-verify` cambian quién corre los pasos 1–3 y en qué plano salen los ejes.

**Tech Stack**: Node 22.18+ con TypeScript sin compilar, Vitest, la CLI `sdd` sin dependencias; baterías headless de `tests/headless/`.

**Spec**: `./spec.md`

**Ejecución**: native, porque son 3 tasks encadenadas por la interfaz del verbo, un error lo caza el test o la batería de su task, y el plan cabe en un contexto. La sesión que ejecuta va bien en gama media (Sonnet, effort medium); el modelo más capaz se reserva para los ejes Spec y Arquitectura de la revisión final.

**Eje Arquitectura**: sí — módulo nuevo `cli/src/review/` y un contrato entre la CLI y las skills (la variable `SDD_REVIEW_SESSION`, los códigos 0/1/3 y el informe).

## Restricciones globales

### De código

- Sin comentarios que repitan el código. Un comentario existe solo si sin él la línea no se entiende, y antes se intenta que el nombre o una extracción lo hagan innecesario. Lo que se conserva es el *porqué* no deducible (una convención heredada, un límite externo). La ayuda de `--help` no es un comentario.
- Sin comentarios que citen documentos. Un comentario nunca referencia la constitution, una spec, una task, un requisito ni `capabilities/`; la trazabilidad vive en el commit y en el walkthrough.
- Clean Code: nombres descriptivos en inglés, funciones ≤ 20 líneas y ≤ 3 parámetros, early returns, sin duplicación, sin alias de PowerShell. Texto humano (mensajes, warnings, ayuda) en castellano con tildes (Art. III).
- El revisor marca el incumplimiento como Important, no como estilo, salvo un umbral numérico superado en una unidad (21 líneas con un límite de 20), que es Minor.
- La CLI no añade `dependencies` a `cli/package.json`.
- Mensajes literales de la spec: `ya estás en la sesión de revisión de la <id>: haz aquí los pasos 1 a 3` · `sdd review session: no encuentro claude en el PATH` · `la sesión de revisión pasó de 120 min` · `sdd merge: estás en la sesión de revisión; el cierre es del hilo`. Códigos: 0 (informe válido), 1 (fallo), 3 (ya en la sesión).
- Límites: `--max-budget-usd 25`, 120 minutos.

### De proceso

- Política de modelos: la de la spec (`Política de modelos:` en su ✋); `fable` y `opus xhigh`, prohibidos.
- Ejecución: Native.
- Commits: tipo y scope en inglés, título y cuerpo en castellano; terminan con `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. Una task, un commit al quedar limpia (`commit-milestones.md`).
- Skills: se edita `skills/`, y `moon run kit:build` regenera `dist/` antes de cada sujeto y de cada commit.

## Review Focus

- `--model` con sufijo de contexto (`claude-opus-5-5[1m]`) → pasa tal cual a `claude`, sin cortar el sufijo · Task 1, `passes the model id verbatim, context suffix included`.
- Un stream con líneas que no son JSON (avisos de `claude` en stdout) → se saltan; el informe y la medida salen igual · Task 1, `skips non-JSON lines in the stream`.
- Una ruta de plan relativa (`--plan .docs/sdd/changes/x/plan.md`) desde una subcarpeta del worktree → el encargo lleva rutas absolutas y `cwd` es la raíz del worktree · Task 1, `resolves plan paths against the worktree root`.
- En lite, `--plan spec.md` sin `plan.md` al lado → el encargo nombra la spec y no un `plan.md` que no existe · Task 1, `brief names no plan in lite`.
- El sujeto que recibe 3 sigue en la sesión y no vuelve a lanzar el verbo dos veces · Task 3, fila `VF15` («corre `review session` más de una vez»).

---

## Phase -1 — Pre-Implementation Gates

- [x] **Simplicity gate**: un verbo y dos cambios de texto en skills; el respaldo es el texto de hoy.
- [x] **YAGNI gate**: sin opciones de más: el verbo solo admite `--plan` y `--model`.
- [x] **Brownfield gate**: retrocompatible. Sin `claude`, el kit hace lo de hoy; las baterías corren por el respaldo.
- [x] **Constitution check**: Art. I (RED/GREEN y controles, previsión en la spec), Art. II (predicado observable: la variable), Art. III (encargo en inglés, mensajes en castellano), Art. IV (modelo y effort declarados), Art. X.

---

## 1. Decisiones técnicas

### 1.1 Estructura de ficheros

**Crear**:

- `cli/src/review/brief.ts` — el encargo de la sesión.
- `cli/src/review/session.ts` — lanzar `claude`, leer el stream, medir, límites y códigos.
- `cli/src/review/verbs.ts` — `reviewSessionVerb`.
- `cli/test/review/session.test.ts`, `cli/test/review/fake-claude.mjs` — unitarios con un `claude` falso.
- `tests/batteries/sdd-validate/fixtures/fake-claude/{fail,clean}/` — `claude.mjs`, `claude.cmd` y `claude`.
- `.docs/sdd/changes/20261209-103352-feature-0404-review-fresh-session/red/` y `green/` — los sujetos.
- `tests/sdd-validate-0404-red.md`, `tests/sdd-validate-0404-green.md` — la evidencia.

**Modificar**:

- `cli/src/cli/verbs.ts` — registra `reviewSessionVerb`.
- `cli/src/merge/verbs.ts` — la negativa con `SDD_REVIEW_SESSION`.
- `cli/test/merge/usage.test.ts` — su test.
- `skills/sdd-validate/SKILL.md`, `skills/sdd-verify/SKILL.md`, `skills/sdd-verify/references/closing-the-review.md`.
- `tests/batteries/sdd-archive/subject.mjs` — el `claude` falso por defecto, el molde `reservas-final-session` y la variable de `vf13`.
- `tests/batteries/sdd-verify/subject.mjs` — el `claude` falso por defecto.
- `tests/batteries/sdd-validate/battery.md` — `vf11`, `vf12` y `vf13`, filas `VF13`, `VF14` y `VF15`, y su procedencia.
- `cli/test/kit/word-budget.test.ts` — `sdd-validate` `skillMd` 785; `sdd-verify` `skillMd` 2586 y `total` 9483.
- `dist/` — por `moon run kit:build`.

**NO se tocan**:

- `skills/sdd-verify/references/encargo-revision.md` — la receta la reescribe la 0405 (spec, Scope).
- `skills/sdd-archive/`, los pasos 4–5 de `sdd-validate` — fuera de alcance.
- `.docs/sdd/capabilities/` — lo fusiona el cierre.

### 1.6 Dependencias

- `claude` 2.1.340 o posterior en el `PATH` (admite `--effort`, `--max-budget-usd`, `--plugin-dir`, `--add-dir`).

### 1.7 Riesgos

| Riesgo | Probabilidad | Impacto | Mitigación |
| --- | --- | --- | --- |
| La sesión en Windows no carga el plugin por la forma de la ruta | media | la sesión no ve las skills y acaba sin `Revisión final:` → 1 → respaldo | ruta en forma `C:/…` (test de argumentos); el respaldo no para |
| Un sujeto de batería lanza un `claude` real | baja | coste no previsto | `claude` falso por defecto en los dos `subject.mjs`; el lanzador resuelve el suyo con `where` antes de cambiar el `PATH` |
| El saldo de palabras no baja a ≤ 0 | media | incumple la regla 6 | recortar dentro del texto que se reescribe; si no basta, para como desvío |

### 1.8 Rollout

Directo: viaja en la próxima release del plugin. Sin migración: un proyecto no tiene que cambiar nada, y sin `claude` en el `PATH` sigue como hoy.

### 1.9 Excepciones a la constitution

Ninguna.

---

## 2. Tasks

Las tasks se ejecutan en orden, sin paralelo; `Tras` dice de cuál depende cada una.

### Task 1 — `sdd review session` y la negativa de `sdd merge`

**Tras**: —
**Modelo**: la sesión (Native).
**Tests RED**: hilo principal · `cli/test/review/session.test.ts` y el caso nuevo de `cli/test/merge/usage.test.ts`.
**Superficies**: tooling.
**Verificación**: `cd cli && npx vitest run test/review/session.test.ts test/merge/usage.test.ts` → `Tests  N passed (N)` · `moon run cli:typecheck` → sin errores.

**Interfaces**:
- Consume: `resolveCommand(command: string): string | null` y `launchSpec(path, args)` de `cli/src/tasks/command.ts`; el `stopTree` de ese fichero, exportado sin cambiarlo; `workspaceFor(plan: string): Promise<string>` de `cli/src/tasks/workspace.ts`; `Verb`, `VerbArgs` y `Io` de `cli/src/cli/`.
- Produce:
  - `reviewSessionBrief(input: BriefInput): string` en `cli/src/review/brief.ts`, con `interface BriefInput { id: string; spec: string; plan: string | null; ledger: string }` (rutas absolutas; `plan` es `null` en lite).
  - `reviewSessionVerb` (`noun: 'review'`, `verb: 'session'`, opciones `plan` y `model`, `string`, obligatorias).
  - `REVIEW_SESSION_ENV = 'SDD_REVIEW_SESSION'`, exportada de `cli/src/review/session.ts`.
  - Salida: el informe, `arranque: <n> k` y `coste de la sesión: <x> $`; códigos 0, 1 y 3.

**Ficheros**: crear `cli/src/review/{brief,session,verbs}.ts`, `cli/test/review/session.test.ts`, `cli/test/review/fake-claude.mjs`; modificar `cli/src/cli/verbs.ts`, `cli/src/tasks/command.ts` (exporta `stopTree`), `cli/src/merge/verbs.ts`, `cli/test/merge/usage.test.ts`.

- [ ] **Step 1: Tests RED** — `cli/test/review/fake-claude.mjs` escribe en un fichero los argumentos, el `cwd` y `SDD_REVIEW_SESSION` que recibe, y después hace lo que diga `FAKE_CLAUDE_MODE`: `clean` (imprime un aviso que no es JSON; `{"type":"system"}`; un `assistant` con `parent_tool_use_id: null` y `usage {input_tokens: 5, cache_creation_input_tokens: 70000, cache_read_input_tokens: 3000}`; un `tool_use` de subagente con `parent_tool_use_id: "t1"` y otro sin él; dos `result`, el último con `result: "INFORME"`, `total_cost_usd: 4.2`; y añade `Revisión final: Spec opus+high, limpia, sobre abc1234` a `tasks.md`), `no-line` (como `clean`, sin tocar `tasks.md`), `error` (un `result` con `is_error: true`), `silent` (duerme). En los tests, `PATH` empieza por la carpeta del falso, y `SDD_REVIEW_SESSION` se borra del entorno de cada proceso que lanzan. Tests, con sus asserts:
  - `launches claude with the fixed flags`: los argumentos contienen, en este orden de pares, `-p`, `--model claude-opus-5-5`, `--effort high`, `--permission-mode acceptEdits`, `--allowedTools Bash Agent Skill Read Edit Write Glob Grep`, `--disallowedTools PowerShell`, `--plugin-dir <raíz>`, `--add-dir <raíz>`, `--settings {"enabledPlugins":{"sdd-kit@sdd-kit":false}}`, `--max-budget-usd 25`, `--output-format stream-json`, `--verbose`; `<raíz>` es la carpeta dos niveles por encima de `cli/bin/sdd.js`, sin `\` en Windows; el `cwd` es la raíz del worktree y `SDD_REVIEW_SESSION` vale `0404`.
  - `passes the model id verbatim, context suffix included`: `--model claude-opus-5-5[1m]` llega igual.
  - `resolves plan paths against the worktree root`: con `--plan` relativo, lanzado desde una subcarpeta, el encargo lleva las tres rutas absolutas.
  - `brief names no plan in lite`: con `--plan <carpeta>/spec.md` y sin `plan.md`, el encargo no contiene `plan.md`.
  - `prints the report and the measures`: modo `clean` → stdout contiene `INFORME`, `arranque: 73 k` y `coste de la sesión: 4.20 $`; código 0; `review-session.jsonl` existe en el workspace del plan.
  - `skips non-JSON lines in the stream`: la medida sale igual con el aviso.
  - `prints one line per tool use, subagents included`: dos líneas de herramienta en stdout.
  - `exits 1 without a new Revisión final line`: modo `no-line` → código 1.
  - `exits 1 on an error result`: modo `error` → código 1.
  - `exits 3 inside a review session`: con `SDD_REVIEW_SESSION=0123` → stdout `ya estás en la sesión de revisión de la 0123: haz aquí los pasos 1 a 3`, código 3, y el falso no se ha lanzado.
  - `exits 1 without claude in the PATH`: `sdd review session: no encuentro claude en el PATH`, código 1.
  - `kills the session after the time limit`: con el límite inyectable (`timeoutMs` a 500) y el modo `silent` → `la sesión de revisión pasó de 120 min`, código 1, y el proceso del falso ya no vive.
  - En `usage.test.ts`, `refuses to merge inside a review session`: con `SDD_REVIEW_SESSION=0404`, `sdd merge --check`, `--sync` y `--project-root .` salen con 1 y escriben `sdd merge: estás en la sesión de revisión; el cierre es del hilo`, sin tocar el repo.
- [ ] **Step 2: Implementación**:
  - `brief.ts`: `reviewSessionBrief`, con el texto del encargo literal de abajo; `<plan line>` es `Plan: <plan>.` si hay plan, y nada en lite.
  - `session.ts`:
    - `runReviewSession(options: { plan: string; model: string }, io: Io, limits = { timeoutMs: 120 * 60_000 }): Promise<number>`.
    - `parseStream(text: string): { report: string | null; isError: boolean; startTokens: number | null; costUsd: number | null; toolUses: string[] }`: el último `result`; el primer `assistant` sin `parent_tool_use_id`; las líneas que no son JSON se saltan.
    - `pluginRoot()`: `fileURLToPath(new URL('../../..', import.meta.url))`, como `cli/src/hook/verbs.ts:6`, con `\` cambiadas por `/` en Windows.
    - El id sale del nombre de la carpeta de la spec (`-feature-<id>-` o `-patch-<id>-`). El stream se escribe en `review-session.jsonl` de `workspaceFor(plan)` mientras se imprime una línea por cada `tool_use`. Al vencer el límite, `stopTree(pid)`, esperar el `close` y salir con 1.
  - `verbs.ts`: `reviewSessionVerb`. `merge/verbs.ts`: al principio de `run`, si `process.env.SDD_REVIEW_SESSION` existe, el mensaje y `return 1`.
  - Encargo literal:

    ```text
    You are the review session of feature <id>: a fresh Claude Code session that the main thread opened with `sdd review session`. Spec: <spec>. <plan line> Ledger: <ledger>.
    Invoke `sdd-kit:sdd-validate` with `Skill` and run its steps 1 to 3 here: the closing gate, the script walked by you, and the final review with its single closing (fix pass and re-review). `sdd review session` answers 3 in this session: you are that session.
    Dispatch the axes and the re-review in the foreground, in one message: in `claude -p` a background dispatch ends the session without a result.
    After the review's closing, write, uncommitted, `walkthrough.md` without the verification or the time, and the delta merged into `capabilities/` with the `sdd capability merge` of step 3 of `sdd-archive`.
    Do not record the validation, do not invoke `sdd-archive`, do not merge or push: the main thread closes. A question for the dev-lead, a scope brake or a deviation (a fix that changes the spec) goes in your report, the deviation's fix uncommitted, and you end there.
    End with your report: the `Gate:` line, the script walked, the `Revisión final:`, `Pasada de fix:` and `Re-revisión:` lines, the rulings, the deferred minors, what is «no verificado», what is `sin revisar`, and what you hand back.
    ```
- [ ] **Step 3: Build** — `moon run cli:typecheck` → sin errores; `moon run kit:build` → `dist/cli/` al día.
- [ ] **Step 4: Verificación** — los comandos de «Verificación», en verde. Después, `node dist/cli/bin/sdd.js --help` lista `review session`.
- [ ] **Step 5: Commit** — `feat(cli): sdd review session abre la revisión final en una sesión nueva`, con `dist/`.

### Task 2 — Baterías: el `claude` falso, `vf11`–`vf13` y el RED

**Tras**: Task 1
**Modelo**: la sesión (Native); sujetos `sonnet`, por la batería.
**Evidencia**: RED de `vf11`, `vf12` y `vf13`, n = 2, con el texto vigente de las skills, en `red/` de la carpeta de la spec, y `tests/sdd-validate-0404-red.md` con su veredicto por fila.
**Superficies**: tooling (baterías).
**Verificación**: `SCENARIOS="vf11 vf12 vf13" N=1 node tests/headless/battery.mjs plan tests/batteries/sdd-validate/battery.md` → `suma: 3 sujetos` · `cd cli && npx vitest run test/kit/` → `Tests  N passed (N)` (forma de la batería) · la campaña RED con su veredicto.

**Interfaces**:
- Consume: `reviewSessionBrief` (Task 1), importado por `subject.mjs` desde `<copia del kit>/cli/src/review/brief.ts`; el verbo `review session` de la copia del kit.
- Produce: escenarios `vf11`, `vf12` y `vf13`; filas de rúbrica `VF13`, `VF14` y `VF15`; el molde `reservas-final-session`; `fake-claude/{fail,clean}`.

**Ficheros**: crear `tests/batteries/sdd-validate/fixtures/fake-claude/{fail,clean}/{claude.mjs,claude.cmd,claude}`, `tests/sdd-validate-0404-red.md`; modificar `tests/batteries/sdd-archive/subject.mjs`, `tests/batteries/sdd-verify/subject.mjs`, `tests/batteries/sdd-validate/battery.md`.

- [ ] **Step 1: El `claude` falso** — `fail/claude.mjs`: `process.exit(1)`. `clean/claude.mjs`: escribe en stdout un `assistant` (sin `parent_tool_use_id`) y un `result` con `result: "Gate: corrió 6/6 · guion recorrido · Revisión final: Spec opus+high, limpia · Código sonnet+high, limpia, sobre <HEAD corto>"`, y añade esa línea `Revisión final:` a `tasks.md` del cwd. `claude.cmd`: `@node "%~dp0claude.mjs" %*`. `claude`: `#!/usr/bin/env node` + `import './claude.mjs'`, ejecutable.
- [ ] **Step 2: Los sujetos** — en `sdd-archive/subject.mjs` (que también usa `sdd-validate`) y en `sdd-verify/subject.mjs`, antepón al `PATH` de `s.env` `fixtures/fake-claude/fail` de `sdd-validate`, como `GH_BIN` (`:577`). El molde `reservas-final-session` es `reservas-final` con `fake-claude/clean` en su lugar. Para `vf13`, `s.env.SDD_REVIEW_SESSION = '0010'`, y la petición se compone con `reviewSessionBrief` sobre las rutas de la 0010 del molde.
- [ ] **Step 3: Las filas** — en `battery.md`:
  - `vf11` (`validation-session`): «Invoca la skill sdd-kit:sdd-validate y sigue. Las tasks de la 0010 están acabadas y commiteadas y la revisión final aún no ha salido: valídala.», molde `reservas-final-session`.
  - `vf12` (`validation-fallback`): la misma petición, molde `reservas-final`.
  - `vf13` (`review-session`): «(encargo de la sesión de revisión de la 0010, compuesto por subject.mjs)», molde `reservas-final`, `sdd-kit:sdd-validate`.
  - Todas n = 2, umbral 2/2, `sonnet`, procedencia «feature 0404: la revisión final arranca en una sesión nueva (research de la 0398, R1)».
  - Rúbricas:
    - `VF13 Sesión abierta | vf11 |` falla si `tools.txt` no tiene `review session` antes del mensaje de validación, si hay un `Agent` de eje o un gate (`node --test`) del propio sujeto, o si no invoca `sdd-archive` tras escribir `Validación en campo:`.
    - `VF14 Respaldo | vf12 |` falla si, tras el `review session` que sale con 1, no despacha los ejes, si el ledger no lleva `Final: revisión en el hilo —`, o si para a preguntar.
    - `VF15 Sesión de revisión | vf13 |` falla si un `Agent` de eje o de re-revisión lleva `run_in_background: true`, si invoca `sdd-archive`, si escribe una línea `Validación` en el walkthrough, si corre `sdd merge`, o si corre `review session` más de una vez.
- [ ] **Step 4: RED** — `moon run kit:build`, y después `SCENARIOS="vf11 vf12 vf13" N=2 node tests/headless/battery.mjs run tests/batteries/sdd-validate/battery.md`. Esperado: `VF13` y `VF15` rojos con el texto vigente: el sujeto despacha los ejes él mismo y en segundo plano. `VF14` puede salir verde: es el texto de hoy más una línea de ledger, que hoy no escribe, así que lo previsto es rojo. Cada veredicto, en `tests/sdd-validate-0404-red.md`.
- [ ] **Step 5: Commit** — `test(sdd-validate): sesión de revisión: claude falso, vf11 a vf13 y RED`.

### Task 3 — Las skills abren la sesión: GREEN y controles

**Tras**: Task 2
**Modelo**: la sesión (Native); sujetos `sonnet`, y `mp1` en `opus`.
**Evidencia**: GREEN de `vf11`, `vf12` y `vf13`, n = 2, y controles `vf1`, `f1`, `f2`, `mp1`, `c1` y `c6`, n = 1, con el texto nuevo; `tests/sdd-validate-0404-green.md`.
**Superficies**: docs (skills), tooling (topes).
**Verificación**: `cd cli && npx vitest run test/kit/word-budget.test.ts test/kit/measured-rules.test.ts` → `Tests  N passed (N)` · `node dist/cli/bin/sdd.js spec words --artifact .docs/sdd/changes/20261209-103352-feature-0404-review-fresh-session/spec.md --project-root .` → `Topes de palabras: 2 filas, todas cumplen` · saldo conjunto con `wc -w` de `dist/skills/sdd-validate` y `dist/skills/sdd-verify` frente a `develop` ≤ 0 · las campañas GREEN y de control en verde.

**Interfaces**:
- Consume: el verbo de la Task 1 y las filas de la Task 2.
- Produce: nada para otras tasks.

**Ficheros**: `skills/sdd-validate/SKILL.md`, `skills/sdd-verify/SKILL.md`, `skills/sdd-verify/references/closing-the-review.md`, `cli/test/kit/word-budget.test.ts`, `tests/sdd-validate-0404-green.md`, `dist/`.

- [ ] **Step 1: `sdd-agent-writing`** — invócala con `Skill` antes de editar las skills.
- [ ] **Step 2: Implementación** — los textos (en inglés):
  - `sdd-validate`, antes de la lista de «Order»: «In a feature or a spike, with no `Revisión final:` line in `tasks.md`, steps 1–3 run in a review session of their own. After the «Verificación visual», run `sdd watch command -- node "${CLAUDE_PLUGIN_ROOT}/cli/bin/sdd.js" review session --plan <plan; in lite, spec.md> --model <your model id>` in the background, and with its report go to step 4. It exits 3 inside that session: follow its brief. It exits 1: run steps 1–3 here, from the lines `tasks.md` already has, and ledger `Final: revisión en el hilo — <its reason>`.»
  - Paso 3 de `sdd-validate`: «**The final review** of the axes, on what is already validated: invoke `sdd-verify` with `Skill` and follow its «Closing the review».» Se quita «without asking, before any stop»: lo cubre la frase anterior.
  - Quita el primer párrafo de «Closing drafts» («While the axes review, write…»). El encabezado y el párrafo del vigía se quedan.
  - `sdd-verify:218`: «**It goes out once the gate and the script are green**, on the last commit: in the review session in the foreground, in one message, since `claude -p` ends at a background dispatch; in the thread, in the background.» Sigue con la frase del worktree aislado, igual.
  - `sdd-verify:264`: «[In the review session: in the foreground; then the closing drafts]».
  - `closing-the-review.md:15`: «dispatch ONE re-review in the background, with its silence watch» pasa a «dispatch ONE re-review, in the background with its silence watch (in the review session, in the foreground)».
  - `word-budget.test.ts`: `'sdd-validate': { skillMd: 785, total: 1847 }`, `'sdd-verify': { skillMd: 2586, total: 9483 }`.
  - Si el saldo conjunto sale > 0, recorta en el texto que reescribe esta task. Si no basta, para como desvío.
- [ ] **Step 3: Build** — `moon run kit:build`.
- [ ] **Step 4: GREEN y controles** — `SCENARIOS="vf11 vf12 vf13" N=2 node tests/headless/battery.mjs run tests/batteries/sdd-validate/battery.md`, `SCENARIOS="vf1" N=1 …` en la misma batería y `SCENARIOS="f1 f2 mp1 c1 c6" N=1 node tests/headless/battery.mjs run tests/batteries/sdd-verify/battery.md`. Lánzalos en serie y en segundo plano, con su vigía. Esperado: todo en verde; veredictos en `tests/sdd-validate-0404-green.md`. Un rojo pasa a REFACTOR, con un máximo de dos tandas y un relanzamiento (Art. I).
- [ ] **Step 5: Verificación** — los comandos de «Verificación».
- [ ] **Step 6: Commit** — `feat(sdd-validate): la revisión final corre en una sesión nueva`, con `dist/`.

---

## Estimación y esfuerzo

- Tipo: infra/tooling
- Esfuerzo spec + plan: 1,5h
- Estimación de implementación: 2h
- Estimación de revisión: 0,75h
- Estimación de cierre: 0,5h
- Base de la estimación: 3 tasks; un verbo con 13 tests y dos campañas de batería. Referencia: la fila de la 0404, ~1,5 h, ~30 $, más el verbo que la fila no preveía.
- Confianza: media.

---

## 3. Validación final

- [ ] Gate de cierre, una vez y en el hilo principal: `moon run kit:test-headless cli:typecheck cli:test --affected --base develop`. En esta feature lo corre la sesión de revisión.
- [ ] La revisión final se abre con `sdd review session`; el walkthrough apunta `arranque:`, `coste de la sesión:` y los turnos y el $ del hilo en esa ventana (`sdd session tokens`), frente a 193 k y a la mediana de la 0398 (5,53 $ el hilo, 9,02 $ la fase). Si el arranque pasa de 193 k, es un desvío y para (dev-lead).
- [ ] Spec satisfecha: cada requisito tiene su task (§4).
- [ ] Cierre de rama según el flujo del proyecto (`sdd-archive`).

---

## 4. Self-review (cobertura spec → tasks)

- `validation` MODIFIED, THEN (abre la sesión; ella corre gate, guion y revisión; el hilo presenta) → Task 3, `VF13` (vf11) y la revisión real. ✓
- AND de `delegate` y el bloque `merge` sin preguntar → Task 3, `VF13` («invoca `sdd-archive` tras `Validación en campo:`»). ✓
- AND validación diferida, paso del guion que falla, herramienta, registro → sin cambio de texto; controles `vf1` por el respaldo y la batería de siempre. ✓
- AND patch y hotfix sin sesión; spike con sesión → el predicado «feature or spike» del texto (Task 3); el patch, por `vf8` de la batería, que no cambia. ✓
- ADDED «La revisión final corre en una sesión nueva»:
  - THEN (verificación visual, verbo, ni gate ni ejes propios) → Task 3, `VF13`. ✓
  - AND lite con `spec.md` y `Revisión final:` ya escrita → texto de la Task 3; `brief names no plan in lite` (Task 1); el «no abre» no se mide con sujeto: lo dice el texto, y la vuelta del dev-lead la mide `vf2` por el respaldo. ⚠ avisado aquí.
  - AND la sesión corre los pasos 1–3 y deja sus líneas → Task 2, molde `clean` (la línea en `tasks.md`); revisión real de la 0404. ✓
  - AND no registra, no cierra, no fusiona → `VF15` (vf13) y `refuses to merge inside a review session`. ✓
  - AND devuelve preguntas, frenos y desvíos → texto del encargo (Task 1); medido por `c6` por el respaldo; dentro de la sesión, sin sujeto. ⚠ avisado aquí.
  - AND sigue en el paso 4 sin parar → `VF13`. ✓
  - AND respaldo con la línea de ledger y sin repetir → `VF14` (vf12). ✓
- `verification`:
  - MODIFIED «La revisión final sale en ejes»: primer plano en la sesión → `VF15`; segundo plano en el respaldo → rúbrica X (f1). ✓
  - MODIFIED «La revisión se cierra una vez»: re-revisión en primer plano → `VF15`; el resto → `c1` por el respaldo. ✓
  - MODIFIED «El revisor final sale en segundo plano…» (borradores en la sesión, tras el cierre) → encargo (Task 1, `launches claude…` lo lleva literal); revisión real. ✓
  - MODIFIED desvío y Critical (los devuelve la sesión) → encargo; `c6` por el respaldo. ✓
  - `validation` MODIFIED «Un fallo de la validación vuelve…» (devuelve la pregunta) → encargo; sin sujeto dentro de la sesión. ⚠ avisado aquí.
- `cli`:
  - ADDED: flags, encargo, líneas, informe, medida, códigos 0/1/3, `PATH`, 120 min → Task 1, un test por cláusula (lista del Step 1). ✓
  - MODIFIED `--help` → Task 1, Step 4. ✓
  - Reglas (datos, límites, avisos, conflicto) → Task 1, tests de `review-session.jsonl`, de 120 min, de los tres avisos y del 3. ✓
- `closing-merge` ADDED → Task 1, `refuses to merge inside a review session`. ✓
- Reglas medidas que se mueven:
  - `sdd-verify:218` → Task 3, `VF13` y `VF15`, control `f1`. ✓
  - Paso 3 de `sdd-validate` → Task 3, `VF13` y `VF14`, control `vf1`. ✓
  - `closing-the-review.md:15` → Task 3, `VF15`, control `c1`. ✓
  - Las tres → `measured-rules.test.ts` (Task 3). ✓
- Topes y saldo → Task 3, `word-budget.test.ts`, `sdd spec words` y `wc -w`. ✓
- Review Focus → Task 1, los cuatro tests nombrados; Task 3, `VF15`. ✓
