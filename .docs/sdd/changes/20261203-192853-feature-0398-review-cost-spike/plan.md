---
id: 20261203-192853-feature-0398-review-cost-spike
feature: 0398
title: Plan de implementación — Spike: en qué se van los dólares del hilo en la revisión
spec: ./spec.md
status: approved
created: 2026-12-04
---

# Plan de implementación — Spike: en qué se van los dólares del hilo en la revisión

## Decisiones que he tomado yo — valida estas

1. Modelo: las dos tasks las hace esta sesión (Native, spike); sin despachos salvo la revisión final.
2. Ejecución: native, por carril (un spike siempre es Native).
3. Revisión final: eje Spec (`sdd-kit:effort-high` + `opus`) y eje Código (`sdd-kit:effort-high` + `sonnet`) sobre `review.mjs` y `research.md`; sin eje Arquitectura.
4. `phases.mjs` de la 0383 ejecuta `main()` al importarse, así que `review.mjs` no puede importarlo: reusa `cli/src/session/` (como hace `phases.mjs`) y repite sus fronteras de fase (`phaseBoundaries`) llamando a las mismas funciones de `cli/src/session/phases.ts`. El cuadre contra el hilo de revisión de `out/phases.md` de la 0383, feature a feature, comprueba que las fronteras son las mismas.
5. Las respuestas del hilo se agrupan por `message.id`, como `readResponses`; sus `tool_use` y las vueltas de los revisores (`tool_result` con su `tool_use_id`) se leen del mismo transcript.
6. Riesgo: un revisor despachado en segundo plano vuelve por notificación y no por `tool_result`; entonces la vuelta es la primera respuesta del hilo posterior al último mensaje del subagente en su propio transcript (`subagents/agent-*.jsonl`).
7. Coste estimado: 1,5 h de sesión, sin sujetos; revisión final ~2 $.
8. Review Focus: 4 entradas que la spec no fija; ver la sección.

**Goal**: la tabla de tramos de la revisión medida por script y `research.md` con el reparto, el recorte y su ahorro.

**Architecture**: un script Node (`review.mjs`) en la carpeta del spike que lee los transcripts de las diez features con `cli/src/session/`, asigna cada respuesta del hilo de la revisión a un tramo y sale con 1 si la suma no cuadra; escribe `out/review.md`, que `research.md` cita con su comando.

**Tech Stack**: Node 26 (`.mjs`, importando `.ts` de `cli/src/session/` como `phases.mjs`), `git`.

**Spec**: `./spec.md`

**Ejecución**: native, porque es un spike (el carril lo fija). La sesión que ejecuta va bien en gama media (Sonnet, effort medium); el modelo más capaz se reserva para los ejes Spec y Arquitectura de la revisión final.

**Eje Arquitectura**: no — solo un script y documentos en la carpeta del spike.

## Restricciones globales

### De código

- Tramos: gate, espera, plegado, fix, re-revisión, registro; cada respuesta del hilo de la revisión cae en uno solo.
- Contexto por turno = `input_tokens` + escritura de caché + `cache_read_input_tokens` de la respuesta.
- Pausa: hueco de más de 5 minutos entre dos respuestas del hilo.
- Precio: `pricing` de `.docs/sdd/sdd-kit.json`, con `readPrices` y `costOfModel` de `cli/src/session/cost.ts`.
- Art. X: sin comentarios que repitan el código ni que citen documentos (constitution, spec, task, capacidad); nombres en inglés; funciones ≤ 20 líneas y ≤ 3 parámetros; early returns; texto humano en castellano con tildes.

### De proceso

- Commits: tipo/scope en inglés, título y cuerpo en castellano; apertura, uno por task y cierre.
- Política de modelos: la de la línea de decisiones 3.

## Review Focus

- Una feature sin re-revisión → su tramo de re-revisión vale 0 y la mediana lo cuenta como 0, no lo salta · Task 1, fila de la feature en `out/review.md`.
- Una respuesta con varios `tool_use` (un `Edit` y un `Bash` de tests) → cuenta una vez, en fix · Task 1, cuadre de tokens.
- Un revisor en segundo plano (vuelve por notificación) → la vuelta se toma de su transcript (decisión 6) · Task 1, la espera no se come el plegado: columna de turnos de espera.
- Una pausa que cae entre dos tramos → cuenta en la tabla de pausas y su escritura de caché en el tramo de la respuesta que la sigue · Task 1, tabla de pausas.

---

## Phase -1 — Pre-Implementation Gates

- [x] **Simplicity gate**: un script y un documento.
- [x] **YAGNI gate**: nada se abstrae; el script vive en la carpeta del spike.
- [x] **Constitution check**: Art. X en el script; Art. IX y Principio 5 en la research.

---

## 1. Decisiones técnicas

### 1.1 Estructura de ficheros

**Crear**:

- `.docs/sdd/changes/20261203-192853-feature-0398-review-cost-spike/review.mjs` — tramos, cuadre y tablas.
- `.docs/sdd/changes/20261203-192853-feature-0398-review-cost-spike/out/review.md` — salida del script.
- `.docs/sdd/changes/20261203-192853-feature-0398-review-cost-spike/research.md` — calcado de `research-template.md`.

**NO se tocan**:

- `cli/src/session/` y la carpeta de la 0383 — se leen, no se cambian.

### 1.7 Riesgos

| Riesgo | Probabilidad | Impacto | Mitigación |
| --- | --- | --- | --- |
| Las fronteras de fase no coinciden con las de `phases.mjs` | media | el cuadre falla | cuadre por feature contra `out/phases.md` de la 0383; si falla, se corrige la frontera, no la tabla |
| Un revisor sin `tool_result` | media | la espera se alarga hasta el final | decisión 6 |

### 1.9 Excepciones a la constitution

Ninguna.

---

## 2. Tasks

Las tasks se ejecutan en orden, sin paralelo; `Tras` dice de cuál depende cada una.

### Task 1 — `review.mjs`: tramos de la revisión, pausas y cuadre

**Tras**: —
**Modelo**: esta sesión (Native); effort: el de la sesión.
**Evidencia**: O1 y O2 · `node .docs/sdd/changes/20261203-192853-feature-0398-review-cost-spike/review.mjs` → `out/review.md` · filas de §3.1 y §3.2 de `research.md`.
**Superficies**: docs (script de investigación).
**Verificación**: `node .docs/sdd/changes/20261203-192853-feature-0398-review-cost-spike/review.mjs` → `features: 10 · tramos = revisión: sí`, con código 0; con un desajuste, la feature y la diferencia por stderr y código 1.

**Interfaces**:
- Consume: `readSession`, `readResponses`, `tokenSum`, `kitEvents`, `phaseStarts`, `defaultProjectsRoots`, `transcriptFolders`, `readPrices`, `costOfModel` de `cli/src/session/`.
- Produce: `out/review.md` con cuatro tablas: por feature (turnos y $ del hilo por tramo, total y $ de revisión de la 0383), resumen por tramo (turnos, contexto por turno mediana y máximo, $ mediana, suma y %), reparto del $ por categoría (lectura, escritura, entrada, salida) por tramo, y pausas (> 5 min: feature, minutos, escritura de caché siguiente y su $).

**Ficheros**: crear `review.mjs` y `out/review.md`.

- [ ] **Step 1: Implementación** — fronteras de fase como `phaseBoundaries` de `phases.mjs` (0383); dentro de la revisión, las rondas: un `Agent` del hilo es un despacho; una ronda son los despachos hechos antes de la vuelta del primero; la vuelta de la ronda es la del último revisor. Tramo de cada respuesta: antes del primer despacho → gate; entre despacho y vuelta de la ronda 1 → espera; tras la vuelta de la ronda 1 y antes de la ronda 2 → fix si algún `tool_use` es `Edit`/`Write` sobre un fichero fuera de la carpeta del cambio y de `.temp/`, o un `Bash`/`PowerShell` con `sed -i`, `vitest`, `moon run` o `test`; registro si escribe `walkthrough.md`, `timing.json` o es posterior a la última vuelta y toca la carpeta del cambio; si no, plegado; desde el despacho de la ronda 2 → re-revisión.
- [ ] **Step 2: Verificación** — el comando de «Verificación»: cada feature cuadra en tokens con el hilo de revisión de `out/phases.md` de la 0383 (18,4 M en la 0344…), y en $ con su columna.
- [ ] **Step 3: Commit de la task**.

### Task 2 — `research.md`: reparto, recorte y ahorro

**Tras**: Task 1
**Modelo**: esta sesión (Native); effort: el de la sesión.
**Evidencia**: O1, O2 y O3 · `out/review.md` · `research.md` §2 (objetivos con estado), §3 (medidas), §4 (recomendación) y §5 (filas `R`).
**Superficies**: docs.
**Verificación**: cada cifra de `research.md` está en `out/review.md` o lleva su cuenta escrita; cada fila `R` lleva carril, coste esperado (medianas por carril de `estimation-log.md`: full 1,5 h y 30 $; lite 1,1 h y 14 $; spike 1 h y 12 $, las de la 0383) y ahorro en $ por feature con su cuenta, o «sin cifra» con el porqué.

**Interfaces**:
- Consume: `out/review.md` de la Task 1.
- Produce: `research.md`.

**Ficheros**: crear `research.md`.

- [ ] **Step 1: Redacción** — calcada de `research-template.md` de `sdd-templates`.
- [ ] **Step 2: Verificación** — la de arriba, cifra por cifra.
- [ ] **Step 3: Commit de la task**.

---

## Estimación y esfuerzo

- Tipo: docs
- Esfuerzo spec + plan: 0,4h
- Estimación de implementación: 0,8h
- Estimación de revisión: 0,3h
- Estimación de cierre: 0,2h
- Base de la estimación: dos tasks; la 0383 (spike) hizo dos scripts y su research en ~1 h de implementación.
- Confianza: media

---

## 3. Validación final

- [ ] Gate de cierre, una vez y en el hilo principal: `moon run kit:test-headless cli:typecheck cli:test --affected --base develop`
- [ ] Verificación de los objetivos de la spec (O1–O3)
- [ ] Spec satisfecha: cada objetivo tiene su task (ver Self-review)
- [ ] Cierre de rama según el flujo del proyecto (`sdd-archive`)

---

## 4. Self-review (cobertura spec → tasks)

- O1 — turnos, contexto por turno y $ por tramo, suma = revisión de `phases.mjs` → Task 1, tablas por feature y resumen, y el cuadre del script. ✓
- O2 — reparto por categoría y pausas → Task 1, tablas de reparto y pausas. ✓
- O3 — recorte con ahorro en $ por feature y filas `R` → Task 2, §4 y §5 de `research.md`. ✓
- Decisión 5 (para si no cuadra) → Task 1, código 1. ✓
- Decisión 8 (las filas las escribe el cierre) → `sdd-archive`. ✓
- Review Focus → Task 1, sus cuatro líneas. ✓
