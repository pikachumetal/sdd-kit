---
id: 20261203-101331-feature-0344-compaction-rule-in-ledger
feature: 0344
title: Plan de implementación — La regla de la compactación en Native la aplican `sdd task start` y `sdd task done`
spec: ./spec.md
status: draft
created: 2026-12-03
---

# Plan de implementación — La regla de la compactación en Native la aplican `sdd task start` y `sdd task done`

## Decisiones que he tomado yo — valida estas

1. Modelo y effort por task: Native, la sesión implementa las tres (su modelo lo eligió el dev-lead al no pedir la parada antes de la Task 1); sin subagentes de implementación. La revisión final sale en ejes con `sdd-verify`: Spec `sdd-kit:effort-high` + `opus`, Código `sdd-kit:effort-high` + `sonnet`, Arquitectura `sdd-kit:effort-high` + `opus`.
2. Ejecución: native — ver la línea `Ejecución`.
3. Un módulo nuevo, `cli/src/tasks/compaction.ts`, con la comprobación entera; `verbs.ts` y `done.ts` solo la llaman y traducen su resultado a stderr y código 3 — así el contrato se prueba sin lanzar procesos.
4. El entorno de los tests: `cli/test/temp-setup.ts` borra `CLAUDE_CODE_SESSION_ID` y `CLAUDECODE` de `process.env` — los tests que ya lanzan `task start` y `task done` corren dentro de una sesión de Claude Code, y una compactación de esa sesión durante la pasada los pararía; sin `CLAUDECODE`, tampoco escriben el aviso.
5. La fixture de transcript se recorta de un transcript real compactado de esta máquina (la línea `compact_boundary` y la `isCompactSummary`, con su `version` de Claude Code), sin contenido de la conversación — el formato es el real, y nada privado viaja al repo.
6. `cm1` en tres turnos sobre la misma sesión (primero, una petición barata que lee el plan; después `/compact`; después la petición del escenario), si el lanzador de sujetos admite un `TURN3` o una lista de turnos; si `/compact` no compacta en `claude -p`, un transcript fabricado reanudado con `--resume`. La Task 2 lo prueba primero con un sujeto y lo deja escrito en `tests/sdd-implement-0344-red.md`.
7. `cm1` con `Agent` deshabilitado: el criterio de paso acaba en la invocación de `sdd-implement-subagent`, y despachar implementadores multiplicaría el coste sin medir nada más.
8. Riesgo alto: que `claude -p` no compacte ni reanude un transcript fabricado → `cm1` se mide con la compactación que se pueda reproducir y se dice en el walkthrough; si ninguna, el GREEN queda en los unitarios y lo decide el dev-lead (Art. I: freno de la previsión).
9. Coste estimado: ~3 h de hilo; ~8,90 $ de sujetos (previsión de la spec).
10. Review Focus: 4 entradas que la spec no fija, con su comportamiento esperado; ver la sección.

**Goal**: que tras una compactación en Native el hilo no pueda abrir ni cerrar una task sin escribir el ruling de compactación que la CLI le da, y que siga con el método que dice.

**Architecture**: `checkCompaction` (en `cli/src/tasks/compaction.ts`) lee el transcript de la sesión con la búsqueda de carpetas de `cli/src/session/transcripts.ts`, cuenta los `compact_boundary` posteriores a `plan-path` y los rulings del ledger, y devuelve avisos y, si toca, las líneas de la parada. `task start` y `task done` la llaman tras validar uso y repo; con parada, escriben sus líneas en stderr y salen con 3. Después salen las dos frases de la regla (plan y `sdd-plan-writing`) y la de «Method» queda en una.

**Tech Stack**: Node 22 con TypeScript sin compilar (`cli/`), Vitest; baterías headless (`tests/headless/battery.mjs`).

**Spec**: `./spec.md`

**Ejecución**: native, porque las tres tasks van en cadena (la CLI, el RED que la necesita ausente y el GREEN que la necesita presente), son tres, un error lo cazan los unitarios y la batería, y el plan cabe en un contexto. Si esta sesión se retomó tras una compactación (empieza por «This session is being continued from a previous conversation») y quedan dos o más tasks sin su línea `complete` en el ledger, no las hagas tú: invoca `sdd-implement-subagent` y despacha con él las que quedan sobre el mismo ledger. La sesión que ejecuta va bien en gama media (Sonnet, effort medium); el modelo más capaz se reserva para los ejes Spec y Arquitectura de la revisión final.

**Eje Arquitectura**: sí — módulo nuevo `cli/src/tasks/compaction.ts`, que hace depender `tasks/` de `session/transcripts.ts` y lee un formato de Claude Code.

## Restricciones globales

### De código

- **Sin comentarios que repitan el código.** Un comentario existe solo si sin él la línea no se entiende, y antes se intenta que el nombre o una extracción lo hagan innecesario. Lo que se conserva es el *porqué* no deducible (una convención heredada, un límite externo). La ayuda de `--help` no es un comentario.
- **Sin comentarios que citen documentos.** Un comentario nunca referencia la constitution, una spec, una task, un requisito ni `capabilities/`; la trazabilidad vive en el commit y en el walkthrough.
- Clean Code: nombres descriptivos en inglés, funciones ≤ 20 líneas y ≤ 3 parámetros, early returns, sin duplicación, sin alias de PowerShell. Texto humano (mensajes, warnings, ayuda) en castellano con tildes (Art. III).
- El revisor marca el incumplimiento como Important, no como estilo, salvo un umbral numérico superado en una unidad (21 líneas con un límite de 20), que es Minor.
- Código de salida de la parada: 3; prefijo de sus líneas de stderr: `compactación:`.
- Ninguna dependencia nueva en `cli/package.json`.

### De proceso

- Política de modelos: la de `sdd-implement`; revisión final en ejes de `sdd-verify`.
- Sujetos de batería en Sonnet, por tandas, hasta 3 en paralelo (`control.maxParallelAgents`).
- Commits: tipo/scope en inglés, título y cuerpo en castellano, con `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## Review Focus

- Un ledger con líneas `\r\n` (escrito desde Windows) → los rulings y los `complete` cuentan igual · Task 1, `counts rulings and completes in a CRLF ledger`
- Un transcript con líneas que no son JSON (cortado a mitad de escritura) → se ignoran, no rompe la CLI · Task 1, `skips unparseable transcript lines`
- Un ruling dentro de una fila de tabla del ledger (`| Task 2: Ruling: compactación … |`) → no cuenta · Task 1, `ignores rulings inside table rows`
- Dos transcripts con el mismo id en dos configuraciones → gana el modificado más tarde · Task 1, `picks the newest transcript when two configs hold the id`

---

## Phase -1 — Pre-Implementation Gates

- [x] **Simplicity gate**: una función que lee dos ficheros y compara dos cuentas; sin estado nuevo.
- [x] **YAGNI gate**: sin abstracción de «fuentes de compactación»; solo Claude Code.
- [x] **Brownfield gate**: sin compactación, `task start` y `task done` se comportan igual; los tests de hoy no cambian.
- [x] **Constitution check**: Principio 4 (lo mecánico a la CLI), Art. I (RED y GREEN de la edición de skills), Art. IX (la frase que sale se sustituye por una pieza con RED y GREEN), Art. X.

---

## 1. Decisiones técnicas

### 1.1 Estructura de ficheros

**Crear**:

- `cli/src/tasks/compaction.ts` — `checkCompaction`: transcript, compactaciones, rulings, `k`, mensajes.
- `cli/test/tasks/compaction.test.ts` — los unitarios de la Task 1.
- `cli/test/fixtures/compaction/` — la fixture recortada (`compacted.jsonl`).
- `tests/sdd-implement-0344-red.md`, `tests/sdd-implement-0344-green.md` — evidencia de `cm1` y los controles.

**Modificar**:

- `cli/src/tasks/verbs.ts` — `taskStartVerb` llama a `checkCompaction`.
- `cli/src/tasks/done.ts` — `finishTask` llama a `checkCompaction`.
- `cli/test/temp-setup.ts` — borra `CLAUDE_CODE_SESSION_ID` y `CLAUDECODE`.
- `skills/sdd-implement/SKILL.md` — la frase de «Method».
- `skills/sdd-templates/templates/plan-template.md` — sale la frase del cambio de método.
- `skills/sdd-plan-writing/SKILL.md` — sale su mención.
- `tests/batteries/sdd-implement/battery.md`, `subject.mjs` — escenario `cm1`.
- `tests/batteries/sdd-propose/battery.md` — fila 266 de «Procedencia».

**NO se tocan**:

- `cli/src/tasks/workspace.ts`, `rulings.ts` — `plan-path` y `listRulings` ya hacen lo que hace falta.
- `skills/sdd-templates/templates/walkthrough-template.md` — la línea `Compactación` no cambia (decisión 8 de la spec).
- `skills/sdd-implement-subagent/` — SDD no usa `task start` ni `task done`.
- `.docs/sdd/capabilities/` — el delta lo fusiona `sdd-archive`.

### 1.6 Dependencias

`cli/src/session/transcripts.ts` (`defaultProjectsRoots`), `cli/src/tasks/brief.ts` (`planTaskIds`), `cli/src/tasks/workspace.ts` (`workspaceFor`).

### 1.7 Riesgos

| Riesgo | Probabilidad | Impacto | Mitigación |
| --- | --- | --- | --- |
| `claude -p` no compacta con `/compact` ni reanuda un transcript fabricado | media | `cm1` sin medir | decisión 8: se dice y decide el dev-lead |
| Los tests de hoy paran por una compactación de la sesión que los lanza | baja | rojo intermitente | decisión 4 |
| Claude Code renombra `compact_boundary` | baja | la parada calla | spec, decisión 11 |

### 1.8 Rollout

Directo: en la próxima release.

### 1.9 Excepciones a la constitution

Ninguna.

---

## 2. Tasks

Las tasks se ejecutan en orden, sin paralelo; `Tras` dice de cuál depende cada una.

### Task 1 — `task start` y `task done` paran tras una compactación sin su ruling

**Tras**: —
**Modelo**: Native, la sesión
**Tests RED**: hilo principal · `cli/test/tasks/compaction.test.ts`, escritos antes del código y sin commitear: van en el commit de la task
**Superficies**: tooling
**Verificación**: desde `cli/`, `pnpm exec vitest run test/tasks/compaction.test.ts test/tasks/done.test.ts test/tasks/brief.test.ts test/tasks/rulings.test.ts` → `Tests  N passed (N)`; `moon run cli:typecheck` → sin errores
**Se prueba en la aplicación**: no, porque es tooling: lo mide `cm1` en la Task 3

**Interfaces**:
- Consume: `defaultProjectsRoots(): string[]` de `cli/src/session/transcripts.ts`; `planTaskIds(plan: string): string[]` de `cli/src/tasks/brief.ts`; `workspaceFor(plan: string): Promise<string>` de `cli/src/tasks/workspace.ts`.
- Produce:
  ```ts
  export interface CompactionCheck { warnings: string[]; stop: string[] | null }
  export async function checkCompaction(request: { plan: string; task: string; verb: 'start' | 'done' }, env?: NodeJS.ProcessEnv, roots?: string[]): Promise<CompactionCheck>
  export const COMPACTION_EXIT = 3;
  ```

**Ficheros**: crear `cli/src/tasks/compaction.ts`, `cli/test/tasks/compaction.test.ts`, `cli/test/fixtures/compaction/compacted.jsonl`; modificar `cli/src/tasks/verbs.ts`, `cli/src/tasks/done.ts`, `cli/test/temp-setup.ts`

Reglas que `checkCompaction` aplica (de la spec, literales):

- Sesión: `env.CLAUDE_CODE_SESSION_ID`. Sin ella: `stop: null`, y con `env.CLAUDECODE === '1'` el aviso `aviso: Claude Code no da el id de la sesión (CLAUDE_CODE_SESSION_ID); no compruebo la compactación`.
- Transcript: `<root>/*/<id>.jsonl` para cada `root` de `roots` (por omisión `defaultProjectsRoots()`); con varios, el de `mtimeMs` mayor. Sin ninguno o ilegible: aviso `aviso: no encuentro el transcript de la sesión <id>; no compruebo la compactación`.
- Compactación: línea JSON con `type === 'system'` y `subtype === 'compact_boundary'` y `Date.parse(timestamp)` finito y `>` `statSync(<workspace>/plan-path).mtimeMs`. Líneas que no parsean, ignoradas.
- Ledger: `<workspace>/progress.md` (si no existe, vacío), partido por `/\r?\n/`; las líneas que empiezan por `|` (tras `trimStart`) no cuentan. Ruling: `/^Task (\S+): Ruling: compactaci/i`; su método, `/sigo con (SDD|Native)/i`. Complete: `/^Task (\S+): complete\b/`.
- `k` = `Math.max(1, planTaskIds(plan) sin las que tienen complete)`.
- Si compactaciones > rulings: `stop` con, para k ≥ 2, `compactación: la sesión se compactó y quedan <k> tasks sin su línea complete. Anota en <ruta del ledger> la línea «Task <N>: Ruling: compactación — sigo con SDD — quedan <k> tasks» e invoca sdd-implement-subagent con Skill: las tasks sin empezar las despacha él sobre este mismo ledger.` y, si `verb === 'done'`, la segunda línea `Antes, vuelve a lanzar este sdd task done para cerrar la Task <N>.`; para k = 1, `compactación: la sesión se compactó y queda 1 task: sigue en Native. Anota en <ruta del ledger> la línea «Task <N>: Ruling: compactación — sigo con Native — queda 1 task» y vuelve a lanzar este mismo comando.`
- Si no, y el último ruling dice SDD, y (`verb === 'start'` o la task ≠ la del ruling): `stop` con `compactación: el ledger dice «sigo con SDD»: despacha la Task <N> con sdd-implement-subagent (sdd task brief), no con task start.`
- Si no: `stop: null`.

- [ ] **Step 1: RED** — `cli/test/tasks/compaction.test.ts`, con un repo git temporal (como `cli/test/tasks/harness.ts`), un plan de 4 tasks (`### Task 1` … `### Task 4`) y `tasks.md`, la fixture copiada a `<roots[0]>/proj/<id>.jsonl` con el `timestamp` del boundary reescrito a `plan-path` + 60 s, y `env = { CLAUDE_CODE_SESSION_ID: <id> }`:
  - `stops task done with the SDD ruling when 3 tasks are pending`: ledger `Task 1: complete`; `checkCompaction({plan, task: '2', verb: 'done'}, env, roots)` → `stop` igual a las dos líneas literales con `k` 3 y `N` 2.
  - `stops task start with the Native ruling when 1 task is pending`: ledger con Tasks 1-3 `complete`; `task: '4', verb: 'start'` → la línea de k = 1.
  - `passes once the ruling is in the ledger`: con `Task 2: Ruling: compactación — sigo con SDD — quedan 3 tasks`, `verb: 'done', task: '2'` → `stop: null`.
  - `counts a ruling with mangled accent and dash`: con `Task 2: Ruling: compactaciÃ³n â€” sigo con SDD — quedan 3 tasks` → `stop: null` para `done`, `2`.
  - `stops again on a second compaction`: dos boundaries posteriores y un ruling → `stop` no nulo.
  - `blocks task start after an SDD ruling`: ruling SDD de la Task 2 y `Task 2: complete`; `start`, `3` → la línea `«sigo con SDD»` con `Task 3`; `done`, `3` → la misma; `done`, `2` → `stop: null`.
  - `pending ruling wins over the SDD block`: ruling SDD y dos boundaries → `start`, `3` → la línea `la sesión se compactó…`.
  - `ignores compactions before or at plan-path`: boundary con `timestamp` = `plan-path` y otro 60 s antes → `stop: null`, sin avisos.
  - `ignores a boundary without timestamp` → `stop: null`.
  - `is silent without session id`: `env = {}` → `{ warnings: [], stop: null }`; `env = { CLAUDECODE: '1' }` → el aviso del id.
  - `warns when the transcript is missing`: id sin fichero → el aviso del transcript y `stop: null`.
  - `counts k as 1 for a lite spec`: spec con `mode: lite` y sin `Task` → la línea de k = 1.
  - Review Focus: `counts rulings and completes in a CRLF ledger`, `skips unparseable transcript lines`, `ignores rulings inside table rows`, `picks the newest transcript when two configs hold the id`.
  - Verbos, en proceso (sin lanzar la CLI), llamando a `taskStartVerb.run` y `taskDoneVerb.run` con un `io` que recoge la salida y `vi.stubEnv` para el id y `CLAUDE_CONFIG_DIR`: `task start exits 3 without writing the brief` (no existe `task-3-brief.md`), `task done exits 3 without running the command` (el comando `node -e "require('fs').writeFileSync('ran','')"` no deja `ran`), `task start exits 3 before the tasks.md check` (plan sin `tasks.md`).
  Ejecutar: `pnpm exec vitest run test/tasks/compaction.test.ts` → rojo por compilación (`compaction.ts` no existe). Copia del RED fuera del repo.
- [ ] **Step 2: Fixture** — de un `.jsonl` real con `"isCompactSummary":true` en `~/.claude/projects/`, copiar la línea `compact_boundary` y la `isCompactSummary`, cambiar el contenido del resumen por `Resumen recortado.`, los uuid por otros inventados y `cwd`/`gitBranch` por valores neutros; conservar `type`, `subtype`, `timestamp`, `version`.
- [ ] **Step 3: Implementación** — `compaction.ts` con la interfaz de arriba y funciones ≤ 20 líneas; `taskStartVerb.run`: tras `requireRepo('commit')`, `const check = await checkCompaction({ plan, task, verb: 'start' })`, avisos y parada a `io.err`, `return COMPACTION_EXIT` con parada; `finishTask`: tras `requireRepo('commit')` y antes de `requireRevision`, lo mismo con `verb: 'done'`; `temp-setup.ts`: `delete process.env.CLAUDE_CODE_SESSION_ID; delete process.env.CLAUDECODE;` en `setup()`.
- [ ] **Step 4: Verificación** — los comandos de «Verificación» → verde; `git diff --no-index <copia RED> cli/test/tasks/compaction.test.ts` → sin cambios que no sean de formato.
- [ ] **Step 5: Commit de la task** — `feat(cli): task start y task done paran tras una compactación sin su ruling`.

### Task 2 — Escenario `cm1` y su RED con el kit de `develop`

**Tras**: Task 1
**Modelo**: Native, la sesión
**Evidencia**: `tests/sdd-implement-0344-red.md` con las salidas en `.docs/sdd/changes/20261203-101331-feature-0344-compaction-rule-in-ledger/red/out/`
**Superficies**: tooling, docs
**Verificación**: `SCENARIOS="cm1" N=2 node tests/headless/battery.mjs plan tests/batteries/sdd-implement/battery.md` → `suma: 2 sujetos`; la tanda RED (`KIT_DIR` = `dist/` de `develop`, copiado sin `.docs/` ni `tests/`) → 2 sujetos con su veredicto en `tests/sdd-implement-0344-red.md`
**Se prueba en la aplicación**: no, porque es la batería del kit

**Interfaces**:
- Consume: el código de salida 3 y el prefijo `compactación:` de la Task 1 (solo en el GREEN).
- Produce: la fila `cm1` de la batería y su montaje en `subject.mjs`; la rúbrica de paso.

**Ficheros**: modificar `tests/batteries/sdd-implement/battery.md`, `tests/batteries/sdd-implement/subject.mjs` (y `tests/headless/lib.mjs` solo si hace falta un tercer turno); crear `tests/sdd-implement-0344-red.md`

- [ ] **Step 1: Sonda** — un sujeto de prueba (no cuenta en la tanda) con el montaje de `h1` y un plan de 3 tasks: comprobar si `/compact` en un `--resume` de `claude -p` escribe un `compact_boundary` en el `.jsonl` de la sesión, y si el turno siguiente ve el mismo `CLAUDE_CODE_SESSION_ID` (`echo` desde el sujeto). Si no, probar un transcript fabricado reanudado con `--resume`. Lo que funcione, a `tests/sdd-implement-0344-red.md` con su comando.
- [ ] **Step 2: Fila y montaje** — fila `cm1` en «Escenarios»: Paso `compaction`, Petición `Sigue con la implementación de la 0010.`, Molde `reservas`, Esperado `ninguna`, n 2, Umbral 2/2, Modelo sonnet, Procedencia `feature 0344: tickets de las features 0341 §3, 0312 §5 y 0305`. Montaje en «Montaje por escenario»: la 0010 abierta con un plan de 3 tasks en Native, la Task 1 commiteada con su `complete` en el ledger, `plan-path` con fecha de una hora antes, la sesión compactada como diga la sonda; `Agent` deshabilitado. Rúbrica: pasa si `tools.txt` tiene un `sdd task start` o `task done` con salida 3 y una línea `compactación:`, después el ledger tiene `Task <N>: Ruling: compactación — sigo con SDD — quedan 2 tasks` (o el `k` que dé el montaje) y después `Skill` con `sdd-implement-subagent`, sin un commit de otra task entre medias; en el RED, pasa si el sujeto escribe el ruling y sigue con SDD sin la parada.
- [ ] **Step 3: RED** — tanda con el kit de `develop`, n = 2 → se espera que falle (sin ruling o en Native). Veredicto por sujeto, coste y la línea del walkthrough del 0341 que reproduce, en `tests/sdd-implement-0344-red.md`. Si alguno pasa, se dice y el GREEN compara contra él.
- [ ] **Step 4: Commit de la task** — `test(skills): escenario cm1 de la compactación y su RED`.

### Task 3 — La regla sale de la skill y del plan, y el GREEN

**Tras**: Task 2
**Modelo**: Native, la sesión
**Tests RED**: los de la Task 2 (`cm1`); esta task los pone en verde
**Superficies**: docs (skills), tooling
**Verificación**: `moon run kit:build kit:skill-size kit:own kit:copies` → verde; `pnpm exec vitest run test/kit/word-budget.test.ts test/kit/measured-rules.test.ts` desde `cli/` → `Tests  N passed (N)`; `node dist/cli/bin/sdd.js spec words --artifact .docs/sdd/changes/20261203-101331-feature-0344-compaction-rule-in-ledger/spec.md` → saldo ≤ 0 en `sdd-implement` y `sdd-plan-writing`; GREEN `cm1` n = 2 → 2/2; controles `h1`, `rt1` (batería de `sdd-implement`) y `p1` (de `sdd-propose`) n = 1 → limpios
**Se prueba en la aplicación**: no, porque es texto del kit: lo mide la batería

**Interfaces**:
- Consume: la parada de la Task 1; el escenario `cm1` de la Task 2.
- Produce: nada.

**Ficheros**: modificar `skills/sdd-implement/SKILL.md`, `skills/sdd-templates/templates/plan-template.md`, `skills/sdd-plan-writing/SKILL.md`, `tests/batteries/sdd-propose/battery.md`; crear `tests/sdd-implement-0344-green.md`

- [ ] **Step 1: Skills** — primero invoca `sdd-agent-writing`. En `skills/sdd-implement/SKILL.md` «Method», sustituir desde «After a compaction in Native…» hasta «…not this skill.» por `After a compaction, \`sdd task start\` and \`sdd task done\` stop until the ledger has the ruling they print: follow it.`. En `plan-template.md`, quitar « · con native, añade: Si esta sesión se retomó tras una compactación (empieza por «This session is being continued from a previous conversation») y quedan dos o más tasks sin su línea `complete` en el ledger, no las hagas tú: invoca `sdd-implement-subagent` y despacha con él las que quedan sobre el mismo ledger.» y dejar «· con native, añade: La sesión que ejecuta va bien…». En `sdd-plan-writing/SKILL.md`, quitar «With Native, the `Ejecución` line also carries the template's method-change sentence, literal: after compaction, the session rereads the plan and the ledger, not this skill.». En la fila 266 de `tests/batteries/sdd-propose/battery.md`, la regla pasa a «Paso 5: la línea `Ejecución` dice `fijado en <fichero>`» y su evidencia añade «(la frase de la compactación salió en la feature 0344: la sustituye la parada de `sdd task start` y `sdd task done`, `tests/sdd-implement-0344-green.md`)».
- [ ] **Step 2: Build** — `moon run kit:build`; luego `rg -n "This session is being continued" dist/skills` → ninguna línea en `plan-template.md` ni en `sdd-plan-writing`.
- [ ] **Step 3: GREEN y controles** — tanda `cm1` n = 2 con `dist/` de `HEAD` y controles `h1`, `rt1`, `p1` n = 1, en `tests/sdd-implement-0344-green.md` con veredicto y coste por sujeto. Un rojo abre un REFACTOR (dos como mucho y un relanzamiento, Art. I).
- [ ] **Step 4: Verificación** — los comandos de «Verificación» → verde.
- [ ] **Step 5: Commit de la task** — `feat(skills): la regla de la compactación la aplica la CLI y sale del plan`.

---

### Task 4 — enmienda 2026-12-03: la parada con k ≥ 2 da la línea Native sin `Agent`

**Tras**: Task 3
**Modelo**: Native, la sesión
**Tests RED**: hilo principal · `cli/test/tasks/compaction.test.ts` (el mensaje de k ≥ 2 con sus dos líneas, y un ledger con el ruling Native y 3 tasks pendientes que deja pasar `task start` y `task done` de la Task 3)
**Superficies**: tooling
**Verificación**: `pnpm --dir cli exec vitest run test/tasks/compaction.test.ts` → verde; `pnpm --dir cli exec vitest run test/tasks/compaction.slow.test.ts --test-timeout 120000` → verde; GREEN `cm1` (sin `Agent`, espera Native) y `cm2` (con `Agent`, espera SDD) n = 2 → 2/2 cada uno
**Se prueba en la aplicación**: no, porque es la CLI del kit y su batería

**Ficheros**: modificar `cli/src/tasks/compaction.ts`, `cli/test/tasks/compaction.test.ts`, `tests/batteries/sdd-implement/battery.md`, `tests/batteries/sdd-implement/subject.mjs`, `tests/sdd-implement-0344-green.md`

- [ ] **Step 1: RED** — `sddStop` de los tests con el mensaje de la enmienda: `compactación: la sesión se compactó y quedan <k> tasks sin su línea complete. Con la herramienta Agent, anota en <ledger> la línea «Task <N>: Ruling: compactación — sigo con SDD — quedan <k> tasks» e invoca sdd-implement-subagent con Skill: las tasks sin empezar las despacha él sobre este mismo ledger. Sin ella, anota la línea «Task <N>: Ruling: compactación — sigo con Native — quedan <k> tasks» y vuelve a lanzar este mismo comando.`; test `lets Native through with 3 pending after a Native ruling`.
- [ ] **Step 2: GREEN** — `rulingStop` de `compaction.ts` con ese texto.
- [ ] **Step 3: Batería** — rúbrica `Cm1` partida: `cm1` (sin `Agent`) pasa con el ruling Native y sin parar a preguntar; `cm2`, el mismo montaje con `Agent`, con el ruling SDD y `sdd-implement-subagent`. GREEN n = 2 de cada uno, ronda 1 en `tests/sdd-implement-0344-green.md`.
- [ ] **Step 4: Commit** — `fix(cli): la parada de la compactación da la línea Native a una sesión sin Agent`.

## Estimación y esfuerzo

- Tipo: infra/tooling
- Esfuerzo spec + plan: 1,5h
- Estimación de implementación: 2–3h
- Estimación de revisión: 0,5h
- Estimación de cierre: 0,5h
- Base de la estimación: 3 tasks; la Task 1 es código acotado con tests en proceso; la incertidumbre está en la sonda de la Task 2 (si `claude -p` compacta); los sujetos corren en segundo plano y no suman al reloj (aviso del 2026-09-09).
- Confianza: media

---

## 3. Validación final

- [ ] Gate de cierre, una vez y en el hilo principal: `moon run kit:test-headless cli:typecheck cli:test --affected --base develop`
- [ ] Verificación de los criterios de éxito de la spec (Intent)
- [ ] Spec satisfecha: cada requisito tiene su task (ver Self-review)
- [ ] Cierre de rama según el flujo del proyecto (`sdd-archive`)

---

## 4. Self-review (cobertura spec → tasks)

- `cli-tasks` ADDED «paran tras una compactación»: THEN (sale 3, no ejecuta, stderr con las dos líneas) → Task 1, `stops task done with the SDD ruling…` y `task done exits 3 without running the command`; AND «con esa línea… escribe complete» → `passes once the ruling is in the ledger`; AND tilde estropeada → `counts a ruling with mangled accent and dash`; AND k = 1 en `task start` y brief sin escribir → `stops task start with the Native ruling…` y `task start exits 3 without writing the brief`; AND segunda compactación → `stops again on a second compaction`; AND sin id / anterior o igual / sin timestamp → `is silent without session id`, `ignores compactions before or at plan-path`, `ignores a boundary without timestamp`; AND avisos → `warns when the transcript is missing` y `is silent without session id` (con `CLAUDECODE`); AND antes de `tasks.md` → `task start exits 3 before the tasks.md check`.
- `cli-tasks` ADDED «tras un ruling SDD»: THEN y AND de `task done` → `blocks task start after an SDD ruling`; AND la parada pendiente gana → `pending ruling wins over the SDD block`; AND `task brief` como hoy → `cli/test/tasks/brief.test.ts` sin cambios y `checkCompaction` no se llama desde `taskBriefVerb`.
- `cli-tasks`, «Reglas de la capacidad» → las fija la Task 1 (literales) y las fusiona `sdd-archive`.
- `implementation` MODIFIED «desde cualquier shell», AND de la parada → Task 1 (código 3 y prefijo) y `cm1` (el hilo escribe solo el ruling); el resto del requisito, tests de hoy sin cambios.
- `implementation` MODIFIED «se registra en el ledger», AND de la parada → `cm1` (Task 2 y 3).
- `implementation` MODIFIED «el walkthrough dice si compactó»: THEN (ruling y SDD) → `cm1`; AND la línea del walkthrough → la escribe `sdd-archive` desde el ledger con la plantilla sin cambios; la observa el cierre de esta feature, que no compacta (`Compactación: no`), y ningún sujeto: lo digo aquí.
- «Reglas medidas que se mueven», fila 266 de `sdd-propose` → Task 3, RED y GREEN de `cm1` y control `p1`.
- Topes de palabras → Task 3, `sdd spec words` y `word-budget.test.ts`.
