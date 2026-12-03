---
id: 20261203-144116-feature-0392-verdict-prose-row-quote
feature: 0392
title: Plan de implementación — battery.mjs verdict da por leída una fila en prosa solo con la cita literal del sujeto
spec: ./spec.md
status: approved
created: 2026-12-03
---

# Plan de implementación — `battery.mjs verdict` da por leída una fila en prosa solo con la cita literal del sujeto

## Decisiones que he tomado yo — valida estas

1. Una sola task, no dos como preveía el anuncio: la nota de `operations.md` describe el entregable de la Task 1 y se pliega en ella (ningún revisor rechazaría una sin la otra).
2. Modelo: la sesión, Native; la revisión final con los ejes de `sdd-verify` (Spec opus+high, Código sonnet+high).
3. Ejecución: native (ver la línea `Ejecución`).
4. Todo el código nuevo vive en `tests/headless/battery.mjs`, junto a `statedVerdict`: no hay módulo nuevo, porque solo lo usa `verdict`.
5. Riesgo alto: ninguno; el cambio de separador `, ` → `; ` rompe a quien parsee la línea, y no hay consumidor en el repo (spec, ronda 2, hallazgo 6).
6. Coste: ~1 h de implementación; sin despachos hasta la revisión final (~2 $).
7. Review Focus: 3 entradas que la spec no fija, con su comportamiento esperado; ver la sección.

**Goal**: `verdict` lee `<salida>/readings.txt` y saca de `sin leer` la fila en prosa cuyo sujeto que pasa tiene una cita válida y literal en su salida.

**Architecture**: `judge` pasa a `statedVerdict` las etiquetas de los sujetos que pasan; una función nueva calcula, por fila en prosa del escenario, las etiquetas sin cita válida y las notas de líneas que no casan. Lee con el `fs` que ya recibe `verdict`.

**Tech Stack**: Node ESM (`tests/headless/*.mjs`), Vitest con `memoryFs` (`cli/test/kit/headless/`).

**Spec**: `./spec.md`

**Ejecución**: native, porque es una task, en un fichero y su test, un error lo caza su unitario y el plan cabe de sobra en un contexto (`execution: auto` en `sdd-kit.json`). La sesión que ejecuta va bien en gama media (Sonnet, effort medium); el modelo más capaz se reserva para los ejes Spec y Arquitectura de la revisión final.

**Eje Arquitectura**: no — solo cambia el cuerpo de `verdict` en un script del arnés, sin módulo, dependencia ni contrato entre módulos nuevo.

## Restricciones globales

### De código

- Literales exactos (spec, decisión 9): `puerta verde · sin leer: <filas> · en <salida>/<id>-*.texts.txt · cítalas en <salida>/readings.txt: <etiqueta> · <fila> · «<frase>»`; filas separadas por `; `; fila parcial `<fila> en <etiqueta>+<etiqueta>`; todas leídas: `puerta verde · leídas con cita en <salida>/readings.txt`; sin filas en prosa, `verde`.
- Nota (decisión 8): `readings.txt no casa en <etiqueta> <fila>`, o `readings.txt no casa en <etiqueta>` si no se lee la fila.
- Cita mínima: 3 palabras tras colapsar `\s+` a un espacio y recortar.
- Art. X: sin comentarios que repitan el código ni que citen spec, task o capacidad; un comentario solo para el porqué que el código no dice.

### De proceso

- Commits: tipo/scope en inglés, título y cuerpo en castellano; `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- Revisión final: ejes de `sdd-verify`.

## Review Focus

- Una cita que contiene `·` o `»` dentro de la frase → casa igual: la cita va del primer « tras el segundo ` · ` al último » · Task 1, `cita con · y » dentro`.
- `readings.txt` presente pero vacío → igual que sin fichero, `sin leer` sin notas · Task 1, `readings.txt vacío`.
- Dos escenarios cuyas etiquetas comparten prefijo (`k1-1` y `k1-10`) → la línea de `k1-10` no cuenta para `k1-1` · Task 1, en el test de notas (prefijo `<etiqueta> · `).

---

## Phase -1 — Pre-Implementation Gates

- [x] **Simplicity gate**: una función más en el mismo fichero.
- [x] **YAGNI gate**: nada abstraído.
- [x] **Brownfield gate**: la línea sin filas en prosa no cambia; el patrón de notas es el de `verdictNotes`.
- [x] **Constitution check**: Art. X (comentarios), y CLAUDE.md regla 6 (ninguna skill crece).

---

## 1. Decisiones técnicas

### 1.1 Estructura de ficheros

**Modificar**:

- `tests/headless/battery.mjs` — lectura de `readings.txt`, cálculo de filas sin cita y notas; `judge` y `statedVerdict`; cabecera (líneas 4 y 17).
- `cli/test/kit/headless/battery.test.ts` — tests nuevos y los `toBe` de la línea `puerta verde`.
- `.docs/sdd/steering/operations.md` — «Baterías por skill», la frase de `sin leer` (tope 20978 en `cli/test/kit/word-budget.test.ts`).
- `cli/test/kit/word-budget.test.ts` — tope de `operations.md` a 20978.

**NO se tocan**: skills, plantillas, `CHANGELOG.md` y documentos históricos (spec, «Lo que se retira»).

### 1.7 Riesgos

| Riesgo | Probabilidad | Impacto | Mitigación |
| --- | --- | --- | --- |
| Un test en otro fichero espera la línea vieja | baja | rojo en el gate | `git grep "sin leer"` en `cli/test` antes del commit |

### 1.8 Rollout

Directo.

### 1.9 Excepciones a la constitution

Ninguna.

---

## 2. Tasks

### Task 1 — `verdict` contrasta las citas de `readings.txt`

**Tras**: —
**Modelo**: la sesión (Native).
**Tests RED**: hilo principal · `cli/test/kit/headless/battery.test.ts`, TDD del propio hilo.
**Superficies**: tooling · docs
**Verificación**: `pnpm exec vitest run test/kit/headless/battery.test.ts test/kit/word-budget.test.ts` desde `cli/` → `Tests  <n> passed (<n>)`, sin `failed`.

**Interfaces**:
- Consume: `readRubric(...).prose` → `[{ id: string /* celda entera, p. ej. "S1, S2, R1" */, covers(id) }]`; `fs.read/exists/list`; `readRuns` → `runs: [{ label, text, state }]`.
- Produce: `statedVerdict(state, prose, id, outDir, { passing, fs })` → `{ text: string, notes: string[] }`; nada más lo usa fuera de `judge`.

**Ficheros**: modificar `tests/headless/battery.mjs`, `cli/test/kit/headless/battery.test.ts`, `cli/test/kit/word-budget.test.ts`, `.docs/sdd/steering/operations.md`.

- [ ] **Step 1: Tests RED** — en `describe('verdict')`, con la tabla de rúbrica de los tests `puerta verde` existentes (k1, n = 2, filas en prosa J1 y J2, y la combinada «S1, S2, R1»). `R = join(OUT, 'readings.txt')`; `texts(label, s)` escribe `join(OUT, \`${label}.texts.txt\`)`. Asserts (`line = verdict(TABLE, OUT, [], fs).lines[0]`):
  - `sin readings.txt` → `toBe(\`k1 · 2/2 · umbral 2/2 · puerta verde · sin leer: J1; J2 · en ${texts('k1')} · cítalas en ${R}: <etiqueta> · <fila> · «<frase>»\`)`.
  - `readings.txt vacío` → la misma línea.
  - `leídas con cita` → J1 y J2 citadas en k1-1 y k1-2 con frases de 3+ palabras presentes en sus `texts.txt` → `toBe(\`k1 · 2/2 · umbral 2/2 · puerta verde · leídas con cita en ${R}\`)`.
  - `fila parcial` → J1 citada solo en k1-1, J2 en ninguno → contiene `sin leer: J1 en k1-2; J2 · en `; J1 sin cita en k1-1 y k1-2… con tres sujetos `J1 en k1-1+k1-3`.
  - `cita en fichero de s.keep` → frase solo en `join(OUT, 'k1-1', 'spec-new.md')` cuenta; `fs.mkdir(join(OUT, 'k1-1', 'sub'))` no rompe; frase solo en `texts.txt` también cuenta.
  - `cita corta` → `«»` y `«los 42»` → la fila sigue en `sin leer` y la línea contiene `readings.txt no casa en k1-1 J1`.
  - `notas` → `k1-1 · X9 · «tres palabras aquí»` → `readings.txt no casa en k1-1 X9`; `k1-1 · J1 · sin comillas` → `readings.txt no casa en k1-1` (la forma no casa y no se lee la fila); `k1-1 · j1 · «…»` → nota con `j1`; línea `otro texto` y línea de `k1-10` → sin nota; una línea válida y otra mala de k1-1 J1 → sin nota.
  - `colapsa espacios` → salida `la cifra\nsale de` y cita `«la  cifra sale de»`, con `readings.txt` en CRLF y BOM → leída.
  - `cita con · y » dentro` → `k1-1 · J1 · «a · b » c d»` con `a · b » c d` en la salida → leída.
  - `fila combinada` → `k1-1 · S2 · «…»` y `k1-2 · S1 · «…»` → la fila sale de la lista; con solo k1-1 → `S1, S2, R1 en k1-2`.
  - `umbral 1/2` → escenario k2 (n = 2, umbral 1/2), k2-2 falla la puerta, cita solo de k2-1 → `leídas con cita`, y una línea mala de k2-2 no deja nota.
  - `sin filas en prosa` → sigue `verde` (el test existente de k2 en la línea 242 ya lo fija).
  - `caso 0387` → co2p-1 pasa, `co2p-1/spec-new.md` con `Total previsto: 42 palabras.`, cita `«sdd spec words da 42»` → `sin leer: CO2P en co2p-1` y nota `readings.txt no casa en co2p-1 CO2P`.
  - `la cola no da rojo` → con `sin leer`, `red` y `noEvidence` son `false`.
  - Los `toBe` existentes de las líneas 163, 219, 227, 242, 267 y 412 ganan `; ` entre filas y la cola `· cítalas en …`.
- [ ] **Step 2: Correr y verlos fallar** — la Verificación → `failed` en los nuevos.
- [ ] **Step 3: Implementación** en `tests/headless/battery.mjs`:
  - `readReadings(outDir, fs)` → `string[]` de líneas: `''` si no existe; quita BOM, parte por `/\r?\n/`, `trim`, descarta vacías.
  - `subjectOutput(outDir, label, fs)` → `string`: `texts.txt` más cada entrada de `fs.list(join(outDir, label))` cuyo `read` no lance, unidos por `\n`, colapsados.
  - `quoteState(prose, id, passing, { outDir, fs })` → `{ missing: Map<rowId, label[]>, notes: string[] }`: por línea que empieza por `${label} · ` de un `label` de `passing`, casa `/^(\S+) · (\S+) · «(.*)»$/` (la cita, entre el primer « tras el segundo ` · ` y el último »); la fila es la de `prose` cuyo `id.split(/,\s+/)` incluye el id exacto; válida si la cita colapsada tiene ≥ 3 palabras y está en `subjectOutput`. Nota por línea no válida si su (label, fila) no tiene otra válida.
  - `statedVerdict(state, prose, id, outDir, { passing, fs })`: con `state !== 'verde'` o sin filas en prosa que cubran `id`, `{ text: state, notes: [] }`; si no, los literales de «Restricciones globales».
  - `judge`: `passing` = etiquetas que hoy cuentan en `passed`; suma `notes` a las de `verdictNotes`.
  - Cabecera, línea 4: la forma de `verdict` con `leídas con cita`; línea 17: que las filas en prosa se citan en `<salida>/readings.txt`.
- [ ] **Step 4: operations.md** — en «Baterías por skill», `y esas filas las sigue leyendo el hilo (feature 0273)` pasa a decir que el hilo deja por sujeto que pasa y fila una línea `<etiqueta> · <fila> · «<cita>»` en `<salida>/readings.txt`, y la fila sale de `sin leer` solo si la cita, de 3 palabras o más, está literal (espacios colapsados) en `<etiqueta>.texts.txt` o en un fichero de `<etiqueta>/` (feature 0392). Tope en `word-budget.test.ts`: 20978.
- [ ] **Step 5: Verificación** — el comando de arriba → verde.
- [ ] **Step 6: Commit de la task** — `feat(headless): verdict da por leída una fila en prosa solo con la cita del sujeto`.

---

## Estimación y esfuerzo

- Tipo: infra/tooling
- Esfuerzo spec + plan: 1,2h
- Estimación de implementación: 1h
- Estimación de revisión: 0,3h
- Estimación de cierre: 0,4h
- Base de la estimación: 1 task, un fichero y su test con `memoryFs`; la 0273, que añadió `puerta verde`, fue de tamaño parecido.
- Confianza: media

---

## 3. Validación final

- [ ] Gate de cierre, una vez y en el hilo principal: `moon run kit:test-headless cli:typecheck cli:test --affected --base develop`
- [ ] Criterios de éxito de la spec (Intent)
- [ ] Spec satisfecha (§4)
- [ ] Cierre según `sdd-archive`

---

## 4. Self-review (cobertura spec → tasks)

- Decisión 2 (dónde se busca, subcarpeta) → Task 1, `cita en fichero de s.keep`. ✓
- Decisión 3 (colapso, CRLF/BOM en el lado del fichero) → Task 1, `colapsa espacios`. ✓
- Decisión 4 (≥ 3 palabras) → Task 1, `cita corta`. ✓
- Decisión 5 (solo los que pasan, umbral parcial) → Task 1, `umbral 1/2`. ✓
- Decisión 6 (cualquier id, mayúsculas, una línea basta) → Task 1, `fila combinada` y `notas`. ✓
- Decisión 7 (forma de la línea) → Task 1, `notas` y `cita con · y » dentro`. ✓
- Decisión 8 (notas) → Task 1, `notas`, `cita corta`, `caso 0387`. ✓
- Decisión 9 (literales, `; `, `+`, `leídas con cita`, `verde` sin prosa, salida 0) → Task 1, `sin readings.txt`, `fila parcial`, `leídas con cita`, `la cola no da rojo` y los `toBe` existentes. ✓
- Decisión 11 (tope 20978) → Task 1, `word-budget.test.ts`. ✓
- Decisión 12 (caso 0387) → Task 1, `caso 0387`. ✓
- Review Focus → Task 1, sus tres tests. ✓
