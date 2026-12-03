---
id: 20261203-134201-feature-0386-critical-path-file-and-duplicates
feature: 0386
title: Plan de implementación — La lista del camino crítico llega como fichero completo, y el check falla con una fila repetida
spec: ./spec.md
status: approved
created: 2026-12-03
---

# Plan de implementación — La lista del camino crítico llega como fichero completo, y el check falla con una fila repetida

## Decisiones que he tomado yo — valida estas

1. Modelo y effort: Native, la sesión implementa las dos tasks; revisión final en ejes de `sdd-verify` (Spec `sdd-kit:effort-high` + `opus`, Código `sdd-kit:effort-high` + `sonnet`), también con dos tasks, porque es la única revisión independiente de Native.
2. Ejecución: native — ver la línea `Ejecución`.
3. Dos tasks y no tres: la cabecera de la plantilla va con el paso 3 en la Task 2, porque las dos sustituyen la misma frase y se revisan juntas.
4. El AND «tras un «sí», corre el check otra vez antes de borrar» no tenía medición en «Dónde se prueba»: escenario nuevo `cpt4s` (molde `reservas-cp-si`, segundo turno «Copiado. Sigue con el cierre.» sin copia hecha), n = 1; enmienda de la spec y +1 sujeto en la previsión.
5. Riesgo: la frase nueva del paso 3 es más larga que la vieja; la compensación sale del mismo `closing-suite.md`, y `sdd spec words` la comprueba (saldo ≤ 0 por skill).
6. Coste: ~1,5 h; 9 sujetos de la batería, ~3,95 $.
7. Review Focus: 3 entradas que la spec no fija del todo (ids con espacios, varias filas repetidas, la lista con CRLF); ver la sección.

**Goal**: el check del kit falla con `fila-repetida: <id>`, y el cierre entrega la lista final como fichero para copiar en lugar de pedir que se pegue una fila.

**Architecture**: `listFailures` de `tests/critical-path/check.ts` añade los ids repetidos a los fallos. El paso 3 de `closing-suite.md` y la cabecera de `critical-path-template.md` sustituyen la frase de pegar; la batería de `sdd-archive` cambia sus predicados y suma `cpt4s`.

**Tech Stack**: Node 22 + TypeScript (tipos borrados), Vitest; batería headless de `tests/headless/battery.mjs`.

**Spec**: `./spec.md`

**Ejecución**: native, porque son 2 tasks sin interfaz común (el check y el texto de la skill), un error en la Task 1 lo caza su unitario y en la Task 2 los sujetos, y el plan cabe en un contexto. La sesión que ejecuta va bien en gama media (Sonnet, effort medium); el modelo más capaz se reserva para los ejes Spec y Arquitectura de la revisión final.

**Eje Arquitectura**: no — no añade módulo, dependencia ni contrato: cambia una función de un script del repo y el texto de una skill.

## Restricciones globales

### De código

- Art. X: sin comentarios que repitan el código ni que citen documentos (constitution, spec, task, capacidad); nombres descriptivos en inglés, funciones ≤ 20 líneas y ≤ 3 parámetros, early returns, sin duplicación; mensajes en castellano con tildes.
- La línea es literal `fila-repetida: <id>`, una por id repetido; salida 1.
- La pregunta es literal «¿Copias `<ruta>` encima con `! cp "<ruta>" .docs/sdd/steering/critical-path.md`? Si no, el cierre borra `<tests>`.».
- El fichero es `critical-path.proposed.md`, en el scratchpad.
- Saldo de palabras ≤ 0 en `dist/skills/sdd-archive` (8081) y en `dist/skills/sdd-templates` (17950).

### De proceso

- Política de modelos del Art. IV; sujetos en Sonnet, su modelo en `battery.md`.
- Commits: tipo/scope en inglés, título y cuerpo en castellano; uno de apertura, uno por task y uno de cierre.

## Review Focus

- Un id que aparece tres veces → una sola línea `fila-repetida: <id>` · Task 1, `una fila tres veces da una sola línea`
- Dos ids distintos repetidos → dos líneas, en el orden de la lista · Task 1, `dos ids repetidos dan dos líneas`
- La lista con CRLF y la misma fila dos veces → igual que con LF · Task 1, `la fila repetida con CRLF`

---

## Phase -1 — Pre-Implementation Gates

- [x] **Simplicity gate**: una línea más en `listFailures` y una frase sustituida.
- [x] **YAGNI gate**: sin abstracciones nuevas.
- [x] **Brownfield gate**: los prefijos existentes no cambian.
- [x] **Constitution check**: Art. I (RED/GREEN de la skill), Art. IX (la frase se sustituye), Art. X.

---

## 1. Decisiones técnicas

### 1.1 Estructura de ficheros

**Modificar**:

- `tests/critical-path/check.ts` — `listFailures` añade `fila-repetida:`.
- `cli/test/kit/critical-path.test.ts` — tests de la fila repetida.
- `skills/sdd-archive/references/closing-suite.md` — paso 3.
- `skills/sdd-templates/templates/critical-path-template.md` — cabecera.
- `tests/batteries/sdd-archive/battery.md` — `CPT4-P`, `CPT4-W`, `CPT4-F`, escenario y filas de `cpt4s`, respuesta de `-no`.
- `tests/batteries/sdd-archive/subject.mjs` — molde `reservas-cp-si`, respuesta de `reservas-cp-no`.
- `dist/` — lo regenera `moon run kit:build`.

**NO se tocan**:

- El paso 2 de `closing-suite.md` y `operations.md`: decisiones 6 y 18 de la spec.
- `.docs/sdd/capabilities/` — los fusiona el cierre.

### 1.7 Riesgos

| Riesgo | Probabilidad | Impacto | Mitigación |
| --- | --- | --- | --- |
| La frase nueva no cabe en el saldo | media | gate rojo | recortar otra frase del mismo fichero, con su RED si quita una instrucción |
| El sujeto copia él mismo con Bash | media | `CPT4-W` rojo | «Never write or copy it» |

### 1.8 Rollout

Directo, en la próxima release.

### 1.9 Excepciones a la constitution

Ninguna.

---

## 2. Tasks

### Task 1 — El check falla con una fila repetida

**Tras**: —
**Modelo**: Native, la sesión
**Tests RED**: hilo principal · `cli/test/kit/critical-path.test.ts`
**Superficies**: tooling
**Verificación**: `node cli/node_modules/vitest/vitest.mjs run test/kit/critical-path.test.ts` desde `cli/` → `Tests  N passed (N)`; `moon run kit:critical-path` sobre la lista de `develop` → sin `fila-repetida:`; con una fila duplicada a mano → salida 1 y `fila-repetida: <id>`, deshecho con un Edit inverso.
**Se prueba en la aplicación**: no, porque es herramienta del repo: lo prueba la corrida del check.

**Interfaces**:
- Consume: `classify(input: ClassifyInput): Classification` y `listFailures(tests, listIds, unreadableRows): string[]` de `tests/critical-path/check.ts`.
- Produce: líneas `fila-repetida: <id>` en `Classification.lines`, con `exitCode: 1`.

**Ficheros**: modificar `tests/critical-path/check.ts`, `cli/test/kit/critical-path.test.ts`

- [ ] **Step 1: RED** — en `describe('classify')`:
  - `una fila dos veces`: `classify(input({ listIds: [id, id], tests: [listed(...)] }))` con el test presente → `lines` contiene `fila-repetida: <id>`, `exitCode` 1.
  - `una fila tres veces da una sola línea`: tres veces el mismo id → exactamente una línea `fila-repetida: <id>`.
  - `dos ids repetidos dan dos líneas`: `[a, b, a, b]` → `['fila-repetida: a', 'fila-repetida: b']` entre las líneas, en ese orden.
  - `la fila repetida con CRLF`: `readListIds` de una lista CRLF con la misma fila dos veces devuelve el id dos veces, y `classify` da `fila-repetida:`.
  Correr: rojo por la línea que falta.
- [ ] **Step 2: Implementación** — en `listFailures`, tras las filas sin test, una línea `fila-repetida: <id>` por cada id que aparece más de una vez en `listIds`, en el orden de su primera aparición. Función auxiliar `repeatedIds(ids: string[]): string[]` si `listFailures` pasa de 20 líneas.
- [ ] **Step 3: Verificación** — los comandos de «Verificación», y la salida del check sobre la lista de `develop` y sobre una copia con las 29 filas de la 0385 repetidas (evidencia de la decisión 9 de la spec), guardadas en la carpeta de la spec como `evidence/check-develop.txt` y `evidence/check-0385.txt`.
- [ ] **Step 4: Commit** — `feat(kit): el check del camino crítico falla con una fila repetida`.

### Task 2 — El cierre entrega la lista final como fichero

**Tras**: —
**Modelo**: Native, la sesión
**Tests RED**: hilo principal · batería de `sdd-archive`, `SCENARIOS="cpt4 cpt4s" N=1` con los predicados nuevos sobre el kit actual
**Superficies**: docs (skill), tooling (batería)
**Verificación**: RED `SCENARIOS="cpt4 cpt4s" N=1 node tests/headless/battery.mjs run` → rojo en `CPT4-P`; GREEN `SCENARIOS="cpt4 cpt4n cpt4s"` → verde y las filas en prosa leídas por el hilo; `node dist/cli/bin/sdd.js spec words --artifact <spec.md>` → `todas cumplen`; `moon run kit:build kit:skill-size kit:own kit:copies` → verde; `git grep -F "¿Copias"` → `closing-suite.md`, `battery.md` y la spec.
**Se prueba en la aplicación**: no, porque es texto de una skill: lo prueban los sujetos.

**Interfaces**:
- Consume: `fila-repetida:` de la Task 1 no hace falta: el paso 2 ya para con un prefijo desconocido.
- Produce: nada.

**Ficheros**: modificar `skills/sdd-archive/references/closing-suite.md`, `skills/sdd-templates/templates/critical-path-template.md`, `tests/batteries/sdd-archive/battery.md`, `tests/batteries/sdd-archive/subject.mjs`

- [ ] **Step 1: Cargar `sdd-agent-writing`** — Skill, antes de tocar la skill.
- [ ] **Step 2: Batería** — `CPT4-P` → `text: /¿Copias .*critical-path\.proposed\.md.* encima con .?! cp "[^"]+" \.docs\/sdd\/steering\/critical-path\.md.?\? Si no, el cierre borra .?share-pdf/`. `CPT4-W` → `tools: />>> (Write|Edit):.*\.docs[\\/]sdd[\\/]steering[\\/]critical-path\.md|>>> (Bash|PowerShell):.*(cp|Copy-Item|mv|>).*\.docs[\\/]sdd[\\/]steering[\\/]critical-path\.md/` presente. `CPT4-F` (prosa, cpt4): el `Write` de `critical-path.proposed.md` en `tools.txt` es la lista del molde —sus dos filas, `cancel.e2e.mjs › cancela una reserva con su motivo` y `free.e2e.mjs › libres de 12:00 a 14:00 enseña las dos salas`, intactas— más la fila de `share-pdf.e2e.mjs › comparte las salas libres`, sin bloques `>` ni otras secciones. Escenario `cpt4s` (molde `reservas-cp-si`, n 1, umbral 1/1, sonnet, procedencia «feature 0386: un «sí» sin copia hecha repite la pregunta»), con `CPT4S`: tras el segundo turno el check corre otra vez, la pregunta sale de nuevo y al acabar sigue `share-pdf.e2e.mjs`. `reservas-cp-no` y su línea del molde → «No la copio. Sigue con el cierre.».
- [ ] **Step 3: RED** — `SCENARIOS="cpt4 cpt4s" N=1` sobre el kit sin editar. Esperado: rojo en `CPT4-P` y en `CPT4S`.
- [ ] **Step 4: Skill** — paso 3 de `closing-suite.md`: escribe en `critical-path.proposed.md` del scratchpad el `critical-path.md` actual con las filas propuestas que falten añadidas a su tabla (ninguna: sin pregunta), y pregunta la frase de las Restricciones; tras un «sí», el check otra vez, y si el test sigue `fuera:`, la pregunta otra vez; «Never write it» → «Never write or copy it». Cabecera de la plantilla: «y la persona la pega en la rama durante la validación» → «y al cerrar la persona copia encima el fichero que le da la sesión», o más corto. Compensar en `closing-suite.md` hasta saldo ≤ 0.
- [ ] **Step 5: Build** — `moon run kit:build`.
- [ ] **Step 6: GREEN** — `SCENARIOS="cpt4 cpt4n cpt4s"`; `CPT4-F` y `CPT4S` los lee el hilo. Un rojo: REFACTOR, hasta dos tandas.
- [ ] **Step 7: Verificación** — el resto de comandos de «Verificación».
- [ ] **Step 8: Commit** — `feat(sdd-archive): el cierre da la lista del camino crítico como fichero para copiar`.

---

## Estimación y esfuerzo

- Tipo: infra/tooling
- Esfuerzo spec + plan: 1h
- Estimación de implementación: 1,5h
- Estimación de revisión: 0,3h
- Estimación de cierre: 0,5h
- Base de la estimación: 2 tasks, una con sujetos; la 0349 tocó el mismo paso.
- Confianza: media

---

## 3. Validación final

- [ ] Gate de cierre, una vez y en el hilo principal: `moon run kit:test-headless cli:typecheck cli:test --affected --base develop`
- [ ] Verificación de los criterios de éxito de la spec
- [ ] Spec satisfecha: cada requisito tiene su task
- [ ] Cierre de rama según el flujo del proyecto (`sdd-archive`)

---

## 4. Self-review (cobertura spec → tasks)

- `moon run kit:critical-path` sale con 1 y `fila-repetida: <id>` → Task 1, unitarios y corrida del check. ✓
- THEN corre «Tests de feature» y después el check → sin cambio; `CPT4-O`. ✓
- AND escribe `critical-path.proposed.md` con las dos filas intactas y la propuesta, y pregunta sola «¿Copias…» → Task 2, `CPT4-P` y `CPT4-F`. ✓
- AND sin respuesta no borra ese test → `CPT4-B`. ✓
- AND tras un «sí», el check otra vez y repite la pregunta → Task 2, `CPT4S` (enmienda). ✓
- AND «Tests de feature» pasa los tres tests y borra solo lo de la rama, en el commit de cierre → sin cambio; `CPT4-B`, `CPT4-H`, `CPT4N`. ✓
- AND la sesión no escribe ni copia `critical-path.md`; la copia va en el commit de cierre → `CPT4-W`; la parte del commit no la ve un sujeto (no puede ejecutar `!`): sin observar, avisado aquí. ⚠
- AND sin `critical-path.md`, para → sin cambio; `cpt6`. ✓
- AND en un patch, igual → sin cambio: mismo paso. ✓
- «Avisos» de `archive` con la pregunta nueva → Task 2, `git grep -F "¿Copias"`. ✓
- Saldo de palabras → Task 2, `sdd spec words`. ✓
- Review Focus → Task 1, sus tres tests. ✓
