---
id: 20261203-142716-feature-0383-spec-plan-size-and-cost
feature: 0383
title: Plan de implementación — Spike: qué pesa en la spec y el plan, y en qué fase se va el coste del hilo
spec: ./spec.md
status: approved
created: 2026-12-03
---

# Plan de implementación — Spike: qué pesa en la spec y el plan, y en qué fase se va el coste del hilo

## Decisiones que he tomado yo — valida estas

1. Modelo: las dos tasks las hace esta sesión (Native, spike); sin despachos salvo la revisión final.
2. Ejecución: native, por carril (un spike siempre es Native).
3. Revisión final: eje Spec (`sdd-kit:effort-high` + `opus`) y eje Código (`sdd-kit:effort-high` + `sonnet`) sobre los dos scripts y `research.md`; sin eje Arquitectura.
4. Las fronteras de fase se buscan en el transcript como llamadas a `Skill` con `skill` igual a `sdd-kit:<nombre>` o `<nombre>`, y como `Read` de `dist/skills/<nombre>/SKILL.md` (CLAUDE.md, regla 1, permite cargar así una skill).
5. El transcript de cada feature se localiza como lo hace `sdd session tokens` (`--project-root` con la ruta del worktree de la feature); `phases.mjs` cruza su total con `sdd session tokens --json` de esa misma feature.
6. Riesgo: una sesión retomada parte el hilo en dos transcripts; se suman los dos y la fila lo dice.
7. Coste estimado: 3 h de sesión, sin sujetos; revisión final ~2 $.
8. Review Focus: 4 entradas que la spec no fija; ver la sección.

**Goal**: dos tablas medidas por script (palabras por sección; tokens y reloj por fase) y `research.md` con el umbral y las filas propuestas.

**Architecture**: dos scripts Node sin dependencias en la carpeta del spike, cada uno con su comprobación de sumas que sale con 1 si no cuadra; escriben sus tablas en `out/`, y `research.md` las cita con su comando.

**Tech Stack**: Node 22 (`.mjs`), `git`, la CLI `sdd` de `dist/cli/bin/sdd.js`.

**Spec**: `./spec.md`

**Ejecución**: native, porque es un spike (el carril lo fija). La sesión que ejecuta va bien en gama media (Sonnet, effort medium); el modelo más capaz se reserva para los ejes Spec y Arquitectura de la revisión final.

**Eje Arquitectura**: no — solo scripts y documentos en la carpeta del spike.

## Restricciones globales

### De código

- Palabras: `text.split(/\s+/).filter(Boolean).length`, el conteo de `cli/test/kit/word-budget.test.ts`.
- Sección: un encabezado `##` y todo lo que cuelga de él hasta el siguiente `##`; frontmatter y título `#` son la fila «cabecera».
- Fases: spec, plan, implementación, revisión, cierre; los tokens de un subagente van a la fase de su despacho.
- Art. X: sin comentarios que repitan el código ni que citen documentos (constitution, spec, task, capacidad); nombres en inglés; funciones ≤ 20 líneas y ≤ 3 parámetros; early returns; texto humano en castellano con tildes.

### De proceso

- Commits: tipo/scope en inglés, título y cuerpo en castellano; apertura, uno por task y cierre.
- Política de modelos: la de la línea de decisiones 3.

## Review Focus

- Una feature con dos transcripts (sesión retomada) → se suman y la fila lo marca · Task 1, fila de `out/phases.md` con «retomada».
- Una feature sin frontera de `sdd-plan-writing` (la 0340, spike sin plan) → spec y plan juntos en la fila «spec», marcado · Task 1, fila de la 0340.
- Un encabezado de sección que no está en la plantilla vigente → fila «otras» con su nombre, no se pierde · Task 1, `measure.mjs` comprueba que secciones = total.
- Un mensaje del transcript sin `usage` o repetido por `requestId` → se cuenta una vez, como `sdd session tokens` · Task 1, cruce del total con `--json`.

---

## Phase -1 — Pre-Implementation Gates

- [x] **Simplicity gate**: dos scripts y un documento.
- [x] **YAGNI gate**: nada abstraído; los scripts no salen de la carpeta.
- [x] **Constitution check**: Art. VII (por el flujo), Art. X (código de los scripts), Art. XI (`research.md` es artefacto de evento).

---

## 1. Decisiones técnicas

### 1.1 Estructura de ficheros

**Crear** (en `.docs/sdd/changes/20261203-142716-feature-0383-spec-plan-size-and-cost/`):

- `measure.mjs` — palabras por sección de `spec.md` y `plan.md` de las diez features → `out/sections.md`.
- `phases.mjs` — tokens y reloj por fase de las diez features → `out/phases.md`.
- `out/sections.md`, `out/phases.md` — salida de los scripts.
- `research.md` — calcado de `research-template.md`.
- `tasks.md` — registro vivo.

**NO se tocan**: `skills/`, `cli/`, plantillas — fuera del alcance (spec, «No entra»).

### 1.7 Riesgos

| Riesgo | Probabilidad | Impacto | Mitigación |
| --- | --- | --- | --- |
| Faltan fronteras de skill en un transcript | media | una fase mal partida | respaldo por commits de la rama, marcado en la fila |
| Todas las secciones salen «pagadas» | media | umbral = tamaño de hoy | la research lo dice y propone recortar dentro de las secciones (spec, decisión 6) |

### 1.9 Excepciones a la constitution

Ninguna.

---

## 2. Tasks

### Task 1 — Los dos scripts y sus tablas

**Tras**: —
**Modelo**: esta sesión (Native).
**Evidencia**: O1 y O2 · `node measure.mjs` → `out/sections.md` y la línea `features: 10 · cuadra: sí`; `node phases.mjs` → `out/phases.md` y la línea `features: 10 · fases = total: sí` · filas de §2 de `research.md`.
**Superficies**: tooling (scripts del spike).
**Verificación**: `node measure.mjs` → `features: 10 · cuadra: sí`, exit 0; `node phases.mjs` → `features: 10 · fases = total: sí`, exit 0.

**Interfaces**:
- Consume: nada.
- Produce: `out/sections.md` (por sección: nombre normalizado, palabras por feature, mediana, `heredada|del kit` con cita de la fuente) y `out/phases.md` (por feature y fase: tokens del hilo, tokens de subagentes, $, minutos de reloj; al pie, mediana y % por fase).

**Ficheros**: crear `measure.mjs`, `phases.mjs`, `out/`.

- [ ] **Step 1: `measure.mjs`** — `SAMPLE` con las diez carpetas (0344, 0387, 0379, 0385, 0380, 0384, 0354, 0378, 0340, 0381); `splitSections(markdown) → [{name, words}]`; `normalize(name)` quita el texto entre paréntesis, los emoji y aplica el mapa `ALIASES`; la marca heredada sale de un mapa `INHERITED` con la ruta y la línea en `brainstorming`/`writing-plans` de superpowers (versión de `upstream.json`, leída con `git -C $SDD_UPSTREAM_DIR/superpowers show <tag>:<ruta>`). Sale con 1 si en alguna feature la suma de secciones ≠ palabras del fichero.
- [ ] **Step 2: `phases.mjs`** — localiza el transcript de cada feature (decisión 5); `phaseAt(timestamp, boundaries)`; fronteras por `Skill`/`Read` de skill (decisión 4) y, si falta una, por commits de la rama; cuenta entrada, escrituras de caché, lectura y salida por mensaje, deduplicado como `sdd session tokens`; precio de `pricing` de `.docs/sdd/sdd-kit.json`; reloj de `timing.json` de la carpeta. Sale con 1 si en alguna feature la suma de fases ≠ total de `sdd session tokens --json`.
- [ ] **Step 3: Verificación** — los dos comandos de «Verificación».
- [ ] **Step 4: Commit de la task**.

### Task 2 — `research.md` con el umbral y las filas

**Tras**: Task 1
**Modelo**: esta sesión (Native).
**Evidencia**: O1–O4 · `out/sections.md`, `out/phases.md` y `sdd estimation report` · §2 (objetivos), §3 (tablas con su comando), §4 (umbral y filas) y §5 (lo que sale) de `research.md`.
**Superficies**: docs.
**Verificación**: cada objetivo de §2 de `research.md` con estado y su evidencia; cada fila `R` con coste en h y $ y lo que bajaría.

**Interfaces**:
- Consume: `out/sections.md`, `out/phases.md` de la Task 1.
- Produce: `research.md` §5 con las filas `R` que el cierre copia a `ROADMAP.md`.

**Ficheros**: crear `research.md`.

- [ ] **Step 1** — calcar `research-template.md`; por sección, veredicto «se paga» con su cita (ADR, ticket, procedencia o fuente, Art. IX) o «sin evidencia».
- [ ] **Step 2** — umbral de spec y de plan = suma de las medianas de las secciones que se pagan, con la cuenta; si todas se pagan, decirlo.
- [ ] **Step 3** — filas `R1`… con texto de fila, tamaño S/M/L, horas por `estimation.md`, $ del hilo y lo que bajaría.
- [ ] **Step 4: Commit de la task**.

---

## Estimación y esfuerzo

- Tipo: docs
- Esfuerzo spec + plan: 0.5h
- Estimación de implementación: 2.5h
- Estimación de revisión: 0.5h
- Estimación de cierre: 0.3h
- Base de la estimación: 2 tasks; la 0340 (spike con script de recuento y research) como referencia; incertidumbre en las fronteras de fase.
- Confianza: media

---

## 3. Validación final

- [ ] Gate de cierre, una vez y en el hilo principal: `moon run kit:test-headless cli:typecheck cli:test --affected --base develop`
- [ ] Verificación de los objetivos O1–O4 de la spec
- [ ] Spec satisfecha: cada objetivo tiene su task
- [ ] Cierre de rama según el flujo del proyecto (`sdd-archive`)

---

## 4. Self-review (cobertura spec → tasks)

- O1 (palabras por sección, heredada, sumas) → Task 1, `measure.mjs` y `cuadra: sí`; veredicto de pago → Task 2, Step 1. ✓
- O2 (tokens y reloj por fase, fases = total) → Task 1, `phases.mjs` y `fases = total: sí`. ✓
- O3 (umbral de spec y de plan con su cuenta) → Task 2, Step 2. ✓
- O4 (filas con coste y lo que bajarían) → Task 2, Step 3. ✓
- Review Focus (4 líneas) → Task 1, filas marcadas y comprobaciones de los scripts. ✓
