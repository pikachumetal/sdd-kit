---
id: 20261222-110103-feature-0453-antigravity-install
feature: 0453
title: El kit se instala en Antigravity (agy) desde dist/
mode: full
profile: delegate
status: approved
created: 2026-12-22
author: Àngel Delgado
approvers:
  - name: Àngel Delgado
    approved_at: 2026-12-22
---

# Spec — El kit se instala en Antigravity (`agy`) desde `dist/`

🦆 Hoy, si instalas el kit en Antigravity, las skills llegan, pero la conversación arranca sin contexto: el gancho de inicio se rompe al instalarse. Con este cambio, instalas con una orden y el agente empieza sabiendo que el proyecto usa SDD y dónde está la herramienta del kit. Si tu proyecto pide la 3.3.0 y tienes la 3.2.1, te avisa y te da la orden de Antigravity para actualizar, no la de Claude Code. Lo consigue un paquete que lleva dos arranques, uno por programa, y cada uno lee solo el suyo. En Claude Code no cambia nada.

Validación: dev-lead — lo usa una persona. Con `validation.mode: field`, la hace el uso real.

## Capacidades

- Nuevas: ninguna
- Modificadas: `kit-distribution` — lo que viaja en el plugin y la instalación en `agy` · `cli` — el hook de sesión con `--harness agy` · `migration` — los avisos en `agy`
- Retiradas: ninguna

## ✋ Decisiones que he tomado yo — valida estas

```text
Review de spec propuesta: dos revisores — señales: contrato público (`--harness agy` y la salida `injectSteps` que lee agy), MODIFIED (uno en `kit-distribution`, dos en `cli` y uno en `migration`), tres capacidades · tamaño: ~200 líneas en ~10 ficheros
- Dominio (sonnet): si los avisos en `agy` contradicen «La sesión avisa cuando carga un kit menor que el del proyecto», y si «El hook de sesión responde a Antigravity» cubre una conversación sin proyecto (señal: MODIFIED)
- Técnica (sonnet): si dos ficheros generados caben en la lista blanca de `build/dist.ts` y si `sdd.js` puede leer `--harness` antes de cargar TypeScript (señal: contrato público)
- Mínimo razonable: solo técnica — deja sin mirar si el delta pierde alguna línea viva de las capacidades
```

1. **Enfoque: A, generar los dos ficheros en el build, frente a B y C (ver Approach).**
2. **Texto de la CLI en el contexto**: «La CLI del kit se lanza con `node "<raíz>/cli/bin/sdd.js" <verbo>`: donde una skill escriba `${CLAUDE_PLUGIN_ROOT}`, pon `<raíz>`. Ejecútala siempre fuera del sandbox (`BypassSandbox: true`), desde el primer intento: dentro, `node` puede no arrancar.»
3. **Orden de actualizar**: «Actualiza con `agy plugin install https://github.com/pikachumetal/sdd-kit/tree/main/dist` y abre una conversación nueva.» `agy` 1.6.2 no tiene `plugin update`. Medido hoy: reinstalar encima sustituye los ficheros y borra los que ya no vienen.
4. **Los avisos piden que el agente te los cuente**: tras el último va «Cuenta estos avisos al usuario en tu primera respuesta: en Antigravity solo los ves tú.» Vale para el de versión, el de migraciones, el de template y el de Node viejo.
5. **El README no da ninguna regla de permiso**: `agy` puede pedir confirmación para lanzar la CLI. Una regla que cubra sus verbos cubre también `sdd lock run`, que lanza cualquier programa fuera del sandbox.
6. **Manifest y `hooks.json`**: los literales del delta. Sin logo: `validate` lo anota sin contarlo como aviso. El tope de 30 s es el de defecto de `agy`, escrito.
7. **Un aviso de `validate` se queda**: `hooks/hooks.json` no se carga en `agy`. Es el de Claude Code; la documentación lo da por esperado en un repo con varias herramientas.
8. **El contexto entra como `userMessage`**: es lo que la 0426 vio llegar en 10 de 10 sesiones. `systemMessage` está documentado, pero sin medir.
9. **En `agy` el hook no repara el `/tmp` de Git Bash ni marca la sesión**: los dos sirven a Claude Code.
10. **Sin proyecto o con una entrada ilegible**, el hook escribe `{}` y sale con 0. Mira solo la carpeta en la que abres `agy`: desde una subcarpeta no hay contexto. Con otra opción u otro valor responde como a Claude Code, igual que hoy: un hook no corta el arranque.
11. **Qué se retira**: nada. El kit gana un segundo destino. `architecture.md` está en su tope, así que lo nuevo sustituye texto.
12. **Una sesión de Claude Code en Haiku**, ~0,03 $, comprueba que `dist/` sigue arrancando un solo hook allí.
13. **Delta probado en una copia**: `sdd capability merge` lo acepta.
- Review: 18 hallazgos, 17 aceptados → review.md
- Política de modelos (solo en `delegate`): revisores de la spec, 2 en Sonnet con effort medium, a la vez, y uno más en la segunda ronda · ejes de la revisión final: Spec opus+high, Código sonnet+high, Arquitectura según el plan · sin otros despachos · en paralelo hasta 3

### Decisiones tomadas con el dev-lead

- Sin sesiones de `agy`: solo se comprueba que se instala. Salen del criterio de hecho las medidas de «3 de 3 sesiones» y la de `read_file` — «mmm... no necesitas probar que agy funcione solo que instala ...» (2026-12-22).
- La CLI se lanza fuera del sandbox desde el primer intento, lo dice el contexto, y el README da una regla opcional — «ok» (2026-12-22).
- El hook sabe que lo llama `agy` por un argumento de su `hooks.json`, no por la forma de la entrada — «1» (2026-12-22).
- Manifest en `dist/`, hook nativo y `${CLAUDE_PLUGIN_ROOT}` sin tocar en las skills: los del prompt de arranque (2026-12-22).

## Intent

`agy plugin install …/tree/main/dist` instala hoy 29 skills y 3 agentes, pero la conversión deja el hook en `node` sin argumentos, que sale con `SyntaxError`. Se pierden el contexto y los avisos de versión y de migraciones. Además, el agente adivina la ruta de la CLI y la lanza en un sandbox donde `node` no arranca.

Éxito: tras instalar, el hook instalado da contexto, avisos, ruta de la CLI y cómo lanzarla. Sería un fracaso que cambiara algo en Claude Code, o que el manifest de `agy` quedara en otra versión que el de Claude Code.

## Scope

- Entra: `PRODUCT.md` §Users, «Claude Code» → «Claude Code o Antigravity» · `build/dist.ts` y `cli/test/kit/dist.test.ts` · `cli/bin/session-start.js`, `cli/bin/sdd.js` y `cli/src/hook/verbs.ts` · tests del hook en `cli/test/hook/` · `dist/` reconstruido · `README.md`, `CLAUDE.md`, `.docs/sdd/steering/architecture.md` y la ADR 0048, que amplía la 0011.
- No entra: los subagentes `effort-*`, modelos y effort, `sdd session tokens` y `sdd watch subagent` (0454) · cambiar `${CLAUDE_PLUGIN_ROOT}` en los `SKILL.md` · los hooks `session-end` y `ruling-guard` en `agy` · el marketplace de Antigravity · sesiones de `agy`.

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| «Solo plugin de Claude Code» | `.docs/sdd/steering/architecture.md` §Distribución | Scope |
| «solo plugin de Claude Code» | `CLAUDE.md`, índice · `tests/batteries/sdd-agent-writing/battery.md`, evidencia de una campaña | Scope · se queda: es un evento |
| «trabajando con Claude Code en cualquier proyecto» | `PRODUCT.md` §Users | Scope |
| «se distribuye solo como plugin de Claude Code» | `README.md` §Instalación | Scope |

- Filas que implementa: 0453 → `ROADMAP.md` y la research de la 0426, que es un evento y no se edita.

## Approach

- **A. El build genera los dos ficheros en `dist/`** — unas líneas en `build/dist.ts`; la versión sale siempre de `.claude-plugin/plugin.json`.
- **B. Los dos ficheros a mano en la raíz del repo**, copiados por la lista blanca — sin código, pero la versión se escribe en dos sitios, y un manifest en la raíz hace instalable la raíz, que carga las skills con marcas.
- **C. Un hook aparte para `agy`** que llame al de Claude Code y traduzca, como el puente de la 0426 — no toca el hook actual, pero lanza dos procesos y tiene que reescribir el aviso ya redactado.
- Elegido: A, con el hook ampliado — una sola versión, un solo proceso y un solo sitio para los avisos.

`dist/hooks.json` declara `SessionStart` con `node ./cli/bin/sdd.js hook session-start --harness agy` y 30 s de tope: `agy` lo ejecuta en la raíz del plugin. El hook calcula avisos y contexto una vez, y cada programa tiene su forma de respuesta.

Contrato de `agy` en que se apoya:

| Pieza | Fuente |
| --- | --- |
| La instalación copia `dist/` entero, con `cli/`, `.claude-plugin/` y `skills/` | medido hoy con `agy` 1.6.2: mismas entradas en la raíz; fichero a fichero, en la verificación |
| `cwd` es la carpeta de trabajo de las órdenes del agente, vacía sin workspace | documentación de hooks |
| `cwd` y `hookEventName` en stdin | documentación de hooks, y visto en `out/hook-kit-adapted-log.jsonl` de la 0426 |
| `injectSteps` con `userMessage` | medido: 10 de 10 sesiones, research de la 0426 §2.1 |
| Se ejecuta en la raíz del plugin, con ruta relativa | documentación de plugins, y medido en esas 10 sesiones |
| `node` arranca en el hook, fuera del sandbox de las órdenes del agente | medido en Windows en esas 10 sesiones |
| `cmd.exe` en Windows y `sh` en macOS y Linux | documentación de hooks; macOS y Linux, `sin probar` |

## Dónde se prueba

- Respuesta para `agy`, avisos, ruta de la CLI y entradas sin proyecto o ilegibles: en proceso, como `cli/test/hook/session-start.test.ts`, con las fixtures de `cli/test/fixtures/hook/`.
- Claude Code igual que hoy: los tests existentes del hook, sin editarlos.
- Los dos ficheros generados y la lista de `dist/`: `cli/test/kit/dist.test.ts`.
- Claude Code con los ficheros nuevos al lado: `claude plugin validate --strict dist` y una sesión headless en Haiku con `--plugin-dir dist`; se mira su `hook_response`.
- `--harness` leído de la línea de órdenes, `validate`, instalación, reinstalación y desinstalación: a mano, con `agy` 1.6.2 y el hook instalado lanzado por `cmd.exe`; la salida se guarda en la carpeta de la feature. La CI no tiene `agy`.
- `agy plugin install` desde la URL de GitHub: no se puede hasta que `main` lleve el cambio. La 0426 instaló ya desde esa subcarpeta; desde la rama se prueba con la URL `tree/feature/0453-antigravity-install/dist`, si `agy` admite una rama con `/`.

## Términos y ADR

- Términos resueltos: harness — el programa que carga el kit, Claude Code o Antigravity
- ADR candidatas: 0048, el kit se distribuye también como plugin de Antigravity desde el mismo `dist/` — alternativas descartadas: manifest en la raíz y hook portable. La escribe la task de documentación, porque el alcance la pide.

## Delta de comportamiento

### Capacidad: `kit-distribution`

#### MODIFIED — Lo que viaja en el plugin

- GIVEN el marketplace del kit con `"source": "./dist"`
- WHEN un proyecto instala `sdd-kit@sdd-kit` o lo actualiza
- REMOVED THEN la carpeta de esa versión en `~/.claude/plugins/cache/sdd-kit/sdd-kit/` tiene solo `.claude-plugin/plugin.json`, `agents/`, `cli/bin/`, `cli/src/`, `cli/package.json`, `hooks/`, `skills/`, `LICENSE` y `THIRD_PARTY_NOTICES.md`
- THEN la carpeta de esa versión en `~/.claude/plugins/cache/sdd-kit/sdd-kit/` tiene solo `.claude-plugin/plugin.json`, `.antigravity-plugin/plugin.json`, `agents/`, `cli/bin/`, `cli/src/`, `cli/package.json`, `hooks/`, `hooks.json`, `skills/`, `LICENSE` y `THIRD_PARTY_NOTICES.md`
- AND no tiene `.docs/`, `tests/`, `cli/test/` ni ninguna línea `<!-- kit: … -->`
- AND `claude plugin validate --strict dist` sale con 0, y una sesión de Claude Code con ese plugin ejecuta un solo `SessionStart`, el de `hooks/hooks.json`

#### ADDED — El kit se instala en Antigravity desde `dist/`

- GIVEN `agy` 1.6.2 sin el kit y `dist/` con la 3.2.1
- WHEN se ejecutan `agy plugin validate <dist>` y `agy plugin install <dist>`
- THEN la validación sale con 0 y un solo aviso, el de `hooks/hooks.json`, y la instalación dice 29 skills, 3 agentes y 1 hook
- AND `dist/.antigravity-plugin/plugin.json` es `{"$schema":"https://antigravity.google/schemas/v1/plugin.json","name":"sdd-kit","displayName":"SDD Kit","version":"3.2.1","description":"Skills de proceso y plantillas para Spec-Driven Development: spec, plan, implementación y cierre."}`, con la `version` de `.claude-plugin/plugin.json`: al subirla a la 3.3.0 y ejecutar `moon run kit:build`, dice 3.3.0
- AND `dist/hooks.json` es `{"sdd-kit":{"SessionStart":[{"type":"command","command":"node ./cli/bin/sdd.js hook session-start --harness agy","timeout":30}]}}`
- AND la carpeta instalada, `~/.gemini/config/plugins/sdd-kit`, tiene los mismos ficheros que `dist/`, y su `hooks.json` es el de `dist/`
- AND la orden de ese `hooks.json`, lanzada por el shell del sistema en la carpeta instalada con un `cwd` con `.docs/sdd/` en stdin, escribe el `injectSteps` de «El hook de sesión responde a Antigravity con `--harness agy`» y sale con 0
- AND repetir `agy plugin install` con una versión nueva sustituye la instalada, sin dejar ficheros que ya no viajan

#### Reglas de la capacidad — kit-distribution

- **Dónde viven los datos**: la versión de cada fuente de terceros, solo en `upstream.json`, en la raíz del repo, que no viaja, y en los avisos que salen de él; nunca en el texto de una skill. También vive allí si cada fichero de `skills/` es copia o propia (`own`) y qué ficheros de la carpeta de una copia no se copian (`notCopied`). La versión del plugin, solo en `.claude-plugin/plugin.json` de la raíz; `dist/.claude-plugin/plugin.json` es su copia generada, y `dist/.antigravity-plugin/plugin.json` la toma de ella. El manifest y el `hooks.json` de Antigravity, en `build/dist.ts`, que los genera. Lo que viaja, en `dist/`, generado desde `skills/` y la lista blanca. Qué frase de una copia es del kit, solo en las marcas de su fuente anotada en `skills/`. Una regla que necesitan dos skills, solo en `includes/<nombre>.md`, en la raíz, que no viaja: el build la pone en cada skill que la incluye; una copia la incluye dentro de un bloque del kit. Los clones de las fuentes que lee `kit:copies`, en la carpeta de `SDD_UPSTREAM_DIR`, fuera del repo; en la CI, `$RUNNER_TEMP/upstream`.

### Capacidad: `cli`

#### ADDED — El hook de sesión responde a Antigravity con `--harness agy`

- GIVEN el kit 3.2.1 instalado en `agy` en `C:\Users\Ana López\.gemini\config\plugins\sdd-kit`, un proyecto en `D:\code\facturas` con `.docs/sdd/sdd-kit.json` en `3.1.0`, y `CLAUDE_PROJECT_DIR` con la ruta de otro proyecto
- WHEN `agy` ejecuta en la raíz del plugin `node ./cli/bin/sdd.js hook session-start --harness agy` con `{"hookEventName":"SessionStart","cwd":"D:\\code\\facturas","conversationId":"ec33ebf9"}` en stdin
- THEN escribe `{"injectSteps":[{"userMessage":"<texto>"}]}`, sin `systemMessage` ni `hookSpecificOutput`, y sale con 0
- AND `<texto>` lleva, en este orden, el aviso de migraciones de `D:\code\facturas`, la frase que pide contarlo, la orden de ofrecerlas, el texto de la CLI y `using-sdd`
- AND el texto de la CLI es «La CLI del kit se lanza con `node "<raíz>/cli/bin/sdd.js" <verbo>`: donde una skill escriba `${CLAUDE_PLUGIN_ROOT}`, pon `<raíz>`. Ejecútala siempre fuera del sandbox (`BypassSandbox: true`), desde el primer intento: dentro, `node` puede no arrancar.», con `<raíz>` = `C:/Users/Ana López/.gemini/config/plugins/sdd-kit`: la carpeta de donde se cargó `sdd.js`, absoluta y con `/`
- AND sin avisos, `<texto>` empieza por el texto de la CLI
- AND con Node 20.11.0, `sdd-kit necesita Node 22.18 o posterior; tienes 20.11.0` va en `<texto>` como último aviso, y sale con 0
- AND con un `cwd` sin `.docs/sdd/`, vacío o ausente, o con una entrada que no es JSON, escribe `{}` y sale con 0, también con Node 20.11.0
- AND con un `cwd` en `D:\code\facturas\src`, sin `.docs/sdd/` propio, escribe `{}`: no sube a buscar el proyecto, como hoy en Claude Code sin `CLAUDE_PROJECT_DIR`
- AND no escribe la marca de la sesión

#### MODIFIED — Un verbo, una opción o un valor fuera de tope salen con 2

- GIVEN la CLI
- WHEN se ejecuta `node sdd.js capability lista`, `node sdd.js capability index --ruta x` o `node sdd.js id next --reserve --count 0`
- THEN escribe en stderr qué no reconoce o qué tope incumple y el uso del sustantivo (`sdd capability index|check|merge …`), y sale con 2
- AND `sdd hook session-start` no sale con 2: con otra opción, con `--harness` sin valor o con un valor que no es `agy`, responde como a Claude Code y sale con 0, porque un hook no corta el arranque

#### MODIFIED — El hook de sesión repara el `/tmp` de Git Bash

- GIVEN Windows con Git en el `PATH` y el `/tmp` de Git Bash montado sobre una carpeta que no existe
- WHEN corre `sdd hook session-start`, con `.docs/sdd/` o sin él
- THEN crea esa carpeta vacía, pone delante del `systemMessage` `sdd-kit: Git Bash tenía /tmp montado sobre una carpeta borrada; la he creado vacía: <ruta>` y sale con 0
- AND un `bash -c 'test -d /tmp'` de Git Bash sale con 0 sin aviso
- AND pregunta el montaje a un binario de Git con `execFile`, nunca con un `bash -c`
- AND en otro sistema, o sin Git en el `PATH`, no ejecuta nada
- AND con `--harness agy` no repara nada

#### Reglas de la capacidad — cli

- **Dónde viven los datos**: `sdd init` escribe `.claude/settings.json`, `.claude/hooks/sdd-kit-loaded.mjs`, `.gitignore` y `.docs/sdd/sdd-kit.json` del proyecto; la versión, de `.claude-plugin/plugin.json` del kit; el bloque de settings, de su constante en `cli/src/init/`, y el hook, de `hooks/project/` del kit. `sdd upgrade` lee las migraciones de `skills/sdd-upgrade/references/migrations/` del kit cargado y escribe `.docs/sdd/sdd-kit.json`, o, con `--project-hook`, el hook y su entrada en settings. `sdd hook session-start` escribe la marca de la sesión en la carpeta temporal del sistema; con `--harness agy` no la escribe, y lee el proyecto del `cwd` de stdin. `sdd hook session-end` lee el JSON de stdin, `CLAUDE_CODE_TMPDIR` y `CLAUDE_PROJECT_DIR`, borra esa marca y su `.warned`, y solo borra subcarpetas de `<CLAUDE_CODE_TMPDIR o la carpeta temporal del sistema>/claude/<carpeta del proyecto>/`. `sdd spec retired` lee la spec de `--artifact` y busca con `git grep` en el working tree de la raíz, ficheros sin seguimiento incluidos salvo los de `.gitignore`, y sin los eventos y las ADR de `.docs/sdd/`, los `tests/*.md` de un kit de skills, lo generado ni la propia spec; el atributo `linguist-generated` sale de `git check-attr`. `sdd anchor words` lee los documentos de anclaje de hoy del disco y los de la release anterior del tag `v*` con `git show`. `sdd spec words` lee la tabla «Topes de palabras» de la spec de `--artifact`, `merge.into` de `.docs/sdd/sdd-kit.json`, lo de hoy del disco de `--project-root` y lo de la base, el merge-base de `HEAD` con la ref, con `git ls-tree` y `git cat-file --batch`; `sdd spec measured` lee la spec de `--artifact` (su «Lo que se retira o cambia de forma» y las líneas `- Entra:` y `- Entra, si el RED lo exhibe:` de su `## Scope`), cada `tests/batteries/*/battery.md` del disco de `--project-root`, si existen `skills/<n>/` o `tests/batteries/<n>/` y, de una línea `- Entra:` con un «literal», el fichero que nombra entre comillas invertidas, relativo a `--project-root` y dentro de ella, sin git. `sdd spec size` y `sdd plan size` leen la spec o el plan de `--artifact`, sin git; sus umbrales (spec 4875,5 por el fichero entero, plan 3210 sin la cabecera anterior al primer `##`, decisión del ✋ 65) son constantes en `cli/src/spec/size.ts`, medidos en la research de la 0383 y revalidados con las specs de la 3.2.x (feature 0396).

### Capacidad: `migration`

#### ADDED — En Antigravity los avisos los recibe el agente

- GIVEN un proyecto con `.docs/sdd/sdd-kit.json` a `99.0.0` y el kit `3.2.1` instalado en `agy`
- WHEN empieza una conversación y corre `sdd hook session-start --harness agy`
- THEN el contexto del agente empieza por «AVISO sdd-kit: esta sesión carga el kit 3.2.1 y el proyecto pide el 99.0.0 (.docs/sdd/sdd-kit.json), así que las skills pueden ser las de una versión vieja.» y «Actualiza con `agy plugin install https://github.com/pikachumetal/sdd-kit/tree/main/dist` y abre una conversación nueva.», sin nombrar `claude plugin update` ni Claude Code
- AND detrás del último aviso va «Cuenta estos avisos al usuario en tu primera respuesta: en Antigravity solo los ves tú.»
- AND los avisos de migraciones pendientes y de template sin inicializar salen con el mismo texto y las mismas órdenes que en Claude Code, seguidos de esa frase
- AND sin avisos, la frase no sale

#### MODIFIED — Una instancia de template sin inicializar no recibe la oferta de migrar

- GIVEN un proyecto con `.docs/sdd/sdd-kit.json` a `3.0.2`, una sesión que carga el kit con `v3.0.3.md` como mayor migración, y `PRODUCT.md` con la línea `<!-- sdd-template: pending -->`
- WHEN arranca la sesión
- THEN el usuario ve «AVISO sdd-kit: el proyecto viene de un template sin inicializar (`PRODUCT.md` lleva `<!-- sdd-template: pending -->`): entra primero por la skill `sdd-init`; las migraciones del kit, hasta la 3.0.3, después.», sin «actualízame al kit»
- AND el agente recibe el mismo aviso al principio de su contexto, sin orden de ofrecer ni de aplicar migraciones
- AND con `control.profile: unattended` en `sdd-kit.json`, el mismo aviso, sin «no ofrezcas ni migres»
- AND con `sdd-kit.json` en `2.3.2`, `v3.0.0.md` en el kit y `.docs/sdd/mission.md` con `<!-- sdd-template: pending — el usuario no tiene respuesta todavía («no sé») -->`, sale el mismo aviso con `.docs/sdd/mission.md` y la marca en su forma canónica, sin la orden de migrar antes de nada
- AND con la marca en una celda de tabla de `.docs/sdd/steering/constitution.md` (`| Reglas | <!-- sdd-template: pending --> |`), sale el mismo aviso con ese fichero
- AND sin migraciones pendientes no hay aviso, haya o no marca
- AND en Antigravity el usuario lo recibe por el agente, como en «En Antigravity los avisos los recibe el agente»

#### Reglas de la capacidad — migration

- **Avisos**: la sesión avisa, al usuario y al agente —en Antigravity, solo al agente, que se lo cuenta al usuario—, cuando el kit cargado es menor que el marcador del proyecto (actualizar el plugin) y cuando el marcador es menor que la mayor migración del kit cargado que no pasa de la versión de su `plugin.json` (migrar el proyecto); en el segundo caso el agente ofrece migrar antes de atender la primera petición y no migra sin el «sí», salvo con `control.profile: unattended` (el de `sdd-kit.local.json` manda sobre el de `sdd-kit.json`), que ni ofrece ni migra y lo anota en su mensaje final; con un proyecto 2.x y la migración a la 3.0.0 en el kit, migrar no es una oferta: el agente migra antes de atender nada, o no hace el trabajo; un paso con gate que el dev-lead no responde queda como pendiente explícito en el informe, con cómo reanudarlo; no se ejecuta ni se deja preparado; un paso sin marca que borra un fichero, una sección entera o una clave, o que cambia la ruta de un fichero, es un gate; con una marca de template (`<!-- sdd-template: pending` sin backtick delante, fuera de un bloque vallado, en `PRODUCT.md`, `ROADMAP.md`, `.docs/sdd/*.md` o `.docs/sdd/steering/*.md`), en lugar del aviso de migraciones sale el de template sin inicializar, que remite a `sdd-init` y no lleva orden de migrar.

## Topes de palabras

| Fichero | Medido / tope | Margen | Tope propuesto |
| --- | --- | --- | --- |
| `.docs/sdd/steering/architecture.md` | 4877 / 4877 | 0 | sin cambio, `saldo ≤ 0` |
| `PRODUCT.md` | 1797 / 1799 | 2 | sin cambio |

## Enmiendas

- 2026-12-22 · decisión 5 y la regla opcional de «Decisiones tomadas con el dev-lead»: se retira del README `command(regex:node .*sdd-kit.cli.bin.sdd.js\"?)`. En Windows no casa con ninguna orden con verbo, y deja pasar `node -e "<código>" sdd-kit/cli/bin/sdd.js`. Aprobada por el dev-lead: «ok, adelanmte».

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| Àngel Delgado | 2026-12-22 | aprobada (opción «Apruebo») |
