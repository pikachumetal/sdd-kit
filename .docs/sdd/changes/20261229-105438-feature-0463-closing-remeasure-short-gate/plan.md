---
id: 20261229-105438-feature-0463-closing-remeasure-short-gate
feature: 0463
title: Plan de implementación — Spike: volver a medir el cierre de document-manager con la gate corta
spec: ./spec.md
status: approved
created: 2026-12-29
---

# Plan de implementación — Spike: volver a medir el cierre de document-manager con la gate corta

## Decisiones que he tomado yo — valida estas

1. Una sola task: la medida y la research se entregan y se rechazan juntas.
2. Revisión final: solo el eje Spec (`sdd-kit:effort-high` + `opus`), el que lleva un spike.
3. `orders.mjs` mide tres muestras en una pasada: la 0443 con la lectura antigua, la 0443 con `queued_command` y las posteriores a la 1345. `verdict.mjs` lee sus tres salidas y no recalcula nada.
4. Coste estimado: 0,6 h de sesión, sin sujetos; revisión final, ~3 $.

**Goal**: dar la mediana de espera por pasada con la gate corta frente a la de la 0443, y un veredicto.

**Architecture**: copias de los cuatro scripts de la 0443, con la muestra y la lectura de avisos cambiadas. `orders.mjs` escribe las tablas por muestra. `verdict.mjs` las lee, comprueba la calibración y da el veredicto. `passes.mjs` da el orden de la gate y la revisión, y `gate-steps.mjs`, lo que tarda cada paso.

**Tech Stack**: Node (`.mjs`), con las importaciones de `cli/src/session/` que ya usan los scripts.

**Spec**: `./spec.md`

**Ejecución**: native, porque es un spike (el carril lo fija).

**Eje Arquitectura**: no — solo scripts y documentos en una carpeta de `changes/`.

## Restricciones globales

### De código

- `steps.mjs` (0440) y las carpetas de la 0441 y la 0443 no se tocan.
- Muestra: fusionadas en `dev` después de `2026-12-28T08:26:57Z` y antes de `SPIKE_START = 2026-12-29T11:00:00Z`. Gate corta = lanzada después de fusionar la 1345.
- Calibración: la 0443 con la lectura antigua da 17 pasadas y 16,2 min. Si no, código 1.
- Pasada que cuenta = en segundo plano, con aviso, que no arranca en `documentos`.
- Veredicto: «faltan datos» con menos de 8 pasadas o si mejora frente a una sola referencia; «ha mejorado» si baja al menos 5 min frente a las dos; «no ha mejorado» en el resto. Dato aparte: mediana en 6,9 min o menos.
- Solo lectura sobre document-manager. En las salidas, ids de feature, pasos y minutos; ningún nombre del dominio.
- Art. X: sin comentarios que repitan el código ni que citen documentos (constitution, spec, task, capacidad); nombres en inglés; funciones ≤ 20 líneas y ≤ 3 parámetros; early returns; texto humano en castellano con tildes.

### De proceso

- Commits: tipo/scope en inglés, título y cuerpo en castellano; apertura, uno por task y cierre.

## Review Focus

- Un aviso `queued_command` que llega mientras el hilo trabaja → la pasada tiene fin y cuenta; su espera es solo el tiempo sin otra orden en curso · Task 1, recálculo de la 0443.
- Una feature con carpeta o worktree de otro nombre (0912, 1351) → entra en la muestra · Task 1, recuento de 8.
- Una feature con pasadas antes y después de la 1345 → cada pasada va a su tabla por su hora · Task 1, `verdict.md`.
- Un hueco largo que infla los minutos → nombrado junto a la cifra · Task 1, `research.md`.
- Una revisión final con un nombre que `agentRole` no reconoce → leída a mano antes de contar el orden · Task 1, `research.md`.

---

## Phase -1 — Pre-Implementation Gates

- [x] **Simplicity gate**: cuatro scripts copiados; ninguno nuevo.
- [x] **YAGNI gate**: nada abstraído.
- [x] **Constitution check**: Art. VII (por su flujo), Art. X (código), Art. XI (la evidencia de la 0443 no se reescribe).

---

## 1. Decisiones técnicas

### 1.1 Estructura de ficheros

**Crear** (en `.docs/sdd/changes/20261229-105438-feature-0463-closing-remeasure-short-gate/`):

- `orders.mjs`, `verdict.mjs`, `passes.mjs` y `gate-steps.mjs` — copias adaptadas de los de la 0443.
- `out/` — sus salidas.
- `research.md` — calcado de `research-template.md`.

**NO se tocan**: las carpetas de la 0440, la 0441 y la 0443, `cli/`, `skills/` y document-manager.

### 1.7 Riesgos

| Riesgo | Probabilidad | Impacto | Mitigación |
| --- | --- | --- | --- |
| Los transcripts de la 0443 ya no están enteros | baja | no hay calibración | el script para con código 1 y se dice |
| Menos de 8 pasadas que cuenten | media | «faltan datos» | es una de las tres salidas del veredicto |

### 1.9 Excepciones a la constitution

Ninguna.

---

## 2. Tasks

### Task 1 — Medir y dar el veredicto

**Tras**: —
**Modelo**: esta sesión (Native); effort: el de la sesión.
**Evidencia**: O1 · `orders.mjs` → `out/orders.md`, `out/orders-0443.md` y `out/orders-0443-queued.md`; O2 y O4 · `verdict.mjs` → `out/verdict.md`; O3 · `passes.mjs` → `out/passes.md`.
**Superficies**: docs (scripts de investigación).
**Verificación**, desde la raíz del repo y con `D` = la carpeta de esta feature:
- `node $D/orders.mjs` → una línea por muestra con su n, `cuadre: 0 diferencias > 1 min` y `sin dominio: sí`, código 0.
- `node $D/verdict.mjs` → `calibración: 17 pasadas, 16,2 min · … · veredicto: <uno de los tres>`, código 0.
- `node $D/passes.mjs` y `node $D/gate-steps.mjs` → código 0.

**Interfaces**:
- Consume: `measureFeature(feature, { roots })`, `gateOf`, `mergeOf`, `agentRole` y `quantile` de `steps.mjs` de la 0440; `defaultProjectsRoots()` y `transcriptFolders()` de `cli/src/session/transcripts.ts`.
- Produce: `sampleOf(roots, cohort): { feature, slice }[]`, `COHORTS`, las salidas de `out/` y `research.md`.

**Ficheros**: crear los de §1.1.

- [x] **Step 1: `orders.mjs`** — copiar, añadir `COHORTS` y la lectura de `queued_command`; correrlo.
- [x] **Step 2: `verdict.mjs`** — calibración, tabla de las tres medianas, pasadas apartadas por motivo, tabla de la gate anterior a la 1345 y fila del patch 0875.
- [x] **Step 3: `passes.mjs` y `gate-steps.mjs`** — orden de la gate y la revisión con el modelo del hilo; pasos de la gate antes y después de la 1345.
- [x] **Step 4: Excepciones** — leer en los transcripts las pasadas que esperan más de 6,9 min y las features cuyo orden no cuadra con el recuento.
- [x] **Step 5: `research.md`** — medidas, exclusiones, veredicto y filas `R` si sale algo.
- [x] **Step 6: Commit de la task**.

---

## Estimación y esfuerzo

- Tipo: infra/tooling
- Esfuerzo spec + plan: 0,3h
- Estimación de implementación: 0,6h
- Estimación de revisión: 0,3h
- Estimación de cierre: 0,3h
- Base de la estimación: 1 task; los scripts existen y la 0443 tardó 0,60 h. La incertidumbre está en leer las excepciones.
- Confianza: media

---

## 3. Validación final

- [ ] Gate de cierre, una vez y en el hilo principal: `moon run cli:typecheck cli:test --affected --base develop`
- [ ] Verificación de los objetivos de la spec
- [ ] Spec satisfecha: cada objetivo tiene su task (ver Self-review)
- [ ] Cierre de rama según el flujo del proyecto (`sdd-archive`)

---

## 4. Self-review (cobertura spec → tasks)

- O1, mediana, p90 y recuento frente a las dos referencias → Task 1, `out/verdict.md`. ✓
- O1, cuadre → Task 1, última línea de `orders.mjs`. ✓
- O2 → Task 1, veredicto de `out/verdict.md`. ✓
- O3 → Task 1, `out/passes.md` y §3 de `research.md`. ✓
- O4 → Task 1, pasadas apartadas y tabla de la gate anterior en `out/verdict.md`. ✓
- Decisiones 5, 6 y 9 → Task 1, `research.md`. ✓
- Review Focus → cada línea nombra la salida o la sección que la cubre. ✓
