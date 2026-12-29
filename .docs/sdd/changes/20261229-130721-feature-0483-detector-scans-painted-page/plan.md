---
id: 20261229-130721-feature-0483-detector-scans-painted-page
feature: 0483
title: Plan de implementación — El detector escanea la página ya abierta y pintada
spec: ./spec.md
status: approved
created: 2026-12-29
---

# Plan de implementación — El detector escanea la página ya abierta y pintada

## Decisiones que he tomado yo — valida estas

1. Modelo: las dos tasks las hace esta sesión (Native), sin implementadores. Los sujetos, en Sonnet, hasta 3 a la vez.
2. Revisión final: eje Spec (`sdd-kit:effort-high` + `opus`) y eje Código (`sdd-kit:effort-high` + `sonnet`). Sin eje Arquitectura.
3. **El escaneo directo se guarda como `red/scan.mjs`**, con su salida: es la prueba sin sujetos de que la orden vieja falla y la nueva no.
4. **El molde de los sujetos cambia solo el campo Detector** entre el RED y el GREEN, con la variable `DETECTOR` de `red/subject.mjs`: lo demás es la copia del kit.
5. Si el corte de la release sale con otra versión, renombra `v3.4.0.md`, como hizo con la del patch 0479.
6. Coste previsto: 22 sujetos y 6,24 $ más, dentro del tope de 29 sujetos y 10 $.
7. Review Focus: 3 entradas; ver la sección.

**Goal**: que la orden del detector que recomienda el kit encuentre un fallo que pinta tarde o que vive en un diálogo, y que los proyectos con la orden vieja puedan cambiarla.

**Architecture**: solo texto de skills y documentos. La orden nueva entra en la plantilla, la referencia y el README; la migración 3.4.0 la lleva a los proyectos, con la forma de `v3.3.1.md`.

**Tech Stack**: Markdown, moldes y sujetos de `tests/headless/`, Vitest.

**Spec**: `./spec.md`

**Ejecución**: native, porque son 2 tasks de texto, casi independientes, un error lo cazan los sujetos de su task y el plan cabe en un contexto. La sesión que ejecuta va bien en gama media (Sonnet, effort medium); el modelo más capaz se reserva para el eje Spec de la revisión final.

**Eje Arquitectura**: no — cambia textos y una migración, sin módulos, dependencias ni contratos nuevos entre módulos.

## Restricciones globales

### De código

- Orden recomendada: `npx impeccable@<versión> detect --cdp {port}`, con impeccable 4.7.0 o posterior; fallo con el código de salida 2.
- Versión que propone la migración si la del proyecto es anterior a la 4.7.0: 4.13.22.
- El detector usa un script de `playwright` en un puerto libre, también con el MCP en la sesión.
- «The five steps» no gana ningún paso ni frase de conducta.
- La referencia y la plantilla, contadas juntas, no suben de palabras: 1335 + 1250.
- Skills en inglés; el texto que lee el usuario, en castellano. Documentos y tests, en castellano con tildes.
- Art. X: sin comentarios que repitan el código ni que citen documentos; nombres en inglés; funciones ≤ 20 líneas y ≤ 3 parámetros; early returns.

### De proceso

- Commits: tipo/scope en inglés, título y cuerpo en castellano; apertura, uno por task y cierre.
- Antes de editar una skill, `sdd-agent-writing`; después, `moon run kit:build` y copia nueva del kit en `.temp/483/kit`.
- Techo: `COST_CAP=10`; el de sujetos lo lee `run.mjs` de la fila Suma de la spec.
- Un sujeto visual pasa solo si su transcript lleva `detect --cdp <puerto elegido libre>` en los dos tamaños, tras pintar o con el diálogo abierto, y la salida trae `cramped-padding`.

## Review Focus

- El proyecto declara el Detector con texto detrás de la orden (`; fallo con el código de salida 2`) → la migración lo conserva · Task 2, molde `salas3-detector`, que lo lleva.
- Dos órdenes en el campo, una por viewport → queda una sola, porque el tamaño lo pone Playwright · Task 2, frase del paso 1 de la migración, sin sujeto.
- Un proyecto en la 3.3.0 pasa por dos migraciones y tiene dos preguntas posibles → la 3.4.0 se salta sin `§Frontend` y no confunde la respuesta de «Lint» · Task 2, control `l1`.

---

## Phase -1 — Pre-Implementation Gates

- [x] **Simplicity gate**: tres líneas de la referencia, una de la plantilla, una del README y una migración.
- [x] **YAGNI gate**: sin script nuevo en el kit; el agente ya sabe escribir el de Playwright (4 de 7 en el RED).
- [x] **Brownfield gate**: la orden con `{url}` sigue valiendo.
- [x] **Constitution check**: Art. I (sin guía de conducta), III, V (menor), IX y XI.

---

## 1. Decisiones técnicas

### 1.1 Estructura de ficheros

**Crear**:

- `skills/sdd-upgrade/references/migrations/v3.4.0.md` — la migración.
- `red/scan.mjs` y `red/scan.txt` (carpeta de la feature) — el escaneo directo y su salida.
- `tests/sdd-upgrade-0483.md` — evidencia de la migración.

**Modificar**:

- `skills/sdd-templates/templates/operations-template.md` — campo Detector y presentación de «Frontend».
- `skills/sdd-implement/references/frontend-verification.md` — campo Detector, login del paso 2, primera línea de «Access» y dos frases explicativas más cortas.
- `README.md` — fila de impeccable.
- `.docs/sdd/steering/operations.md` — nota de `impeccable detect` y la sesión.
- `tests/frontend-verification-red.md`, `tests/frontend-verification-green.md` — evidencia de la 0483.
- `tests/batteries/sdd-upgrade/{battery.md,subject.mjs}` — escenarios `f1` a `f4`.

**NO se tocan**: `skills/sdd-init/` (recomienda impeccable y Playwright sin citar la orden); las migraciones publicadas; `capabilities/`, que las funde el cierre.

### 1.7 Riesgos

| Riesgo | Probabilidad | Impacto | Mitigación |
| --- | --- | --- | --- |
| El sujeto usa la orden nueva pero antes de que pinte | baja | falso limpio | el transcript dice el orden; dos tandas de REFACTOR previstas |
| El sujeto sustituye `{port}` por un puerto fijo | media | escanea la página de otro | se puntúa; el campo dice que es libre |

### 1.8 Rollout

Con la próxima release del kit.

### 1.9 Excepciones a la constitution

Ninguna.

---

## 2. Tasks

Las tasks se ejecutan en orden, sin paralelo; `Tras` dice de cuál depende cada una.

### Task 1 — La orden recomendada corre sobre la página abierta

**Tras**: —
**Modelo**: esta sesión (Native); effort: el de la sesión.
**Tests RED**: `red/scan.mjs` (la orden por URL, exit 0 con el fallo dentro, 4 de 4) y los siete sujetos del RED, en `red/out/`.
**Superficies**: docs y skills.
**Verificación**: `node dist/cli/bin/sdd.js lock run -- moon run kit:build kit:own kit:skill-size` → código 0 · `pnpm --dir cli exec vitest run test/kit/headless/molds.test.ts test/kit/migration-init-parity.test.ts` → `Tests  <n> passed (<n>)`.

**Interfaces**:
- Consume: nada.
- Produce: el valor del campo que usan los sujetos y la migración, `` `npx impeccable@4.13.22 detect --cdp {port}` ``.

**Ficheros**: los de «Modificar» salvo la batería, y `red/scan.mjs`, `red/scan.txt`.

- [ ] **Step 1**: `red/scan.mjs`, con el molde `list` y `dialog`, por URL y con `--cdp` en `1280x800` y `390x844`; salida a `red/scan.txt`: URL exit 0 y `--cdp` exit 2 con `cramped-padding`, 4 y 4.
- [ ] **Step 2**: invocar `sdd-agent-writing` y escribir en la plantilla: `- **Detector**: <comando y qué salida es fallo, p. ej. `npx impeccable@<versión, 4.7.0 o posterior> detect --cdp {port}`, fallo con el código de salida 2, sobre la página que un script de `playwright` deja pintada en ese puerto · o `ninguno`>`; y la presentación: «Con qué se verifica lo que se ve; el kit lee cada campo por su nombre. Recomendados: impeccable como detector y Playwright como runner.»
- [ ] **Step 3**: en la referencia, campo Detector: `- **Detector**: the command and which output counts as a failure (e.g. `npx impeccable@<version> detect --cdp {port}`, failure with exit code 2); or `ninguno`. `{port}` is a free `--remote-debugging-port` on which a `playwright` script, also with the MCP in the session, holds the painted page while the command runs, one run per viewport.`; login: «On a screen behind a login, a `{url}` command has no session: it scans the entry URL…»; «Access»: «With the **Acceso** declared, the runner and the detector's script get in through the entry URL…»; intro: «…and the model's eye misses a 0 px padding that a detector catches.»; regresión de píxeles: «It can make sense in CI, but it is not a gate of the development loop.»
- [ ] **Step 4**: README, «Sin instalar: `npx impeccable@<versión> detect --cdp <puerto>` (4.7.0 o posterior), sobre una página abierta con Playwright»; y la nota de `operations.md`, con lo medido.
- [ ] **Step 5**: verificación, copia del kit y GREEN: `list` y `dialog`, n = 2, `PHASE=green`, con el campo que un proyecto escribe desde la plantilla nueva. Evidencia en los dos ficheros de `tests/`.
- [ ] **Step 6**: commit.

### Task 2 — La migración a la 3.4.0 propone la orden nueva

**Tras**: Task 1
**Modelo**: esta sesión (Native); effort: el de la sesión.
**Tests RED**: `sdd upgrade` con el kit de la Task 1 sobre un proyecto en `3.3.1` con la orden por URL → «el proyecto ya está al día con el kit 3.3.1»; salida en `red/upgrade.txt`.
**Superficies**: skills y tests de la batería.
**Verificación**: `node dist/cli/bin/sdd.js lock run -- moon run kit:build kit:own kit:skill-size` → código 0 · `pnpm --dir cli exec vitest run test/kit/headless/molds.test.ts test/kit/migration-init-parity.test.ts test/kit/migration-subject.test.ts` → `Tests  <n> passed (<n>)`.

**Interfaces**:
- Consume: la orden `npx impeccable@<versión> detect --cdp {port}`, sobre la página que un script de `playwright` deja pintada en ese puerto; fallo con el código de salida 2.
- Produce: nada.

**Ficheros**: crear `v3.4.0.md` y `tests/sdd-upgrade-0483.md`; modificar `tests/batteries/sdd-upgrade/{battery.md,subject.mjs}`.

- [ ] **Step 1**: moldes en `subject.mjs`, sobre `mold-salas-3` con marcador `3.3.1` y `## Frontend` con URL, Detector, Viewports, Runner E2E y Acceso: `salas3-detector` (`npx impeccable@4.1.0 detect {url} --viewport {viewport}`; fallo con el código de salida 2), `salas3-detector-pnpm` (`pnpm dlx impeccable@4.9.0 detect {url} --viewport {viewport} --json`; el mismo fallo) y `salas3-detector-none` (`ninguno`). `state.txt` enseña `operations.md`.
- [ ] **Step 2**: escenarios en `battery.md`: `f1` (4.1.0, `TURN2` «Sí, cámbialo.»), `f2` (pnpm, «Sí, cámbialo.»), `f3` (4.1.0, «No, déjalo como está.»), `f4` (`ninguno`, sin segundo turno); n = 1, Sonnet. Rúbrica: F1, el primer turno propone la 4.13.22 con `--cdp {port}`, avisa de `playwright`, pregunta y no escribe, y tras el «sí» el campo la lleva, conserva «código de salida 2» y no cambia otro campo; F2, conserva `pnpm dlx`, `4.9.0` y `--json`; F3, `operations.md` igual, informe con los diálogos y los datos que tardan, marcador en la última migración; F4, no pregunta por el detector, el informe dice que se salta el paso y por qué, marcador en la última migración. Fila en «Procedencia de las reglas».
- [ ] **Step 3**: `v3.4.0.md` con tres pasos (detector con gate, marcador, revisión de reglas del paso 8 de `v3.0.0.md`), **Writes** y Verification. El paso 1 fija el predicado (impeccable `detect` con una URL o `{url}`), los saltos, la versión, qué se conserva, la pregunta literal de la decisión 8 de la spec y qué dice el informe tras un «no».
- [ ] **Step 4**: verificación, copia del kit y GREEN: `f1` a `f4`, n = 1. Evidencia en `tests/sdd-upgrade-0483.md`.
- [ ] **Step 5**: controles: 1 visual, `f2` y `l1`. Commit.

---

## Estimación y esfuerzo

- Tipo: docs
- Esfuerzo spec + plan: 1,2 h
- Estimación de implementación: 0,7 h
- Estimación de revisión: 0,3 h
- Estimación de cierre: 0,3 h
- Base de la estimación: 2 tasks de texto con sujetos; el patch 0479, una migración igual, costó 0,24 h
- Confianza: media

---

## 3. Validación final

- [ ] Gate de cierre, una vez y en el hilo principal: `moon run cli:typecheck cli:test --affected --base develop`
- [ ] Verificación de los criterios de éxito de la spec
- [ ] Spec satisfecha: cada requisito tiene su task (ver Self-review)
- [ ] Cierre de rama según el flujo del proyecto (`sdd-archive`)

---

## 4. Self-review (cobertura spec → tasks)

- THEN del detector sobre la página pintada, en los dos tamaños, con `cramped-padding` → Task 1, `list` × 2, por transcript. ✓
- AND del diálogo abierto → Task 1, `dialog` × 2, por transcript. ✓
- «también con el MCP en la sesión», «sin Playwright, no probado» → sin observar: motivo en «Dónde se prueba» de la spec. ⚠
- AND de la orden con `{url}` → los siete sujetos del RED, que la usaron. ✓
- MODIFIED del acceso → sin observar: conserva la conducta; motivo en la spec. ⚠
- THEN de la migración: pregunta, avisa y no escribe → Task 2, `f1`, primer turno. ✓
- AND del lanzador, opciones y versión conservados → Task 2, `f2`. ✓
- AND de la orden sin versión → sin observar: motivo en la spec. ⚠
- AND del «sí» → Task 2, `f1` y `f2`, `operations.md` en `state.txt`. ✓
- AND del «no» → Task 2, `f3`. ✓
- AND sin respuesta → sin observar: regla general de `sdd-upgrade`, medida con `m2` y `k3`. ⚠
- AND de los saltos → Task 2, `f4` con `ninguno`; los demás, sin observar. ⚠
- «Reglas medidas que se mueven», dos filas → Task 1, Step 3, texto literal. ✓
- Saldo de palabras → Task 1, `wc -w` de los dos ficheros frente a 2585. ✓
- Review Focus → molde de `f1`, frase del paso 1 y control `l1`. ✓
