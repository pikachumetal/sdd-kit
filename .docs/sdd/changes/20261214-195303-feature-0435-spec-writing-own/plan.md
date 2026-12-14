---
id: 20261214-195303-feature-0435-spec-writing-own
feature: 0435
title: Plan de implementación — sdd-spec-writing pasa a propia
spec: ./spec.md
status: draft
created: 2026-12-14
---

# Plan de implementación — sdd-spec-writing pasa a propia

## Decisiones que he tomado yo — valida estas

1. Modelo y effort: las dos tasks las hace la sesión (Native), con el modelo que eligió el dev-lead; los sujetos del GREEN, en el modelo de su fila de la batería (sonnet). La revisión final, con el modelo de `sdd-verify`: Spec `sdd-kit:effort-high` + `opus`, Código `sdd-kit:effort-high` + `sonnet`.
2. Ejecución: native (ver la línea `Ejecución`).
3. `literal-windows.mjs` es un script de la feature, no del repo: vive en `evidence/`, sin test propio, porque su salida guardada es la evidencia y lo lee la revisión final (decisión 3 de la spec). Se ejecuta con `node` desde la raíz del worktree.
4. `green.md` nace en la Task 1 con el RED de cada procedencia citado y la tabla del GREEN vacía; la Task 2 la llena (decisión 10 bis de la spec).
5. Riesgo alto: un GREEN en rojo por una regla que pierde fuerza con otras palabras; se mitiga reescribiendo regla por regla con la tabla de la spec al lado y conservando literales los añadidos del kit.
6. Coste: ~3 h de sesión; sujetos, 3,75 $ previstos en el GREEN y 18,75 $ de techo (spec, «Previsión de coste»).
7. Review Focus: 3 entradas que la spec no fija con un test; ver la sección.

**Goal**: `sdd-spec-writing` pasa a skill propia, sin prosa literal de `brainstorming`, y `moon run kit:upstream` sale en verde.

**Architecture**: se cambia el registro (`upstream.json`) de copia a concepto más `own`, se reescribe el `SKILL.md` párrafo a párrafo conservando cada regla y cada añadido del kit, y el build regenera `dist/`, `THIRD_PARTY_NOTICES.md` y borra el `NOTICE`. Un script de la feature prueba por tramos de 6 palabras que no queda texto copiado, y los sujetos del GREEN que la conducta no cambia.

**Tech Stack**: Markdown de skills, `upstream.json`, moon (`kit:build`, `kit:upstream`, `kit:copies`, `kit:own`), Vitest de `cli/`, Node para el script, lanzador de baterías `tests/headless/battery.mjs`.

**Spec**: `./spec.md`

**Ejecución**: native, porque son 2 tasks y la segunda solo mide el texto de la primera, un error de la reescritura lo cazan `kit:upstream`, el script y el GREEN antes de la rama, y el plan cabe en un contexto. La sesión que ejecuta va bien en gama media (Sonnet, effort medium); el modelo más capaz se reserva para los ejes Spec y Arquitectura de la revisión final.

**Eje Arquitectura**: no — ni módulo, ni dependencia, ni contrato nuevo: `upstream.json` cambia de datos sin cambiar de forma, y el script vive en la carpeta de la feature.

## Restricciones globales

### De código

- Las skills se escriben en inglés; el texto humano (docs, tests, commits), en castellano con tildes (Art. III).
- Sin comentarios que repitan el código ni que citen documentos (constitution, spec, task, capacidad); nombres descriptivos en inglés, funciones ≤ 20 líneas y ≤ 3 parámetros, early returns, sin duplicación (Art. X).
- Cada párrafo reescrito conserva su regla y su orden; los añadidos del kit dentro de esos párrafos se conservan tal cual (Approach de la spec).
- `dist/skills/sdd-spec-writing/SKILL.md` no pasa de 3282 palabras (`text.split(/\s+/)`, decisión 8 de la spec).
- La línea de origen es literal: «Inspired by `brainstorming` of superpowers (MIT).»

### De proceso

- Native: la sesión implementa; commit de apertura antes de la Task 1, uno por task y uno de cierre (Art. IV).
- Commits: tipo/scope en inglés, título y cuerpo en castellano, con `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`; `git diff --cached --name-only` antes de cada uno.
- Sujetos de baterías con `RUNS_DIR` en `.temp/<corto>` del worktree y `KIT_DIR` con una copia de `dist/` sin `.docs/` ni `tests/` (`operations.md`).

## Review Focus

- Un tramo de 6 palabras anotado como legítimo en `literal-windows.txt` que en realidad es prosa de la fuente → se reescribe · Task 1, lectura de `literal-windows.txt` en el Step 5, y el eje Spec de la revisión final.
- Una frase reescrita como paráfrasis cercana de la fuente, que el tramo de 6 palabras no ve → la revisión final la marca · eje Spec, con `literal-windows.txt` y el diff.
- Un añadido del kit dentro de un párrafo reescrito que cambia de texto sin querer → queda literal · Task 1, Step 4 (`measured-rules.test.ts` para los de las 18 filas; el diff para el resto).

---

## Phase -1 — Pre-Implementation Gates

- [x] **Simplicity gate**: sin herramienta nueva del repo; el script es de la feature.
- [x] **YAGNI gate**: nada se abstrae.
- [x] **Brownfield gate**: la conducta de la skill no cambia; `check.ts` no se toca.
- [x] **Constitution check**: Art. I (GREEN y previsión), Art. III, Art. IX (filas de reglas medidas), Art. X.

---

## 1. Decisiones técnicas

### 1.1 Estructura de ficheros

**Crear**:

- `.docs/sdd/changes/20261214-195303-feature-0435-spec-writing-own/evidence/literal-windows.mjs` — tramos de 6 palabras de la skill que están en la fuente.
- `.docs/sdd/changes/20261214-195303-feature-0435-spec-writing-own/evidence/literal-windows.txt` — su salida.
- `.docs/sdd/changes/20261214-195303-feature-0435-spec-writing-own/green.md` — RED por procedencia y GREEN de sujetos.

**Modificar**:

- `upstream.json` — entrada `copy` → `concept`; `skills/sdd-spec-writing/` en `own`.
- `skills/sdd-spec-writing/SKILL.md` — reescritura, línea de origen, marcas de copia.
- `cli/test/kit/word-budget.test.ts` — tope de `sdd-spec-writing`.
- `THIRD_PARTY_NOTICES.md`, `dist/` — los regenera `moon run kit:build`; `skills/sdd-spec-writing/NOTICE` lo borra el mismo build.

**NO se tocan**:

- `tests/upstream/check.ts`, `sdd-grilling`, `spec-template.md`, las tablas de procedencia de las baterías (Scope de la spec).

### 1.6 Dependencias

- Clon de superpowers en `$SDD_UPSTREAM_DIR/superpowers` con los tags `v7.0.2` y `v7.1.0`.

### 1.7 Riesgos

| Riesgo | Probabilidad | Impacto | Mitigación |
| --- | --- | --- | --- |
| Una regla medida pierde fuerza al reescribirla | media | GREEN en rojo y REFACTOR | reescribir con la tabla de 18 filas al lado; REFACTOR dentro de la previsión |
| `kit:build` no borra el `NOTICE` | baja | `notices.test.ts` en rojo | Step 3 comprueba que `skills/sdd-spec-writing/NOTICE` y el de `dist/` no existen |

### 1.8 Rollout

Directo: entra en la 3.2.0.

### 1.9 Excepciones a la constitution

Ninguna.

---

## 2. Tasks

Las tasks se ejecutan en orden, sin paralelo; `Tras` dice de cuál depende cada una.

### Task 1 — Reescritura propia y registro

**Tras**: —
**Modelo**: la sesión (Native), con el modelo que eligió el dev-lead.
**Tests RED**: `cli/test/kit/word-budget.test.ts` con el tope nuevo, y `moon run kit:upstream` en rojo tras cambiar el registro y antes de reescribir (las 36 líneas literales).
**Superficies**: docs (skill), tooling (registro, tope).
**Verificación**:
- `moon run kit:upstream` → sale con 0, sin líneas `línea literal de superpowers`.
- `moon run kit:copies` → `Copias al día: 32 ficheros.` (una copia menos que las 33 de la 0433).
- `moon run kit:own` → sale con 0.
- `node .docs/sdd/changes/20261214-195303-feature-0435-spec-writing-own/evidence/literal-windows.mjs` → última línea `0 tramos` o `<n> tramos, todos anotados`.
- `grep -c "<!-- kit: " skills/sdd-spec-writing/SKILL.md` → `3`.
- desde `cli/`, `pnpm exec vitest run test/kit/word-budget.test.ts test/kit/notices.test.ts test/kit/measured-rules.test.ts` → `Test Files  3 passed (3)`.
**Se prueba en la aplicación**: no, porque es texto de una skill y su registro: lo mide la Task 2.

**Interfaces**:
- Consume: nada.
- Produce: `skills/sdd-spec-writing/SKILL.md` reescrito y `dist/` construido, que mide la Task 2; `green.md` con la sección «RED por procedencia» y la tabla «GREEN» vacía con columnas `Escenario · Batería · n · Umbral · Resultado · Run`.

**Ficheros**: crear los tres de `evidence/` y `green.md`; modificar `upstream.json`, `skills/sdd-spec-writing/SKILL.md`, `cli/test/kit/word-budget.test.ts`.

- [ ] **Step 1: `sdd-agent-writing`** — invócala con `Skill` antes de tocar el `SKILL.md`.
- [ ] **Step 2: Registro** — en `upstream.json`: quitar la entrada `{"kind": "copy", "source": "superpowers", "version": "v7.0.2", "paths": ["skills/brainstorming/SKILL.md"], "kit": ["skills/sdd-spec-writing/SKILL.md"]}`; añadir, en su sitio, `{"kind": "concept", "source": "superpowers", "version": "v7.1.0", "paths": ["skills/brainstorming/SKILL.md"], "kit": ["skills/sdd-spec-writing/SKILL.md"], "note": "La entrevista: entender el porqué antes de construir, una pregunta por turno, los enfoques antes de escribir y el diseño aprobado antes de construir."}`; añadir `"skills/sdd-spec-writing/"` a `own` tras `"skills/sdd-spec-review/"`. Correr `moon run kit:upstream`: esperado, rojo con 36 líneas `línea literal de superpowers` (el RED).
- [ ] **Step 3: Script** — `evidence/literal-windows.mjs`: sin argumentos; lee `skills/sdd-spec-writing/SKILL.md`; parte en bloques por línea en blanco o línea de marca `<!-- … -->` (las marcas fuera); normaliza (minúsculas, sin `[^\p{L}\p{N}\s]`, un espacio); lee la fuente con `git -C $SDD_UPSTREAM_DIR/superpowers show <tag>:skills/brainstorming/SKILL.md` para `v7.0.2` y `v7.1.0`, normalizada igual; si falta `SDD_UPSTREAM_DIR` o un tag, sale con 1 y `falta <tag> en <clon>`. Imprime una línea por tramo de 6 palabras de un bloque que está en una fuente (`<línea de inicio del bloque>: <tramo> [<tag>]`) y al final `<n> tramos`. Correrlo sobre el texto de hoy: esperado, muchos tramos (comprueba que ve la copia).
- [ ] **Step 4: Reescritura** — en `skills/sdd-spec-writing/SKILL.md`: la línea 10 pasa a «Inspired by `brainstorming` of superpowers (MIT).»; quitar las 49 líneas de marca `<!-- kit: 0359 … -->` y `<!-- kit: fin -->`, dejando las 3 `<!-- kit: incluye … -->`; reescribir cada párrafo, elemento de lista, fila de tabla o línea de `<HARD-GATE>` con prosa literal (la salida del Step 3 dice cuáles), regla por regla y en el mismo orden, con las 18 reglas de «Reglas medidas que se mueven» de la spec reescritas en su mismo párrafo; los ejemplos de la panadería y de la votación pasan a ejemplos propios con datos; «## First: What Do You Actually Know?» pasa a un encabezado propio.
- [ ] **Step 5: Build y literales** — `moon run kit:build`; comprobar que `skills/sdd-spec-writing/NOTICE` y `dist/skills/sdd-spec-writing/NOTICE` no existen y que `THIRD_PARTY_NOTICES.md` lleva la skill como `concepto`; correr el script y guardar su salida en `evidence/literal-windows.txt`; reescribir cada tramo listado o anotarlo debajo con su motivo, hasta `0 tramos` o todos anotados.
- [ ] **Step 6: Tope** — medir `dist/skills/sdd-spec-writing/SKILL.md` con `text.split(/\s+/).filter(Boolean).length`; si pasa de 3282, recortar; poner `'sdd-spec-writing': { skillMd: <medido>, total: <medido> }` en `cli/test/kit/word-budget.test.ts`.
- [ ] **Step 7: `green.md`** — crear con la sección «RED por procedencia»: una línea por fila de «Reglas medidas que se mueven», con la regla y el RED que cita su procedencia en la batería; y la tabla «GREEN» vacía.
- [ ] **Step 8: Verificación** — los comandos de «Verificación», con su salida esperada.
- [ ] **Step 9: Commit de la task** — `feat(skills): sdd-spec-writing pasa a propia`, con las rutas de la task.

### Task 2 — GREEN de sujetos

**Tras**: Task 1
**Modelo**: la sesión (Native) lanza; sujetos en sonnet, como su fila de la batería.
**Evidencia**: GREEN de las 18 filas de «Reglas medidas que se mueven» · salida de `battery.mjs` y `state.txt` de cada sujeto en `RUNS_DIR`, resumen en `green.md`.
**Superficies**: tests (sujetos).
**Verificación**:
- `SCENARIOS="pb pb-p pb-c iq1 a1" N=2 node tests/headless/battery.mjs run tests/batteries/sdd-propose/battery.md` → cada escenario en el umbral de su fila (`pb`, `pb-p`, `pb-c`, `iq1`, `a1`).
- `SCENARIOS="p1 g3 g6" N=2 node tests/headless/battery.mjs run tests/batteries/sdd-grilling/battery.md` → cada escenario en el umbral de su fila.
**Se prueba en la aplicación**: no, porque es la medición de una skill.

**Interfaces**:
- Consume: `dist/` de la Task 1; `green.md` con su tabla vacía.
- Produce: `green.md` lleno.

**Ficheros**: modificar `green.md`.

- [ ] **Step 1: Comprobación previa** — para cada escenario: el turno 1 carga `sdd-propose`, que invoca `sdd-spec-writing`; el molde tiene lo que da por hecho (`operations.md`, «Comprobación previa de cada escenario»).
- [ ] **Step 2: Kit** — copiar `dist/` a `.temp/k435/` (sin `.docs/` ni `tests/`); `RUNS_DIR=.temp/r435`.
- [ ] **Step 3: GREEN** — los dos comandos de «Verificación», con `KIT_DIR` y `RUNS_DIR` exportados en su propia línea.
- [ ] **Step 4: Resultado** — una fila por escenario en `green.md`. Un escenario bajo su umbral: REFACTOR del párrafo que mide en `SKILL.md`, `moon run kit:build` y relanzar con la n de la previsión; pasar de la previsión (80 sujetos, 18,75 $) para y decide el dev-lead (Art. I).
- [ ] **Step 5: Commit de la task** — `test(skills): GREEN de sdd-spec-writing propia`, con `green.md` (y el `SKILL.md` si hubo REFACTOR).

---

## Estimación y esfuerzo

- Tipo: docs
- Esfuerzo spec + plan: 1,5h
- Estimación de implementación: 2,5h
- Estimación de revisión: 0,5h
- Estimación de cierre: 0,5h
- Base de la estimación: 2 tasks; reescritura de ~1.500 palabras con 18 reglas medidas y GREEN de 16 sujetos; la 0433 (vía rápida, mismo registro) como referencia del log.
- Confianza: media

---

## 3. Validación final

- [ ] Gate de cierre, una vez y en el hilo principal: `moon run kit:test-headless cli:typecheck cli:test --affected --base develop`
- [ ] `moon run kit:upstream` en verde (criterio de hecho de la spec)
- [ ] Spec satisfecha: cada requisito tiene su task (ver Self-review)
- [ ] Cierre de rama según el flujo del proyecto (`sdd-archive`)

---

## 4. Self-review (cobertura spec → tasks)

- Ninguna línea de 70 o más literal de la fuente → Task 1, `moon run kit:upstream`. ✓
- Ningún tramo de 6 palabras literal en v7.0.2 ni v7.1.0 → Task 1, `literal-windows.txt`. ✓
- Marcas: 3, todas `incluye` → Task 1, `grep -c`. ✓
- `NOTICE` borrado por el build → Task 1, Step 5 y `notices.test.ts`. ✓
- Registro: `kit:copies` y «Cada fichero de skills/ es copia o propia» → Task 1, `moon run kit:copies`. ✓
- Saldo de palabras → Task 1, `word-budget.test.ts` con el tope medido. ✓
- Las 18 filas de «Reglas medidas que se mueven» → Task 1, `measured-rules.test.ts` (evidencia en `green.md`); Task 2, GREEN de `pb`, `pb-p`, `pb-c`, `iq1`, `a1`, `p1`, `g3`, `g6`. ✓
- Filas con escenarios `g2`, `g5`, `g8`, `g9` → Task 2, medidas con `p1`, `g3` y `g6` (decisión 10 de la spec). ✓
- Review Focus → Task 1, Steps 4 y 5; eje Spec de la revisión final. ✓
