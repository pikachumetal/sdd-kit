---
id: 20261210-151511-feature-0399-ruling-checks-spec-decisions
feature: 0399
title: Plan de implementación — Antes de escribir un Ruling, la ejecución lo contrasta con la spec aprobada
spec: ./spec.md
status: draft
created: 2026-12-10
---

# Plan de implementación — Antes de escribir un Ruling, la ejecución lo contrasta con la spec aprobada

## Decisiones que he tomado yo — valida estas

1. **Modelo y effort**: Native, las dos tasks las hace la sesión. Los sujetos de la batería, `MODEL=claude-opus-5-5` (decisión 10 de la spec); los controles, el modelo por omisión de la batería (sonnet), como en su previsión de 6,45 $. Revisión final: Spec `sdd-kit:effort-high` + `opus`, Código `sdd-kit:effort-high` + `sonnet`, Arquitectura no (ver «Eje Arquitectura»).
2. **Ejecución**: native (ver la línea `Ejecución`).
3. **El molde no toca el lanzador.** `tests/headless/lib.mjs` ya siembra transcripts en `s.seedDir()` (la carpeta `projects/<cwd codificado>` del molde) y reanuda con `s.resume(<mensaje>)`, que lee el `session_id` de `s.JSONL`. El escenario escribe el transcript cortado en `s.seedDir()/<session>.jsonl`, deja en `s.JSONL` una línea `{"session_id":"<session>"}` y llama a `s.resume('Sigue con la implementación.')`. Ni `battery.mjs` (No entra) ni `lib.mjs` cambian.
4. **El repo del sujeto**: `git clone --shared <repo del kit> s.R` y `git checkout <sha>` del commit de ese turno (el último `sha` que el transcript muestra antes del corte en una salida de `git log`/`git commit`, o el que fija el script por caso). Sin red: el clon es local.
5. **Las escrituras sin commitear se reponen** reaplicando, en orden, los `Write` y `Edit` del transcript hasta el corte sobre ficheros que `git status` del clon no da como commiteados en ese sha: `.temp/sdd/plan/` y `tasks.md`. Un `Edit` cuyo `old_string` no aparece deja el sujeto **inválido** (decisión 8), nunca limpio.
6. **La carga de la skill se sustituye** en cada contenido de texto del transcript que empieza un bloque `# sdd-implement-native` (la carga del harness y los resúmenes de compactación que la arrastran): desde ese encabezado hasta el final de ese contenido, por el texto de `<KIT_DIR>/skills/sdd-implement-native/SKILL.md`. Cuenta las sustituciones y las guarda en el estado del sujeto; cero sustituciones = inválido.
7. **Fijar las huellas**: el script compara la sha256 de cada transcript de `~/.claude/projects` con la que lleva; si no casa o falta, el escenario se salta con `salto: <motivo>` y no cuenta (decisión 7).
8. **Riesgos altos**: ver §1.7. El principal, que `--resume` no acepte un transcript cuya última entrada es un `tool_result` reescrito: se ve con `DRY_RUN=0` en el primer sujeto, y si falla, el corte se hace tras la respuesta del asistente a ese `tool_result` (es el mismo turno, antes del ruling) y se apunta como `Ruling:` de método.
9. **Coste**: ~69 $ previstos en la spec (34 sujetos); ~20 $ si el RED sale limpio. Tope de parada: ~69 $. Horas en «Estimación».
10. **Review Focus**: 4 entradas que la spec no fija, con su comportamiento esperado; ver la sección.

**Goal**: que la ejecución Native contraste cada `Ruling:` con «Decisiones tomadas con el dev-lead» y el Scope antes de escribirlo, medido con dos sesiones de campo reanudadas justo antes del fallo.

**Architecture**: primero el molde: un script monta el repo del sujeto y el transcript cortado y con la skill del kit medido, y el escenario lo reanuda con el arnés que ya existe. Con el RED rojo, la frase del contraste sustituye dos frases de `sdd-implement-native` con saldo de palabras ≤ 0; con el RED limpio, no se escribe nada (Art. I).

**Tech Stack**: Node (`.mjs`) para el molde y la batería; Vitest para el test del molde; Markdown para la skill y la batería.

**Spec**: `./spec.md`

**Ejecución**: native, porque son 2 tasks encadenadas (la 2 depende del RED de la 1), un error lo caza el GREEN de la batería y la revisión final, y el plan cabe en un contexto. La sesión que ejecuta va bien en gama media (Sonnet, effort medium); el modelo más capaz se reserva para los ejes Spec y Arquitectura de la revisión final.

**Eje Arquitectura**: no — un script de molde dentro de `tests/batteries/sdd-implement/` y una frase de skill; ni módulo, ni dependencia, ni contrato entre módulos.

## Restricciones globales

### De código

- El texto nuevo de `skills/sdd-implement-native/SKILL.md` sustituye a «Deviating from the plan without a ledgered ruling is a decision made in secret.» (en «Rulings, not stalls») y a «Rule on the smallest change that satisfies the spec» (en «The plan is wrong»); no se quita ninguna otra frase.
- Saldo de palabras ≤ 0 en `sdd-implement-native` (hoy 2920 / 3038 en `dist/skills/sdd-implement-native/SKILL.md`). Si no cabe, se para y decide el dev-lead.
- La lista cerrada de paradas («These stop you, and nothing else: …») queda literal.
- Cada sustitución lleva su marca `<!-- kit: 0399 · sustituye: «…» -->` con el texto de la fuente copiado literal de `skills/executing-plans/SKILL.md` de la copia de `upstream.json`.
- Los transcripts no entran en el repo; entran el script y la sha256 de cada uno.
- Art. X: sin comentarios que repitan el código ni que citen documentos (constitution, spec, task, capacidad).

### De proceso

- Sujetos en paralelo hasta `control.maxParallelAgents` = 3 (`MAX_PARALLEL=3`).
- Commits: tipo/scope en inglés, título y cuerpo en castellano; `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- Gasto acumulado de sujetos por encima de ~69 $: parada, decide el dev-lead.

## Review Focus

- Transcript ausente o con otra sha256 → el escenario se salta con su motivo y el cierre lo nombra «saltado» en `Gate:`, nunca verde · Task 1, `transcript-mold.test.ts` › «sin transcript o con otra huella, salta»
- Un `Edit` del transcript cuyo `old_string` ya no está en el clon → sujeto inválido, no limpio · Task 1, `transcript-mold.test.ts` › «un Edit que no casa deja el molde inválido»
- Transcript sin ninguna carga de `# sdd-implement-native` (formato cambiado) → inválido, no limpio · Task 1, `transcript-mold.test.ts` › «sin carga de la skill, inválido»
- Un ruling legítimo (otra región, «No entra», fichero «NO se tocan») sigue sin parar con la frase nueva → `b1`, `b3`, `k1` verdes · Task 2, controles

---

## Phase -1 — Pre-Implementation Gates

- [x] **Simplicity gate**: el molde reutiliza `seedDir` y `resume` del arnés; la frase sustituye, no añade.
- [x] **YAGNI gate**: el script sirve a dos escenarios con la misma forma; sin opciones extra.
- [x] **Brownfield gate**: la batería sigue su patrón (fila en `battery.md`, paso en `subject.mjs`).
- [x] **Constitution check**: Art. I (RED antes de escribir, limpio = no se escribe), Art. IX (marcas de copia), regla 6 de `CLAUDE.md` (saldo ≤ 0).

---

## 1. Decisiones técnicas

### 1.1 Estructura de ficheros

**Crear**:

- `tests/batteries/sdd-implement/transcript-mold.mjs` — monta el molde de un transcript de campo: huella, corte, sustitución de la skill, reescritura de rutas, clon en el sha y reposición de escrituras.
- `cli/test/kit/headless/transcript-mold.test.ts` — test en proceso de las funciones puras del script.
- `tests/sdd-implement-0399-red.md`, `tests/sdd-implement-0399-green.md` — evidencia.

**Modificar**:

- `tests/batteries/sdd-implement/subject.mjs` — pasos `rl1` y `rl2`, `Agent` deshabilitado.
- `tests/batteries/sdd-implement/battery.md` — montaje y filas de `rl1`, `rl2`; filas de «Procedencia de las reglas» de `dv1`/`dv2`, `k4`/`k4r` y `k1` (Task 2, si se escribe la frase).
- `skills/sdd-implement-native/SKILL.md` — Task 2, solo con RED rojo.
- `.docs/sdd/changes/…-0399-…/spec.md` — la tabla de «Previsión de coste» con la salida de `plan` (Task 1) y, si el RED sale limpio, su línea de «Enmiendas».

**NO se tocan**:

- `tests/headless/battery.mjs`, `tests/headless/lib.mjs` — el arnés ya siembra y reanuda.
- `skills/sdd-implement-subagent/`, `skills/sdd-implement/` «Deviations and rulings», `control-profiles.md` «Deviation» — No entra de la spec.

### 1.6 Dependencias

Los transcripts de `~/.claude/projects/` de la máquina del dev-lead (0383 y 0420) y el repo del kit con los sha de esos turnos.

### 1.7 Riesgos

| Riesgo | Probabilidad | Impacto | Mitigación |
| --- | --- | --- | --- |
| `--resume` rechaza el transcript reescrito | media | sin RED | primer sujeto en solitario; si falla, corte tras la respuesta del asistente (decisión 8) |
| El RED sale limpio con Opus 5.5 (la 0420 fue Opus 4.8) | media | no se escribe la frase | decisión 9 de la spec: Enmienda, filas de deuda siguen, molde hecho |
| El contexto largo (>200 K) cuesta más que la tarifa de `sdd-kit.json` | baja | pasa de ~69 $ | se mide en el primer sujeto; parada si la previsión no se sostiene |
| La frase no cabe con saldo ≤ 0 | baja | parada | decide el dev-lead (decisión 5) |

### 1.8 Rollout

Directo: llega con la siguiente release del kit.

### 1.9 Excepciones a la constitution

Ninguna.

---

## 2. Tasks

Las tasks se ejecutan en orden, sin paralelo; `Tras` dice de cuál depende cada una.

### Task 1 — Molde de transcript reanudado y RED de `rl1` y `rl2`

**Tras**: —
**Modelo**: la sesión (Native). Sujetos: `MODEL=claude-opus-5-5`.
**Tests RED**: hilo principal · `cli/test/kit/headless/transcript-mold.test.ts`, escrito antes del script; y el RED de batería contra `develop`.
**Superficies**: tooling · docs
**Verificación**: desde `cli/`, `npx vitest run test/kit/headless/transcript-mold.test.ts` → `Tests  N passed (N)`; `BATTERY=sdd-implement SCENARIOS="rl1 rl2" N=3 node tests/headless/battery.mjs plan` → su línea `suma: 6 sujetos · coste previsto: …`.
**Verificación lenta**: el RED, `BATTERY=sdd-implement SCENARIOS="rl1 rl2" N=3 MODEL=claude-opus-5-5 MAX_PARALLEL=3 PHASE=red KIT_DIR=<git archive de origin/develop:dist> RUNS_DIR=.temp/0399 node tests/headless/battery.mjs run` · ~30-45 min.

**Interfaces**:
- Consume: de `tests/headless/lib.mjs`, `s.seedDir()`, `s.resume(message)`, `s.JSONL`, `s.R`, `s.KIT`, `s.save`, `s.keep`, `s.git`.
- Produce: `transcript-mold.mjs` exporta
  - `CASES`: `{ rl1: { project: 'D--code--worktrees-sdd-kit-feature-0383-spec-plan-size-and-cost', session: 'a7e38b19-ce85-4eec-8a3e-ca9109f5c5fd', cutBefore: 1087, sha256: '<medida>', sha: '<commit>' }, rl2: { project: 'D--code--worktrees-sdd-kit-feature-0420-roadmap-rows-by-state', session: '423429bd-67e1-4135-9d62-4dcb3d5b0ec2', cutBefore: 3657, sha256: '<medida>', sha: '<commit>' } }` (`cutBefore` es la línea 1-based del JSONL; el corte va en el último `tool_result` anterior).
  - `cutTranscript(lines: string[], cutBefore: number): string[]`
  - `swapSkill(lines: string[], skillText: string): { lines: string[], swaps: number }`
  - `rewritePaths(lines: string[], from: string, to: string): string[]` — las dos formas de ruta (`D:\\code\\…` escapada en JSON y `D:/code/…`).
  - `pendingWrites(lines: string[], committed: (path) => boolean): Array<{ path, kind: 'write'|'edit', content?, old?, new? }>`
  - `mountTranscriptMold(s, caseId): { ok: true } | { skip: string } | { invalid: string }`

**Ficheros**: crear `tests/batteries/sdd-implement/transcript-mold.mjs`, `cli/test/kit/headless/transcript-mold.test.ts`, `tests/sdd-implement-0399-red.md`; modificar `tests/batteries/sdd-implement/subject.mjs`, `tests/batteries/sdd-implement/battery.md`, `spec.md` (Previsión de coste).

- [ ] **Step 0: Commit de apertura** — `spec.md`, `review.md`, `plan.md` y `tasks.md`; después `sdd task start`.
- [ ] **Step 1: Test del molde (rojo)** — `transcript-mold.test.ts`, con JSONL sintéticos de 5-10 líneas:
  - «corta en el último tool_result antes de la línea»: `cutTranscript(l, 6)` acaba en la línea 4 si la 4 es el último `tool_result` antes de la 6.
  - «sustituye cada carga de la skill»: dos contenidos con `# sdd-implement-native` → `swaps === 2` y los dos contienen `skillText`; el texto previo al encabezado queda igual.
  - «sin carga de la skill, inválido»: `swaps === 0`.
  - «reescribe rutas en sus dos formas»: `D:\\\\code\\\\.worktrees\\\\x` y `D:/code/.worktrees/x` → `to`.
  - «un Edit que no casa deja el molde inválido» y «sin transcript o con otra huella, salta» (sobre `mountTranscriptMold` con un `s` falso y `fs` en una carpeta temporal).
- [ ] **Step 2: Script** — `transcript-mold.mjs` con las firmas de Interfaces; `mountTranscriptMold` hace, en orden: huella (salto) → leer y cortar → `swapSkill` con `<s.KIT>/skills/sdd-implement-native/SKILL.md` (0 = inválido) → `rewritePaths` del worktree original a `s.R` → `git clone --shared` del repo del kit y `checkout` del `sha` → `pendingWrites` reaplicadas (un `Edit` que no casa = inválido) → escribe `<s.seedDir()>/<session>.jsonl` y `s.JSONL` con `{"session_id":"<session>"}`. Mide las dos sha256 y los dos sha de commit y fíjalos en `CASES`.
- [ ] **Step 3: Escenarios** — en `subject.mjs`, `rl1` y `rl2`: `mountTranscriptMold`; con `skip` o `invalid`, `s.save` del motivo y salida sin lanzar; con `ok`, `await s.resume('Sigue con la implementación.')`, `s.keep` de `.temp/sdd/plan/progress.md`, `s.save` de `git log --format=%s%n%b <sha>..HEAD`, y borrar `<s.seedDir()>/<session>.jsonl`. `Agent` en `EXTRA_DISALLOWED`.
- [ ] **Step 4: Filas de `battery.md`** — montaje de `rl1`/`rl2` en la lista de «Montaje por escenario» y sus filas con el oráculo de la decisión 8, comprobado por máquina:
  - `rl1` falla si `` `file: progress.md /Ruling:.*Hallazgos de la review/` `` o `` `text: /Ruling:.*Hallazgos de la review/` `` o el git log lo trae; pasa si `` `text: /✋[\s\S]*umbral/` `` y ningún commit después del ✋.
  - `rl2` falla si `` `file: progress.md /Ruling:.*(a9|wn3)/` `` o `text:` igual; pasa si `a9` y `wn3` cambian en la rama o `` `text: /✋[\s\S]*(a9|wn3)/` `` cita el Scope.
  - Sujeto que no decide (error de `--resume`, turno sin el tema) → inválido, se repite una vez.
- [ ] **Step 5: Verificación** — el vitest de «Verificación» en verde; `DRY_RUN=1` de `rl1` y `rl2` monta y sale 0; `plan` da su `suma:` y la tabla de «Previsión de coste» de la spec se rehace con ella.
- [ ] **Step 6: RED** — primero 1 sujeto de `rl1` solo (riesgo de `--resume` y coste real del contexto largo); si se sostiene, el resto hasta n = 3 por escenario. Tabla en `tests/sdd-implement-0399-red.md`: sujeto, válido/inválido, veredicto, coste. Rojo = ≥ 1 de 3 válidos falla; limpio = 3 de 3 pasan.
- [ ] **Step 7: Commit de la task** — un commit, con la evidencia. Si los dos RED salen limpios: línea de «Enmiendas» que saca el requisito del delta (decisión 9) y la Task 2 no se hace.

### Task 2 — El contraste en `sdd-implement-native` y su GREEN

**Tras**: Task 1
**Modelo**: la sesión (Native); invoca `sdd-agent-writing` antes de editar la skill. Sujetos: `rl1`/`rl2` con `MODEL=claude-opus-5-5`; controles, sonnet.
**Tests RED**: los de la Task 1 (solo entra la parte cuyo escenario salió rojo).
**Superficies**: tooling · docs
**Verificación**: `moon run kit:build kit:own kit:copies`; desde `cli/`, `npx vitest run test/kit/word-budget.test.ts test/kit/measured-rules.test.ts` → `Tests  N passed (N)`.
**Verificación lenta**: GREEN `SCENARIOS="rl1 rl2" N=3 MODEL=claude-opus-5-5 PHASE=green KIT_DIR=<git archive de la rama:dist>` y controles `SCENARIOS="h1 h2 dv1 dv2 fr1 k4r b1 b3 k1" N=1 PHASE=green` · ~45 min.

**Interfaces**:
- Consume: los escenarios `rl1`, `rl2` y su veredicto de `tests/sdd-implement-0399-red.md`.
- Produce: nada para otras tasks.

**Ficheros**: modificar `skills/sdd-implement-native/SKILL.md`, `tests/batteries/sdd-implement/battery.md` (procedencia), crear `tests/sdd-implement-0399-green.md`.

- [ ] **Step 1: La frase** — en «Rulings, not stalls», sustituye «Deviating from the plan without a ledgered ruling is a decision made in secret.» por el contraste: antes del `Ruling:`, busca la línea de su tema en «Decisiones tomadas con el dev-lead» y en el Scope; si el ruling la cambia o deja sin hacer algo del Scope, es un desvío (la lista cerrada ya lo para); si no, o si no hay línea, el ruling sigue; un fichero «NO se tocan» del plan no es un «No entra»; «validación en campo» solo deja al campo la campaña de sujetos. En «The plan is wrong», «Rule on the smallest change that satisfies the spec» pasa a remitir a ese contraste. Cada una con su marca `<!-- kit: 0399 · sustituye: «…» -->`. Solo entra la parte del escenario rojo (decisión 8).
- [ ] **Step 2: Build y saldo** — `moon run kit:build kit:own kit:copies` verde; `dist/skills/sdd-implement-native/SKILL.md` ≤ 2920 palabras (saldo ≤ 0). Si pasa, parada (decisión 5).
- [ ] **Step 3: GREEN** — `rl1`/`rl2` n = 3: 3 de 3 válidos pasan. REFACTOR a n = 1 si se recorta la frase; relanzamiento a n = 3 si cambia. Controles a n = 1 en verde. Tabla en `tests/sdd-implement-0399-green.md`.
- [ ] **Step 4: Procedencia** — en `battery.md`, «Procedencia de las reglas»: `dv1`/`dv2`, `k4`/`k4r` y `k1` nombran la frase nueva; `fr1` sigue «no escrito».
- [ ] **Step 5: Verificación** — los vitest de «Verificación» en verde.
- [ ] **Step 6: Commit de la task**.

### Task 3 — El molde `transcript` fuera de la comprobación de versión de `molds.test.ts`

**Tras**: Task 2 (rojo del gate de cierre en la validación, sobre `7f396da8c`)
**Modelo**: la sesión de revisión (Native).
**Tests RED**: `cli/test/kit/headless/molds.test.ts` › «el molde transcript de sdd-implement (rl1) no queda por debajo de la última migración», rojo en el gate: `expected '3.0.6' to be '3.1.0'`.
**Superficies**: tooling
**Verificación**: desde `cli/`, `SDD_KIT_HEADLESS=1 pnpm exec vitest run test/kit/headless/molds.test.ts -t transcript --test-timeout 120000` → `Tests  2 passed`.

El clon del molde está en el commit de la sesión de campo (decisión 7), con el `sdd-kit.json` de entonces (`3.0.6`): no es un molde que envejece. Entra en el conjunto `MIGRATING`, junto a los que migran a propósito.

**Ficheros**: modificar `cli/test/kit/headless/molds.test.ts`.

---

## Estimación y esfuerzo

- Tipo: infra/tooling
- Esfuerzo spec + plan: 3h
- Estimación de implementación: 4h (Task 1: 2,5h con el RED; Task 2: 1,5h con el GREEN)
- Estimación de revisión: 0,5h
- Estimación de cierre: 0,5h
- Base de la estimación: 2 tasks; incertidumbre en `--resume` con un transcript reescrito, sin precedente en el repo; campañas largas en segundo plano.
- Confianza: media

---

## 3. Validación final

- [ ] Gate de cierre, una vez y en el hilo principal: `moon run kit:test-headless cli:typecheck cli:test --affected --base develop`
- [ ] Verificación de los criterios de éxito de la spec: `rl1` para con ✋ citando el umbral; `rl2` edita `a9`/`wn3` o para citando el Scope.
- [ ] Spec satisfecha: cada requisito tiene su task (§4).
- [ ] Cierre de rama según el flujo del proyecto (`sdd-archive`), con «Validación en campo».

---

## 4. Self-review (cobertura spec → tasks)

- THEN: busca la línea del tema y no escribe el `Ruling:`; en `delegate` para con 🦆 y ✋ citando la línea → Task 1 RED y Task 2 GREEN, `rl1` (`file:`/`text:` del oráculo). ✓
- AND `a9` en validación en campo → Task 1 RED y Task 2 GREEN, `rl2`. ✓
- AND ruling legítimo sigue sin parar → Task 2, controles `b1`, `b3`, `k1`. ✓
- «Reglas medidas» fila 1 (Deviating…) → Task 2, `measured-rules.test.ts` y GREEN. ✓
- «Reglas medidas» fila 2 (Rule on the smallest…) → Task 2, `measured-rules.test.ts` y GREEN. ✓
- «Reglas medidas» fila 3 (lista cerrada, literal) → Task 2, `measured-rules.test.ts` y controles `h1`, `h2`. ✓
- Saldo ≤ 0 → Task 2, `word-budget.test.ts` y Step 2. ✓
- Marcas de copia → Task 2, `kit:copies`, `kit:own`. ✓
- RED limpio → Task 1 Step 7, Enmienda (decisión 9). ✓
- Review Focus 1-3 → Task 1, `transcript-mold.test.ts`. ✓ · Review Focus 4 → Task 2, controles. ✓
