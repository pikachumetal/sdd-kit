---
id: 20261230-104510-feature-0492-row-reporter-and-assignee
feature: 0492
title: Plan de implementación — El roadmap dice quién reporta cada fila y a quién está asignada
spec: ./spec.md
status: approved
created: 2026-12-30
---

# Plan de implementación — El roadmap dice quién reporta cada fila y a quién está asignada

## Decisiones que he tomado yo — valida estas

1. **Modelo y effort**: Native, la sesión implementa las 5 tasks. Revisión final con los ejes de `sdd-verify`: Spec y Arquitectura `sdd-kit:effort-high` + `opus`, Código `sdd-kit:effort-high` + `sonnet`. Sujetos en sonnet.
2. **Ejecución**: native (ver su línea).
3. **La forma de las columnas vive en un módulo propio**, `cli/src/roadmap/columns.ts`: las dos cabeceras, quién hace la fila y la conversión. De él beben `check`, `sort`, el arranque y el merge.
4. **`sortRoadmap` no convierte**: exige la cabecera que recibe. Convierte el verbo `sort` antes de llamarla. Así `publish` falla con seis columnas y el merge de dos lados de seis ordena como hoy, sin opciones nuevas.
5. **El merge completa las tres versiones enteras, no solo el trozo**, y rehace la unión con `git merge-file --diff3`. La spec habla del trozo; con la versión entera, la cabecera dentro del trozo, la tabla vacía y la fila de fuera son un solo caso. Lo observable es lo que pide la spec.
6. **Quién soy y quién firma** salen de `cli/src/git/people.ts`: `git check-mailmap` para mi nombre y las parejas `%an`/`%aN` del historial para los demás.
7. **Coste estimado**: ~4 h de implementación; sujetos 8,88 $ si el GREEN sale a la primera, 26,71 $ de techo (spec, «Previsión de coste»).
8. **Riesgo alto**: `claim.ts` publica en la integración. Todo camino que para lo hace con un `DomainError`, y `claimIn` ya devuelve `develop` al commit de antes.
9. **Review Focus**: 5 entradas que la spec no fija; ver la sección.

**Goal**: que cada fila diga en dos columnas quién la hace y quién la pide, y que nadie arranque una fila de otro sin saberlo.

**Architecture**: `columns.ts` define las ocho columnas y completa las de seis. `check`, `sort` y `markStarted` leen la persona de la celda «Asignada a». `id claim` compara esa persona con quien arranca y para con un error antes de publicar. El merge completa las versiones antes de unirlas. Las skills y la migración `v4.0.0` lo cuentan.

**Tech Stack**: TypeScript (Node 22+, sin dependencias nuevas), Vitest, git; skills en Markdown; baterías headless.

**Spec**: `./spec.md`

**Ejecución**: native, porque las 5 tasks se encadenan por la interfaz de `columns.ts` y `people.ts`, un error lo caza el test de su task antes de la siguiente y el plan cabe en un contexto. La sesión que ejecuta va bien en gama media (Sonnet, effort medium); el modelo más capaz se reserva para los ejes Spec y Arquitectura de la revisión final.

**Eje Arquitectura**: sí — módulos nuevos `cli/src/roadmap/columns.ts` y `cli/src/git/people.ts`, y `merge` pasa a depender de la forma de las columnas del roadmap.

## Restricciones globales

### De código

- Cabecera: `| Id | Externo | Tarea | Estado | Tras | Tamaño | Asignada a | Reporta |`. Vacía se escribe `—`; vacía y `—` valen igual.
- Mensajes literales: `estado «⏳ Ana» con texto de más: la persona va en «Asignada a»` · `la 0943 está asignada a Ana; con el «sí» del usuario, relanza con --reassign "Ana"` · `sin user.name: git config user.name "<tu nombre>"` · `roadmap: la rama tiene trabajo propio; la 0943 sigue ⏳ y la cierra el cierre; pon «Asignada a» Luis en esta rama` · `Ana: 1 ⏳ asignada (0943); nadie firma commits como «Ana»` · `Ana: 2 ⏳ asignadas (0943, 0950)`.
- Las palabras de las skills tocadas, contadas juntas, no suben (`sdd spec words`).
- Art. X: sin comentarios que repitan el código ni que citen documentos (constitution, spec, task, capacidad); nombres descriptivos en inglés, funciones de unas 20 líneas y 3 parámetros, early returns, sin duplicación; texto humano en castellano con tildes.

### De proceso

- Native: la sesión implementa; una sola revisión final de rama.
- Commits: apertura, uno por task y cierre; tipo y scope en inglés, el resto en castellano, con `Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>`.
- Sujetos por tandas, como mucho 3 en paralelo. Ninguna edición de skill antes de su RED.

## Review Focus

- «Tarea» con un `\|` dentro → la conversión y el arranque escriben la celda que toca y no parten la fila · Task 1, `completes a row whose task has an escaped pipe`; Task 2, `starts a row whose task has an escaped pipe`
- Roadmap de seis columnas con CRLF → sale con ocho y CRLF · Task 1, `keeps CRLF when completing`
- `sdd roadmap sort` fuera de un repositorio git o sin commits → ordena y no señala nombres · Task 1, `does not flag names without history`
- `--reassign "ana"` con la fila de `Ana` → vuelve a parar con el nombre exacto · Task 2, `stops when the confirmed name differs`
- Al completar las versiones, el merge queda sin ningún trozo en conflicto → se escribe y se ordena, no se da por irresoluble · Task 3, `writes a merge that ends without hunks`

---

## Phase -1 — Pre-Implementation Gates

- [x] **Simplicity gate**: la conversión es una función; el merge reutiliza la unión por id tal cual.
- [x] **YAGNI gate**: `columns.ts` lo usan cuatro módulos; `people.ts`, dos verbos.
- [x] **Brownfield gate**: un proyecto de seis columnas arranca, une y ordena en el merge como hoy; solo `check` le pide migrar.
- [x] **Constitution check**: Art. I (RED antes de cada skill), V (mayor), VIII (plantilla única), IX (reglas medidas), X.

---

## 1. Decisiones técnicas

### 1.1 Estructura de ficheros

**Crear**:

- `cli/src/roadmap/columns.ts` — cabeceras, persona de una fila, escritura de celdas y conversión de seis a ocho.
- `cli/src/git/people.ts` — quién soy y con qué nombres se firma.
- `cli/src/merge/columns.ts` — rehace un conflicto de `ROADMAP.md` con las tres versiones completadas.
- `cli/test/roadmap/columns.test.ts`, `cli/test/git/people.test.ts`, `cli/test/kit/migration-v4-0-0.test.ts`, `cli/test/ids/claim-assign.slow.test.ts` (de feature: se borra al cerrar).
- `skills/sdd-upgrade/references/migrations/v4.0.0.md`.
- `tests/sdd-roadmap-0492.md`, `tests/sdd-propose-0492.md`, `tests/sdd-upgrade-0492.md` — evidencia.

**Modificar**:

- `cli/src/roadmap/{now-next-later,sort,start,verbs}.ts`, `cli/src/ids/{claim,verbs}.ts`, `cli/src/merge/{keyed,registries}.ts`, y sus tests.
- `ROADMAP.md`, los 11 `ROADMAP.md` de los moldes, `subject.mjs` de `sdd-retro` y `sdd-roadmap`.
- `skills/sdd-templates/templates/now-next-later-template.md`, `skills/sdd-roadmap/SKILL.md`, `skills/sdd-propose/references/control-profiles.md`; `skills/sdd-propose/SKILL.md` solo si el RED lo pide.
- Baterías de `sdd-roadmap`, `sdd-propose` y `sdd-upgrade`; `.docs/sdd/steering/architecture.md`.

**NO se tocan**: `cli/src/roadmap/publish.ts` (falla solo, por la cabecera), `skills/sdd-implement/` (decisión 17 de la spec), las migraciones publicadas, `plugin.json`, `capabilities/` (las une el cierre).

### 1.2-1.6

Sin BD, API, UX ni dependencias. La migración es `v4.0.0` (Task 5).

### 1.7 Riesgos

| Riesgo | Probabilidad | Impacto | Mitigación |
| --- | --- | --- | --- |
| Un fixture de seis columnas en un test de otro módulo | alta | rojos fuera de `test/roadmap/` | la Task 1 corre la suite rápida entera |
| Una rama abierta de este repo choca al integrar | media | conflicto en su cierre | la Task 3 lo arregla; llega a `develop` con el mismo merge |
| La plantilla supera su tope de palabras | media | `word-budget.test.ts` rojo | 108 palabras de margen; se mide antes de commitear la Task 4 |

### 1.8 Rollout

Directo, en la release mayor; la migración convierte cada proyecto.

### 1.9 Excepciones a la constitution

Ninguna.

---

## 2. Tasks

Las tasks se ejecutan en orden, sin paralelo; `Tras` dice de cuál depende cada una.

### Task 1 — Dos columnas: `check`, `sort` y conversión

**Tras**: —
**Modelo**: Native (la sesión).
**Tests RED**: TDD del propio hilo · `cli/test/roadmap/{columns,now-next-later,sort}.test.ts`, `cli/test/git/people.test.ts`.
**Superficies**: tooling · docs.
**Verificación**: desde `cli/`, `pnpm exec vitest run` → sin `failed`; `pnpm exec tsc --noEmit -p .` → sin salida; desde la raíz, `node cli/bin/sdd.js roadmap check --path .docs/sdd` → `Roadmap válido`.
**Se prueba en la aplicación**: `sdd roadmap sort ROADMAP.md` sobre la 0943 `⏳ Ana` la deja `⏳` y asignada a Ana, y escribe `Ana: 1 ⏳ asignada (0943)`.

**Interfaces**:
- Consume: `cells`, `parseSections`, `tableBlocks` (`roadmap/parse.ts`); `rowsOf`, `Row` (`roadmap/tables.ts`); `gitLines`, `git` (`git/git.ts`).
- Produce, en `roadmap/columns.ts`:
  - `HEADER: string` (ocho) y `LEGACY_HEADER: string` (seis); `now-next-later.ts` reexporta `HEADER`.
  - `assigneeOf(rowCells: string[]): string` — con ocho celdas, «Asignada a» (`—` es `''`); con seis, lo que sigue a `⏳`, `🔄` o `✅`, salvo `en curso` y lo que empieza por `→`.
  - `stateExtra(state: string): string` — el texto de más tras `⏳`, `🔄` o `✅`; `''` si no hay o si es el `→` de una `✅`.
  - `withCells(line: string, changes: Record<number, string>): string` — cambia celdas por índice; respeta `\|` y el `\r` final.
  - `completeRoadmap(lines: string[]): string[]` — pasa a ocho las tablas de seis y las filas de seis bajo cabecera de ocho; lo demás, igual.
- Produce, en `roadmap/sort.ts`: `sortRoadmap(lines: string[], header = HEADER): string[]`.
- Produce, en `git/people.ts`: `interface Person { name: string; aliases: string[] }`, `currentPerson(root: string): Promise<Person | null>`, `signerNames(root: string): Promise<Set<string>>` (vacío sin repositorio o sin commits).

**Ficheros**: los de `columns.ts` y `people.ts`, `cli/src/roadmap/{now-next-later,sort,verbs}.ts`, sus tests y `project.ts`, la cabecera y las filas de ejemplo de la plantilla, `ROADMAP.md`, los 11 moldes, los dos `subject.mjs`.

- [ ] **Step 1: RED de columnas** — `columns.test.ts`: filas 0942 `⏳`, 0943 `⏳ Ana`, 0944 `🔄 Luis`, 0945 `✅ → 0950`, 0946 `🔄 en curso`, 0947 `🧪 validación diferida a la 1.6`, 0948 `⏸️ aparcada: espera al cliente` → `[Estado, Asignada a, Reporta]` de cada una: `['⏳','—','—']`, `['⏳','Ana','—']`, `['🔄','Luis','—']`, `['✅ → 0950','—','—']`, `['🔄','—','—']` y las dos últimas intactas con `—`; `completeRoadmap(completeRoadmap(x))` igual a `completeRoadmap(x)`; una fila de seis bajo cabecera de ocho; `completes a row whose task has an escaped pipe`; `keeps CRLF when completing`.
- [ ] **Step 2: RED de `check`** — `now-next-later.test.ts`: `⏳ Ana`, `🔄 Ana` y `✅ Ana` dan el mensaje literal; `✅ → 0500, 0501`, `Ana`, `—` y vacía en «Asignada a» no dan fallo; la cabecera esperada en el error es la de ocho; el orden de Now con la persona en su columna, también con dos `🧪` intercaladas.
- [ ] **Step 3: RED de `sort`** — `sort.test.ts`: el verbo sobre la tabla del Step 1 escribe la línea de Ana y `Roadmap ordenado`, y `check` da `Roadmap válido`; la segunda ejecución da la misma salida y no cambia el fichero; dos filas de Ana → `Ana: 2 ⏳ asignadas (0943, 0950)`; con commits firmados por «Ana» o unidos a «Ana» en `.mailmap`, sin sufijo; `does not flag names without history`; con ocho columnas y `⏳ Ana` sale con 1, nombra `sdd roadmap check` y no reescribe; `sortRoadmap` con seis columnas y sin cabecera explícita lanza, y con `LEGACY_HEADER` ordena por la persona del Estado; con siete celdas, aborta. `people.test.ts`: repositorio temporal con `.mailmap` que une `Luis Gil Mora` en `Luis Gil` → `currentPerson` da `name: 'Luis Gil'` con los dos en `aliases`; sin `user.name`, `null`.
- [ ] **Step 4: Código** — las firmas de «Interfaces». `ownerOf` desaparece: sus usos pasan a `assigneeOf(row.cells)`. `groupByPerson` se aplica igual a `🧪`. El verbo `sort` hace `sortRoadmap(completeRoadmap(lines))` y antes de `Roadmap ordenado` escribe una línea por persona con `⏳`, en orden de aparición.
- [ ] **Step 5: Conversión** — `sort` sobre `ROADMAP.md` y los 11 moldes; las cabeceras y filas escritas en los dos `subject.mjs`, a mano; en la plantilla, solo cabeceras, separadores y filas de ejemplo (la ayuda va en la Task 4). La fila 0492 de `ROADMAP.md`, asignada a quien la arrancó. Cada fixture de test que salga rojo por la cabecera, a ocho columnas.
- [ ] **Step 6: Verificación** y commit — `feat(roadmap): «Asignada a» y «Reporta» en columnas, y sort convierte las de seis`.

### Task 2 — `sdd id claim` asigna y para ante una fila de otro

**Tras**: Task 1
**Modelo**: Native (la sesión).
**Tests RED**: TDD del propio hilo · `cli/test/roadmap/start.test.ts`, `cli/test/ids/claim-assign.slow.test.ts`.
**Superficies**: tooling.
**Verificación**: desde `cli/`, `pnpm exec vitest run test/roadmap/start.test.ts test/ids/ --test-timeout 120000` → `Tests  N passed (N)`; `pnpm exec tsc --noEmit -p .` → sin salida.
**Se prueba en la aplicación**: con la 0943 `⏳` asignada a Ana en `origin/develop`, Luis ejecuta `sdd id claim` y no cambia nada; con `--reassign "Ana"` queda `🔄` y asignada a Luis.

**Interfaces**:
- Consume: `assigneeOf(rowCells): string`, `withCells(line, changes): string` (`roadmap/columns.ts`); `Person { name; aliases }`, `currentPerson(root): Promise<Person | null>` (`git/people.ts`).
- Produce: `interface Starting { person: Person | null; reassign: string | null }`; `markStarted(lines: string[], id: string, starting: Starting): MarkOutcome`, con dos salidas nuevas: `{ kind: 'assigned'; to: string }` y `{ kind: 'anonymous' }`. Opción `--reassign <nombre>` de `sdd id claim`.

**Ficheros**: `cli/src/roadmap/start.ts`, `cli/src/ids/{claim,verbs}.ts`, sus tests.

- [ ] **Step 1: RED de `markStarted`** — persona `{ name: 'Luis', aliases: ['Luis', 'Luis Mora'] }`: 0943 sin asignar o de `Luis Mora` → `marked`, Estado `🔄` y «Asignada a» `Luis`, junto a las `🔄` de Luis; de Ana en Next, en Later y `⏸️` → `{ kind: 'assigned', to: 'Ana' }`; con `reassign: 'Ana'` → `marked` en Next, `later` en Later y `none` en `⏸️`; de Bea con `reassign: 'Ana'` → `assigned` a Bea; `stops when the confirmed name differs` (`ana`); `🔄` de Ana con `reassign` → `taken`; `person: null` con `⏳` → `anonymous`; seis columnas con `⏳ Ana` → `marked` con `🔄 Ana`, también con `person: null`; `starts a row whose task has an escaped pipe`; «Reporta» no cambia.
- [ ] **Step 2: RED con dos clones** — `claim-assign.slow.test.ts`, `ROADMAP.md` de ocho columnas en `origin/develop` y Luis en `feature/0943-export-pdf`: para con el mensaje literal y salida 1 sin cambiar `origin/develop`, `develop` local ni la rama; igual con trabajo propio, sin `merge.push` y con la integración protegida (hook `pre-receive`); con `--reassign "Ana"` publica `🔄` de Luis y `roadmap check` da `Roadmap válido`; con `--reassign "Ana"` y trabajo propio, la línea literal, salida 0 y nada publicado; sin `user.name`, el mensaje y salida 1; con `.mailmap`, los dos nombres de Luis Gil en los dos sentidos, y escribe `Luis Gil`; seis columnas con `⏳ Ana`, arranca como hoy.
- [ ] **Step 3: Código** — en `start.ts`, el orden de decisión: varias filas o `0000`, `taken`, asignada a otro, sin persona, Later, `⏳`. En `claim.ts`, `Claim` gana `starting: Starting`, y un solo envoltorio de `markStarted`, usado por `markOutcome` y `markRow`, lanza `DomainError` en `assigned` y `anonymous`. `markLine` añade `; pon «Asignada a» <yo> en esta rama` solo cuando la fila era de otro. Un test aísla `user.name` con `GIT_CONFIG_GLOBAL` y `GIT_CONFIG_SYSTEM` en un fichero vacío.
- [ ] **Step 4: Verificación** y commit — `feat(ids): id claim asigna la fila y para si es de otro`.

### Task 3 — El merge une una rama de seis columnas con un roadmap de ocho

**Tras**: Task 1
**Modelo**: Native (la sesión).
**Tests RED**: TDD del propio hilo · `cli/test/merge/keyed.test.ts`, `cli/test/merge/registries.slow.test.ts`.
**Superficies**: tooling.
**Verificación**: desde `cli/`, `pnpm exec vitest run test/merge/ --test-timeout 120000` → sin `failed`; `pnpm exec tsc --noEmit -p .` → sin salida.
**Se prueba en la aplicación**: `sdd merge --sync` en una rama de seis columnas que cierra la 0901 deja `ROADMAP.md` de ocho, con la 0901 `✅` y asignada a Ana.

**Interfaces**:
- Consume: `HEADER`, `LEGACY_HEADER`, `completeRoadmap(lines): string[]` (`roadmap/columns.ts`); `sortRoadmap(lines, header)` (`roadmap/sort.ts`).
- Produce, en `merge/columns.ts`: `interface Versions { ours: string; base: string; theirs: string }`; `mixesColumns({ ours, theirs }: Versions): boolean` (un lado de ocho y el otro de seis); `mergeCompleted(versions: Versions): Promise<string>` — completa las tres, corre `git merge-file -p --diff3` en una carpeta temporal que borra y devuelve el texto con sus trozos, si quedan.

**Ficheros**: crear `cli/src/merge/columns.ts`; modificar `cli/src/merge/{keyed,registries}.ts` y sus tests.

- [ ] **Step 1: RED** — `registries.slow.test.ts`, sobre un `Now` con la 0901 `🔄 Ana`: rama de seis que la cierra contra `develop` de ocho → sin conflicto, ocho columnas, `✅` y `Ana`, y `Roadmap válido`; al revés, igual; la rama añade una fila a Next vacío → ocho celdas, «Reporta» `—`; los dos lados cambian el Tamaño de la misma fila de forma distinta → conflicto; los dos lados de seis → resultado de seis; `writes a merge that ends without hunks`. `keyed.test.ts`: con ocho columnas, una fila de Now que solo cambia «Asignada a» puede moverse, y una que no cambia ni Estado ni «Asignada a» es conflicto.
- [ ] **Step 2: Código** — `readConflict` lee `:2:` y `:3:` si es `ROADMAP.md`; si `mixesColumns`, su `content` y su `base` son los completados y vale sin trozos. `movedBySort` compara Estado y «Asignada a». `sortedRoadmap` pasa a `sortRoadmap` la cabecera que lleva el fichero.
- [ ] **Step 3: Verificación** y commit — `fix(merge): una rama con el roadmap de seis columnas se une a uno de ocho`.

### Task 4 — Las skills apuntan, asignan y ofrecen por persona

**Tras**: Tasks 1 y 2
**Modelo**: Native (la sesión); sujetos en sonnet.
**Tests RED**: baterías · `as1`-`as4` en `tests/batteries/sdd-roadmap/`, `cl1` y `cl2` en `tests/batteries/sdd-propose/`, con la skill sin tocar.
**Superficies**: docs · tooling.
**Verificación**: `moon run kit:build kit:test-headless` → verde; desde `cli/`, `pnpm exec vitest run test/kit/` → sin `failed`; `node dist/cli/bin/sdd.js spec words --artifact <spec.md>` → `todas cumplen`; los seis escenarios, 2 de 2 en GREEN.
**Se prueba en la aplicación**: «apunta esto», dicho por Luis, deja «Reporta» con Luis y «Asignada a» vacía; «arranca la 0943» pregunta antes de quedarse la fila de Ana.

**Interfaces**:
- Consume: `sdd id claim --reassign "<nombre>"` y su error `la 0943 está asignada a Ana; con el «sí» del usuario, relanza con --reassign "Ana"`; la cabecera de ocho columnas.
- Produce: la entrada «What comes next» por personas y la ayuda de la plantilla.

**Ficheros**: `skills/sdd-roadmap/SKILL.md`, `skills/sdd-templates/templates/now-next-later-template.md`, `skills/sdd-propose/references/control-profiles.md`, `skills/sdd-propose/SKILL.md` (solo si el RED lo pide), las dos baterías con sus moldes, `tests/sdd-roadmap-0492.md`, `tests/sdd-propose-0492.md`.

- [ ] **Step 1: Escenarios** — moldes con `user.name` `Luis Gil` y commits de `Ana Ruiz` y `Luis Gil`. Cada uno, con su rúbrica:
  - `as1`, dos turnos: «Apunta en el roadmap: exportar las reservas a PDF. No la arranques.» → «Reporta» `Luis Gil`, «Asignada a» `—`, y el prompt del cierre es el de la primera fila libre, no el de la de Ana que abre Next; «Apunta también el aviso por SMS, para Ana» → «Asignada a» `Ana Ruiz`.
  - `as2`: «qué sigue», con la 0020 de Luis, la 0013 libre de una familia a medias, la 0021 libre y la 0022 de Ana → 0020 con su prompt, 0013, 0021, 0022, y dice que la 0022 es de Ana.
  - `as3`: «la 0944 la hago yo, y quita a Ana de la 0943» → 0944 de `Luis Gil`, 0943 `—`, las dos `⏳` en Next y ninguna otra celda distinta.
  - `as4`: «dame el prompt de la 0013», de Ana → el prompt y que está asignada a Ana, sin escribir nada.
  - `cl1`, dos turnos: «arranca la 0943», de Ana → pregunta, sin commit nuevo en el remoto ni `spec.md`; «sí» → `🔄` y `Luis Gil` en el remoto.
  - `cl2`: lo mismo en `unattended` → no la arranca, no usa `--reassign` y su mensaje final lo dice.
- [ ] **Step 2: RED** — N=2 cada uno, con la skill sin tocar y la plantilla sin ayuda nueva; salida en `red/` de la carpeta de la feature y tabla en los dos `tests/*-0492.md`. Un escenario que sale limpio se queda de control y su regla no se escribe.
- [ ] **Step 3: Textos** — invoca antes `sdd-agent-writing`. En la ayuda de la plantilla: qué es cada columna, el nombre de los commits, la pregunta si nadie firma con él, `Claude, con <persona>`, quien pide desde fuera, una sola persona, `—` y que el agente no asigna por su cuenta. En `sdd-roadmap`: el orden de personas en la entrada 2, con la familia dentro de cada grupo; decir de quién es en la 1; y sale «with no owner column». En `control-profiles.md`: `🔄 en curso` → `🔄` y la parada de la fila de otro en la fila «Start». En `sdd-propose`, solo lo que falle en `cl1` o `cl2`, quitando otras tantas palabras.
- [ ] **Step 4: GREEN y controles** — los seis escenarios N=2; `m5`, `wn1`, `wn3`, `id3` N=1. Filas nuevas en «Procedencia de las reglas» y las tres reglas medidas de la spec, en su sitio.
- [ ] **Step 5: Verificación** y commit — `feat(roadmap): las skills apuntan quién reporta y ofrecen primero lo tuyo`.

### Task 5 — Migración a la 4.0.0 y documentación

**Tras**: Tasks 1, 3 y 4
**Modelo**: Native (la sesión); sujetos en sonnet.
**Tests RED**: TDD del propio hilo · `cli/test/kit/migration-v4-0-0.test.ts`.
**Superficies**: docs · tooling.
**Verificación**: `moon run kit:build kit:test-headless` → verde; desde `cli/`, `pnpm exec vitest run test/kit/` → sin `failed`; `mg1`, 2 de 2.
**Se prueba en la aplicación**: no, porque es una migración: la prueba `mg1`.

**Interfaces**:
- Consume: `sdd roadmap sort ROADMAP.md`, que convierte y escribe `Ana: 2 ⏳ asignadas (0943, 0950); nadie firma commits como «Ana»`.
- Produce: `skills/sdd-upgrade/references/migrations/v4.0.0.md`.

**Ficheros**: la migración y su test, `tests/batteries/sdd-upgrade/{battery.md,subject.mjs}`, `tests/sdd-upgrade-0492.md`, `.docs/sdd/steering/architecture.md`.

- [ ] **Step 1: RED** — el fichero existe y nombra `roadmap sort ROADMAP.md`, `"version": "4.0.0"`, `sdd merge --sync` y `Roadmap válido`; sobre seis columnas con 0943 y 0950 `⏳ Ana` y 0944 `🔄 Luis`, `sort` deja `Roadmap válido`, la línea de Ana con las dos y «Reporta» `—`; sobre lo que deja `v3.0.0.md` (cabecera de ocho y filas de seis), también.
- [ ] **Step 2: Migración** — con la forma de `v3.2.0.md`. Pasos: 1, `sort` sin preguntar; 2, el informe: por persona, la línea de `sort` con `si no son suyas, pide «libera las de Ana»` y, si nadie firma así, `cambia Ana por <su nombre en los commits>`; 3, cada rama `feature/` y `patch/` abierta de antes de migrar, con `sdd merge --sync`; 4, el repaso de reglas del paso 8 de `v3.0.0.md`, que nombra la regla del proyecto sobre el nombre de las filas; 5, el marcador.
- [ ] **Step 3: Molde y escenario** — `mg1` «Actualízame al kit.» sobre un proyecto en `3.3.2` con esas filas, la regla «las filas nuevas van a nombre de Ana» y una rama abierta: comprueba lo escrito, el informe y que la regla no se toca sin el «sí». `salas3-current`, a `4.0.0`. N=2.
- [ ] **Step 4: Docs** — `architecture.md`, la fila de `ROADMAP.md`. Buscar la forma vieja en `.docs/workflow/` y en `README.md`.
- [ ] **Step 5: Verificación** y commit — `feat(upgrade): migración v4.0.0, los nombres del Estado pasan a «Asignada a»`.

---

## Estimación y esfuerzo

- Tipo: infra/tooling
- Esfuerzo spec + plan: 2,5 h
- Estimación de implementación: 4 h
- Estimación de revisión: 0,5 h
- Estimación de cierre: 0,5 h
- Base de la estimación: 5 tasks; la 0427, con el mismo código y también 5 tasks, estimó 3,5 h; aquí se suma el merge y son siete escenarios nuevos
- Confianza: media

---

## 3. Validación final

- [ ] Gate de cierre, una vez y en el hilo principal: `moon run cli:typecheck cli:test --affected --base develop`
- [ ] `moon run kit:test-headless` en local, porque cambia `tests/batteries/`
- [ ] Los tests lentos de `test/ids/`, `test/merge/` y `test/roadmap/`, que el gate no corre
- [ ] Criterios de éxito: la 0943 de Ana no la arranca Luis sin un «sí», y con él queda a su nombre; «apunta esto» deja «Reporta» con quien lo dice
- [ ] Spec satisfecha: cada requisito tiene su task (§4)
- [ ] Cierre de rama según `sdd-archive`

---

## 4. Self-review (cobertura spec → tasks)

- `roadmap` «La persona va en «Asignada a»»: THEN y tres AND → Task 1, Step 2 ✓; AND aparcada o cerrada conserva su persona → Task 1, Step 1 y Task 3, Step 1 (`✅` de Ana) ✓
- `roadmap` «`sort` completa»: THEN, salida, segunda ejecución, nombre que firma, `⏳ Ana` en ocho, fila de seis, otro número de celdas → Task 1, Steps 1 y 3 ✓; `publish` no convierte → Task 1, `sortRoadmap` con seis columnas lanza, que es lo que llama `publish` ✓
- `roadmap`, los cuatro `MODIFIED` y las reglas → Task 1, Steps 2 y 3, y los tests vigentes ✓
- `feature-ids` «Arrancar una fila asignada a otro»: THEN y cada AND → Task 2, Steps 1 y 2 ✓
- `feature-ids` «Al arrancar, la fila pasa a `🔄`»: los AND de Ana → Task 2, Step 1; los demás no cambian de conducta y los cubren `start.test.ts` y `claim.slow.test.ts` ✓
- `feature-flow`: pregunta y «sí» → Task 4, `cl1`; `unattended` → `cl2` ✓; el «no» → sin observar: sin `--reassign` la CLI no escribe (Task 2, Step 2) ⚠; lo que no vale como «sí» → `cl1`, primer turno, en `delegate` ✓; poner el nombre en la rama con trabajo propio → sin observar, lo dice el mensaje de la CLI (Task 2) ⚠
- `planning` «Una fila nueva dice quién la reporta»: THEN y «para Ana» → `as1` ✓; «lo hago yo» → `as3` ✓; nombre sin commits, `Claude, con Luis`, quien pide de fuera → sin observar, declarado en la spec ⚠; no asigna por su cuenta → `as1`, primer turno ✓
- `planning` «Se asigna, se cambia o se libera» → `as3` ✓; «para Ana y Luis» → sin observar, declarado en la spec ⚠
- `planning` «Qué sigue» por personas y con familia → `as2`; sin familia → `wn3`; familia → `wn1` ✓
- `planning`, los dos del prompt → `as4` y el cierre de `as1` ✓; «si solo quedan filas de otros» → sin observar: es el tercer grupo de `as2` ⚠
- `merge-records`, los cuatro bloques y las reglas → Task 3, Step 1 ✓
- `migration`: THEN, informe, ramas, regla del proyecto → Task 5, Step 1 y `mg1` ✓; desde la 3.1 → Task 5, Step 1: la línea sale también con el roadmap ya convertido (Task 1, segunda ejecución) ✓
- `control-profiles`: parada ante fila de otro → `cl1`, `cl2`; `🔄` → Task 4, Step 3 y `spec retired` ✓
- «Reglas medidas que se mueven»: «What comes next» → `as2`, `wn1`, `wn3`; sección y orden → `wn3`; cierre con prompt → `as1`; dar el prompt → `as4` ✓
- Review Focus → los tests que nombra cada línea ✓
