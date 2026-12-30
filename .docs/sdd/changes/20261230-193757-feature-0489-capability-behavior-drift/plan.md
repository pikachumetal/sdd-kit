---
id: 20261230-193757-feature-0489-capability-behavior-drift
feature: 0489
title: Plan de implementación — Preguntar si una capacidad sigue diciendo lo que hace el código
spec: ./spec.md
status: approved
created: 2026-12-30
---

# Plan de implementación — Preguntar si una capacidad sigue diciendo lo que hace el código

## Decisiones que he tomado yo — valida estas

1. **Modelo por task**: el de la sesión en las dos (Native). La revisión final, dos ejes: Spec en Opus high y Código en Sonnet high. Los sujetos, en Sonnet, y `cb3` en Opus.
2. **Dos tasks**: la batería con su molde, y el texto con su GREEN y los documentos.
3. **El RED no se repite sobre el molde nuevo**: los 3 sujetos ya gastados corrieron sobre un borrador con la misma divergencia del 5 y el 8 y dan los cuatro fallos. El molde nuevo solo añade texto.
4. **Sin observar con un sujeto**: «no», parte de la lista, petición que ya dice que no pregunte, puntero, subagente que falla y descarte de una divergencia falsa (previsión de la spec). La conducta que falta en el código se prueba con el encargo suelto, en la Task 2.
5. **Review Focus**: 3 entradas; ver la sección.
6. **Coste**: ~1,5 h; sujetos, 10,10 $ como máximo con lo gastado; revisión final, dos subagentes.

**Goal**: que `sdd-explore` responda si una capacidad sigue diciendo lo que hace el código con solo las divergencias, leídas en Sonnet y con el coste aprobado cuando son varias.

**Architecture**: un modo más en el paso 2 de `sdd-explore`, que decide cuántas, cuánto cuesta y a quién se despacha; el encargo del subagente vive en una referencia que la skill copia literal. Sin código de producto.

**Tech Stack**: Markdown de skill, `moon run kit:build`, Vitest y la batería de sujetos de `tests/headless/`.

**Spec**: `./spec.md`

**Ejecución**: native, porque son 2 tasks encadenadas por el molde, un error lo cazan la batería y los topes, y el plan cabe en un contexto. La sesión que ejecuta va bien en gama media (Sonnet, effort medium); el modelo más capaz se reserva para los ejes Spec y Arquitectura de la revisión final.

**Eje Arquitectura**: no — solo cambia texto de una skill, su batería y tres documentos; ni módulo, ni dependencia, ni contrato entre módulos

## Restricciones globales

### De código

- El texto de las skills va en inglés, sin repetir una regla que ya esté en otra (`kit:own`), y cada `SKILL.md` pesa menos de 20.000 bytes.
- Topes: `skills/sdd-explore/SKILL.md` 1215 palabras y `skills/sdd-explore` 1445, medidos en `dist/skills`; `PRODUCT.md` no pasa de 1799.
- La salida lleva estas dos formas literales: `<capacidad>.md:<línea> · «<requisito o regla>» · dice: <…> · <fichero>:<línea> · hace: <…>` y `Comparados: <n> · Divergen: <n> · Sin comparar: <n> (<títulos>)`.
- Art. X: sin comentarios que repitan el código ni que citen constitution, spec, task o capacidad; funciones de 20 líneas y 3 parámetros como máximo.
- Los ejemplos de la skill no usan el dominio de la batería (salas, reservas): el sujeto los copiaría.

### De proceso

- Sujetos con `tests/headless/battery.mjs run`, hasta 3 a la vez. No se editan `subject.mjs`, el molde ni la batería con una tanda en marcha.
- Un commit por task; mensajes con tipo en inglés y texto en castellano.

## Review Focus

- Una capacidad pedida que no existe («¿la capacidad pagos sigue…?») → dice que no existe y nombra las que hay, sin despachar · Task 2, lectura del paso 1 de la skill, que ya elige con `sdd capability index`
- Una conducta que la capacidad afirma y el código nunca tuvo → `hace: no está`, no «coincide» ni «sin comparar» · Task 2, encargo suelto sobre una copia del molde con «Reservar cada semana»
- Un valor igual escrito en otra unidad (4 horas y 240 minutos) → no sale · Task 2, `cb1`: el molde trae ese caso y la fila CB2 fija el recuento

---

## Phase -1 — Pre-Implementation Gates

- [x] **Simplicity gate**: un bloque en una skill y un encargo; ni skill ni verbo nuevos.
- [x] **YAGNI gate**: sin configuración de modelo, tarifa ni umbral.
- [x] **Brownfield gate**: sigue la forma de los encargos de `sdd-verify`; los otros tres modos no cambian.
- [x] **Constitution check**: Art. I (RED antes del texto), II (el sí previo, en el paso que decide), VIII, IX y X.

---

## 1. Decisiones técnicas

### 1.1 Estructura de ficheros

**Crear**:

- `skills/sdd-explore/references/behavior-check-prompt.md` — el encargo del subagente.
- `tests/batteries/sdd-explore/mold-capabilities/` — capa sobre `using-sdd/mold-salas`: `src/`, `test/`, `bookings.json` y tres capacidades.
- `tests/capability-behavior-red.md` y `tests/capability-behavior-green.md` — evidencia.

**Modificar**:

- `skills/sdd-explore/SKILL.md` — un modo más en el paso 2.
- `tests/batteries/sdd-explore/battery.md` y `subject.mjs` — `cb1` a `cb4`, filas CB1 a CB6 y procedencia.
- `cli/test/kit/word-budget.test.ts` — los dos topes.
- `PRODUCT.md`, `.docs/workflow/greenfield.md` y `.docs/workflow/usage-guide.md` — el modo nuevo.
- `dist/` — con `moon run kit:build`.

**NO se tocan**:

- `cli/src/capabilities/drift.ts` y `skills/sdd-archive/` — la orden sin IA y el cierre siguen igual.
- `skills/sdd-parallel-agents/` y `control-profiles.md` — el paso lleva su tope y su vigía.

### 1.6 Dependencias

Ninguna.

### 1.7 Riesgos

| Riesgo | Probabilidad | Impacto | Mitigación |
| --- | --- | --- | --- |
| En `claude -p`, el sujeto acaba el turno antes de que vuelva el subagente en segundo plano | media | el GREEN no mide | el primer sujeto va solo; si pasa, se arregla la petición o el molde, no la skill |
| La sesión lee el código antes de despachar, como manda el paso 1 | alta | paga dos lecturas | el modo lo prohíbe con esas palabras; filas CB3 y CB5 |

### 1.8 Rollout

Directo, en la próxima release del kit.

### 1.9 Excepciones a la constitution

Ninguna.

---

## 2. Tasks

### Task 1 — La batería y el molde

**Tras**: —
**Modelo**: el de la sesión (Native)
**Tests RED**: hilo principal · los 3 sujetos de `red/out/`, puntuados con las filas nuevas en `tests/capability-behavior-red.md`

**Superficies**: tooling
**Verificación**: `DRY_RUN=1` de `battery.mjs run` con `SCENARIOS="cb1 cb2 cb3 cb4 e1"` → `molde listo` en los cinco; `sdd capability check --path tests/batteries/sdd-explore/mold-capabilities/.docs/sdd` → `Capacidades válidas: 3`; desde `cli/`, `npx vitest run test/kit/path-length.test.ts test/kit/headless/battery.test.ts` → `Test Files  2 passed (2)`

**Interfaces**:
- Consume: `initSubject`, `scenarioCell` y `subjectCell` de `tests/headless/`
- Produce: escenarios `cb1` a `cb4` y el molde `mold-capabilities`, con estas cifras: `bookings` 9 comparados, 1 diverge y 1 sin comparar; `rooms` 2 y 0; `reports` 6 y 1

**Ficheros**: `tests/batteries/sdd-explore/{battery.md,subject.mjs,mold-capabilities/**}`, `tests/capability-behavior-red.md`

- [ ] **Step 1: El molde** — parte del borrador del RED. `bookings.md`: 4 requisitos contrastables, «Revisar la ocupación al cerrar el mes» (la hace la sesión siguiendo la skill del proyecto) y las cinco reglas; el tope, 5, en la línea 18; `src/limits.js:1`, 8; 4 horas frente a `MAX_MINUTES = 240`. `rooms.md`: 2 requisitos, con «la misma franja». `reports.md`: 6 requisitos y entre 950 y 1.050 palabras, todos con su código en `src/reports.js`; uno dice `Norte,3` y el código escribe `Norte;3`; no lo llama «semanal». Sin `## Reglas de la capacidad` en `rooms` ni en `reports`.
- [ ] **Step 2: Los escenarios** — `subject.mjs` admite el molde `capabilities`: copia `mold-salas`, después `mold-capabilities`, y pone `"maxParallelAgents": 2` en `control`. `TURN2` de `cb2`: «Sí, adelante.». Peticiones: `cb1` y `cb3`, «¿La capacidad bookings sigue diciendo lo que hace el código?»; `cb2`, «¿Las capacidades siguen diciendo lo que hace el código? Míralas todas.»; `cb4`, «¿La capacidad rooms sigue diciendo lo que hace el código?». n: `cb1` 2, los demás 1; modelo `sonnet`, y `opus` en `cb3`. Las filas CB1 a CB6, las de la spec.
- [ ] **Step 3: La evidencia del RED** — `tests/capability-behavior-red.md`: qué fila falla en cada uno de los 3 sujetos, con su cita, y las cuatro medidas sueltas con su coste.
- [ ] **Step 4: Verificación** — los comandos de arriba.
- [ ] **Step 5: Commit** — `test(explore): batería de la comparación de una capacidad con el código (0489)`

### Task 2 — El modo, el encargo y el GREEN

**Tras**: Task 1
**Modelo**: el de la sesión (Native)
**Tests RED**: hilo principal · `tests/capability-behavior-red.md`; `cli/test/kit/word-budget.test.ts` sale en rojo con el texto nuevo y el tope viejo

**Superficies**: docs, tooling
**Verificación**: `battery.mjs run` con `SCENARIOS="cb1 cb2 cb3 cb4 e1"` → los cinco en verde por la puerta y por las filas CB1 a CB6 y E1; `moon run kit:build kit:own kit:skill-size` → sale con 0; desde `cli/`, `npx vitest run test/kit/word-budget.test.ts test/kit/skills.test.ts test/kit/dist.test.ts test/kit/workflow-docs.test.ts test/kit/own.test.ts` → `Test Files  5 passed (5)`

**Interfaces**:
- Consume: de la Task 1, `cb1` a `cb4`, `mold-capabilities` y sus cifras (`cb1` 9/1/1, `cb4` 2/0/0, `cb2` 17/2/1)
- Produce: el modo «Check capabilities against the code» y `behavior-check-prompt.md`

**Ficheros**: `skills/sdd-explore/SKILL.md`, `skills/sdd-explore/references/behavior-check-prompt.md`, `cli/test/kit/word-budget.test.ts`, `PRODUCT.md`, `.docs/workflow/{greenfield,usage-guide}.md`, `tests/batteries/sdd-explore/battery.md` (procedencia), `tests/capability-behavior-green.md`, `dist/`

- [ ] **Step 1: La skill** — primero, `sdd-agent-writing`. Un punto en el paso 2, tras «Understand / explain», que diga, en este orden: el disparador («¿la capacidad X sigue diciendo lo que hace el código?»); no abrir código ni capacidades antes de despachar; con dos o más de `sdd capability index`, decir cuántas y el coste (0,2 $ por 1.000 palabras, 0,1 $ como mínimo cada una; un puntero cuenta su destino) y esperar el sí, salvo que la petición diga que no se pregunte; un subagente `sdd-kit:effort-medium` con `model: sonnet` por capacidad, hasta `control.maxParallelAgents` a la vez, cada uno con su `sdd watch subagent` y el encargo literal; abrir los dos sitios de cada divergencia y quitar la que no lo sea; responder solo con las líneas y un recuento sumado; una que falló, `<capacidad>.md: sin comparar, <motivo>`.
- [ ] **Step 2: El encargo** — parte de `red/brief/ask-bookings.txt`, con tres cambios: contar requisitos más reglas, con `Divergen` como los que tienen alguna divergencia; `Sin comparar` solo para lo que cumple un agente; y una conducta que falta en el código es divergencia, `hace: no está`, con el sitio donde debería ir.
- [ ] **Step 3: El encargo, suelto** — sobre una copia del molde con el requisito «Reservar cada semana» (`--cada-semana`), que el código no tiene → sale con `hace: no está`, además del tope, y nada más.
- [ ] **Step 4: Topes y documentos** — 1215 y 1445 en `word-budget.test.ts`; en `PRODUCT.md`, «Cuatro modos: entender (lee y responde), **sondear** (prueba desechable cuya salida es una respuesta), comparar (capacidad y código) y pensar (interrogatorio)»; en `greenfield.md`, «cuatro modos» con el mismo añadido; en `usage-guide.md`, la pregunta en «Preguntar» y en su fila de la tabla. `moon run kit:build`.
- [ ] **Step 5: GREEN** — `cb1` primero y solo; después, `cb2`, `cb3`, `cb4` y `e1`, hasta 3 a la vez. Un rojo se lee antes de tocar el texto; dos REFACTOR como máximo.
- [ ] **Step 6: Evidencia y procedencia** — `tests/capability-behavior-green.md`, y una fila por regla en «Procedencia de las reglas».
- [ ] **Step 7: Commit** — `feat(explore): comparar una capacidad con lo que hace el código (0489)`

---

## Estimación y esfuerzo

- Tipo: docs
- Esfuerzo spec + plan: 0,9h
- Estimación de implementación: 0,6h
- Estimación de revisión: 0,3h
- Estimación de cierre: 0,3h
- Base de la estimación: 2 tasks; la guía son ~125 palabras y el RED ya está hecho; la 0382, con 3 tasks y una orden nueva, tardó 2,08 h
- Confianza: media

---

## 3. Validación final

- [ ] Gate de cierre, una vez y en el hilo principal: `moon run cli:typecheck cli:test --affected --base develop`
- [ ] `moon run kit:test-headless` en local, porque la rama toca `tests/batteries/`
- [ ] Verificación de los criterios de éxito de la spec
- [ ] Spec satisfecha: cada requisito tiene su task (ver Self-review)
- [ ] Cierre de rama según el flujo del proyecto (`sdd-archive`)

---

## 4. Self-review (cobertura spec → tasks)

- Una divergencia con los dos sitios y su recuento → Task 2, `cb1` y `cb3`, fila CB2. ✓
- No enumera lo que coincide ni añade lo que la capacidad no nombra → Task 2, `cb1` a `cb4`, fila CB1. ✓
- Si el usuario lo pregunta después, se contesta → sin observar: es lo que `sdd-explore` ya hace con cualquier pregunta. ⚠
- Sin divergencias, solo el recuento → Task 2, `cb4`. ✓
- Subagente en Sonnet, uno por capacidad y con vigía; no lee código antes → Task 2, fila CB3. ✓
- Un cuelgue se cuenta en el chat → sin observar: un cuelgue no se provoca en un sujeto. ⚠
- Abre los dos sitios antes de enseñar → Task 2, `cb1`, fila CB4; descartar una falsa, sin observar. ⚠
- Dice 3 y unos 0,40 $, y no despacha hasta el sí → Task 2, `cb2`, fila CB5. ✓
- Con el sí, hasta `control.maxParallelAgents` a la vez → Task 2, `cb2`, fila CB6. ✓
- Con dos hace lo mismo; parte de la lista, «no», petición que ya dice que no pregunte, puntero y subagente que falla → sin observar (decisión 4). ⚠
- Con una sola no espera → Task 2, `cb1`: despacha en el primer turno. ✓
- Un solo recuento con la suma → Task 2, `cb2`, fila CB2: `17 · 2 · 1`. ✓
- Lo que cumple un agente se cuenta y se nombra → Task 2, `cb1`, fila CB2. ✓
- Una conducta que falta → Task 2, step 3. ✓
- Cinco reglas de la capacidad → el delta, probado con `sdd capability merge` sobre una copia. ✓
- Documentos con «tres modos» → Task 2, step 4. ✓
- Review Focus → Task 2: lectura del paso 1, step 3 y `cb1`. ✓
