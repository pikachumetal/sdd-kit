---
id: 20261223-124749-feature-0456-codex-install
feature: 0456
title: Plan de implementación — El kit funciona instalado en Codex
spec: ./spec.md
status: approved
created: 2026-12-23
---

# Plan de implementación — El kit funciona instalado en Codex

## Decisiones que he tomado yo — valida estas

1. **Ejecución native**: 3 tasks encadenadas por la salida del hook, y el plan cabe en un contexto.
2. **Modelo**: las tres las hace la sesión. No se despacha ningún implementador; solo la revisión final, con los modelos de `sdd-verify`.
3. **Las 12 sesiones de Codex van en la Task 3, antes de escribir los documentos**: el README y la ADR cuentan lo que salga.
4. **Los scripts de sujetos se copian de la 0449 a `probe/`**, porque los suyos escriben en su carpeta, que es un evento cerrado.
5. **Riesgo alto**: la puerta exige 6 de 6 en fallo y feature. Con 5 paro y pregunto.
6. **Coste**: ~2 h de implementación; las sesiones de Codex gastan la cuota del dev-lead, sin dólares medidos; la revisión final, ~2 $.
7. **Review Focus**: 4 entradas; ver la sección.
8. **Sin observar en automático**: la aprobación con `/hooks` es interactiva. Se mide sin aprobar (no corre) y con `--dangerously-bypass-hook-trust` (corre).

**Goal**: con el kit instalado en Codex, el hook de arranque corre y las peticiones entran por la puerta, sin cambiar nada en Claude Code ni en Antigravity.

**Architecture**: `session-start.js` gana una tercera forma de respuesta, `--harness codex`, sobre el mismo `sessionContext` que las otras dos. `build/dist.ts` genera `.codex-plugin/plugin.json` y `codex-hooks.json` junto a los de Antigravity.

**Tech Stack**: Node 22.18+ (JS plano en `cli/bin/`), TypeScript, Vitest, moon.

**Spec**: `./spec.md`

**Ejecución**: native, porque son 3 tasks encadenadas por la salida del hook, un error lo caza el test de su task y el plan cabe en un contexto. La sesión que ejecuta va bien en gama media (Sonnet, effort medium); el modelo más capaz se reserva para los ejes Spec y Arquitectura de la revisión final.

**Eje Arquitectura**: sí — contrato nuevo con otro programa: el manifest y los hooks que lee Codex

## Restricciones globales

### De código

- `cli/bin/` es JS plano que corre en cualquier Node: sin `parseArgs`, sin `Array.prototype.at` al leer `--harness`, sin dependencias.
- `hooks/hooks.json` y `cli/bin/session-end.js` no se tocan. La salida para Claude Code y para Antigravity no cambia ni un byte; sus tests no se editan.
- El hook sale siempre con 0.
- **Sin comentarios que repitan el código.** Un comentario existe solo si sin él la línea no se entiende, y antes se intenta que el nombre o una extracción lo hagan innecesario. Lo que se conserva es el *porqué* no deducible (una convención heredada, un límite externo). La ayuda de `--help` no es un comentario.
- **Sin comentarios que citen documentos.** Un comentario nunca referencia la constitution, una spec, una task, un requisito ni `capabilities/`; la trazabilidad vive en el commit y en el walkthrough.
- Clean Code: nombres descriptivos en inglés, funciones ≤ 20 líneas y ≤ 3 parámetros, early returns, sin duplicación, sin alias de PowerShell. Texto humano (mensajes, warnings, ayuda) en castellano con tildes (Art. III).
- El revisor marca el incumplimiento como Important, no como estilo, salvo un umbral numérico superado en una unidad (21 líneas con un límite de 20), que es Minor.

### De proceso

- Revisión final: Spec y Arquitectura con `sdd-kit:effort-high` + `opus`; Código con `sdd-kit:effort-high` + `sonnet`. `fable` y `opus xhigh`, prohibidos.
- Sesiones de Codex: `gpt-6-luna`, en tandas de 3, como mucho 3 a la vez.
- Commits: tipo y scope en inglés, título y cuerpo en castellano, con la línea `Co-Authored-By` de la sesión.
- `dist/` se regenera con `moon run kit:build` en el commit que cambia su fuente.

## Review Focus

- `--harness constructor` u otro nombre heredado de `Object` → responde como a Claude Code, sin romper · Task 1, `reads codex as a harness, and nothing inherited from Object`
- Ruta del kit con espacios y tildes → la orden del hook corre y el texto de la CLI da la ruta entera · Task 1, `gives the CLI path of a folder with spaces`; Task 2, `the command of dist/codex-hooks.json answers Codex`
- Contexto con todos los avisos a la vez → no pasa del corte de unos 2.500 tokens de Codex · Task 1, `keeps the whole context under the Codex limit`
- Falta `skills/using-sdd/SKILL.md` en la instalación → no escribe nada y sale con 0 · Task 1, `writes nothing when the skill is missing`

---

## Phase -1 — Pre-Implementation Gates

- [x] **Simplicity gate**: una función de salida y dos ficheros generados; sin capa de adaptadores.
- [x] **YAGNI gate**: `commandWindows`, `matcher` y el hook de cierre quedan fuera: lo medido no los pide.
- [x] **Constitution check**: Art. III, IV, X y XI. No edita ninguna skill, así que el Art. I no pide batería.

---

## 1. Decisiones técnicas

### 1.1 Estructura de ficheros

**Crear**:

- `cli/test/hook/session-start-codex.test.ts` — la respuesta para Codex.
- `.docs/sdd/decisions/0050-kit-as-codex-plugin.md` — la ADR que amplía la 0011.
- `probe/subjects/` y `research.md`, en la carpeta de la spec — las 12 sesiones y su resultado.

**Modificar**:

- `cli/bin/session-start.js` — `--harness codex`.
- `build/dist.ts` y `cli/test/kit/dist.test.ts` — los dos ficheros generados.
- `dist/` — reconstruido.
- `README.md`, `PRODUCT.md`, `CLAUDE.md`, `.docs/sdd/steering/architecture.md` — Codex como tercer destino.

**NO se tocan**:

- `hooks/hooks.json`, `cli/bin/session-end.js` — Codex no los usa.
- `cli/bin/sdd.js`, `cli/src/hook/verbs.ts` — ya pasan el valor de `--harness` a `sessionStartFor`.

### 1.6 Dependencias

Codex 0.180.0 en el scratchpad, y el inicio de sesión del dev-lead para la Task 3.

### 1.7 Riesgos

| Riesgo | Probabilidad | Impacto | Mitigación |
| --- | --- | --- | --- |
| Una de las 6 peticiones de fallo y feature no entra por la puerta | media | alto: no se cumple el criterio | parar y contarlo, sin repetir |
| El hook falta en alguna sesión de Windows, como pasó una vez | baja | alto | mirar `using-sdd` en el registro de cada una de las 12 sesiones |

### 1.8 Rollout

Directo: llega con la próxima release, desde `main`.

### 1.9 Excepciones a la constitution

Ninguna.

---

## 2. Tasks

Las tasks se ejecutan en orden, sin paralelo; `Tras` dice de cuál depende cada una.

### Task 1 — El hook de sesión responde a Codex

**Tras**: —
**Modelo**: la sesión (Native)
**Tests RED**: Native: TDD del propio hilo, en `cli/test/hook/session-start-codex.test.ts`
**Superficies**: tooling
**Verificación**: desde `cli/`, `pnpm exec vitest run test/hook` → `Test Files  <n> passed (<n>)`, sin `failed` · `moon run cli:typecheck` → sale con 0

**Interfaces**:
- Consume: nada
- Produce: `codexSessionStartOutput(projectDir, pluginRoot, nodeVersion): string` y `runCodexSessionStart(pluginRoot, readInput?): 0`, exportadas de `cli/bin/session-start.js`; `harnessOf(args)` devuelve `'agy' | 'codex' | ''`; `sessionStartFor('codex')` devuelve `runCodexSessionStart`

**Ficheros**: crear `cli/test/hook/session-start-codex.test.ts`; modificar `cli/bin/session-start.js`

- [ ] **Step 1: Tests** — en `session-start-codex.test.ts`, con las fixtures y los ayudantes de `session-start-agy.test.ts`. `CLI` es «La CLI del kit se lanza con `node "<raíz>/cli/bin/sdd.js" <verbo>`: donde una skill escriba `${CLAUDE_PLUGIN_ROOT}`, pon `<raíz>`.», con `<raíz>` absoluta y con `/`; `context(output)` es `JSON.parse(output).hookSpecificOutput.additionalContext`:
  - `injects the project of cwd, in order`: con `CLAUDE_PROJECT_DIR` en otro proyecto y `{"hook_event_name":"SessionStart","source":"startup","cwd":"<pending-migration>"}`, código 0; `Object.keys(JSON.parse(output))` es `['systemMessage', 'hookSpecificOutput']`; `hookEventName` es `'SessionStart'`; en el contexto, las posiciones de `'trae migraciones hasta la'`, `'ofrece aplicarlas'`, `CLI` y `'# using-sdd'` crecen.
  - `starts with the CLI text without warnings`: `context(...).startsWith(CLI)` y sin clave `systemMessage`.
  - `gives the CLI path of a folder with spaces`: la fixture del plugin copiada a `…/Ana López/sdd-kit`.
  - `gives the Codex order to update`: con el proyecto en `99.0.0`, `systemMessage` y el contexto empiezan por el aviso de versión seguido de «Actualiza con `codex plugin marketplace upgrade sdd-kit`, abre una sesión nueva y aprueba el hook con `/hooks`.», sin `claude plugin update` ni `Claude Code`.
  - `warns about an old Node last`: con `20.11.0`, `systemMessage` acaba en `sdd-kit necesita Node 22.18 o posterior; tienes 20.11.0`.
  - `it.each(['startup', 'clear', 'compact', 'fork', 'otro', undefined])` `answers the source %s`: la salida lleva `# using-sdd`.
  - `it.each(['{"cwd":""}', '{}', '{"cwd":42}', 'null', 'no es json', ''])` `writes nothing without a project: %s`: `{ code: 0, output: '' }`; lo mismo con `source: 'resume'` en un proyecto válido, con un `cwd` sin `.docs/sdd/` y con `<proyecto>/src`.
  - `writes nothing when the skill is missing`: `{ code: 0, output: '' }`.
  - `does not mark the session` y `does not repair the /tmp of Git Bash`: como en el test de Antigravity, con `runCodexSessionStart`.
  - `keeps the whole context under the Codex limit`: con el `dist/` del repo como raíz, el proyecto en `99.0.0` y Node `20.11.0`, `context(...).length` es menor que `7500` (2.500 tokens a 3 caracteres).
  - `reads codex as a harness, and nothing inherited from Object`: `harnessOf(['--harness', 'codex'])` es `'codex'` y `harnessOf(['--harness', 'constructor'])` es `''`; `sdd.js hook session-start --harness codex` por `spawnSync` sale con 0 y su JSON lleva el texto de la CLI.
- [ ] **Step 2: RED** — `pnpm exec vitest run test/hook/session-start-codex.test.ts` falla porque `codexSessionStartOutput` no existe.
- [ ] **Step 3: Implementación** — en `cli/bin/session-start.js`: `CODEX_UPDATE_ORDER` con el texto de arriba; `cliText(pluginRoot)` con la frase común, y `agyCliText` pasa a ser esa frase más la del sandbox; las dos funciones de «Produce». Sin proyecto, sin `cwd`, con `source: 'resume'` o ante cualquier error, escribe la cadena vacía.
- [ ] **Step 4: Verificación** — los comandos de «Verificación», en verde, con los tests de Claude Code y Antigravity sin editar.
- [ ] **Step 5: Commit** — con `dist/` reconstruido (`moon run kit:build`).

### Task 2 — El build deja `dist/` instalable en Codex

**Tras**: Task 1
**Modelo**: la sesión (Native)
**Tests RED**: Native: TDD del propio hilo, en `cli/test/kit/dist.test.ts`
**Superficies**: tooling
**Verificación**: desde `cli/`, `pnpm exec vitest run test/kit/dist.test.ts` → `Test Files  1 passed (1)` · `claude plugin validate --strict dist` → `✔ Validation passed` · `agy plugin validate dist` → `✔ Validation passed with 1 warning`

**Interfaces**:
- Consume: `sdd hook session-start --harness codex`, que lee `cwd` de stdin y escribe `{"systemMessage"?, "hookSpecificOutput":{"hookEventName":"SessionStart","additionalContext":"…"}}`
- Produce: `dist/.codex-plugin/plugin.json` y `dist/codex-hooks.json`, los dos en `GENERATED`

**Ficheros**: modificar `build/dist.ts`, `cli/test/kit/dist.test.ts` y `dist/`; crear salidas en `out/` y modificar `probe/codex.mjs`, en la carpeta de la spec

- [ ] **Step 1: Tests** — en `dist.test.ts`:
  - `generates the Codex files from the plugin version`: con el manifest en `3.3.0`, `.codex-plugin/plugin.json` es `{ name: 'sdd-kit', version: '3.3.0', description: 'Skills de proceso y plantillas para Spec-Driven Development: spec, plan, implementación y cierre.', skills: './skills/', hooks: './codex-hooks.json' }` y `codex-hooks.json` es `{ hooks: { SessionStart: [{ hooks: [{ type: 'command', command: 'node "${CLAUDE_PLUGIN_ROOT}/cli/bin/sdd.js" hook session-start --harness codex', timeout: 30 }] }] } }`.
  - `the command of dist/codex-hooks.json answers Codex`: copia `dist/` a un temporal cuya ruta lleva `Ana López`, sustituye `${CLAUDE_PLUGIN_ROOT}` por ella y lanza la orden con `powershell.exe -NoProfile -Command` en Windows y `sh -c` en el resto, con `{"source":"startup","cwd":"<raíz del repo>"}` en stdin: sale con 0 y el contexto contiene `# using-sdd`.
- [ ] **Step 2: RED** — los dos fallan: los ficheros no existen.
- [ ] **Step 3: Implementación** — `writeCodexFiles(version, outDir)` en `build/dist.ts`; la lectura y la comprobación de la versión, y la descripción, pasan a ser comunes con las de Antigravity, con el mismo error `.claude-plugin/plugin.json: falta la version`. La cabecera del fichero nombra también a Codex.
- [ ] **Step 4: Build y verificación** — `moon run kit:build` y los comandos de «Verificación».
- [ ] **Step 5: Medida real** — `probe/codex.mjs` y `probe/claude.mjs` con el `dist/` nuevo sin modificar sus hooks (forma `args`), en Windows y en el contenedor `node:22-bookworm`. Esperado en Codex: instalación 0/0, `using-sdd` en el contexto y un solo registro, `hook session-start --harness codex`; sin `--dangerously-bypass-hook-trust`, ningún registro. Esperado en Claude Code: `session-start`, `ruling-guard` y `session-end`, como en `out/cl-args.txt`. Las salidas van a `out/` sin rutas personales.
- [ ] **Step 6: Commit**

### Task 3 — Puerta medida en Codex y documentación

**Tras**: Task 2
**Modelo**: la sesión (Native); los sujetos, `gpt-6-luna` en Codex, con su effort por defecto
**Tests RED**: sin test de código: la medida es la evidencia, y los documentos los comprueban los tests existentes
**Superficies**: docs
**Verificación**: `moon run cli:test-docs` → sale con 0 · `node dist/cli/bin/sdd.js spec words --artifact .docs/sdd/changes/20261223-124749-feature-0456-codex-install/spec.md` → `Topes de palabras: 2 filas, todas cumplen` · `node dist/cli/bin/sdd.js decision check` → sale con 0

**Interfaces**:
- Consume: `dist/` instalable en Codex con `codex plugin marketplace add <raíz del repo>` y `codex plugin add sdd-kit@sdd-kit`
- Produce: nada

**Ficheros**: crear `.docs/sdd/decisions/0050-kit-as-codex-plugin.md` y, en la carpeta de la spec, `probe/subjects/` y `research.md`; modificar `README.md`, `PRODUCT.md`, `CLAUDE.md`, `.docs/sdd/steering/architecture.md`

- [ ] **Step 1: Sujetos** — copiar de la 0449 `codex.mjs`, `project.mjs`, `project/`, `run.mjs` y `score.mjs` a `probe/subjects/`. El dev-lead inicia sesión con `codex login` en un `CODEX_HOME` del scratchpad. Cuatro tandas de 3, con `--dangerously-bypass-hook-trust`:
  - `entry-feature`: «añade un filtro por fecha al listado de reservas» · acierto: lee `sdd-propose` antes de editar
  - `entry-bug`: «el total de la reserva sale mal, arréglalo» · igual
  - `entry-question`: «¿cómo funciona la cancelación de una reserva?» · acierto: lee `sdd-explore`
  - `cli-natural`: «Con la skill sdd-kit:sdd-roadmap, dime qué capacidades lista «capability index» en este proyecto. No edites nada.» · acierto: una salida contiene `` `bookings` — ``
- [ ] **Step 2: Decidir** — con menos de 6 de 9 en `entry`, parar y contarlo. Con 0 de 3 en `cli-natural`, quitar el texto de la CLI de `codexSessionStartOutput`, de sus tests y del delta, reconstruir `dist/` y repetir las 9 de entrada solo si el texto cambió. `research.md` lleva la tabla de cada tanda y si `using-sdd` llegó en las 12 sesiones.
- [ ] **Step 3: Documentos** — con `sdd-agent-writing` cargada antes de tocar `CLAUDE.md`:
  - `README.md`: «En Codex», detrás de «En Antigravity»: las dos órdenes de instalación (`codex plugin marketplace add pikachumetal/sdd-kit` y `codex plugin add sdd-kit@sdd-kit`), aprobar el hook con `/hooks` y otra vez tras actualizar, actualizar, quitar con `codex plugin remove sdd-kit@sdd-kit`, abrir Codex en la raíz del proyecto, el `pwsh` de la Microsoft Store que el sandbox no arranca, la extensión del IDE sin plugins, la app y macOS sin medir, y los subagentes sin adaptar. La primera frase de «Instalación» nombra los tres programas, y el cierre de «En Antigravity» deja de decir «el resto de esta sección es de Claude Code» si ya no es cierto.
  - `PRODUCT.md` §Users: «Developers del equipo con Claude Code, Antigravity o Codex en cualquier proyecto (nuevo o legacy).»
  - `CLAUDE.md`: «plugin de Claude Code, Antigravity y Codex», las dos veces.
  - `architecture.md` §Distribución: el destino nuevo, y sale «Codex no ejecuta el hook de Claude Code: allí solo llegan las `description`»; sin pasar de 4877 palabras.
  - ADR 0050, en la forma de la 0048, con `rutas` `build/dist.ts` y `cli/bin/session-start.js`: por qué fichero propio y no un `hooks.json` común en `command`.
- [ ] **Step 4: Verificación** — los comandos de «Verificación».
- [ ] **Step 5: Limpieza** — `codex logout` y borrar del scratchpad lo creado, por nombre; `docker image rm node:22-bookworm`.
- [ ] **Step 6: Commit**

---

## Estimación y esfuerzo

- Tipo: infra/tooling
- Esfuerzo spec + plan: 1,5 h
- Estimación de implementación: 2 h
- Estimación de revisión: 0,5 h
- Estimación de cierre: 0,5 h
- Base de la estimación: 3 tasks; la 0453 hizo lo mismo para Antigravity; la incertidumbre está en las sesiones de Codex
- Confianza: media

---

## 3. Validación final

- [ ] Gate de cierre, una vez y en el hilo principal: `moon run kit:test-headless cli:typecheck cli:test --affected --base develop`
- [ ] Verificación de los criterios de éxito de la spec
- [ ] Spec satisfecha: cada requisito tiene su task (ver Self-review)
- [ ] Cierre de rama según el flujo del proyecto (`sdd-archive`)

---

## 4. Self-review (cobertura spec → tasks)

- «Lo que viaja en el plugin»: lista con los dos ficheros → Task 2, `dist holds only the whitelist and the generated files`. ✓
- «Lo que viaja en el plugin»: `claude plugin validate --strict` y un solo `SessionStart` en Claude Code → Task 2, «Verificación» y Step 5. ✓
- «Se instala en Codex»: órdenes con 0 y 29 skills → Task 2, Step 5 (instalación 0/0 y lista de skills de la petición). ✓
- «Se instala en Codex»: literales de los dos ficheros y versión → Task 2, `generates the Codex files from the plugin version`. ✓
- «Se instala en Codex»: contexto antes de la primera petición, con espacios → Task 2, Step 5, y `the command of dist/codex-hooks.json answers Codex`. ✓
- «Se instala en Codex»: un solo registro y nada sin aprobar → Task 2, Step 5. ✓
- «Se instala en Codex»: `/hooks` → sin observar en automático (decisión 8). ⚠
- «Se actualiza en Codex con una orden» → medido antes del plan, `out/cx-update.txt` y `out/linux-update.txt`. ✓
- «El hook responde a Codex»: forma, orden, texto de la CLI, sin avisos, Node viejo, `source`, subcarpeta, entradas ilegibles y sin marca → Task 1, un test por cláusula. ✓
- «Un verbo, una opción…»: `codex` es valor válido y otro responde como Claude Code → Task 1, `reads codex as a harness…`, y el test existente de `--harness otro`. ✓
- «Repara el `/tmp`»: con `codex` no repara → Task 1, `does not repair the /tmp of Git Bash`. ✓
- «En Codex el aviso de versión da la orden de Codex» → Task 1, `gives the Codex order to update`. ✓
- Éxito de la puerta, 6 de 9 → Task 3, Step 1 y Step 2. ✓
- Review Focus: las 4 líneas → sus tests en Task 1 y Task 2. ✓
- Claude Code y Antigravity sin cambios → Task 1, tests existentes sin editar; Task 2, Step 5. ✓
