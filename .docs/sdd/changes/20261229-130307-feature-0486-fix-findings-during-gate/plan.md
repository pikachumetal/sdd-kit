---
id: 20261229-130307-feature-0486-fix-findings-during-gate
feature: 0486
title: Plan de implementación — Spike: arreglar los hallazgos de la revisión mientras corre la gate
spec: ./spec.md
status: approved
created: 2026-12-29
---

# Plan de implementación — Spike: arreglar los hallazgos de la revisión mientras corre la gate

## Decisiones que he tomado yo — valida estas

1. Una sola task, y no las 3 previstas en el anuncio: la medida, la clasificación de los hallazgos y la research se entregan y se rechazan juntas.
2. Revisión final: solo el eje Spec (`sdd-kit:effort-high` + `opus`), el que lleva un spike.
3. Lo que un script puede medir lo mide `gain.mjs`. Lo que pide juicio (qué hallazgo es, qué lo arregla, si necesita la aplicación) va en `findings.json`, con el commit o la hora que lo prueba, y `gain.mjs` lo lee.
4. Las marcas de inicio y fin del arreglo se leen en el transcript y se guardan en `findings.json`; el script comprueba que cada una coincide con una orden real de esa sesión.
5. Coste estimado: 0,6 h de sesión, sin sujetos; revisión final, ~3 $.
6. Review Focus: 5 entradas que la spec no fija; ver la sección.

**Goal**: dar la mediana de minutos ganados por pasada, el veredicto y el reparto de los hallazgos.

**Architecture**: `timeline.mjs` vuelca, por feature, las órdenes del hilo desde que se lanza la gate hasta `sdd-archive`. Con ese volcado se escribe `findings.json`. `gain.mjs` cruza los dos, calcula ventana, arreglo y coste, y escribe las tablas y el veredicto.

**Tech Stack**: Node (`.mjs`), con las importaciones de la 0463 y de `cli/src/session/`.

**Spec**: `./spec.md`

**Ejecución**: native, porque es un spike (el carril lo fija).

**Eje Arquitectura**: no — solo scripts y documentos en una carpeta de `changes/`.

## Restricciones globales

### De código

- Las carpetas de la 0440, la 0443 y la 0463 no se tocan.
- Muestra: 0824, 0842, 0912, 1303, 1318, 1325, 1326 y 1351, una pasada cada una.
- Ganancia = mínimo entre ventana y arreglo, menos el coste de adelantar. Negativa cuenta como negativa; sin nada que adelantar, 0.
- Extremo bajo: solo hallazgos que se comprueban sin la aplicación, y las comprobaciones se quedan tras la gate. Extremo alto: todos los hallazgos y sus comprobaciones.
- Veredicto con el extremo bajo: «faltan datos» con menos de 6 pasadas medibles; «sí» con mediana de 5 min o más; «no» con menos de 5.
- Solo lectura sobre document-manager. En las salidas, ids de feature, pasos y minutos; ningún nombre del dominio.
- Art. X: sin comentarios que repitan el código ni que citen documentos (constitution, spec, task, capacidad); nombres en inglés; funciones ≤ 20 líneas y ≤ 3 parámetros; early returns; texto humano en castellano con tildes.

### De proceso

- Commits: tipo/scope en inglés, título y cuerpo en castellano; apertura, uno por task y cierre.

## Review Focus

- El dev-lead escribe o tarda en contestar durante el arreglo → esos minutos no cuentan como arreglo · Task 1, `out/gain.md`.
- La gate acaba en rojo y el hilo arregla el rojo mezclado con los hallazgos → la fila va marcada y solo cuenta lo de los hallazgos · Task 1, `findings.json`.
- El hilo ya arregló algo durante la gate → esos minutos salen de la ventana y no cuentan como ganancia · Task 1, `out/gain.md`.
- Una revisión que vuelve después de la gate, o la re-revisión → no abre ventana · Task 1, `gain.mjs`.
- Un hallazgo descartado sin arreglo → sale en el recuento como descartado y no suma minutos · Task 1, `findings.json`.

---

## Phase -1 — Pre-Implementation Gates

- [x] **Simplicity gate**: dos scripts y un fichero de datos; nada copiado.
- [x] **YAGNI gate**: nada abstraído.
- [x] **Constitution check**: Art. VII (por su flujo), Art. X (código), Art. XI (la evidencia de la 0463 no se reescribe).

---

## 1. Decisiones técnicas

### 1.1 Estructura de ficheros

**Crear** (en `.docs/sdd/changes/20261229-130307-feature-0486-fix-findings-during-gate/`):

- `timeline.mjs` — el volcado por feature, a la consola: puede llevar nombres del dominio, así que no se guarda en el repo.
- `findings.json` — hallazgos clasificados y marcas del arreglo.
- `gain.mjs` — el cálculo y las tablas.
- `worktree-cost.mjs` — lo que cuesta preparar otro worktree, de los transcripts.
- `out/gain.md` y `out/worktree-cost.md` — las salidas.
- `research.md` — calcado de `research-template.md`.

**NO se tocan**: `cli/`, `skills/`, las carpetas de otros spikes y document-manager.

### 1.7 Riesgos

| Riesgo | Probabilidad | Impacto | Mitigación |
| --- | --- | --- | --- |
| El transcript no separa el arreglo de otras tareas | media | márgenes anchos entre los dos extremos | el veredicto usa el extremo bajo |
| Ninguna instalación de dependencias medible | baja | coste sin medir | la fila dice `no medido` y el veredicto lo avisa |

### 1.9 Excepciones a la constitution

Ninguna.

---

## 2. Tasks

### Task 1 — Calcular la ganancia y dar el veredicto

**Tras**: —
**Modelo**: esta sesión (Native); effort: el de la sesión.
**Evidencia**: O1, O2, O3 y O4 · `gain.mjs` → `out/gain.md`; O5 · `findings.json` y el coste de preparar el worktree en `out/gain.md`; una fila por objetivo en `research.md`.
**Superficies**: docs (scripts de investigación).
**Verificación**, desde la raíz del repo y con `D` = la carpeta de esta feature:
- `node $D/gain.mjs` → `marcas: todas en su transcript · medibles: <n> de 8 · mediana: <bajo> a <alto> min · veredicto: <uno de los tres>`, código 0.

**Interfaces**:
- Consume: `COHORTS`, `sampleOf(roots, cohort)` y `wideGate(gate)` de `orders.mjs` (0463); `closingOf(tools, gate)` de `passes.mjs` (0463); `gateOf(feature)`, `agentRole(description)` y `quantile(values, q)` de `steps.mjs` (0440); `defaultProjectsRoots()` y `transcriptFolders(worktree, roots)` de `cli/src/session/transcripts.ts`.
- Produce: `findings.json`, `out/gain.md` y `research.md`.

**Ficheros**: crear los de §1.1.

- [x] **Step 1: `timeline.mjs`** — por feature: gate, vueltas de revisión, órdenes del hilo, mensajes del dev y commits, con minutos desde que se lanza la gate.
- [x] **Step 2: `findings.json`** — leer los informes de las revisiones y los commits de arreglo; por hallazgo: gravedad, tipo de fichero, si necesita la aplicación y qué repite según lo hecho y según el kit.
- [x] **Step 3: `gain.mjs`** — ventana, arreglo y coste en los dos extremos; instalaciones de dependencias medidas; tabla de hallazgos; veredicto.
- [x] **Step 4: Extremos** — leer en su transcript cada ganancia 0 o negativa, y la máxima.
- [x] **Step 5: `research.md`** — objetivos, medidas, exclusiones, aislamiento, veredicto, commit de la CLI y, con un «sí», la fila `R1`.
- [x] **Step 6: Commit de la task**.

---

## Estimación y esfuerzo

- Tipo: infra/tooling
- Esfuerzo spec + plan: 0,3h
- Estimación de implementación: 0,6h
- Estimación de revisión: 0,3h
- Estimación de cierre: 0,3h
- Base de la estimación: 1 task; la 0463 tardó 1,06 h en total con los scripts hechos. La incertidumbre está en clasificar los hallazgos a mano.
- Confianza: media

---

## 3. Validación final

- [ ] Gate de cierre: `moon run cli:typecheck cli:test --affected --base develop`; un spike que solo toca su carpeta de cambios la salta (`sdd-validate`)
- [ ] Verificación de los objetivos de la spec
- [ ] Spec satisfecha: cada objetivo tiene su task (ver Self-review)
- [ ] Cierre de rama según el flujo del proyecto (`sdd-archive`)

---

## 4. Self-review (cobertura spec → tasks)

- O1, medianas y fila por feature → Task 1, `out/gain.md`. ✓
- O2 → Task 1, veredicto de `out/gain.md`. ✓
- O3, las dos lecturas → Task 1, tabla de hallazgos de `out/gain.md`. ✓
- O4 → Task 1, pasadas fuera en `out/gain.md`. ✓
- O5 → Task 1, coste del worktree en `out/gain.md` y `research.md`. ✓
- Decisiones 9, 10 y 11 → Task 1, `research.md`. ✓
- Review Focus → cada línea nombra la salida que la cubre. ✓
