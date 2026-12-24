---
id: 20261223-120210-feature-0443-closing-remeasure
feature: 0443
title: Plan de implementación — Spike: volver a medir el cierre de document-manager con la 3.2.1
spec: ./spec.md
status: approved
created: 2026-12-23
---

# Plan de implementación — Spike: volver a medir el cierre de document-manager con la 3.2.1

## Decisiones que he tomado yo — valida estas

1. Una sola task: la medida y la research se entregan y se rechazan juntas. La hace esta sesión, sin despachos salvo la revisión final.
2. Revisión final: eje Spec (`sdd-kit:effort-high` + `opus`) y eje Código (`sdd-kit:effort-high` + `sonnet`). Sin eje Arquitectura.
3. `verdict.mjs` lee las esperas de `out/orders.md` y no las recalcula: así el veredicto y la tabla no pueden diferir.
4. `out/orders.md` lleva dentro la línea de comando de la 0441, porque la copia solo cambia `SPIKE_START`. `research.md` da el comando bueno.
5. Coste estimado: 0,5 h de sesión, sin sujetos; revisión final, ~3 $.
6. Review Focus: 4 entradas; ver la sección.

**Goal**: dar la tabla de la 0441 con las features cerradas con la 3.2.1 hasta hoy, y un veredicto para cada uno de sus dos indicios.

**Architecture**: una copia de `orders.mjs` con otro corte escribe `out/orders.md`. `verdict.mjs` toma la muestra de esa copia y las marcas de `steps.mjs`, cuenta las gates lanzadas tras el guion, lee los minutos de `out/orders.md` y escribe `out/verdict.md`. `research.md` cita las dos salidas.

**Tech Stack**: Node (`.mjs`), con las importaciones de `cli/src/session/` que ya usan los dos scripts.

**Spec**: `./spec.md`

**Ejecución**: native, porque es un spike (el carril lo fija). La sesión que ejecuta va bien en gama media (Sonnet, effort medium); el modelo más capaz se reserva para los ejes Spec y Arquitectura de la revisión final.

**Eje Arquitectura**: no — solo scripts y documentos en una carpeta de `changes/`.

## Restricciones globales

### De código

- `orders.mjs` difiere del de la 0441 en una línea: `SPIKE_START = Date.parse('2026-12-23T12:00:00Z')`. `steps.mjs` y la carpeta de la 0441 no se tocan.
- Nuevas = las de la 3.2.1 menos 1133, 1139 y 1248. El veredicto sale de ellas.
- Gate esperada en el guion = más de 6,9 min del grupo «gate de cierre» en el paso guion de `out/orders.md`. Calibración: en la 3.2.0 de la 0441 (0749, 1208, 1210, 1219, 1224, 1226 y 1229) señala la 1208 y la 1224. Las gates lanzadas tras la primera marca `guion` y antes de `sdd-archive` van como dato, sin umbral.
- Pasada que cuenta para la espera = plano `segundo`, con aviso, que no arranca en `documentos`.
- Umbrales: O2, como mucho 2 de las 19 nuevas. O3, mediana entre 2,4 y 6,9 min y al menos el 75 % de las pasadas en 6,9 min o menos; mediana por debajo de 2,4, «mejor que el indicio».
- Solo lectura sobre document-manager. En las salidas, ids de feature, pasos y minutos; ningún nombre del dominio.
- Art. X: sin comentarios que repitan el código ni que citen documentos (constitution, spec, task, capacidad); nombres en inglés; funciones ≤ 20 líneas y ≤ 3 parámetros; early returns; texto humano en castellano con tildes.

### De proceso

- Commits: tipo/scope en inglés, título y cuerpo en castellano; apertura, uno por task y cierre.
- Política de modelos: la de la decisión 2.

## Review Focus

- Una feature sin paso guion → no puede esperar la gate en él: se cuenta aparte, nunca como «no la espera» · Task 1, columna «Sin guion» de `out/verdict.md`.
- La gate lanzada tras el guion porque este o la revisión encontró un fallo → sale en el dato sin umbral, y `research.md` dice el motivo si cambia el veredicto · Task 1, §3 de `research.md`.
- Una pasada en segundo plano sin aviso → fuera de la mediana y contada aparte: su espera sale 0 sin estar medida · Task 1, tabla de pasadas apartadas.
- Una feature con un hueco largo que infla sus minutos → nombrada junto a los totales · Task 1, §3 de `research.md`.

---

## Phase -1 — Pre-Implementation Gates

- [x] **Simplicity gate**: un script copiado y otro corto.
- [x] **YAGNI gate**: nada abstraído.
- [x] **Constitution check**: Art. VII (por su flujo), Art. X (código), Art. XI (la evidencia de la 0441 no se reescribe).

---

## 1. Decisiones técnicas

### 1.1 Estructura de ficheros

**Crear** (en `.docs/sdd/changes/20261223-120210-feature-0443-closing-remeasure/`):

- `orders.mjs` — copia del de la 0441 con otro corte.
- `verdict.mjs` — los dos indicios contra sus umbrales.
- `gate-steps.mjs` — lo que tarda cada paso de la gate, para explicar O4.
- `out/orders.md`, `out/verdict.md` y `out/gate-steps.md` — salidas.
- `research.md` — calcado de `research-template.md`.

**NO se tocan**: las carpetas de la 0440 y la 0441, `cli/`, `skills/` y document-manager.

### 1.7 Riesgos

| Riesgo | Probabilidad | Impacto | Mitigación |
| --- | --- | --- | --- |
| La calibración no señala justo la 1208 y la 1224 | media | la definición no mide lo que midió la 0441 | corregirla antes de mirar las nuevas, con su enmienda en la spec |
| Las features nuevas son de otro tamaño que las de la 0441 | media | los totales por paso no se comparan solos | la research compara pasadas y veces, y da los totales con su n y su p90 |

### 1.9 Excepciones a la constitution

Ninguna.

---

## 2. Tasks

### Task 1 — Medir y dar el veredicto

**Tras**: —
**Modelo**: esta sesión (Native); effort: el de la sesión.
**Evidencia**: O1 · `orders.mjs` → `out/orders.md`; O2 y O3 · `verdict.mjs` → `out/verdict.md`; O4 · §4 y §5 de `research.md`.
**Superficies**: docs (scripts de investigación).
**Verificación**, desde la raíz del repo y con `D` = la carpeta de la 0443:
- `git diff --no-index --stat <carpeta de la 0441>/orders.mjs $D/orders.mjs` → `1 file changed, 1 insertion(+), 1 deletion(-)`.
- `node $D/orders.mjs` → `features: 29 en 3.2.x · 22 en 3.2.1 · cuadre: 0 diferencias > 1 min · sin dominio: sí`, código 0.
- `node $D/verdict.mjs` → `calibración: 1208, 1224 · nuevas: 19 · …`, código 0; código 1 si la calibración no da esas dos.

**Interfaces**:
- Consume: `sampleOf(roots): { feature, slice }[]` de `./orders.mjs`; `measureFeature(feature, { roots })` → `{ ctx: { marks: { time, kind }[], zones: { archive } } }` de `steps.mjs` de la 0440; `defaultProjectsRoots()` de `cli/src/session/transcripts.ts`; la tabla «Gate de la 3.2.1» de `out/orders.md`.
- Produce: `out/verdict.md`.

**Ficheros**: crear los de §1.1.

- [x] **Step 1: Copia** — `orders.mjs` con el corte nuevo; `diff` de una línea; correrlo.
- [x] **Step 2: `verdict.mjs`** — `readGuionGate(text): { id, current, gate }[]`, `readPasses(text): { id, plane, wait, step }[]`. Primero la calibración con la 3.2.0; si no da la 1208 y la 1224, código 1.
- [x] **Step 3: Veredicto** — espera de la gate en el guion de las 19 y de las 22, con y sin 1254 y 1284; mediana, p90 y porcentaje en 6,9 min o menos de las pasadas que cuentan; tabla de las apartadas por motivo.
- [x] **Step 4: Excepciones** — `node $D/orders.mjs --raw '^gate'` y los transcripts para decir por qué cada feature espera la gate en el guion o espera más de 6,9 min.
- [x] **Step 5: `research.md`** — la tabla de la 0441 y la nueva, lado a lado; los dos veredictos; filas `R` si algo no se confirma.
- [x] **Step 6: Commit de la task**.

---

## Estimación y esfuerzo

- Tipo: infra/tooling
- Esfuerzo spec + plan: 0,3h
- Estimación de implementación: 0,5h
- Estimación de revisión: 0,3h
- Estimación de cierre: 0,3h
- Base de la estimación: 1 task; el script grande ya existe y ya corre con la muestra nueva (37 s). La incertidumbre está en leer las excepciones.
- Confianza: media

---

## 3. Validación final

- [ ] Gate de cierre, una vez y en el hilo principal: `moon run kit:test-headless cli:typecheck cli:test --affected --base develop`
- [ ] Verificación de los objetivos de la spec
- [ ] Spec satisfecha: cada objetivo tiene su task (ver Self-review)
- [ ] Cierre de rama según el flujo del proyecto (`sdd-archive`)

---

## 4. Self-review (cobertura spec → tasks)

- O1, tabla con n ≥ 8 al lado de la de la 0441 → Task 1, `out/orders.md` y §3 de `research.md`. ✓
- O1, cuadre → Task 1, última línea de `orders.mjs`. ✓
- O2 → Task 1, espera en el guion de `out/verdict.md`. ✓
- O3 → Task 1, mediana y porcentaje de `out/verdict.md`. ✓
- O4 → Task 1, Step 4 y §5 de `research.md`. ✓
- Decisión 6 (1254, 1284 y huecos) → Task 1, Step 3 y §3 de `research.md`. ✓
- Review Focus → cada línea nombra la tabla o la sección que la cubre. ✓
