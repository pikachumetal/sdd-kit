---
id: 20261222-110103-feature-0453-antigravity-install
feature: 0453
title: Plan de implementación — El kit se instala en Antigravity (agy) desde dist/
spec: ./spec.md
status: approved
created: 2026-12-22
---

# Plan de implementación — El kit se instala en Antigravity (`agy`) desde `dist/`

## Decisiones que he tomado yo — valida estas

1. **Modelo y effort**: las tres tasks las hace el hilo; no hay despachos de implementación. Revisión final: Spec en `opus`, Código en `sonnet` y Arquitectura en `opus`, los tres con `sdd-kit:effort-high`.
2. **Ejecución**: native. Son 3 tasks encadenadas y caben en un contexto.
3. **El hook calcula una vez y pinta dos veces**: `sessionContext` da avisos, orden y skill; cada programa tiene su función de salida. Los tests de Claude Code no se tocan.
4. **`buildDist` genera los ficheros de `agy` solo si copia `.claude-plugin/plugin.json`**: sin manifest no hay versión de la que partir, y los tests de árboles mínimos siguen igual.
5. **La comprobación con `agy` es un script de la carpeta de la feature**, `install.mjs`, con su salida en `out/`. No va a la suite: la CI no tiene `agy`.
6. **Riesgo alto**: ninguno. Lo no observable aquí es una conversación real de `agy`, macOS y Linux, como dice la spec.
7. **Coste estimado**: ~1,2 h de implementación; ~3-6 $ de revisión final y ~0,03 $ de la sesión en Haiku.
8. **Review Focus**: 5 entradas que la spec no fija, con su comportamiento esperado; ver la sección.

**Goal**: `agy plugin install` de `dist/` deja un hook que da contexto, avisos y la orden de la CLI, sin cambiar Claude Code.

**Architecture**: `build/dist.ts` genera el manifest y el `hooks.json` de `agy` a partir de la versión de `.claude-plugin/plugin.json`. `session-start.js` separa el cálculo del contexto de su salida, y `sdd.js` elige la salida con `--harness agy` antes de cargar TypeScript, para que funcione con Node viejo.

**Tech Stack**: Node ≥ 22.18, JS plano en `cli/bin/`, TypeScript sin compilar en `build/`, Vitest.

**Spec**: `./spec.md`

**Ejecución**: native, porque son 3 tasks encadenadas por el argumento `--harness agy`, un error lo caza el test de su task o la instalación real, y el plan cabe en un contexto. La sesión que ejecuta va bien en gama media (Sonnet, effort medium); el modelo más capaz se reserva para los ejes Spec y Arquitectura de la revisión final.

**Eje Arquitectura**: sí — contrato nuevo con otro programa: `dist/hooks.json`, el manifest de `agy` y la salida `injectSteps`.

## Restricciones globales

### De código

- `cli/bin/*.js` es JS plano, sin dependencias, y corre con Node 20.11.0 sin cargar `src/`.
- Claude Code recibe lo mismo que hoy, byte a byte: los tests de `cli/test/hook/` que existen no se editan.
- El hook nunca corta el arranque: sale siempre con 0.
- La versión del plugin vive solo en `.claude-plugin/plugin.json`.
- Sin comentarios que repitan el código. Un comentario existe solo si sin él la línea no se entiende, y dice el porqué no deducible.
- Sin comentarios que citen documentos: ni constitution, ni spec, ni task, ni requisito, ni `capabilities/`.
- Clean Code: nombres en inglés, funciones ≤ 20 líneas y ≤ 3 parámetros, early returns, sin duplicación. Texto humano en castellano con tildes.

### De proceso

- Nunca `python`, `$TEMP` ni borrados por comodín; temporales, en el scratchpad de la sesión.
- `agy` queda como estaba: el script no toca un `sdd-kit` ya instalado y desinstala siempre el suyo.
- Commits con tipo y scope en inglés, título y cuerpo en castellano, y la línea `Co-Authored-By` de la sesión.

## Review Focus

- `cwd` vacío: el hook corre en la raíz del plugin, así que resolverlo daría una carpeta que no es el proyecto → `{}` · Task 1, `writes an empty object without a project`
- `cwd` que no es texto (`42`) o entrada `null` → `{}` · Task 1, el mismo test
- Falta `skills/using-sdd/SKILL.md` en la instalación → `{}` y 0, no una salida a medias · Task 1, `writes an empty object when the skill is missing`
- Aviso de versión y de migraciones a la vez → la frase que pide contarlos sale una sola vez, tras el último · Task 1, `asks once to tell the user, after the last warning`
- `--harness` repetido entre otros argumentos o al final sin valor → responde como a Claude Code · Task 1, `reads the harness only from its value`

---

## Phase -1 — Pre-Implementation Gates

- [x] **Simplicity gate**: dos funciones de salida sobre un cálculo; sin capa de adaptadores.
- [x] **YAGNI gate**: sin registro de programas ni opciones para un tercero.
- [x] **Brownfield gate**: la salida de Claude Code no cambia; el refactor es el mínimo para no duplicar los avisos.
- [x] **Constitution check**: Art. V (versión en un sitio), X (código) y XI (documentos acotados).

---

## 1. Decisiones técnicas

### 1.1 Estructura de ficheros

**Crear**:

- `cli/test/hook/session-start-agy.test.ts` — respuesta para `agy`.
- `.docs/sdd/changes/20261222-110103-feature-0453-antigravity-install/install.mjs` — instala, compara, lanza el hook y desinstala.
- `.docs/sdd/decisions/0048-kit-as-antigravity-plugin.md` — la ADR.

**Modificar**:

- `cli/bin/session-start.js`, `cli/bin/sdd.js`, `cli/src/hook/verbs.ts` — hook y argumento.
- `build/dist.ts`, `cli/test/kit/dist.test.ts` — ficheros generados. `dist/`, reconstruido.
- `README.md`, `CLAUDE.md`, `PRODUCT.md`, `.docs/sdd/steering/architecture.md`.

**NO se tocan**:

- `hooks/hooks.json` y `.claude-plugin/` — son los de Claude Code.
- `skills/**` — `${CLAUDE_PLUGIN_ROOT}` se queda; el contexto lo traduce.
- `cli/test/hook/session-start.test.ts` y `session-start-missing.test.ts` — prueban que Claude Code sigue igual.

### 1.6 Dependencias

`agy` 1.6.2 y Claude Code instalados en la máquina, solo para la comprobación de la Task 2.

### 1.7 Riesgos

| Riesgo | Probabilidad | Impacto | Mitigación |
| --- | --- | --- | --- |
| Claude Code lee `dist/hooks.json` y arranca dos hooks | baja | medio | sesión en Haiku con `--plugin-dir dist`, contando `SessionStart` |
| `agy` transforma algún fichero al instalar | baja | alto | comparación fichero a fichero en `install.mjs` |

### 1.8 Rollout

Llega con el merge a `develop`; la URL del README sirve desde la release que lo lleve a `main`.

### 1.9 Excepciones a la constitution

Ninguna.

---

## 2. Tasks

### Task 1 — El hook responde a Antigravity con `--harness agy`

**Tras**: —
**Modelo**: el hilo (native); recomendado Sonnet, effort medium
**Tests RED**: Native: TDD del propio hilo · `cli/test/hook/session-start-agy.test.ts`

**Superficies**: tooling
**Verificación**: desde `cli/`, `pnpm exec vitest run test/hook test/docs-claims.test.ts` → `Tests  <n> passed (<n>)`; `pnpm exec tsc --noEmit` → sin salida

**Interfaces**:
- Consume: nada
- Produce: `node ./cli/bin/sdd.js hook session-start --harness agy`, que lee `{"cwd": "<ruta>"}` de stdin y escribe `{"injectSteps":[{"userMessage":"<texto>"}]}` o `{}`

**Ficheros**: crear `cli/test/hook/session-start-agy.test.ts`; modificar `cli/bin/session-start.js`, `cli/bin/sdd.js`, `cli/src/hook/verbs.ts`

- [ ] **Step 1: Tests** — con las fixtures de `cli/test/fixtures/hook/` (`plugin` es la 3.0.0; `projects/pending-migration`, `outdated-kit`, `up-to-date`). `message(output)` es `JSON.parse(output).injectSteps[0].userMessage`.
  - `injects the project of cwd, in order`: `CLAUDE_PROJECT_DIR` apunta a `up-to-date` y `cwd` a `pending-migration`; `Object.keys(JSON.parse(output))` es `['injectSteps']` y las posiciones de `trae migraciones hasta la`, `Cuenta estos avisos`, `ofrece aplicarlas`, `La CLI del kit se lanza` y `# using-sdd` son crecientes y ninguna es -1.
  - `starts with the CLI text without warnings`: con `up-to-date`, el mensaje empieza por el texto de la CLI entero y no contiene `Cuenta estos avisos`.
  - `gives the CLI path of a folder with spaces`: plugin copiado a `<temp>/Ana López/sdd-kit`; contiene `` `node "<raíz>/cli/bin/sdd.js" <verbo>` `` con `<raíz>` absoluta, con `/` y sin barra final.
  - `gives the Antigravity order to update`: proyecto con versión `99.0.0`; empieza por `AVISO sdd-kit: esta sesión carga el kit 3.0.0 y el proyecto pide el 99.0.0`, contiene la orden de `agy` y no contiene `claude plugin update` ni `reinicia Claude Code`.
  - `asks once to tell the user, after the last warning`: proyecto a `99.0.0` y Node `20.11.0`; una sola aparición de la frase, detrás de `tienes 20.11.0`.
  - `keeps the template warning without the offer`: proyecto a `1.0.0` con `PRODUCT.md` marcado; contiene `viene de un template sin inicializar` y no `ofrece aplicarlas`.
  - `writes an empty object without a project`: `it.each` con `{"cwd":""}`, `{}`, `{"cwd":42}`, `null`, `no es json`, una carpeta sin `.docs/sdd/` y una subcarpeta de un proyecto → `{}\n` y 0.
  - `writes an empty object when the skill is missing`: plugin sin `skills/using-sdd` → `{}\n` y 0.
  - `does not mark the session`: entrada con `session_id` y `conversationId`; `existsSync(sessionMarkerPath(id))` es `false`.
  - `reads the harness only from its value`: `harnessOf(['hook','session-start','--harness','agy'])` es `'agy'`; con `['…','--harness']`, `['…','--harness','otro']`, `['…','--otra','agy']` y sin nada, `''`.
  - `sdd.js answers each harness`: lanza `cli/bin/sdd.js` con `spawnSync`, con y sin `--harness agy`; claves de primer nivel `injectSteps` y `hookSpecificOutput`, las dos con código 0; con `--harness otro`, `hookSpecificOutput` y 0.
- [ ] **Step 2: RED** — el comando de «Verificación». Esperado: falla porque `harnessOf` y `runAgySessionStart` no existen.
- [ ] **Step 3: Implementación** — en `session-start.js`:
  - `versionNotice(loaded, wanted, migrations)` da la primera frase de hoy sin la orden; la orden sale de `UPDATE_ORDER.claude`, el texto de hoy, o de `UPDATE_ORDER.agy`: ``Actualiza con `agy plugin install https://github.com/pikachumetal/sdd-kit/tree/main/dist` y abre una conversación nueva.``
  - `sessionContext({ projectDir, pluginRoot, nodeVersion, updateOrder })` → `null` sin `.docs/sdd/`, o `{ warnings: string[], order: string[], skill: string }`.
  - `sessionStartOutput(projectDir, pluginRoot, nodeVersion)` conserva firma y salida.
  - `export function agySessionStartOutput(projectDir, pluginRoot, nodeVersion)` → `'{}\n'` o el JSON en una línea con `\n`.
  - `export function runAgySessionStart(pluginRoot, readInput)` → `0`; un `cwd` que no sea texto con contenido da `{}`; cualquier excepción, también.
  - `export function harnessOf(args)` → `'agy'` o `''`.
  - Texto de la CLI, literal: ``La CLI del kit se lanza con `node "<raíz>/cli/bin/sdd.js" <verbo>`: donde una skill escriba `${CLAUDE_PLUGIN_ROOT}`, pon `<raíz>`. Ejecútala siempre fuera del sandbox (`BypassSandbox: true`), desde el primer intento: dentro, `node` puede no arrancar.`` con `<raíz>` sustituida las dos veces.
  - Frase tras el último aviso, literal: `Cuenta estos avisos al usuario en tu primera respuesta: en Antigravity solo los ves tú.`
  - En `sdd.js`, la rama `session-start` elige con `harnessOf(args)`. En `verbs.ts`, `options: { harness: { type: 'string' } }` y la misma elección.
- [ ] **Step 4: Verificación** — el comando de «Verificación», en verde, con los tests anteriores del hook sin editar.
- [ ] **Step 5: Commit** — `feat(cli): el hook de sesión responde a Antigravity`, con `dist/` reconstruido por `moon run kit:build`.

### Task 2 — `dist/` se instala en Antigravity

**Tras**: Task 1
**Modelo**: el hilo (native); recomendado Sonnet, effort medium
**Tests RED**: Native: TDD del propio hilo · `cli/test/kit/dist.test.ts`

**Superficies**: tooling
**Verificación**: desde `cli/`, `pnpm exec vitest run test/kit/dist.test.ts` → `Tests  <n> passed (<n>)`; `node .docs/sdd/changes/20261222-110103-feature-0453-antigravity-install/install.mjs dist` → última línea `TODO BIEN`; `claude plugin validate --strict dist` → `Validation passed`

**Interfaces**:
- Consume: `node ./cli/bin/sdd.js hook session-start --harness agy`, que lee `{"cwd": "<ruta>"}` de stdin y escribe `{"injectSteps":[{"userMessage":"<texto>"}]}`
- Produce: `dist/.antigravity-plugin/plugin.json` y `dist/hooks.json`

**Ficheros**: crear `install.mjs` y `out/` en la carpeta de la feature; modificar `build/dist.ts`, `cli/test/kit/dist.test.ts`, `dist/`

- [ ] **Step 1: Tests** — en `dist.test.ts`:
  - `generates the Antigravity files from the plugin version`: árbol con `.claude-plugin/plugin.json` a `3.3.0`; `JSON.parse` de los dos ficheros es, con `toEqual`, `{"$schema":"https://antigravity.google/schemas/v1/plugin.json","name":"sdd-kit","displayName":"SDD Kit","version":"3.3.0","description":"Skills de proceso y plantillas para Spec-Driven Development: spec, plan, implementación y cierre."}` y `{"sdd-kit":{"SessionStart":[{"type":"command","command":"node ./cli/bin/sdd.js hook session-start --harness agy","timeout":30}]}}`.
  - `dist holds only the whitelist` pasa a `dist holds only the whitelist and the generated files`: el primer nivel es la lista blanca más `GENERATED`.
- [ ] **Step 2: RED** — falla porque `GENERATED` no existe.
- [ ] **Step 3: Implementación** — en `build/dist.ts`: `export const GENERATED: readonly string[] = ['.antigravity-plugin/plugin.json', 'hooks.json']` y `function writeAntigravityFiles(repoRoot: string, outDir: string): void`, que llama `buildDist` si `files` incluye `.claude-plugin/plugin.json`; JSON con dos espacios y salto final. Un `plugin.json` sin `version` lanza `BuildError` con `.claude-plugin/plugin.json: falta la version`. Después, `moon run kit:build`.
- [ ] **Step 4: Instalación real** — `install.mjs <dist>`: para si ya hay un `sdd-kit` en `agy`; valida e instala; exige 0, un solo aviso y 29 skills, 3 agentes y 1 hook; compara la carpeta instalada con `dist/` fichero a fichero; lanza la orden del `hooks.json` instalado con el shell del sistema y esa carpeta como `cwd`, con un proyecto temporal a `99.0.0`, y exige `injectSteps` con el aviso y la ruta instalada; reinstala una copia en `3.2.2` sin un fichero y comprueba que desaparece; desinstala en `finally` y exige la lista de plugins de antes. Escribe todo en `out/install.txt` y sale con 1 si algo falla.
- [ ] **Step 5: Claude Code** — `claude plugin validate --strict dist`, y una sesión `claude -p` en Haiku con `--plugin-dir dist`, `--setting-sources ""` y `--output-format stream-json --verbose --include-hook-events` en un proyecto con `.docs/sdd/`: el stream trae un solo `hook_response` de `SessionStart`. Resultado en `out/claude.txt`.
- [ ] **Step 6: Commit** — `feat(build): dist/ lleva el manifest y el hook de Antigravity`.

### Task 3 — La documentación dice cómo se instala

**Tras**: Task 2
**Modelo**: el hilo (native); recomendado Sonnet, effort medium
**Tests RED**: ninguno nuevo: es documentación; la vigilan los tests de `cli/test/kit/` y los verbos de la CLI

**Superficies**: docs
**Verificación**: `node dist/cli/bin/sdd.js spec words --artifact .docs/sdd/changes/20261222-110103-feature-0453-antigravity-install/spec.md` → `todas cumplen`; `node dist/cli/bin/sdd.js decision check --path .docs/sdd` → 0; desde `cli/`, `pnpm exec vitest run test/kit test/docs-claims.test.ts --exclude "**/*.slow.test.ts"` → `Tests  <n> passed`

**Interfaces**:
- Consume: `dist/.antigravity-plugin/plugin.json` y `dist/hooks.json`, generados por `build/dist.ts`
- Produce: nada

**Ficheros**: crear `.docs/sdd/decisions/0048-kit-as-antigravity-plugin.md`; modificar `README.md`, `CLAUDE.md`, `PRODUCT.md`, `.docs/sdd/steering/architecture.md`

- [ ] **Step 1: ADR 0048** — `status: accepted`, `date: 2026-12-22`, `rutas`: `build/dist.ts`, `cli/bin/session-start.js`. Decide que el mismo `dist/` se instala en Claude Code y en Antigravity, con manifest y hook generados. Amplía la 0011, que sigue vigente. Descarta: manifest en la raíz del repo (haría instalable la raíz, con las marcas del kit), hook portable (`agy` lo convierte mal: queda `node` sin argumentos) y un hook aparte que traduzca. Consecuencias: `agy` no tiene orden de actualizar; los avisos solo los ve el agente; la CLI va fuera del sandbox.
- [ ] **Step 2: README** — «se distribuye solo como plugin de Claude Code» pasa a decir que se distribuye como plugin de Claude Code y de Antigravity. Subsección `### En Antigravity`: `agy plugin install https://github.com/pikachumetal/sdd-kit/tree/main/dist`; se actualiza repitiendo la orden y se quita con `agy plugin uninstall sdd-kit`; el aviso de `hooks/hooks.json` al validar es el de Claude Code; la CLI se ejecuta fuera del sandbox y `agy` pide permiso; regla opcional `command(regex:node .*sdd-kit.cli.bin.sdd.js\"?)`, dicha como no probada; probado en Windows, no en macOS ni Linux; los subagentes con effort no están.
- [ ] **Step 3: Anclajes** — `CLAUDE.md`: «(plugin de Claude Code)» → «(plugin de Claude Code y de Antigravity)» y «(solo plugin de Claude Code)» → «(plugin de Claude Code y de Antigravity)». `PRODUCT.md`: «trabajando con Claude Code o Antigravity en cualquier proyecto». `architecture.md` §Distribución: «Plugin de Claude Code (ADR 0011) y de Antigravity ([ADR 0048](…))», con dónde se generan los dos ficheros y el enlace a `cli`; compensa quitando palabras de la misma sección, sin perder ninguna regla.
- [ ] **Step 4: Verificación** — los comandos de «Verificación».
- [ ] **Step 5: Commit** — `docs(distribution): el kit se instala también en Antigravity`.

---

## Estimación y esfuerzo

- Tipo: infra/tooling
- Esfuerzo spec + plan: 2h
- Estimación de implementación: 1,2h
- Estimación de revisión: 0,5h
- Estimación de cierre: 0,5h
- Base de la estimación: 3 tasks, ~200 líneas en ~10 ficheros; instalación ya ensayada en la spec
- Confianza: media

---

## 3. Validación final

- [ ] Gate de cierre, una vez y en el hilo principal: `moon run kit:test-headless cli:typecheck cli:test --affected --base develop`
- [ ] Verificación de los criterios de éxito de la spec
- [ ] Spec satisfecha: cada requisito tiene su task
- [ ] Cierre de rama según el flujo del proyecto (`sdd-archive`)

---

## 4. Self-review (cobertura spec → tasks)

**`kit-distribution`**
- Lista de lo que viaja → Task 2, `dist holds only the whitelist and the generated files`. ✓
- Sin `.docs/`, `tests/`, `cli/test/` ni marcas → tests actuales de `dist.test.ts`. ✓
- `validate --strict` y un solo `SessionStart` → Task 2, Step 5. ✓
- Validación e instalación con 29, 3 y 1 → Task 2, `install.mjs`. ✓
- Literales del manifest y del `hooks.json`, y versión 3.3.0 → Task 2, `generates the Antigravity files from the plugin version`. ✓
- Carpeta instalada igual que `dist/`, orden lanzada y reinstalación → Task 2, `install.mjs`. ✓

**`cli`**
- `injectSteps`, sin otras claves, y orden del texto → Task 1, `injects the project of cwd, in order`. ✓
- Texto de la CLI con su raíz → Task 1, `gives the CLI path of a folder with spaces`. ✓
- Sin avisos → Task 1, `starts with the CLI text without warnings`. ✓
- Node 20.11.0 → Task 1, `asks once to tell the user, after the last warning`. ✓
- `{}` sin proyecto, con entrada ilegible y en una subcarpeta → Task 1, `writes an empty object without a project`. ✓
- Sin marca → Task 1, `does not mark the session`. ✓
- Otra opción o valor → Task 1, `reads the harness only from its value` y `sdd.js answers each harness`. ✓
- No repara `/tmp` → sin test propio: `runAgySessionStart` no llama a `gitBashTmpNotice`; lo mira el eje Spec. ⚠

**`migration`**
- Aviso de versión de `agy` → Task 1, `gives the Antigravity order to update`. ✓
- Frase tras el último aviso, una vez → Task 1, `asks once to tell the user, after the last warning`. ✓
- Migraciones y template con su texto → Task 1, `injects the project of cwd, in order` y `keeps the template warning without the offer`. ✓

**Scope**: `README.md`, `CLAUDE.md`, `PRODUCT.md`, `architecture.md` y ADR 0048 → Task 3. ✓
