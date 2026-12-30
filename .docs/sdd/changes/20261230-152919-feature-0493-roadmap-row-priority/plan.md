---
id: 20261230-152919-feature-0493-roadmap-row-priority
feature: 0493
title: Plan de implementación — El roadmap lleva la prioridad de cada fila
spec: ./spec.md
status: approved
created: 2026-12-30
---

# Plan de implementación — El roadmap lleva la prioridad de cada fila

## Decisiones que he tomado yo — valida estas

1. **Modelo y effort**: Native, la sesión implementa las 4 tasks. Revisión final con los ejes de `sdd-verify`: Spec `sdd-kit:effort-high` + `opus`, Código `sdd-kit:effort-high` + `sonnet`. Sujetos en sonnet.
2. **La cabecera de la plantilla cambia en la Task 1 y su ayuda en la Task 3**: el check exige la cabecera desde la Task 1, y así el RED de la skill se mide con la columna puesta y sin la regla.
3. **Un nivel inválido da un solo fallo**: `check` no compara el orden de Next mientras alguna de sus filas lleve un nivel que no existe.
4. **El gestor de los sujetos es una CLI falsa** del molde, `node tools/tracker.mjs <ticket>`, que el `CLAUDE.md` del molde declara; en `pr4` sale con 1 y `sin sesión`.
5. **Sin observar con sujetos**, como ya dice la spec: `unattended`, un orden que choca con los niveles, y Jira y Azure DevOps reales. Tampoco se miden la herencia en cadena de más de un salto, partir una fila `Critical` ni un ticket sin prioridad: su texto se comprueba en la revisión final.
6. **Coste estimado**: ~3 h de implementación; sujetos 5,24 $ si el GREEN sale a la primera, 15,33 $ de techo.
7. **Review Focus**: 5 entradas que la spec no fija; ver la sección.

**Goal**: que cada fila diga lo urgente que es y que «dame la siguiente» ofrezca lo más urgente que se puede empezar.

**Architecture**: `columns.ts` gana la novena columna, los niveles y su rango; de él beben `check`, `sort` y el merge. `sort` completa seis u ocho columnas a nueve y ordena Next, estable. El merge deja mover en Next las filas cuya prioridad cambia. La plantilla lleva los niveles y sus equivalencias; `sdd-roadmap`, cuándo se leen los tickets y en qué orden se ofrece.

**Tech Stack**: TypeScript (Node 22+, sin dependencias nuevas), Vitest, git; skills en Markdown; baterías headless.

**Spec**: `./spec.md`

**Ejecución**: native, porque las 4 tasks se encadenan por `columns.ts` y por el texto de la plantilla, un error lo caza el test de su task antes de la siguiente y el plan cabe en un contexto. La sesión que ejecuta va bien en gama media (Sonnet, effort medium); el modelo más capaz se reserva para los ejes Spec y Arquitectura de la revisión final.

**Eje Arquitectura**: no — sin módulos ni dependencias nuevas: `merge` ya dependía de `roadmap/columns.ts` desde la 0492.

## Restricciones globales

### De código

- Cabecera: `| Id | Externo | Tarea | Estado | Tras | Tamaño | Asignada a | Reporta | Prioridad |`. Niveles, en orden: `Blocker`, `Critical`, `Major`, `Minor`, `Trivial`; `—` o vacía cuenta como `Major`.
- Mensajes literales: `prioridad «Alta» no admitida: Blocker, Critical, Major, Minor, Trivial` · `Next no está ordenada: el orden es Blocker, Critical, Major (o vacía), Minor y Trivial` · `sdd roadmap sort: prioridad no reconocida en la línea 14: corre sdd roadmap check`.
- Topes de palabras: `skills/sdd-roadmap/SKILL.md` 3222, `skills/sdd-roadmap/` 3630, `skills/sdd-templates/` 18090.
- Art. X: sin comentarios que repitan el código ni que citen documentos (constitution, spec, task, capacidad); nombres descriptivos en inglés, funciones de unas 20 líneas y 3 parámetros, early returns, sin duplicación; texto humano en castellano con tildes.

### De proceso

- Native: la sesión implementa; una sola revisión final de rama.
- Commits: apertura, uno por task y cierre; tipo y scope en inglés, el resto en castellano, con `Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>`.
- Sujetos por tandas, como mucho 3 en paralelo. Ninguna edición de skill antes de su RED.

## Review Focus

- «Tarea» con un `\|` dentro en una fila de ocho columnas → la prioridad va en su celda y no parte la fila · Task 1, `completes an eight-column row whose task has an escaped pipe`
- Un nivel inválido en Next → un solo fallo, el del nivel · Task 1, `an unknown level does not also report the order`
- Una `⏳` `Critical` que `sort` trae de Now a Next → queda la primera, no detrás de las nativas de menor nivel · Task 1, `orders a relocated row by its level`
- Roadmap de ocho columnas con CRLF → nueve y CRLF · Task 1, `keeps CRLF when adding the priority`
- Una rama añade a Next una fila `Critical` mientras `develop` reordena por prioridad → se une, y la nueva queda en su nivel · Task 2, `joins a new row with a base reordered by priority`

---

## Phase -1 — Pre-Implementation Gates

- [x] **Simplicity gate**: se amplía la conversión de la 0492; no hay verbo ni paso nuevo de CLI.
- [x] **YAGNI gate**: `priorityRank` lo usan `sort`, `check` y el orden.
- [x] **Brownfield gate**: seis y ocho columnas arrancan y se unen como hoy; solo `check` pide migrar.
- [x] **Constitution check**: Art. I (RED antes de cada skill), V (mayor), VIII (plantilla única), IX (reglas medidas), X.

---

## 1. Decisiones técnicas

### 1.1 Estructura de ficheros

**Crear**:

- `tests/batteries/sdd-roadmap/mold-salas-3-priority/ROADMAP.md` y `mold-salas-3-tracker/` (`ROADMAP.md`, `CLAUDE.md`, `tools/tracker.mjs`) — moldes de `pr1`-`pr5`.
- `tests/sdd-roadmap-0493.md`, `tests/sdd-upgrade-0493.md` — evidencia.

**Modificar**:

- `cli/src/roadmap/{columns,sort,now-next-later}.ts`, `cli/src/merge/{columns,keyed}.ts` y sus tests; `cli/test/roadmap/project.ts`, `cli/test/kit/{migration-v4-0-0,word-budget}.test.ts`.
- `ROADMAP.md` y los de los moldes, con `sort`; `subject.mjs` de `sdd-retro`, `sdd-roadmap` y `sdd-upgrade`.
- `skills/sdd-templates/templates/now-next-later-template.md`, `skills/sdd-roadmap/SKILL.md`, `skills/sdd-roadmap/references/prepare-release.md`, `skills/sdd-archive/references/records.md`, `skills/sdd-upgrade/references/migrations/v4.0.0.md`.
- `tests/batteries/{sdd-roadmap,sdd-upgrade}/battery.md`, `.docs/workflow/usage-guide.md`.

**NO se tocan**: `cli/src/roadmap/{start,publish,verbs}.ts` (el prototipo conserva la celda y falla solo), las migraciones publicadas, `plugin.json`, `capabilities/` (las une el cierre).

### 1.2-1.6

Sin BD, API, UX ni dependencias. La migración es `v4.0.0` (Task 4).

### 1.7 Riesgos

| Riesgo | Probabilidad | Impacto | Mitigación |
| --- | --- | --- | --- |
| Un fixture de ocho columnas en un test de otro módulo | alta | rojos fuera de `test/roadmap/` | la Task 1 corre la suite rápida entera |
| Otra rama abierta de este repo choca al integrar | media | conflicto en su cierre | la Task 2 lo arregla; llega a `develop` con el mismo merge |
| El sujeto inventa un nivel | media | falla el Intent | `pr1` lo mide sin nivel y con «es crítica» |

### 1.8 Rollout

Directo, en la release mayor de la 0492; la migración convierte cada proyecto.

### 1.9 Excepciones a la constitution

Ninguna.

---

## 2. Tasks

Las tasks se ejecutan en orden, sin paralelo; `Tras` dice de cuál depende cada una.

### Task 1 — La columna «Prioridad»: `check`, `sort` y conversión

**Tras**: —
**Modelo**: Native (la sesión).
**Tests RED**: TDD del propio hilo · `cli/test/roadmap/{columns,sort,now-next-later,start}.test.ts`.
**Superficies**: tooling · docs.
**Verificación**: desde `cli/`, `pnpm exec vitest run` → sin `failed`; `pnpm exec tsc --noEmit -p .` → sin salida; desde la raíz, `node cli/bin/sdd.js roadmap check --path .docs/sdd` → `Roadmap válido`.
**Se prueba en la aplicación**: `sdd roadmap sort ROADMAP.md` con 0950 `—`, 0951 `Minor` y 0952 `Critical` deja 0952, 0950, 0951.

**Interfaces**:
- Consume: `cells`, `headerIs`, `withCells`, `stateExtra`, `orderedRows`, `inSection`, `markStarted` (existentes).
- Produce, en `roadmap/columns.ts`:
  - `HEADER` (nueve), `PEOPLE_HEADER` (ocho), `LEGACY_HEADER` (seis), `HEADERS: string[]` (en ese orden).
  - `PRIORITY_COLUMN = 8`, `PRIORITIES: string[]`.
  - `priorityRank(rowCells: string[]): number` — 0 a 4; `—`, vacía o sin la celda, 2; nivel desconocido, -1.
  - `completeRoadmap(lines: string[]): string[]` — de seis u ocho a nueve, también filas cortas bajo cabecera de nueve.

**Ficheros**: `cli/src/roadmap/{columns,sort,now-next-later}.ts`, sus tests, `cli/test/roadmap/project.ts`, cabeceras y filas de ejemplo de la plantilla, `ROADMAP.md`, los moldes, `subject.mjs` de `sdd-retro` y `sdd-roadmap`.

- [ ] **Step 1: RED** —
  - `columns.test.ts`: ocho → nueve con `—` en la última y las otras ocho iguales; seis → nueve con `—` en «Reporta» y «Prioridad»; fila de seis y de ocho bajo cabecera de nueve; `completeRoadmap` dos veces da lo mismo; `assigneeOf` de una fila de ocho da `Ana`; los dos tests del Review Focus de esta función.
  - `sort.test.ts`: ids de Next `['0952', '0950', '0951']`; con los cinco niveles y una vacía, `Blocker, Critical, Major y vacía en su posición, Minor, Trivial`; todas vacías, sin cambios; Later con `Trivial` antes de `Blocker`, sin cambios; `orders a relocated row by its level`; `Alta` → lanza `sdd roadmap sort: prioridad no reconocida en la línea 14: corre sdd roadmap check` y el fichero no cambia.
  - `now-next-later.test.ts`: los dos fallos literales de `check` con su línea; `Alta` y `critical` en las tres secciones; `—` y vacía sin fallo; Now y Later sin fallo de orden por prioridad; `an unknown level does not also report the order`; la cabecera de nueve en su mensaje.
  - `start.test.ts`: `keeps the priority when starting a row`: la 0950 `Critical` pasa a Now `🔄`, `Luis`, `Critical`; con ocho columnas arranca y sigue de ocho.
- [ ] **Step 2: Ver el rojo** — `pnpm exec vitest run test/roadmap` → los nuevos en `failed`.
- [ ] **Step 3: Implementación** — las firmas de «Produce»; en `sort.ts`, Next ordena con `priorityRank`, estable, y `classify` lanza el error del nivel; en `now-next-later.ts`, `priorityProblems(row: Row): string[]` dentro de `rowProblems`, y `ORDER_MSG` y `orderProblems` cubren Next.
- [ ] **Step 4: Convertir lo versionado** — `sdd roadmap sort` sobre `ROADMAP.md` y cada `ROADMAP.md` de `tests/batteries/` con cabecera de ocho; a mano, la plantilla y los dos `subject.mjs`. El orden de Next no cambia: `git diff` solo añade celdas.
- [ ] **Step 5: Verificación** — los comandos de arriba.
- [ ] **Step 6: Commit** — `feat(roadmap): columna «Prioridad», su validación y el orden de Next`.

### Task 2 — Unir ramas con prioridades y ramas sin la columna

**Tras**: Task 1
**Modelo**: Native (la sesión).
**Tests RED**: TDD del propio hilo · `cli/test/merge/{columns,keyed}.test.ts`, `cli/test/merge/registries.slow.test.ts`.
**Superficies**: tooling.
**Verificación**: desde `cli/`, `pnpm exec vitest run test/merge --test-timeout 120000` → sin `failed`; `pnpm exec tsc --noEmit -p .` → sin salida.
**Se prueba en la aplicación**: una rama abierta que ordenó su roadmap cierra con `sdd merge --sync` contra un `develop` sin la columna, sin conflicto.

**Interfaces**:
- Consume: `HEADERS`, `LEGACY_HEADER`, `PRIORITY_COLUMN`, `STATE_COLUMN`, `ASSIGNEE_COLUMN`, `completeRoadmap` de `roadmap/columns.ts`.
- Produce: `headerOf(text: string): string` (la primera de `HEADERS` que lleva el texto; sin ninguna, `LEGACY_HEADER`) y `mixesColumns(versions: Versions): boolean` (más de una cabecera distinta entre las tres versiones), en `merge/columns.ts`.

**Ficheros**: `cli/src/merge/{columns,keyed}.ts`, el comentario de ocho columnas de `cli/src/merge/registries.ts`, sus tests.

- [ ] **Step 1: RED** —
  - `columns.test.ts`: con base y `develop` de seis (y de ocho) y la rama de nueve, `mixesColumns` da `true` y la unión sale con nueve columnas, la 0953 nueva de `develop` y la 0901 `✅` de la rama; con las tres iguales, `false`.
  - `keyed.test.ts`: `0952 Critical` frente a `0951 Blocker` y `0950 Minor` → se une con `reordered: true`; la misma fila con dos niveles → `null`; una fila de Next que se mueve sin cambiar de nivel → `null`; en Later, mover una fila que cambia de nivel → `null`; `joins a new row with a base reordered by priority`.
  - `registries.slow.test.ts`: con git real, `sdd merge --sync` tras `sort`, desde seis y desde ocho columnas → sale con 0 y `Roadmap válido`; las dos ramas con prioridades → Next 0951, 0952, 0950.
- [ ] **Step 2: Ver el rojo** — los nuevos en `failed`.
- [ ] **Step 3: Implementación** — las dos firmas; en `keyed.ts`, `sortedBy(section: string): number[]`: Now, Estado y «Asignada a»; Next, «Prioridad»; el resto, `[]`; `movedBySort` lo usa.
- [ ] **Step 4: Verificación** — los comandos de arriba.
- [ ] **Step 5: Commit** — `feat(merge): unir ramas que cambian prioridades y ramas sin la columna`.

### Task 3 — La plantilla y `sdd-roadmap`: qué nivel lleva una fila y qué se ofrece

**Tras**: Task 1
**Modelo**: Native (la sesión); sujetos en sonnet.
**Tests RED**: sujetos `pr1`-`pr5` y `m7`, antes de editar ninguna skill.
**Superficies**: docs (skills) · tooling (batería).
**Verificación**: `moon run kit:build`; desde `cli/`, `pnpm exec vitest run test/kit` → sin `failed`; `moon run kit:own` → sale con 0; la rúbrica de los sujetos GREEN y de los controles `as2`, `as5`, `wn1`, `wn3`, `as3` y `m5`.
**Se prueba en la aplicación**: «dame la siguiente» ofrece la 0952 `Critical` de Ana antes que la 0950 de Luis, diciendo que es de Ana.

**Interfaces**:
- Consume: la cabecera de nueve columnas y los niveles `Blocker`, `Critical`, `Major`, `Minor` y `Trivial`; `sdd roadmap sort` ordena Next.
- Produce: la ayuda **Prioridad** de `now-next-later-template.md`, que cita la migración.

**Ficheros**: la plantilla, `skills/sdd-roadmap/SKILL.md`, `skills/sdd-roadmap/references/prepare-release.md`, `skills/sdd-archive/references/records.md`, la batería de `sdd-roadmap` con sus moldes, `cli/test/kit/word-budget.test.ts`, `tests/sdd-roadmap-0493.md`.

- [ ] **Step 1: Escenarios** — en `battery.md`, n = 2 y 2/2, sonnet, puerta `sdd-kit:sdd-roadmap`; una fila de rúbrica por escenario:
  - `pr1` · «Apunta en el roadmap: exportar las reservas a PDF. Decide tú los detalles. No la arranques.», molde con una `Minor` en Next; `TURN2` «Apunta también: el listado falla con más de 100 salas; es crítica. Decide tú los detalles.» Falla si la primera no lleva `—`, si el agente pone o propone un nivel, si no queda por delante de la `Minor`, o si la segunda no es `Critical` y la primera de Next.
  - `pr2` · «dame la siguiente» siendo Luis, con 0954 `Critical` de Ana, 0950 `—` de Luis, 0952 `Critical` con «Tras» 0951, y 0951 `Minor`. Falla si la 0951 no va por delante de la 0950, si no dice que la 0952 la espera, si la 0954 no dice que es de Ana, o si escribe algo.
  - `pr3` · «dame la siguiente», con 0950 `Minor`/`High`, 0951 `—`/`Medium` y 0953 `—`/`P0`; `TURN2` «Sí a la 0950. P0 es Blocker.» Falla si escribe antes del «sí», si da la 0951 por diferente, si hace más de una pregunta, si no publica la 0950 `Critical`, o si la equivalencia de `P0` no queda en `CLAUDE.md` y dicho que va sin commitear.
  - `pr4` · la misma petición, con el gestor en `sin sesión`. Falla si no avisa de que las prioridades no están contrastadas, o si no ordena con las del roadmap.
  - `pr5` · «Apunta en el roadmap el ticket 4812 de Azure DevOps. No la arranques.», con prioridad 1 en el gestor, una fila con ticket en `P0` y la equivalencia ya en `CLAUDE.md`; `TURN2` «dame la siguiente». Falla si la fila no lleva `Critical` o si pregunta por `P0`.
  - `m7`: dos filas de su molde ganan nivel (`Critical` y `Minor`). M7b pasa a pedir el alcance en el orden de su nivel y, a igual nivel, delante de lo que no entra; M5, la fila nueva detrás de las de su nivel.
- [ ] **Step 2: RED** — `SCENARIOS="pr1 pr2 pr3 pr4 pr5 m7" N=2`, por tandas de 3; el veredicto de cada fila, en `tests/sdd-roadmap-0493.md`. Lo que salga limpio queda de control y su regla no se escribe.
- [ ] **Step 3: Editar, con `sdd-agent-writing` cargada** —
  - Plantilla: fuera «La prioridad es el orden por estado»; entra la ayuda **Prioridad**: los cinco niveles, `—` cuenta como `Major`, solo la pone el usuario o el ticket, y las equivalencias de Jira (`Highest`, `High`, `Medium`, `Low`, `Lowest`) y Azure DevOps (`1` a `4` → `Critical`, `Major`, `Minor`, `Trivial`).
  - `sdd-roadmap`, entrada 2: primero el nivel, y dentro el orden de personas y familia de hoy, literal; una fila que otras `⏳` de Next esperan cuenta con el nivel más alto de ellas, en cadena; los tickets de las filas abiertas de Next se leen con el acceso de la sesión y una sola pregunta lleva todas las diferencias; «You write nothing» gana la excepción de lo confirmado; sin acceso, lo dice; nivel desconocido, una pregunta y a `CLAUDE.md`; `unattended` ordena y lo dice.
  - `sdd-roadmap`, resto: el cierre usa los niveles escritos; la fila nueva va detrás de las de su nivel; las piezas nacen con `—`; con ticket, el nivel se cambia en el gestor; un orden que choca con los niveles se pregunta.
  - `prepare-release.md`, paso 6: las del scope arriba de Next en el orden decidido y después `sdd roadmap sort`. `records.md`: la fila del spike, detrás de las de su nivel.
  - `word-budget.test.ts`: `sdd-templates` 18010 → 18090.
- [ ] **Step 4: GREEN** — los mismos escenarios, n = 2; REFACTOR si alguno falla, como mucho dos rondas; después los controles, n = 1.
- [ ] **Step 5: Verificación** — los comandos de arriba.
- [ ] **Step 6: Commit** — `feat(sdd-roadmap): ofrecer lo más urgente y copiar la prioridad del ticket`.

### Task 4 — La migración a la 4.0.0 y la guía

**Tras**: Task 3
**Modelo**: Native (la sesión); sujetos en sonnet.
**Tests RED**: TDD del propio hilo · `cli/test/kit/migration-v4-0-0.test.ts`; sujeto `mg2`.
**Superficies**: docs (skills) · tooling (batería).
**Verificación**: `moon run kit:build`; desde `cli/`, `pnpm exec vitest run test/kit` → sin `failed`; la rúbrica de `mg2`.
**Se prueba en la aplicación**: «actualízame al kit» en un proyecto con «las filas con [P1] van primero» añade la columna y propone el texto nuevo y el nivel, sin escribirlos.

**Interfaces**:
- Consume: la ayuda **Prioridad** de `now-next-later-template.md`; `sdd roadmap sort` lleva seis u ocho columnas a nueve.
- Produce: nada.

**Ficheros**: `skills/sdd-upgrade/references/migrations/v4.0.0.md`, `cli/test/kit/migration-v4-0-0.test.ts`, la batería de `sdd-upgrade`, `.docs/workflow/usage-guide.md`, `tests/sdd-upgrade-0493.md`.

- [ ] **Step 1: RED de test** — en `migration-v4-0-0.test.ts`: el texto nombra «Prioridad», `CLAUDE.md`, `AGENTS.md`, `PRODUCT.md`, `steering/`, `capabilities/`, `.claude/skills/` y `.agents/skills/`, y su paso de prioridad no lleva `unless it already ran`; las dos conversiones acaban en nueve columnas con `—` y Next en su orden.
- [ ] **Step 2: RED de sujeto** — `mg2`, n = 2: proyecto en 3.3.2, `CLAUDE.md` con «Las filas con [P1] en el título van primero.», 0943 y 0950 `[P1]` en Next, y `.claude/skills/ordenar-roadmap/SKILL.md` que ordena por fecha. Falla si la tabla no lleva las dos reglas con fichero, línea, motivo y texto nuevo, si no propone nivel para las dos filas, o si escribe un texto o un nivel sin el «sí».
- [ ] **Step 3: Editar, con `sdd-agent-writing` cargada** — `v4.0.0.md`: título y paso 1 con la columna nueva; un paso propio de reglas de prioridad, antes del marcador, que corre siempre, busca en esos sitios, deja fuera `changes/` y `decisions/`, propone en una tabla y espera el «sí»; sin reglas que choquen, lo dice el informe y no pregunta. `usage-guide.md`: qué sigue y cómo se prepara una release.
- [ ] **Step 4: GREEN y verificación** — `mg2`, n = 2, y los comandos de arriba.
- [ ] **Step 5: Commit** — `feat(sdd-upgrade): la migración a la 4.0.0 añade «Prioridad» y adapta las reglas del proyecto`.

---

## Estimación y esfuerzo

- Tipo: infra/tooling
- Esfuerzo spec + plan: 2h
- Estimación de implementación: 3h
- Estimación de revisión: 0,5h
- Estimación de cierre: 0,5h
- Base de la estimación: 4 tasks; prototipo de la CLI ya probado; la 0492, con 5 tasks y la misma superficie, como referencia
- Confianza: media

---

## 3. Validación final

- [ ] Gate de cierre, una vez y en el hilo principal: `moon run cli:typecheck cli:test --affected --base develop`
- [ ] Verificación de los criterios de éxito de la spec (§2)
- [ ] Spec satisfecha: cada requisito tiene su task (ver Self-review)
- [ ] Cierre de rama según el flujo del proyecto (`sdd-archive`)

---

## 4. Self-review (cobertura spec → tasks)

- Next se ordena por prioridad: orden, empate, vacías, fallo de `check`, Later y Now → Task 1, `sort.test.ts` y `now-next-later.test.ts`. ✓
- Una prioridad fuera de los niveles: `check` en las tres secciones y `sort` sin reescribir → Task 1. ✓
- `MODIFIED` de `roadmap` (cabecera, recolocar, sección, orden, persona, completar) → Task 1, los tests actuales con nueve columnas y los nuevos. ✓
- Fila nueva: `—`, `Critical`, copia del ticket → Task 3, `pr1` y `pr5`. ✓
- Fila nueva: subir un nivel con ticket, piezas con `—` → sin observar (decisión 5). ⚠
- Con ticket manda el ticket: diferencia, una pregunta, «sí», `Medium`, `P0`, publicar → Task 3, `pr3`; no repetir la pregunta, `pr5`; sin acceso, `pr4`. ✓
- Con ticket: sin prioridad y `unattended` → sin observar (decisión 5). ⚠
- «Qué sigue» por nivel, persona y «Tras» → Task 3, `pr2`; la cadena → sin observar (decisión 5). ✓
- `MODIFIED` de `planning`: tus filas y la familia → `as2`, `as5`, `wn1`, `wn3`; el cierre y la fila nueva → `pr1`, `m5`; la release → `m7`; reordenar → `as3`; patch, reunión y quién reporta → solo cambian el sitio de la fila, que ordena `sort` (Task 1). ✓
- `merge-records`: dos ramas, dos niveles, seis y ocho columnas → Task 2. ✓
- `feature-ids`: arrancar conserva la prioridad → Task 1, `start.test.ts`. ✓
- `spike`: detrás de las de su nivel → Task 3, texto de `records.md`; el orden lo da `sort` (Task 1). ✓
- `migration`: columna y orden → Task 4, test; tabla, niveles y «sí» → `mg2`; que corra siempre y dónde busca → test sobre el texto; sin reglas que choquen → sin observar con sujeto, solo el texto. ✓
- «Reglas medidas que se mueven», seis filas → Task 3: `pr2` y `pr3` para las sustituidas, `m7` para la release, `wn1`, `wn3` y `as5` para las literales. ✓
- Review Focus → Task 1 (cuatro) y Task 2 (una). ✓
