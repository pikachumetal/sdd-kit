---
id: 20261217-114958-feature-0396-spec-plan-size-warning
feature: 0396
title: Plan de implementación — Aviso de tamaño de la spec y el plan en la CLI
spec: ./spec.md
status: draft
created: 2026-12-17
---

# Plan de implementación — Aviso de tamaño de la spec y el plan en la CLI

## Decisiones que he tomado yo — valida estas

1. Ejecución **Native**: tres tasks, la 2 y la 3 dependen de la interfaz de `size.ts` (Task 1), el plan cabe en un contexto, y un error lo caza el test de su task; un verbo de CLI con el diseño en el plan no pide revisión por task.
2. Modelo por task: la sesión (Native). Gama media (Sonnet, effort medium) bastaría —el plan lleva el diseño—, pero la sesión sigue en Opus por elección del dev-lead en el gate; la revisión final de rama va en sus ejes (Spec/Arquitectura opus+high, Código sonnet+high), no se quita en Native.
3. Conteo: reusa `countWords` de `cli/src/anchors/words.ts` y la partición `## ` de `measure.mjs` de la 0383, con el añadido de ignorar `## ` dentro de fences (``` y `~~~`). Umbrales como constantes; el display del decimal es el literal `"4875,5"` (no `Intl`).
4. Riesgo alto: ninguno. Review Focus: 4 entradas que la spec no fija del todo (fences y bordes), con su comportamiento esperado; ver la sección.

**Goal**: añadir `sdd spec size` y `sdd plan size`, que avisan cuando una spec o un plan pasan de su umbral medido y nombran sus tres secciones más largas, y hacer que `sdd-spec-approval` y `sdd-plan-writing` los llamen.

**Architecture**: un módulo puro `cli/src/spec/size.ts` (partición de secciones, conteo, decisiones del ✋, top-3) que consumen dos verbos finos, `sdd spec size` (sustantivo `spec`, ya existe) y `sdd plan size` (sustantivo `plan`, nuevo). Salida estilo `sizeWarnings` de `capabilities/check.ts`, código 0 siempre. Las dos skills sustituyen una frase por la llamada.

**Tech Stack**: TypeScript (Node 22.18.0), Vitest, moon; sin dependencias nuevas (la CLI no tiene `dependencies`).

**Spec**: `./spec.md`

**Ejecución**: native, porque tres tasks encadenadas por la interfaz de `size.ts`, el plan cabe en un contexto y un error lo caza el test de su task. La sesión que ejecuta va bien en gama media (Sonnet, effort medium); el modelo más capaz se reserva para los ejes Spec y Arquitectura de la revisión final.

**Eje Arquitectura**: sí — añade el módulo `cli/src/spec/size.ts` y el sustantivo `plan` en `VERBS` (contrato de la CLI), juzgado contra `architecture.md`.

## Restricciones globales

### De código

- Node 22.18.0 o posterior; sin añadir `dependencies` a `cli/package.json`.
- Mensajes en castellano con tildes; opciones y claves en inglés (Art. III).
- Art. X: sin comentarios que repitan el código ni que citen documentos (constitution, spec, task, capacidad); clean code, nombres en inglés, funciones ≤ 20 líneas y ≤ 3 parámetros, early returns, sin duplicación, sin alias de PowerShell.
- Números sin separador de miles; el umbral decimal se muestra como el literal `"4875,5"`.
- Umbrales constantes en `size.ts`: spec 4875,5 (fichero entero), plan 3210 (sin la cabecera anterior al primer `##`), decisión del ✋ 65; se comparan con `>` (igual al umbral no avisa).

### De proceso

- Política de modelos: modelo y effort explícitos al despachar; gama media como suelo desde prosa; `fable` y `opus xhigh` prohibidos sin justificación escrita. En Native la sesión es el implementador.
- Ejecución por defecto del proyecto: `auto` (lo recomienda este plan: native).
- Commits: tipo/scope en inglés, cuerpo en castellano; un commit de apertura, uno por task y uno de cierre (Art. VI). Atribución `Co-Authored-By: Claude Opus 4.8`.

## Review Focus

- Un `## comentario` dentro de un fence (``` o `~~~`) → no abre sección ni cuenta como `##` · Task 1, `no_abre_seccion_dentro_de_fence`
- Un fence sin cerrar → deja el resto como código, no abre más secciones · Task 1, `fence_sin_cerrar_no_abre_secciones`
- Un valor exactamente igual al umbral (`= 3210`, `= 4875,5`) → no avisa (`>`), escribe la línea `Tamaño:` · Task 2, `igual_al_umbral_no_avisa`
- Una `1. ` fuera de `## ✋…` (otra lista numerada) → no cuenta como decisión · Task 1, `lista_numerada_fuera_del_pulgar_no_cuenta`

---

## Phase -1 — Pre-Implementation Gates

- [x] **Simplicity gate**: dos verbos finos sobre un módulo puro; umbrales constantes, sin cálculo en vivo.
- [x] **YAGNI gate**: sin `--project-root` (no sitúa proyecto), sin `--kind`, sin recorte automático.
- [x] **Brownfield gate**: reusa `countWords` y el patrón de verbos de `spec/verbs.ts`; sin refactor fuera de scope.
- [x] **Constitution check**: Art. IV (CLI, capacidad `cli`), Art. IX (sustitución upstream con marca `kit:`), Art. X (calidad), Art. I (humo por motivo declarado, decisión 7 de la spec).

---

## 1. Decisiones técnicas

### 1.1 Estructura de ficheros

**Crear**:

- `cli/src/spec/size.ts` — funciones puras: partir un markdown en secciones `## ` ignorando fences, contar palabras (`countWords`), extraer las decisiones del ✋, calcular el aviso de tamaño y el de decisiones, elegir las tres secciones más largas.
- `cli/src/plan/verbs.ts` — `planSizeVerb` (sustantivo `plan`), que llama a `size.ts`.
- `cli/test/kit/spec-size.test.ts` — tests de `sdd spec size` y de las funciones de `size.ts`.
- `cli/test/kit/plan-size.test.ts` — tests de `sdd plan size`.

**Modificar**:

- `cli/src/spec/verbs.ts` — añadir `specSizeVerb`.
- `cli/src/cli/verbs.ts` — importar y registrar `specSizeVerb` y `planSizeVerb` en `VERBS`.
- `.docs/sdd/capabilities/cli.md` — lo reescribe `sdd capability merge` con el delta de la spec al cerrar (no se edita a mano aquí).
- `skills/sdd-spec-approval/SKILL.md` — la tirada de órdenes de la pasada de coherencia gana `sdd spec size`.
- `skills/sdd-plan-writing/SKILL.md` — la frase «Proportion» se sustituye por la llamada a `sdd plan size`, con marca `<!-- kit: 0396 · sustituye: «…» -->`.

**NO se tocan**:

- `cli/src/anchors/words.ts` — se reusa `countWords`, no se cambia.
- `skills/sdd-spec-writing/SKILL.md` — la spec no toca la escritura de la spec.

### 1.6 Dependencias

- La 0383 (research y `measure.mjs`), de donde salen los umbrales y la lógica de partición.

### 1.7 Riesgos

| Riesgo | Probabilidad | Impacto | Mitigación |
| --- | --- | --- | --- |
| La partición `## ` rompe con fences del plan | media | medio | Task 1 ignora `## ` dentro de ``` y `~~~`, con test |
| El saldo combinado de las dos skills crece | baja | bajo | Task 3: `sdd-plan-writing` con `saldo ≤ 0`; `sdd-spec-approval` dentro de su tope; `word-budget.test.ts` |

### 1.8 Rollout

Directo: el plugin se reconstruye con `moon run kit:build`.

### 1.9 Excepciones a la constitution

Ninguna. El humo del Art. I para las dos skills se declara por «motivo de no medirlo» (spec, ✋ 7), que es la vía del propio Art. I, no una excepción.

---

## 2. Tasks

### Task 1 — `sdd spec size` y el módulo `size.ts`

**Tras**: —
**Modelo**: la sesión (Native, Opus por elección del dev-lead; gama media bastaría).
**Tests RED**: hilo principal · `cli/test/kit/spec-size.test.ts`, escritos antes del código y en el commit de la task. Un test por escenario del delta `#### ADDED — sdd spec size …`:
- `avisa_y_nombra_las_tres_secciones_mas_largas`: con una spec de cabecera 300 + `## Intent` (200) + `## Delta de comportamiento` (2600) + `## ✋ Decisiones que he tomado yo — valida estas` (1800, decisiones `1.` de 80 y `2.` de 40) + `## Dónde se prueba` (100) = 5000, la salida es `Aviso: la spec tiene 5000 palabras; pasa del umbral medido de 4875,5: sus secciones más largas son «Delta de comportamiento» (2600), «✋ Decisiones que he tomado yo — valida estas» (1800) y «Intent» (200); recorta dentro de ellas`, `Aviso: la 1.ª decisión del ✋ tiene 80 palabras; pasa de 65: una línea por decisión`, y código 0.
- `bajo_umbral_pero_decision_larga`: con el fichero en 4800, escribe `Tamaño: la spec tiene 4800 palabras, no pasa de 4875,5` y aun así avisa de la 1.ª decisión; código 0.
- `decision_en_continuaciones_cuenta_una`: una decisión `3.` en una línea más dos de continuación sangradas, 70 palabras, avisa como una.
- `lista_numerada_fuera_del_pulgar_no_cuenta`: una `1. …` dentro de `## Dónde se prueba` no es decisión y no avisa.
- `ranking_solo_entre_secciones_y_empate_por_orden`: con una sola `##`, nombra solo esa; empate por orden de aparición.
- `sin_seccion_del_pulgar_no_escribe_decisiones`: sin `## ✋…`, ninguna línea de decisiones.
- `spec_sin_secciones_no_nombra_ninguna`: todo cabecera; si pasa de 4875,5, el `Aviso:` no nombra secciones.
- `no_abre_seccion_dentro_de_fence` y `fence_sin_cerrar_no_abre_secciones`: un `## x` dentro de ``` / `~~~` no abre sección; un fence sin cerrar deja el resto como código.
- `artefacto_inexistente_y_uso_mal_formado`: sin fichero, `no existe el artefacto: <ruta>` y código 1; sin `--artifact` u opción desconocida, código 2 y el uso.

**Superficies**: tooling (CLI).
**Verificación**: `pnpm --dir cli exec vitest run test/kit/spec-size.test.ts` → `Tests  … passed`. Y `node cli/bin/sdd.js --help` lista `spec retired|words|measured|size`.
**Interfaces**:
- Consume: `countWords` de `cli/src/anchors/words.ts`; el patrón de `Verb` y `existingArtifact` de `cli/src/spec/verbs.ts`.
- Produce: `size.ts` con, al menos, `splitSections(markdown): {name, words}[]` (ignora fences), `decisionItems(markdown): number[]`, `sizeReport(markdown, {whole, max, maxLabel}): string[]` y `decisionReport(markdown): string[]`; y `specSizeVerb` (noun `spec`, verb `size`, opción `--artifact`).

**Ficheros**: crear `cli/src/spec/size.ts`, `cli/test/kit/spec-size.test.ts`; modificar `cli/src/spec/verbs.ts`, `cli/src/cli/verbs.ts`.

- [ ] **Step 1: RED** — escribe los tests de arriba con los valores exactos del delta; corre y comprueba que fallan.
- [ ] **Step 2: Implementación** — `size.ts` (funciones puras; partición `## ` que ignora líneas dentro de fences ``` y `~~~`, un fence sin cerrar deja el resto como código; `decisionItems` cuenta las `N. ` con continuaciones sangradas solo dentro de `## ✋ Decisiones que he tomado yo — valida estas`, incluyendo el token `N.`; el display del umbral decimal es el literal `"4875,5"`) y `specSizeVerb`; registrar en `VERBS`.
- [ ] **Step 3: Build** — `moon run kit:build`. Esperado: verde.
- [ ] **Step 4: Verificación** — los comandos de «Verificación». Esperado: verde.
- [ ] **Step 5: Commit** — `feat(cli): sdd spec size avisa del tamaño de una spec`.

### Task 2 — `sdd plan size` y el sustantivo `plan`

**Tras**: Task 1
**Modelo**: la sesión (Native).
**Tests RED**: hilo principal · `cli/test/kit/plan-size.test.ts`. Un test por escenario del delta `#### ADDED — sdd plan size …`:
- `avisa_sin_contar_la_cabecera_ni_fences`: plan con `## 2. Tasks` (3000), `## 4. Self-review` (300), `## 1. Decisiones técnicas` (200), cabecera de 400 y un `## comentario` dentro de un fence en «2. Tasks»; la salida es `Aviso: el plan tiene 3500 palabras sin la cabecera; pasa del umbral medido de 3210: sus secciones más largas son «2. Tasks» (3000), «4. Self-review» (300) y «1. Decisiones técnicas» (200); recorta dentro de ellas`, código 0; 3500, no 3900, y el `## comentario` no abre sección.
- `igual_al_umbral_no_avisa`: con las `##` en 3200, `Tamaño: el plan tiene 3200 palabras sin la cabecera, no pasa de 3210`; con exactamente 3210, esa misma línea y no avisa; código 0.
- `plan_sin_secciones_cuenta_cero`: sin ninguna `##`, 0 palabras sin cabecera.
- `plan_size_no_mira_decisiones`: no comprueba decisiones del ✋.
- `artefacto_inexistente_y_uso_mal_formado`: como en Task 1.

**Superficies**: tooling (CLI).
**Verificación**: `pnpm --dir cli exec vitest run test/kit/plan-size.test.ts` → `Tests  … passed`. Y `node cli/bin/sdd.js --help` lista `plan size`.
**Interfaces**:
- Consume: `splitSections`, `sizeReport` de `size.ts` (Task 1); el patrón de `Verb`.
- Produce: `planSizeVerb` (noun `plan`, verb `size`, opción `--artifact`), registrado en `VERBS`.

**Ficheros**: crear `cli/src/plan/verbs.ts`, `cli/test/kit/plan-size.test.ts`; modificar `cli/src/cli/verbs.ts`.

- [ ] **Step 1: RED** — los tests de arriba; corre y comprueba que fallan.
- [ ] **Step 2: Implementación** — `planSizeVerb` que llama a `sizeReport` con el total sin la cabecera (lo anterior al primer `##`) y el umbral 3210 (`"3210"`), sin comprobar decisiones; registrar el sustantivo `plan` en `VERBS`.
- [ ] **Step 3: Build** — `moon run kit:build`. Esperado: verde.
- [ ] **Step 4: Verificación** — los comandos de «Verificación». Esperado: verde.
- [ ] **Step 5: Commit** — `feat(cli): sdd plan size avisa del tamaño de un plan`.

### Task 3 — Las dos skills llaman a los verbos

**Tras**: Task 2
**Modelo**: la sesión (Native); antes de editar las skills, invoca `sdd-agent-writing`.
**Tests RED**: hilo principal · la verificación es `word-budget.test.ts` y `kit:copies`/`kit:own` (no un test nuevo): esta task cambia texto de skills, cuyo humo se declara por motivo (spec ✋ 7).

**Superficies**: tooling (skills), docs.
**Verificación**:
- `pnpm --dir cli exec vitest run test/kit/word-budget.test.ts` → `Tests  … passed` (las dos skills bajo su tope: `sdd-plan-writing` ≤ 2220 con `saldo ≤ 0`, `sdd-spec-approval` ≤ 1250).
- `moon run kit:copies kit:own` → verde (la sustitución upstream con marca `kit: 0396` pasa `kit:copies`; sin castellano ni reglas repetidas en `kit:own`).
- `node cli/bin/sdd.js spec words --artifact <esta spec.md>` → `saldo ≤ 0` en la fila de `sdd-plan-writing`.
**Interfaces**:
- Consume: `sdd spec size` (Task 1) y `sdd plan size` (Task 2).
- Produce: nada que otra task use.

**Ficheros**: modificar `skills/sdd-spec-approval/SKILL.md`, `skills/sdd-plan-writing/SKILL.md`.

- [ ] **Step 1: Implementación** — invoca `sdd-agent-writing`. En `sdd-plan-writing`, sustituye la frase «Compare the plan's length to the spec's. A plan several times longer than the spec it implements is a transcript of the program, not a plan.» por una llamada a `node "${CLAUDE_PLUGIN_ROOT}/cli/bin/sdd.js" plan size --artifact <plan.md>` y actuar sobre sus avisos, con la marca `<!-- kit: 0396 · sustituye: «Compare the plan's length…not a plan.» -->`. En `sdd-spec-approval`, añade `… spec size --artifact <spec.md>` a la tirada de órdenes de la pasada de coherencia, recortando lo justo para que la skill no crezca de más (`saldo ≤ 0` combinado con la rebaja de `sdd-plan-writing`).
- [ ] **Step 2: Build** — `moon run kit:build`. Esperado: verde; `dist/skills/` refleja los cambios.
- [ ] **Step 3: Verificación** — los comandos de «Verificación». Esperado: verde.
- [ ] **Step 4: Commit** — `feat(skills): spec-approval y plan-writing llaman al aviso de tamaño`.

---

## Estimación y esfuerzo

- Tipo: infra/tooling
- Esfuerzo spec + plan: 1h
- Estimación de implementación: 1,5h
- Estimación de revisión: 0,5h
- Estimación de cierre: 0,3h
- Base de la estimación: 3 tasks, lógica pura más dos verbos finos, reusa `measure.mjs` y `countWords`; sin dependencias nuevas. Referencia: features full de tooling de la muestra 0383 (~1,5h impl).
- Confianza: alta

---

## 3. Validación final

- [ ] Gate de cierre, una vez y en el hilo principal: `moon run kit:test-headless cli:typecheck cli:test --affected --base develop` (tope 5 min por pasada).
- [ ] Verificación de los criterios de éxito de la spec (§2): la orden avisa en las 4 de 10 specs y 4 de 7 planes de la muestra 0383 (validación en campo, no test commiteado).
- [ ] Spec satisfecha: cada requisito tiene su task (ver Self-review).
- [ ] Cierre de rama según el flujo del proyecto (`sdd-archive`).

---

## 4. Self-review (cobertura spec → tasks)

- MODIFIED `--help` lista `spec … size` y `plan size` → Task 1 y 2, `node sdd.js --help` en «Verificación». ✓
- ADDED `spec size` THEN (aviso de tamaño + 3 secciones) → Task 1, `avisa_y_nombra_las_tres_secciones_mas_largas`. ✓
- ADDED `spec size` AND (decisión > 65, ordinal) → Task 1, mismo test. ✓
- ADDED `spec size` AND (código 0) → Task 1, todos los tests comprueban el código. ✓
- ADDED `spec size` AND (bajo umbral, `Tamaño:`, aun así decisión) → Task 1, `bajo_umbral_pero_decision_larga`. ✓
- ADDED `spec size` AND (decisión en continuaciones; lista fuera del ✋) → Task 1, `decision_en_continuaciones_cuenta_una`, `lista_numerada_fuera_del_pulgar_no_cuenta`. ✓
- ADDED `spec size` AND (una/dos secciones, empate) → Task 1, `ranking_solo_entre_secciones_y_empate_por_orden`. ✓
- ADDED `spec size` AND (sin ✋, no escribe decisiones) → Task 1, `sin_seccion_del_pulgar_no_escribe_decisiones`. ✓
- ADDED `spec size` AND (spec sin `##`) → Task 1, `spec_sin_secciones_no_nombra_ninguna`. ✓
- ADDED `spec size` AND (conteo `countWords`) → Task 1, los valores de los tests lo fijan. ✓
- ADDED `spec size` AND (artefacto inexistente, uso mal formado) → Task 1, `artefacto_inexistente_y_uso_mal_formado`. ✓
- ADDED `plan size` THEN (aviso sin cabecera + 3 secciones) → Task 2, `avisa_sin_contar_la_cabecera_ni_fences`. ✓
- ADDED `plan size` AND (cabecera no cuenta; fence no abre sección) → Task 2, mismo test. ✓
- ADDED `plan size` AND (= 3210 no avisa; `Tamaño:`) → Task 2, `igual_al_umbral_no_avisa`. ✓
- ADDED `plan size` AND (sin `##` cuenta 0) → Task 2, `plan_sin_secciones_cuenta_cero`. ✓
- ADDED `plan size` AND (no mira decisiones) → Task 2, `plan_size_no_mira_decisiones`. ✓
- ADDED `plan size` AND (artefacto inexistente, uso mal formado) → Task 2, `artefacto_inexistente_y_uso_mal_formado`. ✓
- Reglas de la capacidad `cli` (Avisos, Dónde viven los datos, Límites, Regla ante conflicto) → las fusiona `sdd capability merge` al cerrar; probado en copia en la coherencia de la spec. ✓
- «Topes de palabras»: `sdd-plan-writing` `saldo ≤ 0`, `sdd-spec-approval` ≤ tope → Task 3, `word-budget.test.ts` y `sdd spec words`. ✓
- «Lo que se retira» (frase «Proportion», sustitución upstream) → Task 3, `kit:copies`. ✓
- Review Focus (fences, fence sin cerrar, = umbral, lista fuera del ✋) → Task 1 y 2, tests nombrados. ✓
- `sdd-spec-writing` sin cambios → N/A (confirmado en spec). ✓
