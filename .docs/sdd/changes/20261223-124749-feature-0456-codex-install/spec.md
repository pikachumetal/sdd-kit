---
id: 20261223-124749-feature-0456-codex-install
feature: 0456
title: El kit funciona instalado en Codex
mode: full
profile: delegate
status: approved
created: 2026-12-23
author: Àngel Delgado
approvers:
  - name: Àngel Delgado
    approved_at: 2026-12-23
---

# Spec — El kit funciona instalado en Codex

🦆 Hoy, si instalas el kit en Codex, las skills llegan, pero la sesión arranca sin saber que el proyecto usa SDD: pides «añade un campo a la factura» y el agente se pone a programar sin pasar por la puerta. Con este cambio, tras instalarlo y aprobar su gancho de arranque una vez, esa misma petición entra por la skill que toca. Si tu proyecto pide la 3.3.0 y tienes la 3.2.1, te avisa con la orden de Codex para actualizar. Lo consigue un arranque propio para Codex dentro del mismo paquete. En Claude Code y en Antigravity no cambia nada.

Validación: dev-lead — lo usa una persona. Con `validation.mode: field`, la hace el uso real.

## Capacidades

- Nuevas: ninguna
- Modificadas: `kit-distribution` — lo que viaja en el plugin y la instalación en Codex
- Modificadas: `cli` — el hook de sesión con `--harness codex`
- Modificadas: `migration` — la orden de actualizar en Codex
- Retiradas: ninguna

## ✋ Decisiones que he tomado yo — valida estas

```text
Review de spec propuesta: dos revisores — señales: contrato público (`--harness codex`, el manifest y el `codex-hooks.json` que lee Codex), MODIFIED (uno en `kit-distribution`, dos en `cli`), tres capacidades · tamaño: ~150 líneas en ~10 ficheros
- Dominio (sonnet): si «En Codex el aviso de versión da la orden de Codex» contradice «La sesión avisa cuando carga un kit menor que el del proyecto», y si quitar el hook de cierre deja algo sin borrar (señal: MODIFIED)
- Técnica (sonnet): si `"hooks":"./codex-hooks.json"` y la salida con `systemMessage` casan con la documentación de Codex, y si el build puede generarlos sin tocar la lista blanca (señal: contrato público)
- Mínimo razonable: solo técnica — deja sin mirar si el delta pierde alguna línea viva de las capacidades
```

1. **Enfoque: A, fichero de hooks propio generado en el build, frente a B y C (ver Approach).** El fichero lo elegiste tú; el build y el sitio, yo.
2. **En Codex solo corre el hook de arranque, sin el de cierre.** Al preguntarte dije «arranque y cierre»; al mirarlo, el de cierre borra la marca de sesión y los temporales de Claude Code, y en Codex no existe ninguno de los dos. `session-end.js` no se toca.
3. **Sitio y literales**: `dist/.codex-plugin/plugin.json` y `dist/codex-hooks.json`, los del delta, con un tope de 30 s, como en Antigravity.
4. **`--harness codex`** le dice al hook quién lo llama, igual que `--harness agy`.
5. **Texto de la ruta de la CLI**: «La CLI del kit se lanza con `node "<raíz>/cli/bin/sdd.js" <verbo>`: donde una skill escriba `${CLAUDE_PLUGIN_ROOT}`, pon `<raíz>`.» Es el de Antigravity sin la frase del sandbox.
6. **Cuándo se queda la ruta de la CLI**: con 1 acierto o más en las 3 peticiones naturales de la 0449 (hoy, 0 de 3); acierto es que una orden liste las capacidades de `capability index`. Con 0, sale el texto, se quitan del delta las líneas que lo nombran (`<texto>` pasa de la orden a `using-sdd`) y propongo una fila.
7. **Orden de actualizar**: «Actualiza con `codex plugin marketplace upgrade sdd-kit`, abre una sesión nueva y aprueba el hook con `/hooks`.» Medido con Codex 0.180.0 en Windows y Linux: esa orden sola pasa la instalación de la 3.2.1 a la 3.3.0.
8. **Los avisos van al usuario y al agente**, con el mismo JSON que Claude Code: Codex documenta `systemMessage` y `additionalContext`.
9. **En Codex el hook no repara el `/tmp` de Git Bash ni marca la sesión**: los dos sirven a Claude Code. Con `resume` no escribe nada, igual que allí; con `startup`, `clear`, `compact`, `fork` u otro `source`, responde.
10. **Medida de la puerta**: las 9 peticiones de la 0449 con `gpt-6-luna`; acierto es leer el `SKILL.md` de su puerta antes de editar. Las 3 de pregunta dieron 0 de 3, así que tu «6 de 9» exige las otras 6, sin margen. Con menos de 6 paro y te lo cuento, sin repetir hasta que salga.
11. **Sin `ruling-guard` en Codex**: lo lanzaría en cada orden, a unos 375 ms en Windows, y no ve lo que se escribe con `apply_patch`.
12. **Una sesión de Claude Code con el modelo falso local**, sin gasto, comprueba que `dist/` sigue lanzando allí los mismos hooks.
13. **Un fallo que ya existía queda fuera**: en Claude Code, `echo '…Ruling:…' >> progress.md` no dispara `ruling-guard`, porque el filtro `if` no mira la redirección. Va al ticket del cierre.
14. **Qué se retira**: nada. El kit gana un tercer destino. `architecture.md` y `PRODUCT.md` están en su tope, así que lo nuevo sustituye texto: en `PRODUCT.md`, «trabajando con Claude Code o Antigravity» pasa a «con Claude Code, Antigravity o Codex».
15. **Fuera la app de Codex y su extensión del IDE**: la app no está instalada aquí, y la documentación dice que la extensión no carga plugins.
16. **Codex mira solo la carpeta en la que lo abres**: desde una subcarpeta no hay contexto, como en Antigravity.
17. **Delta probado en una copia**: `sdd capability merge` lo acepta.
- Review: 14 hallazgos, 11 aceptados → review.md
- Crítico rechazado: bajar el umbral de la puerta a 5 de 6. El «al menos 6 de 9» es tuyo, de tu prompt; solo tú lo cambias (decisión 10).
- Política de modelos (solo en `delegate`): revisores de la spec, 2 en Sonnet con effort medium, a la vez, y uno más si hay segunda ronda · ejes de la revisión final: Spec opus+high, Código sonnet+high, Arquitectura según el plan · 12 sesiones de Codex con `gpt-6-luna`, en tandas de 3, contra la cuenta del dev-lead · en paralelo hasta 3

### Decisiones tomadas con el dev-lead

- Codex usa un fichero de hooks propio, generado en `dist/`, y `hooks/hooks.json` no se toca. Cede el criterio de añadir los menos ficheros — «1» (2026-12-23).
- macOS queda «sin medir», escrito aquí y en el README — «1» (2026-12-23).
- La ruta de la CLI en el contexto se queda solo si mejora el 0 de 3; si no, sale y se abre una fila. Que la CLI funcione no es condición de cierre — «1» (2026-12-23).
- Los despachos de subagentes fuera de Claude Code van en la 0457: prompt de arranque (2026-12-23).

## Intent

El kit se instala en Codex y carga las 29 skills, pero el hook de `hooks/hooks.json` va con `args`, que Codex no admite: no corre y nadie lo dice. Ningún sujeto entró por la puerta (0 de 9, research de la 0449); con el hook corriendo, 6 de 9.

Éxito: con el kit instalado en Codex, el hook de arranque corre y entran por la puerta al menos 6 de 9. En Claude Code siguen los hooks de arranque, de cierre y `ruling-guard`. Sería un fracaso cambiar algo en Claude Code o en Antigravity, o que el manifest de Codex quedara en otra versión.

## Scope

- Entra: `build/dist.ts` y `cli/test/kit/dist.test.ts` · `cli/bin/session-start.js` y sus tests en `cli/test/hook/` · `dist/` reconstruido · `README.md` (instalar, aprobar con `/hooks`, actualizar, quitar, el `pwsh` de la Store, sin extensión del IDE, macOS sin medir), `PRODUCT.md` §Users, `CLAUDE.md`, `.docs/sdd/steering/architecture.md` y una ADR que amplíe la 0011 · 12 sesiones de Codex y su evidencia en esta carpeta.
- Entra, si mejora el 0 de 3: el texto de la ruta de la CLI en el contexto.
- No entra: los despachos de subagentes (0457) · `hooks/hooks.json` y `cli/bin/session-end.js` · `ruling-guard` y el hook de cierre en Codex · el filtro `if` con redirecciones · la app de Codex y su extensión del IDE · macOS · las peticiones de tipo pregunta, que en la 0449 dieron 0 de 3.

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| «plugin de Claude Code y de Antigravity» | `CLAUDE.md`, dos veces · `.docs/sdd/steering/architecture.md` §Distribución · `README.md` §Instalación | Scope |
| «Claude Code o Antigravity» | `PRODUCT.md` §Users | Scope |
| «con un valor que no es `agy`» | `.docs/sdd/capabilities/cli.md`, «Un verbo, una opción o un valor fuera de tope salen con 2» | delta, `MODIFIED` |

- Filas que implementa: 0456 → `ROADMAP.md` y la research de la 0449, que es un evento y no se edita.

## Approach

- **A. El build genera el manifest y el fichero de hooks de Codex en `dist/`** — unas líneas en `build/dist.ts`, junto a las de Antigravity; dos ficheros más en el paquete. `hooks/hooks.json` no cambia.
- **B. Un solo `hooks/hooks.json`, todo en `command`** — ningún fichero nuevo, y Claude Code lo aguanta. Pero Codex ignora `if` y lanza `ruling-guard` en cada orden, unos 375 ms cada vez en Windows.
- **C. Los dos ficheros a mano en el repo** — sin código, pero la versión se escribe en dos sitios.
- Elegido: A — lo eligió el dev-lead frente a B («1»); frente a C, porque la versión sale de un solo sitio.

Lo medido el 2026-12-23, con un modelo falso local, sin gasto y con espacios en la ruta (`probe/`, `out/`):

| Medida | Windows | Linux (contenedor) | macOS |
| --- | --- | --- | --- |
| Claude Code 2.1.357, `args`: arranque, cierre y `ruling-guard` | corren | corren | sin medir |
| Claude Code 2.1.357, todo en `command` | corren | corren | sin medir |
| Codex 0.180.0, `args` | no corre ninguno | no corre ninguno | sin medir |
| Codex 0.180.0, todo en `command` | corren; `ruling-guard`, en cada orden | igual | sin medir |
| Codex 0.180.0, fichero propio en `dist/` | corre solo el de arranque y `using-sdd` llega | por medir en la implementación | sin medir |

En Windows, Codex lanza la orden del hook con PowerShell y en Linux con `sh`, y sustituye él `${CLAUDE_PLUGIN_ROOT}` antes de pasarla. Por eso la misma orden sirve en los dos y no hace falta `commandWindows`. En Windows, el hook corrió en 18 de 18 sesiones; en una tanda anterior faltó una vez, en una sesión que mi script cortaba a los 30 s, y la causa no está confirmada (`out/cx-update.txt`, `out/cu2-*.txt`).

Codex lee el marketplace de `.claude-plugin/marketplace.json`, sin fichero propio: medido en la CLI, en los dos sistemas.

`claude plugin validate --strict` y `agy plugin validate` aceptan `dist/` con los dos ficheros nuevos; el de `agy` da el mismo aviso único de hoy.

Contrato de Codex en que se apoya, de [su documentación de hooks](https://developers.openai.com/codex/hooks): el `hooks` del manifest sustituye a `hooks/hooks.json`; Codex define `CLAUDE_PLUGIN_ROOT`; el hook corre en la carpeta de la sesión y recibe `cwd` y `source` en stdin; el contexto se corta en unos 2.500 tokens (`using-sdd` ocupa 3.388 bytes); un hook sin aprobar no corre, y hay que aprobarlo otra vez cuando cambia.

## Dónde se prueba

- Respuesta para Codex, avisos, ruta de la CLI y entradas sin proyecto o ilegibles: en proceso, como `cli/test/hook/session-start-agy.test.ts`, con las fixtures de `cli/test/fixtures/hook/`.
- Claude Code y Antigravity igual que hoy: los tests existentes del hook, sin editarlos.
- Los dos ficheros generados y la orden de `dist/codex-hooks.json`: `cli/test/kit/dist.test.ts`. El test hace lo que Codex: sustituye `${CLAUDE_PLUGIN_ROOT}` por la ruta de `dist/` y lanza la orden con PowerShell en Windows y con `sh` en el resto. Que Codex la sustituya de verdad lo ve `probe/`.
- Instalación, hook y contexto en Codex, y los hooks de Claude Code con `dist/`: a mano, con `probe/`, en Windows y en un contenedor Linux. La CI no tiene Codex.
- La puerta y la ruta de la CLI: 9 y 3 sesiones reales de Codex. Necesitan que el dev-lead inicie sesión en Codex.
- La actualización: `probe/codex-update.mjs`, con un repo local en el sitio de GitHub.

## Términos y ADR

- Términos resueltos: ninguno
- ADR candidatas: el kit se distribuye también como plugin de Codex desde el mismo `dist/`, con su propio fichero de hooks; amplía la 0011 — alternativa descartada: un `hooks.json` común en `command`. La escribe la task de documentación, porque el alcance la pide.

## Delta de comportamiento

### Capacidad: `kit-distribution`

#### MODIFIED — Lo que viaja en el plugin

- GIVEN el marketplace del kit con `"source": "./dist"`
- WHEN un proyecto instala `sdd-kit@sdd-kit` o lo actualiza
- REMOVED THEN la carpeta de esa versión en `~/.claude/plugins/cache/sdd-kit/sdd-kit/` tiene solo `.claude-plugin/plugin.json`, `.antigravity-plugin/plugin.json`, `agents/`, `cli/bin/`, `cli/src/`, `cli/package.json`, `hooks/`, `hooks.json`, `skills/`, `LICENSE` y `THIRD_PARTY_NOTICES.md`
- THEN la carpeta de esa versión en `~/.claude/plugins/cache/sdd-kit/sdd-kit/` tiene solo `.claude-plugin/plugin.json`, `.antigravity-plugin/plugin.json`, `.codex-plugin/plugin.json`, `codex-hooks.json`, `agents/`, `cli/bin/`, `cli/src/`, `cli/package.json`, `hooks/`, `hooks.json`, `skills/`, `LICENSE` y `THIRD_PARTY_NOTICES.md`
- AND no tiene `.docs/`, `tests/`, `cli/test/` ni ninguna línea `<!-- kit: … -->`
- AND `claude plugin validate --strict dist` sale con 0, y una sesión de Claude Code con ese plugin ejecuta un solo `SessionStart`, el de `hooks/hooks.json`

#### ADDED — El kit se instala en Codex desde `dist/`

- GIVEN Codex 0.180.0 sin el kit y `dist/` con la 3.2.1
- WHEN se ejecutan `codex plugin marketplace add <repo del kit>` y `codex plugin add sdd-kit@sdd-kit`
- THEN las dos salen con 0 y la sesión ofrece las 29 skills del kit
- AND `dist/.codex-plugin/plugin.json` es `{"name":"sdd-kit","version":"3.2.1","description":"Skills de proceso y plantillas para Spec-Driven Development: spec, plan, implementación y cierre.","skills":"./skills/","hooks":"./codex-hooks.json"}`, con la `version` de `.claude-plugin/plugin.json`: al subirla a la 3.3.0 y ejecutar `moon run kit:build`, dice 3.3.0
- AND `dist/codex-hooks.json` es `{"hooks":{"SessionStart":[{"hooks":[{"type":"command","command":"node \"${CLAUDE_PLUGIN_ROOT}/cli/bin/sdd.js\" hook session-start --harness codex","timeout":30}]}]}}`
- AND con el hook aprobado en `/hooks`, una sesión en un proyecto con `.docs/sdd/` lleva `using-sdd` en el contexto antes de la primera petición, también con espacios en la ruta del kit
- AND en una sesión que ejecuta una orden de shell, edita un fichero y se cierra, el registro de `sdd.js` tiene una sola llamada, `hook session-start --harness codex`: Codex no lanza `ruling-guard` ni `session-end`
- AND sin aprobar, el hook no corre y la sesión arranca sin `using-sdd`
- AND `claude plugin validate --strict dist` sale con 0, y `agy plugin validate dist`, con 0 y un solo aviso, el de `hooks/hooks.json`

#### ADDED — El kit se actualiza en Codex con una orden

- GIVEN la 3.2.1 instalada en Codex desde GitHub y la 3.3.0 publicada en la rama del marketplace
- WHEN se ejecuta `codex plugin marketplace upgrade sdd-kit`
- THEN sale con 0, la carpeta instalada pasa a ser la de la 3.3.0 y la sesión siguiente, con el hook aprobado, lanza el de la 3.3.0

#### Reglas de la capacidad — kit-distribution

- **Dónde viven los datos**: la versión de cada fuente de terceros, solo en `upstream.json`, en la raíz del repo, que no viaja, y en los avisos que salen de él; nunca en el texto de una skill. También vive allí si cada fichero de `skills/` es copia o propia (`own`) y qué ficheros de la carpeta de una copia no se copian (`notCopied`). La versión del plugin, solo en `.claude-plugin/plugin.json` de la raíz; `dist/.claude-plugin/plugin.json` es su copia generada, y `dist/.antigravity-plugin/plugin.json` y `dist/.codex-plugin/plugin.json` la toman de ella. El manifest y el `hooks.json` de Antigravity, y el manifest y el `codex-hooks.json` de Codex, en `build/dist.ts`, que los genera. Lo que viaja, en `dist/`, generado desde `skills/` y la lista blanca. Qué frase de una copia es del kit, solo en las marcas de su fuente anotada en `skills/`. Una regla que necesitan dos skills, solo en `includes/<nombre>.md`, en la raíz, que no viaja: el build la pone en cada skill que la incluye; una copia la incluye dentro de un bloque del kit. Los clones de las fuentes que lee `kit:copies`, en la carpeta de `SDD_UPSTREAM_DIR`, fuera del repo; en la CI, `$RUNNER_TEMP/upstream`.

### Capacidad: `cli`

#### MODIFIED — Un verbo, una opción o un valor fuera de tope salen con 2

- GIVEN la CLI
- WHEN se ejecuta `node sdd.js capability lista`, `node sdd.js capability index --ruta x` o `node sdd.js id next --reserve --count 0`
- THEN escribe en stderr qué no reconoce o qué tope incumple y el uso del sustantivo (`sdd capability index|check|merge …`), y sale con 2
- REMOVED AND `sdd hook session-start` no sale con 2: con otra opción, con `--harness` sin valor o con un valor que no es `agy`, responde como a Claude Code y sale con 0, porque un hook no corta el arranque
- AND `sdd hook session-start` no sale con 2: con otra opción, con `--harness` sin valor o con un valor que no es `agy` ni `codex`, responde como a Claude Code y sale con 0, porque un hook no corta el arranque

#### MODIFIED — El hook de sesión repara el `/tmp` de Git Bash

- GIVEN Windows con Git en el `PATH` y el `/tmp` de Git Bash montado sobre una carpeta que no existe
- WHEN corre `sdd hook session-start`, con `.docs/sdd/` o sin él
- THEN crea esa carpeta vacía, pone delante del `systemMessage` `sdd-kit: Git Bash tenía /tmp montado sobre una carpeta borrada; la he creado vacía: <ruta>` y sale con 0
- AND un `bash -c 'test -d /tmp'` de Git Bash sale con 0 sin aviso
- AND pregunta el montaje a un binario de Git con `execFile`, nunca con un `bash -c`
- AND en otro sistema, o sin Git en el `PATH`, no ejecuta nada
- REMOVED AND con `--harness agy` no repara nada
- AND con `--harness agy` o `--harness codex` no repara nada

#### ADDED — El hook de sesión responde a Codex con `--harness codex`

- GIVEN el kit 3.2.1 instalado en Codex en `C:\Users\Ana López\.codex\plugins\cache\sdd-kit\sdd-kit\3.2.1`, un proyecto en `D:\code\facturas` con `.docs/sdd/sdd-kit.json` en `3.1.0`, y `CLAUDE_PROJECT_DIR` con la ruta de otro proyecto
- WHEN Codex ejecuta `sdd hook session-start --harness codex` con `{"hook_event_name":"SessionStart","source":"startup","cwd":"D:\\code\\facturas"}` en stdin
- THEN escribe `{"systemMessage":"<avisos>","hookSpecificOutput":{"hookEventName":"SessionStart","additionalContext":"<texto>"}}`, y sale con 0
- AND `<texto>` lleva, en este orden, el aviso de migraciones de `D:\code\facturas`, la orden de ofrecerlas, el texto de la CLI y `using-sdd`
- AND el texto de la CLI es «La CLI del kit se lanza con `node "<raíz>/cli/bin/sdd.js" <verbo>`: donde una skill escriba `${CLAUDE_PLUGIN_ROOT}`, pon `<raíz>`.», con `<raíz>` = `C:/Users/Ana López/.codex/plugins/cache/sdd-kit/sdd-kit/3.2.1`: la carpeta de donde se cargó `sdd.js`, absoluta y con `/`
- AND sin avisos no lleva `systemMessage`, y `<texto>` empieza por el texto de la CLI
- AND con Node 20.11.0, `sdd-kit necesita Node 22.18 o posterior; tienes 20.11.0` va como último aviso, y sale con 0
- AND con `source` `clear`, `compact`, `fork`, otro valor o ninguno, responde igual que con `startup`
- AND con un `cwd` en `D:\code\facturas\src`, sin `.docs/sdd/` propio, no escribe nada: no sube a buscar el proyecto
- AND con `"source":"resume"`, con un `cwd` sin `.docs/sdd/`, vacío o ausente, o con una entrada que no es JSON, no escribe nada y sale con 0
- AND no escribe la marca de la sesión

#### Reglas de la capacidad — cli

- **Dónde viven los datos**: `sdd init` escribe `.claude/settings.json`, `.claude/hooks/sdd-kit-loaded.mjs`, `.gitignore` y `.docs/sdd/sdd-kit.json` del proyecto; la versión, de `.claude-plugin/plugin.json` del kit; el bloque de settings, de su constante en `cli/src/init/`, y el hook, de `hooks/project/` del kit. `sdd upgrade` lee las migraciones de `skills/sdd-upgrade/references/migrations/` del kit cargado y escribe `.docs/sdd/sdd-kit.json`, o, con `--project-hook`, el hook y su entrada en settings. `sdd hook session-start` escribe la marca de la sesión en la carpeta temporal del sistema; con `--harness agy` o `--harness codex` no la escribe, y lee el proyecto del `cwd` de stdin. `sdd hook session-end` lee el JSON de stdin, `CLAUDE_CODE_TMPDIR` y `CLAUDE_PROJECT_DIR`, borra esa marca y su `.warned`, y solo borra subcarpetas de `<CLAUDE_CODE_TMPDIR o la carpeta temporal del sistema>/claude/<carpeta del proyecto>/`. `sdd spec retired` lee la spec de `--artifact` y busca con `git grep` en el working tree de la raíz, ficheros sin seguimiento incluidos salvo los de `.gitignore`, y sin los eventos y las ADR de `.docs/sdd/`, los `tests/*.md` de un kit de skills, lo generado ni la propia spec; el atributo `linguist-generated` sale de `git check-attr`. `sdd anchor words` lee los documentos de anclaje de hoy del disco y los de la release anterior del tag `v*` con `git show`. `sdd spec words` lee la tabla «Topes de palabras» de la spec de `--artifact`, `merge.into` de `.docs/sdd/sdd-kit.json`, lo de hoy del disco de `--project-root` y lo de la base, el merge-base de `HEAD` con la ref, con `git ls-tree` y `git cat-file --batch`; `sdd spec measured` lee la spec de `--artifact` (su «Lo que se retira o cambia de forma» y las líneas `- Entra:` y `- Entra, si el RED lo exhibe:` de su `## Scope`), cada `tests/batteries/*/battery.md` del disco de `--project-root`, si existen `skills/<n>/` o `tests/batteries/<n>/` y, de una línea `- Entra:` con un «literal», el fichero que nombra entre comillas invertidas, relativo a `--project-root` y dentro de ella, sin git. `sdd spec size` y `sdd plan size` leen la spec o el plan de `--artifact`, sin git; sus umbrales (spec 4875,5 por el fichero entero, plan 3210 sin la cabecera anterior al primer `##`, decisión del ✋ 65) son constantes en `cli/src/spec/size.ts`, medidos en la research de la 0383 y revalidados con las specs de la 3.2.x (feature 0396).

### Capacidad: `migration`

#### ADDED — En Codex el aviso de versión da la orden de Codex

- GIVEN un proyecto con `.docs/sdd/sdd-kit.json` a `99.0.0` y el kit `3.2.1` instalado en Codex
- WHEN empieza una sesión y corre `sdd hook session-start --harness codex`
- THEN el usuario y el agente reciben «AVISO sdd-kit: esta sesión carga el kit 3.2.1 y el proyecto pide el 99.0.0 (.docs/sdd/sdd-kit.json), así que las skills pueden ser las de una versión vieja.» y «Actualiza con `codex plugin marketplace upgrade sdd-kit`, abre una sesión nueva y aprueba el hook con `/hooks`.», sin nombrar `claude plugin update` ni Claude Code

## Topes de palabras

| Fichero | Medido / tope | Margen | Tope propuesto |
| --- | --- | --- | --- |
| `PRODUCT.md` | 1799 / 1799 | 0 | sin cambio |
| `.docs/sdd/steering/architecture.md` | 4877 / 4877 | 0 | sin cambio |

## Enmiendas

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| Àngel Delgado | 2026-12-23 | aprobada (opción «Apruebo») |
