---
id: 20261130-193620-feature-0354-kit-critical-path
feature: 0354
title: Plan de implementación — El kit se aplica su propio camino crítico
spec: ./spec.md
status: approved
created: 2026-11-30
---

# Plan de implementación — El kit se aplica su propio camino crítico

## Decisiones que he tomado yo — valida estas

1. Modelo y effort: Native, la sesión implementa las tres tasks. Revisión final: Spec opus+high y Código sonnet+high; sin eje Arquitectura (ver abajo).
2. Ejecución: native (ver la línea `Ejecución`).
3. El check se parte en funciones puras exportadas (lectura del JSON, de la lista y del diff, clasificación, órdenes de `--extras --run`) y una capa fina que llama a `git` y a Vitest. El test de la Task 1 crea un repo git temporal y no lanza Vitest: inyecta el JSON.
4. La fila de poda se apunta con `sdd-roadmap` en la Task 2, como pide la regla de la sesión para todo cambio de roadmap.
5. La Task 3 solo propone filas: no escribe `.docs/sdd/steering/critical-path.md` (decisión 13 de la spec). Tras ella, parada para el dev-lead.
6. Riesgo alto: la clasificación de la decisión 5 contra un diff real; lo fija el test con repo temporal.
7. Coste estimado: ~3 h de implementación, sin sujetos; la revisión final, 2 ejes (~3 $).
8. Review Focus: 5 entradas que la spec no fija, con su comportamiento esperado; ver la sección.

**Goal**: un check del camino crítico para los `*.slow.test.ts` de la CLI, declarado en `operations.md`, que corre en el CI y en el cierre, y la propuesta de su lista.

**Architecture**: `tests/critical-path/check.ts`, como `tests/skill-size/check.ts`: funciones puras que clasifican y una función `runCheck` que reúne `vitest list --json`, `git merge-base`, `git show` y `git diff -U0`. Lo lanza `moon run kit:critical-path`.

**Tech Stack**: Node (proto, `.prototools`) con TypeScript por type stripping, Vitest 5.0.3, git y moon.

**Spec**: `./spec.md`

**Ejecución**: native, porque son 3 tasks y solo la Task 1 tiene código: la 2 consume el nombre de la tarea y la 3 la forma del id, un error lo cazan el unitario y la corrida real, y el plan cabe en un contexto. Si esta sesión se retomó tras una compactación (empieza por «This session is being continued from a previous conversation») y quedan dos o más tasks sin su línea `complete` en el ledger, no las hagas tú: invoca `sdd-implement-subagent` y despacha con él las que quedan sobre el mismo ledger. La sesión que ejecuta va bien en gama media (Sonnet, effort medium); el modelo más capaz se reserva para los ejes Spec y Arquitectura de la revisión final.

**Eje Arquitectura**: no — un check del repo más, en el patrón de `tests/<nombre>/check.ts` + `kit:<nombre>`, sin dependencias nuevas ni módulos de la CLI.

## Restricciones globales

### De código

- Art. X, literal: **Sin comentarios que repitan el código.** Un comentario existe solo si sin él la línea no se entiende, y antes se intenta que el nombre o una extracción lo hagan innecesario. Lo que se conserva es el *porqué* no deducible (una convención heredada, un límite externo). La ayuda de `--help` no es un comentario. **Sin comentarios que citen documentos.** Un comentario nunca referencia la constitution, una spec, una task, un requisito ni `capabilities/`; la trazabilidad vive en el commit y en el walkthrough. Clean Code: nombres descriptivos en inglés, funciones ≤ 20 líneas y ≤ 3 parámetros, early returns, sin duplicación, sin alias de PowerShell. Texto humano (mensajes, warnings, ayuda) en castellano con tildes (Art. III).
- Prefijos de salida, literales: `test-ilegible:`, `sin-lista:`, `fila-sin-test:`, `fuera:`, `ya-en-base:`, `lista-tocada:`, `sin-base:`.
- Ruta de la lista: `.docs/sdd/steering/critical-path.md`.
- Vitest se lanza con `process.execPath` y `cli/node_modules/vitest/vitest.mjs`, nunca con `pnpm` ni con shell.

### De proceso

- Política de modelos: Native, sin despachos por task; revisión final en ejes con `sdd-kit:effort-high` (Spec opus, Código sonnet).
- Commits: tipo/scope en inglés, título y cuerpo en castellano; un commit por task; atribución `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## Review Focus

- `vitest list` devuelve un `file` con `\` de Windows o con mayúsculas de unidad distintas → el id usa la ruta relativa a `cli/test` con `/` · Task 1, `normaliza la ruta de Windows`
- La lista tiene filas con la barra final omitida o sangría, o celdas de Test vacías → cuentan los ids entre backticks de la columna Test, una fila sin id sale `fila-sin-test: <fila>` con salida 1 (pasada de fix) y una tabla sin filas es `sin-lista:` · Task 1, `lee los ids de la columna Test`, `una fila sin id en la columna Test es ilegible`
- Un fichero borrado por la rama que contenía un test de la lista → `fila-sin-test:` con salida 1 · Task 1, `fila sin su test`
- Un título con `>` dentro de una cadena (`'a > b'`) → el id cambia todos los ` > ` por ` › `, y la condición (b) busca entre comillas cualquier final del `name` (`'b'`, `'a > b'`), porque `vitest list` no distingue el ` > ` del título del que une los describe · Task 1, `título con > dentro de la cadena` (pasada de fix)
- La rama no toca `cli/test` → ningún `fuera:`, salida 0 · Task 1, `base igual que la rama`

---

## Phase -1 — Pre-Implementation Gates

- [x] **Simplicity gate**: un script con funciones puras, sin dependencia nueva.
- [x] **YAGNI gate**: sin `fila-nueva:`, `freno-modificado:` ni hook.
- [x] **Brownfield gate**: sigue el patrón de `tests/skill-size/check.ts`; no toca la CLI.
- [x] **Constitution check**: Art. X en el código; Art. I no aplica (sin skills editadas); Art. XI: `critical-path.md` es documento de estado con su fila en `architecture.md`.

---

## 1. Decisiones técnicas

### 1.1 Estructura de ficheros

**Crear**:

- `tests/critical-path/check.ts` — el check.
- `cli/test/kit/critical-path.test.ts` — su test, en `cli:test`.
- `.docs/sdd/changes/20261130-193620-feature-0354-kit-critical-path/proposed-critical-path.md` — la propuesta de lista.

**Modificar**:

- `moon.yml` — tarea `critical-path`.
- `.github/workflows/ci.yml` — `kit:critical-path` en el `lock run`.
- `.docs/sdd/steering/operations.md` — «Suites», «Camino crítico», «Tests de feature», «CI de la base».
- `cli/test/kit/word-budget.test.ts` — tope de `operations.md` a 20927.
- `ROADMAP.md` — fila de poda en Next.

**NO se tocan**:

- `skills/` y `dist/` — el cierre ya sabe leer «Camino crítico».
- `.docs/sdd/steering/critical-path.md` — lo pega el dev-lead.
- `.githooks/pre-commit` — el check no corre ahí.

### 1.6 Dependencias

Ninguna nueva.

### 1.7 Riesgos

| Riesgo | Probabilidad | Impacto | Mitigación |
| --- | --- | --- | --- |
| `git diff -U0` da números de línea distintos de `location` (CRLF, renombres) | media | un `fuera:` falso o perdido | test con repo temporal; `--no-renames` y `-U0` |
| El CI no tiene `develop` local | alta | merge-base vacío | la receta con `origin/develop`, y `fetch-depth: 0` ya está |

### 1.8 Rollout

Directo: entra con el merge; el primer cierre que lo usa es el de esta feature.

### 1.9 Excepciones a la constitution

Ninguna.

---

## 2. Tasks

Las tasks se ejecutan en orden, sin paralelo; `Tras` dice de cuál depende cada una.

### Task 1 — El check y su test

**Tras**: —
**Modelo**: Native, la sesión.
**Tests RED**: hilo principal · `cli/test/kit/critical-path.test.ts`
**Superficies**: tooling
**Verificación**: `pnpm exec vitest run test/kit/critical-path.test.ts` desde `cli/` → `Tests  N passed (N)`; `moon run kit:critical-path` → `sin-lista: .docs/sdd/steering/critical-path.md` y salida 1 (la lista aún no existe).
**Se prueba en la aplicación**: no, porque herramientas del repo.

**Interfaces**:
- Consume: nada.
- Produce: la tarea `kit:critical-path`; el formato de id `<ruta relativa a cli/test con /> › <name de vitest list con ' > ' cambiado por ' › '>`; `--extras` (lista los `fuera:`) y `--extras --run`.

**Ficheros**: crear `tests/critical-path/check.ts`, `cli/test/kit/critical-path.test.ts`; modificar `moon.yml`.

- [ ] **Step 1: Tests RED** en `cli/test/kit/critical-path.test.ts`, importando de `../../../tests/critical-path/check.ts`. Unitarios contra las funciones puras:
  - `normaliza la ruta de Windows`: `readVitestList([{ name: 'a > b', file: 'D:\\r\\cli\\test\\merge\\x.slow.test.ts', location: { line: 3, column: 1 } }], 'D:/r/cli/test')` → `tests` `[{ id: 'merge/x.slow.test.ts › a › b', file: 'merge/x.slow.test.ts', line: 3, title: 'b' }]`.
  - `JSON sin campos`: un elemento sin `location` → `unreadable` no vacío; `classify` emite `test-ilegible:` y `exitCode` 1.
  - `lee los ids de la columna Test`: una tabla con cabecera de la plantilla y dos filas → los dos ids; una tabla sin filas → `[]`.
  - `addedLines`: un `git diff -U0` con `@@ -4,0 +5,2 @@` y `@@ -10 +12 @@` → `{5, 6, 12}`.
  - Clasificación, con `classify({ tests, listIds, base })`, donde `base` es `{ isHead, fileText(file), added(file) }` (`added` devuelve `'new'` o un `Set<number>`):
    - `sin lista` → `['sin-lista: .docs/sdd/steering/critical-path.md', …]`, salida 1.
    - `fila sin su test` → `fila-sin-test: <id>`, salida 1.
    - `test nuevo fuera de la lista` (fichero `'new'`) → `fuera: <id>`, salida 1, `extras` con ese test.
    - `retoque de línea de un test de la base` (línea añadida, título literal en el texto base) → `ya-en-base: <id>`, salida 0.
    - `renombre` (línea añadida, título ausente del texto base) → `fuera:`.
    - `título interpolado que la rama no toca` (línea no añadida, título ausente del texto base) → `ya-en-base:`.
    - `id repetido con una instancia de la base` → `ya-en-base:`, no `fuera:`.
    - `base igual que la rama` (`isHead: true`) → solo líneas de la lista; sin `ya-en-base:` ni `fuera:`.
    - `sin base` (`base: null`) → `sin-base: no encuentro develop ni origin/develop`, y sigue vigilando la lista.
    - `lista tocada` (`listChanged: true`) → `lista-tocada: .docs/sdd/steering/critical-path.md`, salida 0 si no hay otro hallazgo.
  - `extrasCommands`: un `fuera:` en un fichero nuevo y otro `deniega %s` en uno viejo → dos órdenes: `['run', 'merge/new.slow.test.ts', '--test-timeout', '120000']` y `['run', 'kit/old.slow.test.ts', '-t', '^deny-kill\\.mjs deniega .*$', '--test-timeout', '120000']`. El nombre que casa `-t` es el `name` con ` > ` cambiado por espacio; sin `fuera:`, `[]`.
  - Repo temporal (`git init`, commit en `develop`, rama con un `*.slow.test.ts` nuevo y un retoque de un test viejo, `GIT_CEILING_DIRECTORIES` como `cli/test/temp-setup.ts`): `gitBase(repoRoot)` devuelve un `base` cuyo `added` da `'new'` para el fichero nuevo y la línea retocada del viejo; con `develop` atrasado y `origin/develop` delante (un `update-ref refs/remotes/origin/develop`), el merge-base es el de `origin/develop`.
- [ ] **Step 2: Implementación** en `tests/critical-path/check.ts`:
  - `readVitestList(json: unknown, cliTestDir: string): { tests: ListedTest[]; unreadable: string[] }` con `ListedTest = { id: string; file: string; line: number; title: string; name: string }`.
  - `readListIds(markdown: string): string[] | null` — `null` sin fichero (lo decide quien llama), `[]` sin filas.
  - `addedLines(diffU0: string): Set<number>`.
  - `classify(input: ClassifyInput): { lines: string[]; exitCode: 0 | 1; extras: ListedTest[] }`, `ClassifyInput = { tests; unreadable; listIds; listChanged; base: BaseView | null }`.
  - `extrasCommands(extras: ListedTest[], base: BaseView): string[][]` — `-t` con el `name` escapado y `%s`, `%d`, `%i`, `%j`, `%o`, `$\w+` a `.*`.
  - `gitBase(repoRoot: string): BaseView | null` — `git merge-base HEAD develop <origin/develop si existe>`; `isHead` si el merge-base es `HEAD`; `fileText` con `git show <mb>:cli/test/<file>`; `added` con `git diff -U0 --no-renames <mb> -- cli/test/<file>` (fichero ausente en la base → `'new'`).
  - `runCheck(args: string[], repoRoot: string): number` — lanza `vitest list slow.test --json` con `process.execPath`, `cwd: cli`, quita `SDD_KIT_HEADLESS` del entorno; `listChanged` con `git diff --quiet <mb> -- .docs/sdd/steering/critical-path.md`; `--extras` imprime los ids `fuera:`; `--extras --run` lanza cada orden de `extrasCommands` y sale con la peor; sin `fuera:`, «sin tests de feature» y 0.
  - Guardia `if (resolve(process.argv[1] ?? '') === import.meta.filename)` como `tests/skill-size/check.ts`, con salida por `console.log`.
  - `moon.yml`: tarea `critical-path`, `command: node`, `args: [tests/critical-path/check.ts]`, `options: cache: false`, con un comentario de una línea: la base es estado de git, no un input de moon.
- [ ] **Step 3: Verificación** — los dos comandos de «Verificación».
- [ ] **Step 4: Commit de la task** — `feat(kit): check del camino crítico sobre vitest list`.

### Task 2 — Declararlo en operations.md, el CI y el roadmap

**Tras**: Task 1
**Modelo**: Native, la sesión.
**Tests RED**: hilo principal · `cli/test/kit/word-budget.test.ts` (el tope de `operations.md` pasa de 20785 a 20927; rojo antes del texto si se escribe primero el texto, verde tras subir el tope)
**Superficies**: docs · tooling
**Verificación**: `pnpm exec vitest run test/kit/word-budget.test.ts` desde `cli/` → `Tests  N passed (N)`; `moon run kit:roadmap` → salida 0; `moon run kit:critical-path` cronometrado (el `~3 s` del texto).
**Se prueba en la aplicación**: no, porque docs y CI del repo.

**Interfaces**:
- Consume: `kit:critical-path` y `moon run kit:critical-path -- --extras --run` (Task 1).
- Produce: «Camino crítico» y «Tests de feature» en `operations.md`, que lee el paso 6 de `sdd-archive`.

**Ficheros**: modificar `.docs/sdd/steering/operations.md`, `cli/test/kit/word-budget.test.ts`, `.github/workflows/ci.yml`, `ROADMAP.md`.

- [ ] **Step 1: Medir** `cli:test` y `kit:test-headless` (una pasada de cada una con `moon run`) para la duración de «Suites»; `cli:test-slow`, ~8 min (500 s en la 0233, 619 tests en verde hoy); `cli:test-min`, 6-9 min.
- [ ] **Step 2: `operations.md`** — sustituye la línea 14 («Niveles de las suites…») por este texto, con las duraciones medidas:

  ```text
  - **Suites**:
    - `kit:test-headless` · `moon run kit:test-headless` · ~60 s · integración
    - `cli:test` · `moon run cli:test` · ~<medido> · unitario
    - `cli:test-slow` · `moon run cli:test-slow` · ~8 min · integración
    - `cli:test-min` · `moon run cli:test-min` · 6-9 min · integración
  - **Camino crítico**: `moon run kit:critical-path` · cubre `cli:test-slow`; la lista, en `.docs/sdd/steering/critical-path.md`, que solo edita una persona. En la base quedan los tests de las otras suites y los de la lista; los demás `*.slow.test.ts` son de feature y el cierre los borra. Lee `vitest list` (~3 s); lo corren el CI de cada push y el cierre, nunca el pre-commit ni el gate de cierre, porque con los tests de la rama dentro sale con 1.
  - **Tests de feature**: `moon run kit:critical-path -- --extras --run`.
  ```

  En «CI de la base» (línea 13), `kit:critical-path` entra en la lista de tareas que corre.
- [ ] **Step 3: tope** — `word-budget.test.ts`: `'.docs/sdd/steering/operations.md': 20927`.
- [ ] **Step 4: CI** — `.github/workflows/ci.yml`, la última línea pasa a `node cli/bin/sdd.js lock run -- moon run kit:test-headless cli:typecheck cli:test-min kit:copies kit:own kit:skill-size kit:critical-path`.
- [ ] **Step 5: Roadmap** — con `sdd-roadmap`, fila en Next: «Podar los `*.slow.test.ts` fuera de `critical-path.md`», carril patch, Requisitos 0354, Origen la decisión 16 de la spec de la 0354.
- [ ] **Step 6: Verificación** — los comandos de «Verificación».
- [ ] **Step 7: Commit de la task** — `docs(sdd): camino crítico del kit en operations.md, el CI y el roadmap`.

### Task 3 — Propuesta de la lista

**Tras**: Task 1
**Modelo**: Native, la sesión.
**Tests RED**: no aplica: documento de propuesta; lo verifica el check (Step 3).
**Superficies**: docs
**Verificación**: un `.mjs` del scratchpad que lee la propuesta con `readListIds` y los ids de `vitest list` con `readVitestList` (Task 1), e imprime los ids de la propuesta que no existen → `faltan: 0`.
**Se prueba en la aplicación**: no, porque docs.

**Interfaces**:
- Consume: el formato de id y `readListIds` (Task 1).
- Produce: `proposed-critical-path.md`, que el dev-lead revisa y pega como `.docs/sdd/steering/critical-path.md`.

**Ficheros**: crear `.docs/sdd/changes/20261130-193620-feature-0354-kit-critical-path/proposed-critical-path.md`.

- [ ] **Step 1: Evidencia** — por cada `*.slow.test.ts`, los tickets de `.docs/sdd/field-reports/` que lo nombran (`grep -l`), y en cada uno, si cuenta un rojo que ese test cazó (criterio B, con dos o más) o una rotura del merge, del id o del roadmap que pierde lo guardado (A). Arnés: los tests que impiden verdes falsos (`kit/git-env`, `kit/hooks` y los que el ticket señale).
- [ ] **Step 2: Escribir** la propuesta con la cabecera y la tabla de `critical-path-template.md` (`Nivel | Camino | Crit. | Test | Evidencia`), Nivel `integración`, un test por camino, el id en backticks; Evidencia con el ticket (`field-reports/<fichero>` §n) o el porqué del arnés. Al final, «Candidatas C», una lista aparte de caminos felices sin evidencia, para que elija el dev-lead. Una línea de cabecera con el total y lo que pesan sus ficheros en la medida del 2026-11-30.
- [ ] **Step 3: Verificación** — el comando de «Verificación».
- [ ] **Step 4: Commit de la task** — `docs(sdd): propuesta de la lista del camino crítico del kit`.

**Tras la Task 3: parada** (decisión 13 de la spec). El dev-lead revisa la propuesta y pega `.docs/sdd/steering/critical-path.md`. Después, la evidencia sobre el repo real: `moon run kit:critical-path` (salida 0) y con una fila de un test inexistente en una copia de trabajo (`fila-sin-test:`, salida 1), deshecha con un Edit inverso.

---

## Estimación y esfuerzo

- Tipo: infra/tooling
- Esfuerzo spec + plan: 1,5 h
- Estimación de implementación: 3 h
- Estimación de revisión: 0,5 h
- Estimación de cierre: 0,5 h
- Base de la estimación: 3 tasks; la 1 con código y repo temporal (~1,5 h), la 3 de lectura de tickets (~1 h); la 0349, docs, salió a 3 h frente a 6.
- Confianza: media

---

## 3. Validación final

- [ ] Gate de cierre, una vez y en el hilo principal: `moon run kit:test-headless cli:typecheck cli:test --affected --base develop`
- [ ] Verificación de los criterios de éxito de la spec (Intent)
- [ ] Spec satisfecha: cada requisito tiene su task (ver Self-review)
- [ ] Cierre de rama según el flujo del proyecto (`sdd-archive`)

---

## 4. Self-review (cobertura spec → tasks)

- Check sobre la salida de Vitest (decisión 2) → Task 1, `normaliza la ruta de Windows`, `JSON sin campos`. ✓
- Falla si falta un test de la lista (Hecho) → Task 1, `fila sin su test`; evidencia real tras la parada. ✓
- Ids y `test.each` (decisión 3) → Task 1, `normaliza…`, `id repetido…`, `extrasCommands`. ✓
- Prefijos y salidas (decisión 4) → Task 1, los diez casos de clasificación. ✓
- «Lo añade la rama» (decisión 5) → Task 1, `retoque…`, `renombre`, `título interpolado…`, repo temporal. ✓
- Base con `origin/develop` (decisión 6) → Task 1, repo temporal con `develop` atrasado. ✓
- `--extras --run` en dos invocaciones (decisión 7) → Task 1, `extrasCommands`. ✓
- Dónde corre (decisión 9) → Task 2, Step 4 (`ci.yml`); sin pre-commit: `.githooks/pre-commit` no se toca. ✓
- «Suites», «Camino crítico», «Tests de feature», «CI de la base» (decisiones 10 y 11) → Task 2, Steps 2 y 3. ✓
- operations.md dice qué gate lo corre y cuánto tarda (Hecho) → Task 2, Step 2 y su cronometraje. ✓
- Lista propuesta (decisión 12) → Task 3. ✓
- Parada de la lista (decisión 13) → tras la Task 3. ✓
- Fila de poda (decisión 16) → Task 2, Step 5. ✓
- Tope de palabras → Task 2, Step 3. ✓
- Review Focus → Task 1, los cinco tests nombrados. ✓
