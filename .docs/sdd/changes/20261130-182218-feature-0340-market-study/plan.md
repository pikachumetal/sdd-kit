---
id: 20261130-182218-feature-0340-market-study
feature: 0340
title: Plan de implementación — Spike: estudio del mercado y si la base del kit sigue siendo la correcta
spec: ./spec.md
status: approved
created: 2026-11-30
---

# Plan de implementación — Spike: estudio del mercado y si la base del kit sigue siendo la correcta

## Decisiones que he tomado yo — valida estas

1. Modelo y effort por task: el hilo hace las dos tasks (Native, el de todo spike); los únicos despachos son los 3 `web-fetch` en Sonnet de la spec (decisión 9). Revisión final de rama: Spec con `sdd-kit:effort-high` + `opus`, Código con `sdd-kit:effort-high` + `sonnet`.
2. Ejecución: native, porque un spike siempre va en Native.
3. El recuento lo genera `measure.mjs` desde git (`git ls-tree` y `git show` sobre `092623c68`), no desde el árbol de trabajo: así la medida no cambia con lo que escriba esta rama.
4. El periodo de O3: del padre del commit de apertura de la 0365 (primer commit que toca su carpeta) a `092623c68`. El script lo resuelve con `git log --diff-filter=A --format=%H -- <carpeta 0365>`.
5. Gate de cierre: el de `operations.md`. Pide `node_modules`, que este worktree no tiene: lo instala la preparación de `sdd-worktrees` antes de la gate; las tasks solo corren `node` sin dependencias.
6. Coste estimado: ~1,5 h de hilo y ~1 $ de `web-fetch`, más la revisión final.
7. Review Focus: 3 entradas; ver la sección.

**Goal**: dejar `research.md` con una sección por fuente, la tabla de lectura y evidencia de diez features, el crecimiento de los documentos de anclaje y la respuesta sobre la base.

**Architecture**: `measure.mjs` mide las features y los documentos de anclaje desde git y escribe `out/tables.md`; el hilo lee las fuentes (los `web-fetch`, `gh api` y los clones de `SDD_UPSTREAM_DIR`) y escribe `research.md` con esas tablas.

**Tech Stack**: Node 22 (`.mjs` sin dependencias), git, Markdown.

**Spec**: `./spec.md`

**Ejecución**: native, porque un spike siempre va en Native, las dos tasks se encadenan por `out/tables.md` y el plan cabe en un contexto. Si esta sesión se retomó tras una compactación (empieza por «This session is being continued from a previous conversation») y quedan dos o más tasks sin su línea `complete` en el ledger, no las hagas tú: invoca `sdd-implement-subagent` y despacha con él las que quedan sobre el mismo ledger. La sesión que ejecuta va bien en gama media (Sonnet, effort medium); el modelo más capaz se reserva para los ejes Spec y Arquitectura de la revisión final.

**Eje Arquitectura**: no — solo añade evidencia en `.docs/sdd/changes/`; no toca módulos, manifests ni contratos.

## Restricciones globales

### De código

- Art. X de la constitution, literal: «**Sin comentarios que repitan el código.** Un comentario existe solo si sin él la línea no se entiende, y antes se intenta que el nombre o una extracción lo hagan innecesario. Lo que se conserva es el *porqué* no deducible (una convención heredada, un límite externo). La ayuda de `--help` no es un comentario.» · «**Sin comentarios que citen documentos.** Un comentario nunca referencia la constitution, una spec, una task, un requisito ni `capabilities/`; la trazabilidad vive en el commit y en el walkthrough.» · «Clean Code: nombres descriptivos en inglés, funciones ≤ 20 líneas y ≤ 3 parámetros, early returns, sin duplicación, sin alias de PowerShell. Texto humano (mensajes, warnings, ayuda) en castellano con tildes (Art. III).»
- Conteo de palabras: `text.split(/\s+/).filter(Boolean).length`, el de `cli/test/kit/word-budget.test.ts`.
- `skills/`, `dist/`, `cli/` y `tests/` no se tocan; todo lo nuevo va en la carpeta de la spec.

### De proceso

- Sin subagentes salvo los 3 `web-fetch` y la revisión final de `sdd-verify`.
- Commits: tipo/scope en inglés, título y cuerpo en castellano (Art. VI), con la atribución `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## Review Focus

- Una carpeta de feature sin `walkthrough.md` en `092623c68`, o con menos de diez candidatas → el script sale con código 1 y la nombra · Task 1, Step 2.
- Un `.md` en una subcarpeta profunda (`red/mold/x/y.md`) → cuenta como evidencia, no se pierde · Task 1, el total por carpeta se compara con `git ls-tree -r` filtrado a `.md`.
- Una fuente que no carga (Hackernoon bloquea bots) → la sección se escribe con lo que hay y lo dice · Task 2, Step 1.

---

## Phase -1 — Pre-Implementation Gates

- [x] **Simplicity gate**: un script y un documento; nada fuera de la carpeta.
- [x] **YAGNI gate**: sin abstracciones.
- [x] **Constitution check**: Art. I (no edita skills), Art. III (castellano), Art. X (script), Art. XI (evidencia en el artefacto del evento).

---

## 1. Decisiones técnicas

### 1.1 Estructura de ficheros

**Crear** (en `.docs/sdd/changes/20261130-182218-feature-0340-market-study/`):

- `measure.mjs` — sin argumentos: mide y escribe `out/tables.md` con «Features» y «Documentos de anclaje».
- `out/tables.md` — salida del script.
- `research.md` — calcado de `research-template.md` de `sdd-templates`.

**NO se tocan**: `skills/`, `dist/`, `cli/`, `tests/`.

### 1.7 Riesgos

| Riesgo | Probabilidad | Impacto | Mitigación |
| --- | --- | --- | --- |
| Una página no carga o el agente la resume mal | media | medio | citas literales pedidas al agente; la sección dice qué no se pudo leer |
| Los clones de `SDD_UPSTREAM_DIR` no están al día | media | bajo | `git -C <clone> fetch --tags` y se compara la última etiqueta con la de `upstream.json` |

### 1.8 Rollout

Directo: solo evidencia.

### 1.9 Excepciones a la constitution

Ninguna.

---

## 2. Tasks

Las tasks se ejecutan en orden, sin paralelo; `Tras` dice de cuál depende cada una.

### Task 1 — Recuento de documentos y palabras

**Tras**: —
**Modelo**: el hilo (Native).
**Evidencia**: O2 y O3 · `out/tables.md` · tablas «Lo que escribe el kit por feature» y «Documentos de anclaje» de `research.md`.
**Superficies**: docs
**Verificación**: `node measure.mjs` desde la carpeta → última línea `features: 10 · cuadra: sí`, código 0.

**Interfaces**:
- Consume: nada.
- Produce: `out/tables.md` con dos tablas Markdown: `| Feature | Lectura: ficheros | Lectura: palabras | Evidencia: ficheros | Evidencia: palabras |` (más filas «Mediana» y «Total») y `| Documento | Palabras antes | Palabras después | Diferencia |` (más fila «Total»).

**Ficheros**: crear `measure.mjs`, `out/tables.md`.

- [ ] **Step 1: commit de apertura** con `spec.md` y `plan.md`.
- [ ] **Step 2: features** — `git ls-tree -r --name-only 092623c68 .docs/sdd/changes/` → carpetas `*-feature-*` con `walkthrough.md`, ordenadas por nombre, las diez últimas; si hay menos de diez, código 1. Por carpeta, `.md` de la raíz = lectura y `.md` de subcarpetas = evidencia, palabras con `git show 092623c68:<ruta>`.
- [ ] **Step 3: anclaje** — `PRODUCT.md`, `ROADMAP.md`, `.docs/sdd/steering/*.md`, `.docs/sdd/capabilities/*.md` en el padre del primer commit de la 0365 (decisión 4) y en `092623c68`; un fichero ausente cuenta 0.
- [ ] **Step 4: comprobación** — total de cada columna = suma de filas, y ficheros lectura + evidencia = `.md` de la carpeta en `git ls-tree`; si no, código 1. Escribe la línea `features: <n> · cuadra: sí`.
- [ ] **Step 5: commit de la task**.

### Task 2 — Fuentes, contraste y respuesta sobre la base

**Tras**: Task 1
**Modelo**: el hilo (Native) y 3 `web-fetch` con `model: sonnet`.
**Evidencia**: O1 y O4 · `research.md` con una sección por fuente (qué propone, qué tiene ya el kit, qué traer con filas `R<n>`, qué no) y «¿Sigue siendo la base correcta?».
**Superficies**: docs
**Verificación**: cada sección de fuente tiene sus cuatro partes; cada `R<n>` tiene texto de fila; la respuesta es uno de «se mantiene», «se mantiene con cambios», «se cambia», y cada razón cita O1, O2 u O3 o lleva «opinión».

**Interfaces**:
- Consume: `out/tables.md` de la Task 1.
- Produce: `research.md`.

**Ficheros**: crear `research.md`.

- [ ] **Step 1: leer las fuentes** — en paralelo, `web-fetch` (sonnet) de `https://www.thoughtworks.com/radar/techniques/ai-driven-documentation-sprawl`, `https://www.thoughtworks.com/radar/tools/openspec` y `https://hackernoon.com/hindsight-driven-development-an-iterative-approach-to-building-software-with-ai`, pidiendo qué propone y citas literales; `gh api repos/google/elephant-goldfish-model/readme` y su árbol.
- [ ] **Step 2: bases hoy** — en `$SDD_UPSTREAM_DIR/OpenSpec` y `/superpowers`, `git fetch --tags`, última etiqueta frente a la de `upstream.json`, y el changelog entre ambas: qué ha añadido cada base desde la copia.
- [ ] **Step 3: contraste con el kit** — por cada propuesta, la ruta del kit que ya la hace (`git grep` en `skills/` y `.docs/sdd/steering/`) o ninguna.
- [ ] **Step 4: escribir `research.md`** — calcado de `research-template.md`, con las tablas de `out/tables.md` y la respuesta de la decisión 8 de la spec.
- [ ] **Step 5: commit de la task**.

## 3. Gate de cierre

`moon run kit:test-headless cli:typecheck cli:test --affected --base develop`, una vez y al cerrar.

## 4. Cobertura de la spec

| Objetivo | Task | Evidencia |
| --- | --- | --- |
| O1 — una sección por fuente con sus cuatro partes | Task 2 | `research.md`, secciones de fuente |
| O2 — tabla de diez features en dos columnas | Task 1 | `out/tables.md`, línea `cuadra: sí` |
| O3 — crecimiento de documentos de anclaje | Task 1 | `out/tables.md`, tabla «Documentos de anclaje» |
| O4 — respuesta sobre la base | Task 2 | `research.md`, «¿Sigue siendo la base correcta?» |
