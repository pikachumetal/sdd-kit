---
id: 20261217-080135-feature-0440-time-audit
feature: 0440
title: Plan de implementación — Spike: auditoría de tiempo del flujo en document-manager
spec: ./spec.md
status: approved
created: 2026-12-17
---

# Plan de implementación — Spike: auditoría de tiempo del flujo en document-manager

## Decisiones que he tomado yo — valida estas

1. Modelo: las tres tasks las hace esta sesión (Native, spike); sin despachos salvo la revisión final.
2. Ejecución: native, por carril (un spike siempre es Native).
3. Revisión final: eje Spec (`sdd-kit:effort-high` + `opus`) y eje Código (`sdd-kit:effort-high` + `sonnet`) sobre los scripts y `research.md`; sin eje Arquitectura.
4. Dos scripts en vez del único `steps.mjs` de la decisión 12 de la spec: `steps.mjs` (tiempo, tokens y verbosidad, O1 y O3) y `reviews.mjs` (hallazgos y escapes, O2). Leen fuentes distintas (transcripts frente a `review.md`, walkthroughs y patches) y no comparten código; los dos viven en la carpeta del spike, solo leen document-manager y escriben en `out/`, como fija la decisión 12.
5. `phases.mjs` de la 0383 y `review.mjs` de la 0398 ejecutan `main()` al importarse (decisión 4 del plan de la 0398): no se importan. `steps.mjs` reusa `cli/src/session/` (`readSession`, `readResponses`, `kitEvents`, `phaseStarts`, `readTimelines`, `clockOf`, `transcriptFolders`, `defaultProjectsRoots`, `isGateCall`) y repite las reglas de tramo de la 0398 para revisión final, fix y re-revisión.
6. Repo y worktrees de document-manager: `D:/code/gco/document-manager` (la base, `develop`) y `D:/code/.worktrees/document-manager/<rama con / cambiada por ->`; el transcript de una feature es el de su worktree (`transcriptFolders`), y las sesiones del checkout principal no entran. El reloj de la feature es `clockOf` sobre las respuestas de su ventana (de la primera respuesta en su worktree al merge en `develop`).
7. Los escapes (decisión 8 de la spec): `reviews.mjs` saca los candidatos (patch fusionado ≤ 7 días tras el merge de la feature que cita su id en `patch.md` o comparte un fichero de su diff, sin contar `.docs/`) y los escribe en `out/escapes.md` con columna «Veredicto» vacía; la relleno yo a mano, patch a patch, con `escape (spec)`, `escape (revisión final)` o `no — <motivo>`, y `reviews.mjs --tally` los cuenta.
8. Coste estimado: 2,5 h de sesión, sin sujetos; revisión final ~3 $.
9. Review Focus: 5 entradas; ver la sección.

**Goal**: medir por paso el tiempo, los tokens y el aporte del flujo del kit en document-manager, y cerrar con la tabla de mantener, encoger o quitar.

**Architecture**: `steps.mjs` lee los transcripts de las features con worktree en esta máquina y los `timing.json` de las 134, asigna cada respuesta del hilo a un paso, cuadra la suma con el reloj y escribe `out/steps.md`, `out/phases.md` y `out/words.md`. `reviews.mjs` lee `review.md`, walkthroughs y patches y escribe `out/reviews.md` y `out/escapes.md`. `research.md` cita las tablas con su comando.

**Tech Stack**: Node 26 (`.mjs`, importando `.ts` de `cli/src/session/` como `phases.mjs` de la 0383), `git -C D:/code/gco/document-manager`.

**Spec**: `./spec.md`

**Ejecución**: native, porque es un spike (el carril lo fija).

**Eje Arquitectura**: no — solo scripts y documentos en la carpeta del spike.

## Restricciones globales

### De código

- Muestra: features de `D:/code/gco/document-manager/.docs/sdd/changes/` con carpeta desde `20261202` (migración a la 3.0.6); versión por fecha de carpeta: `< 20261210` → 3.0.6, `< 20261215` → 3.1.0, resto → 3.2.x.
- Pasos (decisión 3 de la spec): `entrevista`, `revisión de spec N`, `aprobación`, `plan`, `task N`, `revisión de task N`, `gate N`, `revisión final`, `fix`, `re-revisión`, `guion`, `documentos`, `otro`. Cada respuesta del hilo cae en uno solo.
- Reparto: `agentSeconds`, `execSeconds`, `waitSeconds` de `clock.ts`; subagentes aparte, con su duración y `output_tokens`.
- Cuadre: suma de los pasos = reloj de `clockOf` de la feature, ±1 min; si no, stderr con la feature y la diferencia, y código 1.
- Hallazgos: líneas `**Aceptado** — <Crítico|Importante|Menor>` y `**Rechazado** — …` de `review.md`; en walkthroughs, los recuentos de la línea `Revisión final:` (`<n> crítico(s)`, `<n> importante(s)`, `<n> menor(es)`).
- Veredicto `sin datos suficientes` con n < 5.
- Solo lectura sobre document-manager: ninguna escritura fuera de la carpeta del spike.
- Art. X: sin comentarios que repitan el código ni que citen documentos (constitution, spec, task, capacidad); nombres en inglés; funciones ≤ 20 líneas y ≤ 3 parámetros; early returns; texto humano en castellano con tildes.

### De proceso

- Commits: tipo/scope en inglés, título y cuerpo en castellano; apertura, uno por task y cierre.
- Política de modelos: la de la decisión 3.

## Review Focus

- Una feature sin revisión de spec o sin re-revisión → su paso vale 0 en la mediana, no se salta · Task 1, fila de la feature en `out/steps.md`.
- Una feature con varias sesiones (retomada) → la espera entre sesiones va a `waitSeconds` de `clock.ts`, no a `otro` · Task 1, cuadre.
- Un revisor en segundo plano (vuelve por notificación) → la vuelta se toma de su transcript `subagents/agent-*.jsonl`, como la decisión 6 de la 0398 · Task 1, columna de subagentes.
- Un `review.md` con enmiendas (`## Enmienda …`) → sus hallazgos cuentan como «enmienda», no como otra ronda de spec · Task 2, `out/reviews.md`.
- Un patch que toca solo ficheros compartidos (`package.json`, lockfiles) → no es candidato a escape · Task 2, filtro de `out/escapes.md`.

---

## 1. Decisiones técnicas

### 1.1 Estructura de ficheros

**Crear** (en `.docs/sdd/changes/20261217-080135-feature-0440-time-audit/`):

- `steps.mjs` — pasos, cuadre, medianas por fase y verbosidad.
- `reviews.mjs` — hallazgos por tipo de revisión y candidatos a escape; `--tally` cuenta los veredictos.
- `out/steps.md`, `out/phases.md`, `out/words.md`, `out/reviews.md`, `out/escapes.md` — salidas.
- `research.md` — calcado de `research-template.md`.

**NO se tocan**: `cli/src/session/`, las carpetas de la 0383 y la 0398, y document-manager.

### 1.7 Riesgos

| Riesgo | Probabilidad | Impacto | Mitigación |
| --- | --- | --- | --- |
| Menos de 39 features con transcript útil (worktree borrado, sesiones en el checkout principal) | media | n por paso baja | cada tabla da su n; un paso con n < 5 sale `sin datos suficientes` |
| `otro` pasa del 10 % del reloj | media | pasos mal cortados | se mira qué respuestas caen ahí y se corrige la regla de corte, no la tabla |
| Formato distinto de `review.md` o de `Revisión final:` en versiones viejas | media | hallazgos sin contar | `reviews.mjs` lista por stderr las líneas que no casan, y se cuentan a mano |

### 1.9 Excepciones a la constitution

Ninguna.

---

## 2. Tasks

Las tasks se ejecutan en orden, sin paralelo; `Tras` dice de cuál depende cada una.

### Task 1 — `steps.mjs`: tiempo y tokens por paso, fases de las 134 y verbosidad

**Tras**: —
**Modelo**: esta sesión (Native); effort: el de la sesión.
**Evidencia**: O1 y O3 · `node .docs/sdd/changes/20261217-080135-feature-0440-time-audit/steps.mjs` → `out/steps.md`, `out/phases.md`, `out/words.md` · §3.1 y §3.3 de `research.md`.
**Superficies**: docs (script de investigación).
**Verificación**: `node .docs/sdd/changes/20261217-080135-feature-0440-time-audit/steps.mjs` → última línea `features: <n> con transcript · 134 con timing · pasos = reloj: sí · otro: <x> % de mediana`, código 0, con `<x>` < 10.

**Interfaces**:
- Consume: `cli/src/session/` (decisión 5).
- Produce:
  - `out/steps.md`: por feature, minutos de cada paso (modelo/herramientas/espera), tokens de salida del hilo y de subagentes; resumen por paso y versión: n, mediana y p90 de minutos por columna y de tokens de salida.
  - `out/phases.md`: medianas por fase y versión de las 134 desde `timing.json`, con el recuento de `measured: false` y su `reason`.
  - `out/words.md`: palabras de `spec.md`, `plan.md` y `walkthrough.md` (mediana y p90 de las 134, contadas como `measure.mjs` de la 0383), y minutos de modelo y tokens de salida de las respuestas que hacen `Write`/`Edit` sobre cada uno.

**Ficheros**: crear `steps.mjs` y sus tres salidas.

- [ ] **Step 1: Muestra y ventana** — `sampleFeatures(): Feature[]` con `{ id, folder, version, branch, worktree, mergedAt }`; `mergedAt` del merge `merge: <rama> en develop` de `git log --first-parent --merges` en document-manager.
- [ ] **Step 2: Pasos** — `stepOf(response, events): string` con las reglas de la Restricción «Pasos»: cargas de skill (`sdd-propose`/`sdd-spec-writing` → entrevista; despacho `Agent` tras `sdd-spec-review` → revisión de spec N; `sdd-plan-writing` → plan; cortes de task de `phases.ts`; un `Agent` dentro de una task → revisión de task N; `isGateCall` con `moon run root:gate` → gate N; `sdd-verify` y tramos de la 0398 → revisión final, fix, re-revisión; `sdd-validate` y escritura del guion → guion; `sdd-archive` → documentos).
- [ ] **Step 3: Cuadre** — por feature, suma de pasos frente a `clockOf`; código 1 si difiere más de 1 min.
- [ ] **Step 4: Fases y palabras** — `out/phases.md` y `out/words.md`.
- [ ] **Step 5: Verificación** — el comando de «Verificación».
- [ ] **Step 6: Commit de la task**.

### Task 2 — `reviews.mjs`: lo que aporta cada revisión y lo que se escapó

**Tras**: Task 1
**Modelo**: esta sesión (Native); effort: el de la sesión.
**Evidencia**: O2 · `node .docs/sdd/changes/20261217-080135-feature-0440-time-audit/reviews.mjs` → `out/reviews.md`, `out/escapes.md`; `reviews.mjs --tally` tras rellenar los veredictos · §3.2 de `research.md`.
**Superficies**: docs (script de investigación).
**Verificación**: `reviews.mjs` → `review.md: 44 · Revisión final: 30 · candidatos a escape: <n> · líneas sin casar: <m>`; `reviews.mjs --tally` → `escapes: <e> (spec <s>, final <f>) · descartados: <d> · sin veredicto: 0`, código 0; con algún veredicto vacío, código 1.

**Interfaces**:
- Consume: `review.md`, `walkthrough.md` (§4.3 «Validado por el dev-lead» y línea `Revisión final:`) y `patch.md` de document-manager; `mergedAt` como en la Task 1.
- Produce:
  - `out/reviews.md`: por tipo (ronda de spec 1, 2…, enmienda, revisión de task, revisión final, re-revisión), aceptados y rechazados por severidad, mediana por feature y suma.
  - `out/escapes.md`: tabla `Feature | Patch | Días | Por qué es candidato | Veredicto`, más los fallos de §4.3 con su feature.

**Ficheros**: crear `reviews.mjs` y sus dos salidas.

- [ ] **Step 1: Hallazgos** — parseo de las líneas de la Restricción «Hallazgos»; las que no casan, a stderr.
- [ ] **Step 2: Candidatos** — patches de document-manager desde `20261202` fusionados ≤ 7 días tras la feature, que citan su id o comparten un fichero de su diff (`git diff --name-only <base>...<merge>`, sin `.docs/`, `package.json` ni lockfiles).
- [ ] **Step 3: Veredictos** — leo el síntoma de cada candidato y relleno «Veredicto» (decisión 7).
- [ ] **Step 4: Verificación** — los dos comandos de «Verificación».
- [ ] **Step 5: Commit de la task**.

### Task 3 — `research.md`: tabla por paso y filas `R`

**Tras**: Task 2
**Modelo**: esta sesión (Native); effort: el de la sesión.
**Evidencia**: O1–O4 · `out/*.md` · `research.md` §2 (objetivos con estado), §3 (medidas), §4 (tabla de cierre y recomendación) y §5 (filas `R`).
**Superficies**: docs.
**Verificación**: cada cifra de `research.md` está en un `out/*.md` o lleva su cuenta escrita; la tabla de cierre tiene una fila por paso de la Restricción «Pasos»; cada `encoger` o `quitar` lleva minutos ahorrados por feature con la cuenta y el riesgo de calidad de O2; cada fila `R` lleva carril y coste esperado con las medianas por carril de `estimation-log.md`.

**Interfaces**:
- Consume: `out/*.md` de las Tasks 1 y 2.
- Produce: `research.md`.

**Ficheros**: crear `research.md`.

- [ ] **Step 1: Redacción** — calcada de `research-template.md` de `sdd-templates`.
- [ ] **Step 2: Verificación** — la de arriba, cifra por cifra.
- [ ] **Step 3: Commit de la task**.

---

## Estimación y esfuerzo

- Tipo: docs
- Esfuerzo spec + plan: 0,5h
- Estimación de implementación: 1,8h
- Estimación de revisión: 0,4h
- Estimación de cierre: 0,3h
- Base de la estimación: tres tasks; la 0398 (spike, un script y su research) hizo ~1,2 h de implementación; aquí hay dos scripts sobre otro proyecto y una lectura de escapes a mano.
- Confianza: media

---

## 3. Validación final

- [ ] Gate de cierre, una vez y en el hilo principal: `moon run kit:test-headless cli:typecheck cli:test --affected --base develop`
- [ ] Verificación de los objetivos de la spec (O1–O4)
- [ ] Spec satisfecha: cada objetivo tiene su task (ver Self-review)
- [ ] Cierre de rama según el flujo del proyecto (`sdd-archive`)

---

## 4. Self-review (cobertura spec → tasks)

- O1 — minutos por paso partidos y tokens de salida, suma = reloj, `otro` < 10 %, medianas por fase de las 134 con `measured: false` → Task 1, `out/steps.md`, `out/phases.md` y el cuadre. ✓
- O2 — aceptados y rechazados por severidad por tipo de revisión, y escapes → Task 2, `out/reviews.md`, `out/escapes.md`, `--tally`. ✓
- O3 — palabras de spec, plan y walkthrough (mediana y p90) y tiempo escribiéndolos → Task 1, `out/words.md`. ✓
- O4 — tabla de cierre con ahorro y riesgo, filas `R` → Task 3. ✓
- Decisión 6 de la spec (para si no cuadra) → Task 1, código 1. ✓
- Decisión 10 (`sin datos suficientes` con n < 5) → Restricciones y Task 3. ✓
- Decisión 11 (filas las escribe el cierre) → `sdd-archive`. ✓
- Review Focus → Tasks 1 y 2, sus cinco líneas. ✓
