---
id: 20261209-182002-feature-0415-measured-rules-listing
feature: 0415
title: Plan de implementación — El repaso de coherencia lista las reglas medidas que la spec toca
spec: ./spec.md
status: draft
created: 2026-12-10
---

# Plan de implementación — El repaso de coherencia lista las reglas medidas que la spec toca

## Decisiones que he tomado yo — valida estas

1. Modelo y effort por task: Task 1 (código TypeScript con tests) y Task 2 (texto de skill, plantilla y catálogo) las hace la sesión en Native; va bien en gama media (Sonnet, effort medium). La revisión final sigue a `sdd-verify`: Spec `sdd-kit:effort-high` + `opus`, Código `sdd-kit:effort-high` + `sonnet`.
2. Ejecución: native — ver la línea `Ejecución`.
3. `fileTokens` de `cli/src/spec/retired.ts` pasa a `export` (hoy es privada): `measured.ts` la reutiliza tal cual, sin copia (decisión 2 de la spec).
4. El emparejamiento por fichero da la vuelta a `isNamed`: el «acierto» es cada ruta tocada de la spec y los tokens son los de la fila de batería (`isNamed(touchedPath, rowTokens, touchedPaths)`): así un basename de batería (`spec-template.md`) casa si es único entre las rutas tocadas.
5. Nombre de skill en `Regla`: palabra completa, sin `[\w-]` a los lados (`sdd-validate` no casa `sdd-validate-x`).
6. El rechazo de `--path` es del parser común (`cli/src/cli/args.ts`): `opción desconocida: «--path»; la raíz del proyecto va en --project-root`, salida 2. El test lo fija con `runSdd`, sin código nuevo.
7. Dependencias: `cli/node_modules` no está instalado; la Project Setup de `sdd-worktrees` va antes del primer `vitest`.
8. Riesgo alto: el saldo de palabras (regla 6 de CLAUDE.md). Si la frase sustituta de `spec-template.md` no compensa la que gana §1 de `sdd-spec-approval`, es un desvío y se para.
9. Coste estimado: ~3 h; sujetos de control 10, 7.47 $ (spec, «Previsión de coste»).
10. Review Focus: 5 entradas que la spec no fija, con su comportamiento esperado; ver la sección.

**Goal**: un verbo `sdd spec measured` que lista las filas de «Procedencia de las reglas» candidatas de una spec, y el repaso de coherencia que lo corre.

**Architecture**: módulo puro `cli/src/spec/measured.ts` que recibe las líneas de la spec y las baterías ya leídas y devuelve líneas y código, como `retiredVerdict`; una función fina lee del disco. Reutiliza `retiredRows`, `sectionTable`, `splitCells`, `isNamed` y `fileTokens` de `retired.ts`. El texto (plantilla, §1 de `sdd-spec-approval`, catálogo) va en la Task 2, porque `docs-claims.test.ts` exige que el verbo exista antes de nombrarlo.

**Tech Stack**: TypeScript ejecutado por Node 22.18+ sin build, Vitest; Markdown de skills y capacidades.

**Spec**: `./spec.md`

**Ejecución**: native, porque son 2 tasks encadenadas solo por el nombre del verbo, un error lo caza el test de su task o la revisión final, y el plan cabe en un contexto (`execution: auto` en `sdd-kit.json`). La sesión que ejecuta va bien en gama media (Sonnet, effort medium); el modelo más capaz se reserva para los ejes Spec y Arquitectura de la revisión final.

**Eje Arquitectura**: no — módulo nuevo dentro de `cli/src/spec/`, junto a `retired.ts` y `words.ts`, sin dependencias ni contrato entre módulos nuevo; el verbo se registra en el `VERBS` existente.

## Restricciones globales

### De código

- `cli/package.json` sin `dependencies`; solo `node:` y lo que ya hay en `cli/src/`.
- Opciones y claves en inglés; mensajes en castellano.
- Literales exactos: `sin reglas medidas candidatas`; `<spec>: falta la sección «## Lo que se retira o cambia de forma»`; `no existe el artefacto: <ruta>`; línea por fila `` <batería> · <escenarios> · «<regla>» ``.
- Un literal de «Qué» de menos de 4 caracteres no empareja; la comparación normaliza espacios (`/\s+/g` → `' '`).
- Art. X de la constitution: sin comentarios que repitan el código ni que citen documentos (constitution, spec, task, capacidad); clean code; umbrales de `~/.claude/rules/code-style.md` como alerta.
- Ninguna skill crece: saldo de palabras conjunto de `sdd-spec-approval` + `sdd-templates` ≤ 0 (regla 6 de CLAUDE.md). Topes: `sdd-spec-approval` 1250, `sdd-templates` 18010.

### De proceso

- Native: la sesión implementa las dos tasks; `sdd task start` / `sdd task done` por task.
- Commits: apertura (spec, review, plan, tasks), uno por task, cierre. Tipo/scope en inglés, título y cuerpo en castellano, `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- Al editar una skill o plantilla, cargar antes `sdd-agent-writing`.
- Sujetos de control: `SCENARIOS="mr2 co9 co7 co8 t1" N=2`, por tandas dentro de `control.maxParallelAgents` (3), Sonnet.

## Review Focus

- Una fila de «Lo que se retira» cuya «Dónde aparece» lleva `fichero:línea` (`spec-template.md:86`) → casa el fichero sin el sufijo de línea · Task 1, `matches a touched file cited with a line suffix`
- Una batería sin sección «Procedencia de las reglas» (o sin `battery.md`) → se salta sin error · Task 1, `skips a battery without the provenance table`
- Una fila listada por dos motivos (batería tocada y fichero) → sale una sola vez · Task 1, `lists a row once when several rules match`
- Un literal de «Qué» con saltos o dobles espacios frente a la `Regla` → casa tras normalizar espacios · Task 1, `matches a «Qué» literal after normalizing spaces`
- Un basename de batería que casa dos rutas tocadas distintas (`SKILL.md`) → no casa por basename, solo por ruta · Task 1, `does not match a bare SKILL.md`

---

## Phase -1 — Pre-Implementation Gates

- [x] **Simplicity gate**: una función pura y un verbo de 15 líneas; reutiliza helpers de `retired.ts`.
- [x] **YAGNI gate**: sin opciones nuevas más allá de `--artifact` y `--project-root`.
- [x] **Brownfield gate**: `retired.ts` solo cambia `function fileTokens` → `export function fileTokens`; nada más de `spec retired` se toca.
- [x] **Constitution check**: Art. X (calidad), Art. I (reglas medidas: fila `co9` en la spec), regla 6 de CLAUDE.md (saldo).

---

## 1. Decisiones técnicas

### 1.1 Estructura de ficheros

**Crear**:

- `cli/src/spec/measured.ts` — candidatas de «Procedencia de las reglas» para una spec.
- `cli/test/spec/measured.test.ts` — sus tests y los del verbo.

**Modificar**:

- `cli/src/spec/retired.ts` — `fileTokens` pasa a `export`.
- `cli/src/spec/verbs.ts` — `specMeasuredVerb`.
- `cli/src/cli/verbs.ts` — `specMeasuredVerb` en el import y en `VERBS`, tras `specWordsVerb`.
- `skills/sdd-templates/templates/spec-template.md` — primera mitad de la frase de la línea 86.
- `skills/sdd-spec-approval/SKILL.md` — §1 «What is retired or changes form», una frase.
- `.docs/sdd/capabilities/cli.md` — delta (`sdd capability merge`) y «Reglas de la capacidad» (edición directa).

**NO se tocan**:

- `cli/test/kit/measured-rules.ts` y su test — siguen comprobando las filas escritas (spec, «No entra»).
- `checkRetired` y el resto de `retired.ts` — el verbo nuevo no cambia `spec retired`.

### 1.2 a 1.5

No aplican.

### 1.6 Dependencias

Ninguna nueva.

### 1.7 Riesgos

| Riesgo | Probabilidad | Impacto | Mitigación |
| --- | --- | --- | --- |
| Saldo de palabras > 0 | media | desvío (regla 6) | medir con `word-budget.test.ts` y `sdd spec words` antes del commit de la Task 2; si no cuadra, parar |
| Los controles de `sdd-propose` bajan por el texto nuevo de §1 | baja | REFACTOR | la frase solo añade el verbo; `co9` no cambia de texto |
| `docs-claims.test.ts` rojo si §1 nombra el verbo antes de registrarlo | baja | rojo | orden de tasks: el verbo en la Task 1 |

### 1.8 Rollout

Directo: entra en la próxima release del kit.

### 1.9 Excepciones a la constitution

Ninguna.

---

## 2. Tasks

Las tasks se ejecutan en orden, sin paralelo; `Tras` dice de cuál depende cada una.

### Task 1 — El verbo `sdd spec measured`

**Tras**: —
**Modelo**: la sesión (Native); gama media basta: Sonnet, effort medium.
**Tests RED**: hilo principal · `cli/test/spec/measured.test.ts`, escritos antes del código.

**Superficies**: tooling
**Verificación**: desde `cli/`, `npx vitest run test/spec/measured.test.ts test/spec/retired.test.ts test/cli.test.ts` → `Tests  <n> passed (<n>)` sin `failed`; `npx tsc --noEmit -p .` (o `moon run cli:typecheck`) sin errores.

**Interfaces**:
- Consume (de `cli/src/spec/retired.ts`): `RETIRED_HEADING = '## Lo que se retira o cambia de forma'`; `retiredRows(specLines: string[]): RetiredRow[] | null` con `RetiredRow { index; literals: string[] (≥4 caracteres); shortLiterals: string[]; tokens: string[] (rutas de «Dónde aparece», sin `:línea`) }`, `[]` si solo está la fila de ejemplo, `null` sin la sección; `sectionTable(lines, isHeading): string[] | null` (filas `|…|` de la sección, cabecera incluida); `splitCells(line): string[]`; `isNamed(hitPath, tokens, hitPaths): boolean` (glob, ruta o sufijo, o basename único entre `hitPaths`); `fileTokens(cell): string[]` (pasa a `export` en esta task).
- Consume (de `cli/src/cli/args.ts`): `requiredOption(args, 'artifact')`, `text(args, 'project-root')`.
- Produce: `specMeasuredVerb: Verb` (`noun: 'spec'`, `verb: 'measured'`), y en `measured.ts`:
  - `interface Battery { skill: string; lines: string[] }` (`skill` = nombre de la carpeta bajo `tests/batteries/`).
  - `measuredCandidates(specLines: string[], batteries: Battery[]): { lines: string[]; code: number } | null` — pura; `null` sin la sección.
  - `listMeasured(specPath: string, projectRoot: string): { lines: string[]; code: number }` — lee la spec y cada `tests/batteries/*/battery.md` de `projectRoot`.

**Ficheros**: crear `cli/src/spec/measured.ts`, `cli/test/spec/measured.test.ts`; modificar `cli/src/spec/retired.ts`, `cli/src/spec/verbs.ts`, `cli/src/cli/verbs.ts`.

- [ ] **Step 0: Project Setup** — `cli/node_modules` no existe: Step 2 de `sdd-worktrees` («Project Setup») antes de cualquier `vitest`. Commit de apertura (spec.md, review.md, plan.md, tasks.md) antes de `sdd task start`.
- [ ] **Step 1: Tests RED** en `cli/test/spec/measured.test.ts`, con fixtures en memoria para `measuredCandidates` y con carpeta temporal para el verbo (`runSdd` de `cli/test/capability/helpers.ts`). Spec de fixture: «Lo que se retira» con una fila `| «Política de modelos» | \`skills/sdd-validate/SKILL.md:40\`, \`skills/sdd-templates/templates/spec-template.md:86\` | Scope |`. Baterías:
  - `sdd-verify`: `| Política de modelos: confirma antes de los ejes de sdd-validate | feature 0185 | mp1 |` y `| Eje Spec: contrasta el research | \`tests/spike-lane-red.md\` | sv1 |`.
  - `sdd-validate`: dos filas cualesquiera (`va1`, `va2`).
  - `sdd-propose`: `| La spec lleva la tabla | \`spec-template.md\` y prosa sdd-validate | cr1 |` y `| Evidencia | \`tests/sdd-validate-0001-green.md\` | ev1 |`.
  Tests (nombres y asserts):
  - `lists the rows of the 0404 case`: `lines` igual a, en este orden, `sdd-propose · cr1 · «La spec lleva la tabla»`, `sdd-validate · va1 · «…»`, `sdd-validate · va2 · «…»`, `sdd-verify · mp1 · «Política de modelos: confirma antes de los ejes de sdd-validate»`; `code` 0.
  - `leaves out a row that names nothing touched`: no contiene `sv1` ni `ev1` (`ev1`: el nombre de skill solo dentro de una ruta de evidencia de `Origen`).
  - `matches a touched file cited with a line suffix`, `matches a «Qué» literal after normalizing spaces` (`Regla` con `Política  de\nmodelos`… en una línea con dobles espacios), `does not match a bare SKILL.md` (fila con `Origen` `` `SKILL.md` `` y dos rutas tocadas `skills/a/SKILL.md`, `skills/b/SKILL.md` → no sale), `skips a battery without the provenance table`, `lists a row once when several rules match`.
  - `ignores a short «Qué» literal`: «Qué» `` `mp1` `` y `Regla` que contiene `mp1` → no sale.
  - `writes no candidates`: «Lo que se retira» con solo la fila `<qué se retira…>` → `['sin reglas medidas candidatas']`, código 0.
  - `returns null without the section`.
  - Verbo (`runSdd`): sin la sección → salida `<spec>: falta la sección «## Lo que se retira o cambia de forma»` y código 1; sin `--artifact` → 2; artefacto inexistente → `no existe el artefacto: <ruta>` y 1; `--path x` → 2 con `la raíz del proyecto va en --project-root`; con `--project-root` a la carpeta temporal → la línea de `sdd-verify · mp1`.
- [ ] **Step 2: Comprobar RED** — `npx vitest run test/spec/measured.test.ts` falla por import inexistente.
- [ ] **Step 3: Implementación** — `export` en `fileTokens`; `measured.ts` con las firmas de «Interfaces». Reglas de `measuredCandidates`: rutas tocadas = `rows.flatMap(r => r.tokens)` con `\` → `/`; skills tocadas = el segmento tras `skills/`, `dist/skills/` o `tests/batteries/` de cada ruta; literales = `rows.flatMap(r => r.literals)` normalizados. Por cada fila de la tabla bajo `## Procedencia de las reglas` (columnas por nombre: `Regla`, `Origen`, `Escenarios`), se lista si: `battery.skill` está entre las skills tocadas; o la `Regla` normalizada contiene una skill tocada como palabra completa o un literal; o algún `rutaTocada` cumple `isNamed(rutaTocada, [...fileTokens(regla), ...fileTokens(origen)], rutasTocadas)`. Orden por batería y por escenarios; sin duplicados; línea `` `${skill} · ${escenarios} · «${regla}»` ``. `listMeasured` lee con `readFileSync`, salta una carpeta sin `battery.md`; sin git. `specMeasuredVerb` como `specRetiredVerb` (mismo `existsSync`, `--project-root`), `summary: 'Lista las reglas medidas candidatas que toca una spec'`, `usage: 'uso: sdd spec measured --artifact <spec.md> [--project-root <raíz>]'`. Registro en `VERBS` tras `specWordsVerb`.
- [ ] **Step 4: Verificación** — los comandos de «Verificación»; además, `node cli/bin/sdd.js spec measured --artifact .docs/sdd/changes/20261209-182002-feature-0415-measured-rules-listing/spec.md` lista `sdd-propose · … co9 …` (evidencia en la nota de la task en `tasks.md`).
- [ ] **Step 5: Commit de la task** — `feat(cli): verbo spec measured que lista las reglas medidas candidatas`.

### Task 2 — La plantilla, el repaso de coherencia y el catálogo

**Tras**: Task 1
**Modelo**: la sesión (Native); gama media basta: Sonnet, effort medium.
**Tests RED**: ninguno nuevo; los cubren `docs-claims.test.ts`, `word-budget.test.ts`, `measured-rules.test.ts` y el test de capacidades del help, más los sujetos de control.

**Superficies**: docs (skills, plantilla, capacidad)
**Verificación**: desde `cli/`, `npx vitest run test/kit/docs-claims.test.ts test/kit/word-budget.test.ts test/kit/measured-rules.test.ts test/cli.test.ts` → `Tests  <n> passed (<n>)`; `node cli/bin/sdd.js spec words --artifact <spec.md>` → `Topes de palabras: 2 filas, todas cumplen`; `node cli/bin/sdd.js spec retired --artifact <spec.md>` → sale con 0; `node cli/bin/sdd.js capability check --path .docs/sdd` sin errores.
**Verificación lenta**: `SCENARIOS="mr2 co9 co7 co8 t1" N=2 node tests/headless/battery.mjs run tests/batteries/sdd-propose/battery.md` (10 sujetos, ~7.47 $), en segundo plano y por tandas; esperado: cada escenario en su umbral de la batería.

**Interfaces**:
- Consume: el verbo `sdd spec measured --artifact <spec.md>` (Task 1), salida `` <batería> · <escenarios> · «<regla>» `` o `sin reglas medidas candidatas`.
- Produce: nada para otras tasks.

**Ficheros**: modificar `skills/sdd-templates/templates/spec-template.md`, `skills/sdd-spec-approval/SKILL.md`, `.docs/sdd/capabilities/cli.md`.

- [ ] **Step 1: Cargar `sdd-agent-writing`** antes de editar la skill y la plantilla.
- [ ] **Step 2: Plantilla** — en `spec-template.md:86`, sustituir la primera mitad («Una fila por fila de «Procedencia de las reglas» cuya regla está en el texto que cambia…») por una frase más corta que remita a `sdd spec measured` (las candidatas que lista, una fila por regla que se mueve). La segunda mitad («al renombrar, retirar o fusionar, una por paso, red flag y racionalización (Art. I), con Procedencia `sin medir`») queda literal.
- [ ] **Step 3: §1 de `sdd-spec-approval`** — en «What is retired or changes form», tras `` `spec retired --artifact <spec.md>` until it passes ``, una frase: correr `node "…/sdd.js" spec measured --artifact <spec.md>` y, por cada candidata, una fila en «Reglas medidas que se mueven» si su regla se mueve; si no, nada. El literal «spec retired --artifact <spec.md>» queda intacto (fila `co9`).
- [ ] **Step 4: Saldo** — `moon run kit:build`; `npx vitest run test/kit/word-budget.test.ts` y `sdd spec words`. Saldo conjunto > 0 → recortar la frase sustituta; si no cabe, parar: desvío.
- [ ] **Step 5: Capacidad** — `node cli/bin/sdd.js capability merge --path .docs/sdd --artifact <spec.md>` (1 `MODIFIED`, 2 `ADDED`); después, edición directa de «Reglas de la capacidad» de `cli.md`: en **Dónde viven los datos**, «`sdd spec measured` lee la spec de `--artifact` y cada `tests/batteries/*/battery.md` del disco de `--project-root`, sin git»; en **Límites**, «en `sdd spec measured`, un literal de menos de 4 caracteres no empareja y el nombre de skill solo se busca en `Regla`»; en **Avisos**, `` `sin reglas medidas candidatas` `` y `` `<batería> · <escenarios> · «<regla>»` ``.
- [ ] **Step 6: Verificación** — los comandos de «Verificación»; la lenta, en segundo plano.
- [ ] **Step 7: Commit de la task** — `feat(skills): el repaso de coherencia corre spec measured`.

### Task 3 — enmienda 2026-12-10: la señal suma las líneas `- Entra:` del Scope

**Tras**: Task 2
**Modelo**: la sesión (Native); gama media basta: Sonnet, effort medium.
**Tests RED**: hilo principal · nuevos casos en `cli/test/spec/measured.test.ts`, escritos antes del código.

**Superficies**: tooling, docs (capacidad)
**Verificación**: desde `cli/`, `pnpm exec vitest run test/spec/measured.test.ts test/spec/retired.test.ts test/cli.test.ts` → `Tests  <n> passed (<n>)`; `node cli/bin/sdd.js spec measured --artifact <spec.md>` lista una línea `sdd-propose · co9; co7, co8 y t1 de control · «§1 «What is retired or changes form» …»`.

**Interfaces**:
- Consume: `measuredCandidates(specLines: string[], batteries: Battery[])` y `listMeasured(specPath, projectRoot)` de `cli/src/spec/measured.ts` (Task 1); `sectionTable`, `fileTokens` de `retired.ts`.
- Produce: `measuredCandidates(specLines: string[], batteries: Battery[], skillExists?: (name: string) => boolean)` — el tercer parámetro dice si existe `skills/<n>/` o `tests/batteries/<n>/`; por defecto, `name` es el `skill` de una batería dada. `listMeasured` le pasa la comprobación en disco.

**Ficheros**: modificar `cli/src/spec/measured.ts`, `cli/test/spec/measured.test.ts`, `.docs/sdd/capabilities/cli.md`; crear `.docs/sdd/changes/20261209-182002-feature-0415-measured-rules-listing/measured-output.txt`.

- [ ] **Step 1: Tests RED** — `lists a row named by a «» literal of a Scope Entra line` (Scope `- Entra: … (§1 «What is retired or changes form») …` y batería `sdd-propose` con `| §1 «What is retired or changes form»: … | x | co9 |` → sale `co9`); `lists the battery of a skill named in a Scope Entra line` (`` - Entra: … `sdd-validate` … `` con `skillExists` cierto para `sdd-validate` → salen `va1`, `va2`; con `skillExists` falso → no); `lists a row whose Origen cites a file of a Scope Entra line` (`` - Entra: `skills/x/guide.md` `` y `Origen` `` `guide.md` ``); `ignores a Scope No entra line`; `reads «Entra, si el RED lo exhibe»`; `writes no candidates` sigue verde con un Scope sin nada medido.
- [ ] **Step 2: Comprobar RED**.
- [ ] **Step 3: Implementación** — en `touchedBy`, sumar de `## Scope` las líneas que empiezan por `- Entra:` o `- Entra, si el RED lo exhibe:`: comillas invertidas con `/` o extensión → rutas; sin ellas → skill si `skillExists`; «» ≥ 4 → literales.
- [ ] **Step 4: Evidencia y catálogo** — salida del verbo sobre la spec a `measured-output.txt`, con el veredicto de cada candidata (fila o descarte); `cli.md` «Reglas de la capacidad»: «Dónde viven los datos» (lee también las líneas `- Entra:` de `## Scope` y si existen `skills/<n>/` o `tests/batteries/<n>/`), «Límites» (una línea `- No entra:` no cuenta; un nombre sin `/` ni extensión es skill solo si existe su carpeta). Repetir `sdd capability merge` sobre una copia y `sdd spec retired` sobre la spec.
- [ ] **Step 5: Verificación** — los comandos de «Verificación».
- [ ] **Step 6: Commit** — `feat(cli): spec measured lee también las líneas Entra del Scope`.

### Task 4 — fallo de validación: §1 dice qué hacer con la salida de `spec measured`

**Tras**: Task 3 y la pasada de fix `aa587fd`
**Modelo**: la sesión (Native).
**Tests RED**: `mr2-2` de `control-fix/` (kit en `a9136a7`): el repaso corrió el verbo, que listó `aviso-cierre · c1`, y la spec final no tiene la fila (MR2-A y MR2-B rojas).

**Superficies**: skill
**Verificación**: desde `cli/`, `pnpm exec vitest run test/kit/word-budget.test.ts test/kit/measured-rules.test.ts` → todos en verde; `node cli/bin/sdd.js spec words --artifact <spec.md>` cumple; lenta: `mr2` ×2 con `PHASE=control-fix2`, MR2-A y MR2-B leídas en 2/2.

**Ficheros**: modificar `skills/sdd-spec-approval/SKILL.md` (§1) y su `dist/`.

- [ ] **Step 1: Texto** — en «What is retired or changes form», tras la orden de `spec measured`: «with a row in «Reglas medidas que se mueven» per moving candidate»; sale «The reviewers read the spec after this pass, not instead of it.» (el Overview ya fija el orden y ninguna batería lo mide). Saldo conjunto de la feature: −1.
- [ ] **Step 2: Build y verificación** — `moon run kit:build`, los comandos de «Verificación» menos la lenta.
- [ ] **Step 3: Commit** — `fix(skills): el repaso deja la fila de cada candidata de spec measured`.
- [ ] **Step 4: Re-revisión del diff** (`sdd-kit:effort-high` + `sonnet`) y lenta.

---

## Estimación y esfuerzo

- Tipo: infra/tooling
- Esfuerzo spec + plan: 2h
- Estimación de implementación: 2h
- Estimación de revisión: 0,5h
- Estimación de cierre: 0,5h
- Base de la estimación: 2 tasks; un módulo que reutiliza helpers probados y dos frases de texto; incertidumbre en el saldo de palabras y en los controles. Referencia: feature 0410 (2,5h de implementación, infra/tooling).
- Confianza: media

---

## 3. Validación final

- [ ] Gate de cierre, una vez y en el hilo principal: `moon run kit:test-headless cli:typecheck cli:test --affected --base develop`
- [ ] Verificación de los criterios de éxito de la spec (el caso 0404: el verbo nombra la regla de la `Política de modelos` de `sdd-verify` y el repaso deja su fila o su descarte)
- [ ] Spec satisfecha: cada requisito tiene su task (ver Self-review)
- [ ] Cierre de rama según el flujo del proyecto (`sdd-archive`)

---

## 4. Self-review (cobertura spec → tasks)

- MODIFIED THEN: el help lista `spec retired|words|measured` → Task 1, registro en `VERBS` + `cli.test.ts` / test de capacidades del help. ✓
- MODIFIED AND: `cli/package.json` sin `dependencies` → Task 1, sin cambios en el manifest (test de capacidades existente). ✓
- ADDED 1 THEN: lista `sdd-verify` `mp1`, las dos de `sdd-validate` y la de `sdd-propose` que cita `spec-template.md`, ordenadas, salida 0 → Task 1, `lists the rows of the 0404 case`. ✓
- ADDED 1 AND: la fila de `sdd-verify` que no nombra nada no sale → Task 1, `leaves out a row that names nothing touched`. ✓
- ADDED 1 AND: la batería de una skill tocada basta → Task 1, `lists the rows of the 0404 case` (`va1`, `va2`). ✓
- ADDED 1 AND: casa por token de fichero, no por la prosa → Task 1, `lists the rows of the 0404 case` (`cr1` casa por `` `spec-template.md` ``; la prosa `sdd-validate` de `Origen` no cuenta) y `leaves out…` (`ev1`). ✓
- ADDED 2 THEN: `sin reglas medidas candidatas`, salida 0 → Task 1, `writes no candidates`. ✓
- ADDED 2 AND: sin la sección, 1 y el aviso → Task 1, test del verbo. ✓
- ADDED 2 AND: sin `--artifact` 2; inexistente 1 con su mensaje; `--path` rechazado → Task 1, tests del verbo. ✓
- ADDED 2 AND: literal < 4 no empareja; skill solo en ruta de evidencia de `Origen` no casa → Task 1, `ignores a short «Qué» literal` y `leaves out a row that names nothing touched` (`ev1`). ✓
- Fila de «Reglas medidas que se mueven» (`co9`, «spec retired --artifact <spec.md>» literal en `skills/sdd-spec-approval/SKILL.md`) → Task 2, `measured-rules.test.ts` y los controles `co9`. ✓
- «Lo que se retira» fila 1 (frase de la plantilla) → Task 2, Step 2 + `sdd spec retired`. ✓
- «Lo que se retira» fila 2 (listado del help) → Task 2, Step 5 (delta). ✓
- Topes y saldo ≤ 0 → Task 2, Step 4 (`word-budget.test.ts`, `sdd spec words`). ✓
- `sdd-spec-approval` nombra el verbo y este existe → Task 2, `docs-claims.test.ts`. ✓
- Criterio de éxito (caso 0404) → Task 1, `lists the rows of the 0404 case`; el «repaso deja su fila» → controles `mr2` (Task 2, verificación lenta). ✓
- Review Focus (5 líneas) → Task 1, sus tests nombrados. ✓
