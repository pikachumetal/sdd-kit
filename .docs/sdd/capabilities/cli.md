# Capacidad — cli

## Propósito

la CLI del kit: cómo se invoca, qué verbos y opciones tiene, su salida y sus códigos de salida, y cómo la nombran las skills.

## Requisitos

### La CLI se ejecuta con Node y sin dependencias

- GIVEN el plugin instalado y Node 22.18.0 o posterior en el `PATH`, sin pnpm, moon ni proto
- WHEN se ejecuta `node "<raíz del plugin>/cli/bin/sdd.js" --help`
- THEN lista cada verbo (`capability index|check|merge|drift`, `decision check|index`, `roadmap check|publish|causes`, `id next|claim`, `merge`, `estimation log|report`, `init`, `upgrade`, `session tokens`, `watch subagent|command`, `hook session-start|session-end|ruling-guard`, `task start|done|brief`, `review package|comments|brief`, `workspace`, `ledger rulings|ruling`, `lock run`, `spec retired|words|measured|size|proven`, `plan size`, `anchor words`) con una línea de ayuda, y sale con 0
- AND `cli/package.json` no tiene `dependencies`, y el plugin no necesita `pnpm install` para ejecutar ningún verbo

### Node demasiado viejo se dice antes de ejecutar nada

- GIVEN Node 20.11.0
- WHEN se ejecuta `node sdd.js capability index --path .docs/sdd`
- THEN escribe en stderr `sdd necesita Node 22.18 o posterior; tienes 20.11.0` y sale con 2, sin un `SyntaxError` de ningún módulo de la CLI
- AND un test lo comprueba llamando a la comprobación de `sdd.js` con la versión `20.11.0` simulada

### Un verbo, una opción o un valor fuera de tope salen con 2

- GIVEN la CLI
- WHEN se ejecuta `node sdd.js capability lista`, `node sdd.js capability index --ruta x` o `node sdd.js id next --reserve --count 0`
- THEN escribe en stderr qué no reconoce o qué tope incumple y el uso del sustantivo (`sdd capability index|check|merge|drift …`), y sale con 2
- AND `sdd hook session-start` no sale con 2: con otra opción, con `--harness` sin valor o con un valor que no es `agy` ni `codex`, responde como a Claude Code y sale con 0, porque un hook no corta el arranque

### Los verbos de datos dan JSON con `--json`

- GIVEN `.docs/sdd/capabilities/` con `bookings.md` (propósito «Reservar, consultar y cancelar salas por franja horaria.») y `rooms.md`, sin propósito
- WHEN se ejecuta `node sdd.js capability index --path .docs/sdd --json`
- THEN escribe `[{"name":"bookings","purpose":"Reservar, consultar y cancelar salas por franja horaria."},{"name":"rooms","purpose":null}]` y sale con 0
- AND sin `--json` escribe las mismas dos líneas de texto que hoy (`` - `bookings` — … `` y `` - `rooms` — (sin propósito) ``)

### El hook de sesión es un verbo de la CLI

- GIVEN un proyecto con `.docs/sdd/sdd-kit.json` en `2.2.0` y el kit cargado en `3.0.0`, con migraciones hasta la `2.3.0`
- WHEN Claude Code arranca la sesión y ejecuta `hooks/hooks.json`
- THEN escribe el JSON de la fixture `cli/test/fixtures/hook/pending-migration.json`: el `systemMessage` de las migraciones pendientes, y `additionalContext` con ese aviso, la orden de ofrecer la migración y `using-sdd`
- AND en una sesión headless con el plugin por `--plugin-dir`, el `hook_response` del stream trae ese `additionalContext`
- AND sin `.docs/sdd/` ni `/tmp` de Git Bash que reparar no escribe nada y sale con 0
- AND con Node 20.11.0 escribe el mismo JSON con `sdd-kit necesita Node 22.18 o posterior; tienes 20.11.0` añadido a `systemMessage`, y sale con 0

### Las skills solo nombran verbos que existen

- GIVEN `skills/**/*.md` y `.docs/sdd/capabilities/*.md`
- WHEN se ejecuta el test de `cli/test/docs-claims.test.ts`
- THEN cada `sdd <sustantivo> <verbo>` (o `sdd merge`, `sdd workspace`) que aparece, con o sin `node "${CLAUDE_PLUGIN_ROOT}/cli/bin/sdd.js"` delante, es un verbo de la CLI, y cada `--opción` que le sigue en la misma línea, hasta un `--` suelto, es una opción de ese verbo; los huecos `<…>` no se analizan
- AND lo que sigue a ese `--`, si es una orden de `sdd` (`sdd`, o `node` con `…` o una ruta a `sdd.js`, y un sustantivo de la CLI), se comprueba igual por su propio verbo: «`sdd watch command -- node … spec words --artifact <p>`» pasa, y con `--artifactx` falla
- AND falla si esos ficheros nombran un `.ps1` del kit, `hooks/session-start`, `task-start`, `task-done`, `task-brief`, `review-package` o `sdd-workspace` sin `sdd` delante, `cygpath` o `PLAN_FILE`
- AND no mira `.docs/sdd/changes/`, `.docs/sdd/decisions/`, `.docs/sdd/field-reports/`, `changelog.md` ni `tests/*.md`: son eventos y no se reescriben

### Cada verbo enseña su uso con `--help` sin ejecutarse

- GIVEN la CLI
- WHEN se ejecuta `node sdd.js <sustantivo> <verbo> --help` (o `node sdd.js merge --help`, `node sdd.js workspace --help`) con cualquier verbo registrado
- THEN escribe `uso: sdd <sustantivo> <verbo>` con sus opciones y argumentos y su línea de ayuda, sale con 0 y no ejecuta el verbo
- AND `node sdd.js <sustantivo> --help` lista los verbos de ese sustantivo
- AND un `--help` detrás de `--` en `sdd task done` es del comando de tests, no de la CLI

### `sdd merge` sin argumentos no fusiona

- GIVEN un worktree con una rama por fusionar
- WHEN se ejecuta `node sdd.js merge` sin ninguna opción
- THEN escribe en stderr que necesita al menos una opción y el uso de `sdd merge`, sale con 2 y no fusiona

### `sdd init` registra el progreso de la init

- GIVEN un proyecto sin `.docs/sdd/sdd-kit.json`
- WHEN se ejecutan `sdd init --root <raíz> --approved PRODUCT.md`, `sdd init --root <raíz> --config '{"ids":{"mode":"sequence"},"version":"9.9.9"}'` y otra vez `--approved PRODUCT.md`
- THEN `sdd-kit.json` es `{"init": {"approved": ["PRODUCT.md"], "config": {"ids": {"mode": "sequence"}}}}`, sin `version` ni rutas repetidas
- AND la segunda llamada dice `version: la fija sdd init, se ignora`
- AND sin `--approved`, `--config` ni `--finish`, o con dos de ellos, sale con 2 y el uso

### `sdd init --finish` escribe lo determinista de la init

- GIVEN un proyecto sin `.claude/settings.json`, con un `.gitignore` con CRLF que tiene `node_modules/` y `.superpowers/`, y un `sdd-kit.json` en curso con `init.config` = `{"ids":{"mode":"sequence"},"control":{"profile":"delegate"}}`
- WHEN se ejecuta `sdd init --root <raíz> --finish --ignore .auth/`
- THEN `.claude/settings.json` tiene el bloque de la init (memoria desactivada, el marketplace del kit con `autoUpdate: true` y el plugin del kit activado), igual al bloque marcado con `<!-- sdd-init: settings -->` del README, más la entrada del hook del proyecto
- AND `.gitignore` conserva `node_modules/` y `.superpowers/` una vez, gana `.playwright-mcp/`, `.docs/sdd/sdd-kit.local.json`, `.temp/` y `.auth/` con CRLF, y termina en salto de línea
- AND `.docs/sdd/sdd-kit.json` tiene `version` igual a la de `.claude-plugin/plugin.json`, `channel` `plugin`, `updated` del día, `ids.mode` `sequence` y `control.profile` `delegate`, sin `init`, y es el último fichero que se escribe
- AND la salida tiene una línea por fichero con `creado` o `actualizado`, y sale con 0
- AND repetir el mismo comando deja los cuatro ficheros iguales y dice `sin cambios` en los cuatro
- AND `.claude/hooks/sdd-kit-loaded.mjs` queda escrito y su entrada, en `hooks.UserPromptSubmit` de `.claude/settings.json`, antes de `sdd-kit.json`
- AND sin `.gitignore`, lo crea con las líneas de la init
- AND con un `sdd-kit.json` de template que ya tiene `"version": "1.1.0"`, la conserva

### `sdd init --finish` fusiona `settings.json` por hoja sin pisar

- GIVEN un `.claude/settings.json` con `extraKnownMarketplaces.sdd-kit.source.repo` = `"otro/fork"`, `enabledPlugins["superpowers@superpowers-marketplace"]` = `true` y `enabledPlugins["sdd-kit@sdd-kit"]` = `false`
- WHEN se ejecuta `sdd init --root <raíz> --finish`
- THEN esas tres hojas no cambian, se añaden las que faltan del bloque, y la salida dice `extraKnownMarketplaces.sdd-kit.source.repo: se deja "otro/fork"` y `enabledPlugins.sdd-kit@sdd-kit: se deja false`, sin ninguna línea sobre superpowers, que no es del bloque
- AND con `"autoMemoryEnabled": true`, dice `autoMemoryEnabled: se deja true; pregunta al usuario si lo cambia`, y con `--memory-off` la deja en `false`

### `sdd init` no escribe nada si un fichero no se puede fusionar

- GIVEN un proyecto con un `.gitignore` sin `.superpowers/` y, en un caso, un `.claude/settings.json` con `{"autoMemoryEnabled": false,` (JSON roto); en otro, un `sdd-kit.json` roto con un `settings.json` válido; en otro, `{"enabledPlugins": []}`
- WHEN se ejecuta `sdd init --root <raíz> --finish`
- THEN en los tres sale con 1, ningún fichero del proyecto cambia (tampoco `.gitignore`), y dice `.claude/settings.json no es JSON válido: no se toca`, `.docs/sdd/sdd-kit.json no es JSON válido: no se toca` o `.claude/settings.json no se puede fusionar: enabledPlugins no es un objeto`
- AND con `--root` inexistente, `--config '[1]'`, `--config '{'`, `--ignore ''`, `--ignore C:/x` o `--ignore ../x`, sale con 2 sin escribir nada

### `sdd upgrade` lista las migraciones pendientes en orden SemVer

- GIVEN un kit con `v0.9.0.md`, `v0.10.0.md`, `v2.3.1.md` y `v2.3.2.md` en `skills/sdd-upgrade/references/migrations/`, y un proyecto con `"version": "0.9.0"` en `.docs/sdd/sdd-kit.json`
- WHEN se ejecuta `sdd upgrade --root <raíz>`
- THEN escribe, una por línea, las rutas absolutas de `v0.10.0.md`, `v2.3.1.md` y `v2.3.2.md`, en ese orden, y sale con 0
- AND con el marcador en `2.3.2` escribe `el proyecto ya está al día con el kit 2.3.2` y sale con 0
- AND sin `sdd-kit.json` escribe `sin sdd-kit.json: se aplican todas` y después las rutas de las cuatro, y sale con 0
- AND con la clave `init` en `sdd-kit.json` escribe `init en curso: sigue con sdd-init` y sale con 1

### `sdd upgrade --mark` escribe el marcador de una versión

- GIVEN el mismo kit y un proyecto con `sdd-kit.json` = `{"version": "2.3.1", "channel": "plugin", "updated": "2026-10-01", "ids": {"mode": "sequence"}}`
- WHEN se ejecuta `sdd upgrade --root <raíz> --mark 2.3.2` el 2026-10-18
- THEN `sdd-kit.json` queda con `"version": "2.3.2"`, `"channel": "plugin"`, `"updated": "2026-10-18"` e `ids` como estaba, y escribe `.docs/sdd/sdd-kit.json: actualizado`
- AND con `--mark 2.9.9` escribe `--mark 2.9.9: el kit no trae esa migración`, sale con 2 y no escribe
- AND con `--mark 2.3.1` escribe `--mark 2.3.1: el proyecto ya está en 2.3.1`, sale con 1 y no escribe
- AND con la clave `init` en `sdd-kit.json` escribe `init en curso: sigue con sdd-init`, sale con 1 y no escribe
- AND con `sdd-kit.json` que no es JSON escribe `.docs/sdd/sdd-kit.json no es JSON válido: no se toca`, sale con 1 y no escribe

### `sdd upgrade` rechaza un uso mal formado sin tocar nada

- GIVEN el mismo kit y proyecto
- WHEN se ejecuta `sdd upgrade --root <raíz> --mark`, `sdd upgrade --root <raíz> --mark 2.x`, `sdd upgrade --root <raíz> --mark ../x`, `sdd upgrade --root <raíz> --foo` o `sdd upgrade --root <no existe>`
- THEN cada uno escribe en stderr qué no reconoce y el uso (`uso: sdd upgrade …`), sale con 2 y `sdd-kit.json` no cambia

### El hook de cierre borra las sesiones viejas del proyecto

- GIVEN `CLAUDE_CODE_TMPDIR=<t>`, `CLAUDE_PROJECT_DIR=D:\code\facturas` y, en `<t>/claude/D--code-facturas/`, las sesiones `actual` (último fichero escrito hace 30 h), `vieja` (hace 30 h), `reciente` (hace 2 h) y `tarea` (carpeta y `notas.txt` de hace 30 h, `tasks/b1.output` de hace 10 min), el fichero suelto `leeme.txt` de hace 30 h, y `<t>/claude/D--code-otro/vieja/` de hace 30 h
- WHEN Claude Code cierra la sesión y ejecuta `hooks/hooks.json`, que llama a `sdd hook session-end` con `{"session_id":"actual","cwd":"D:\\code\\facturas","hook_event_name":"SessionEnd","reason":"other"}` por stdin
- THEN borra `<t>/claude/D--code-facturas/vieja/` y nada más: se quedan `actual`, `reciente`, `tarea`, `leeme.txt`, la carpeta `D--code-facturas/` y `D--code-otro/vieja/`
- AND no escribe nada en stdout ni en stderr y sale con 0
- AND sin `CLAUDE_CODE_TMPDIR` la base es la carpeta temporal del sistema (`%TEMP%` en Windows); sin `CLAUDE_PROJECT_DIR`, la ruta es el `cwd` del stdin
- AND `D:\code\_worktrees\sdd-kit-0180` da la carpeta `D--code--worktrees-sdd-kit-0180`: cada carácter que no es letra ASCII ni cifra, guion bajo incluido, pasa a `-`
- AND un nombre de más de 200 caracteres se recorta a 200 y gana `-` y el hash de 32 bits de la ruta (multiplicador 31, por unidades UTF-16) en base 36: la ruta de 231 caracteres de la sonda (`…\scratchpad\probe-` + 30 `a` + `_x.y`) da `…-scratchpad-probe-aaa-bjejxf`
- AND si una sesión no se puede borrar entera (un fichero en uso, una carpeta que otro proceso ya borró), deja lo que no pudo, sigue con las demás y sale con 0
- AND un enlace simbólico o un junction dentro de la carpeta del proyecto no se borra ni se sigue

### El hook de cierre no borra si una guarda falla

- GIVEN las mismas carpetas que en el requisito anterior
- WHEN `sdd hook session-end` recibe por stdin `{"cwd":"D:\\code\\facturas"}`, sin `session_id`, o un texto que no es JSON
- THEN no borra nada, escribe en stderr `sdd-kit: no borro los temporales de Claude Code: sin session_id válido en la entrada del hook` y sale con 0
- AND con `CLAUDE_CODE_TMPDIR=temporales`, relativa, escribe `sdd-kit: no borro los temporales de Claude Code: temporales no es una ruta absoluta`, no borra nada y sale con 0
- AND si `<t>/claude/<carpeta del proyecto>/` no existe, no escribe nada y sale con 0

### `--project-root` vale en todo verbo que sitúa el proyecto

- GIVEN un proyecto en `D:\code\reservas` con `.docs/sdd/`
- WHEN se ejecuta `node sdd.js roadmap check --project-root D:\code\reservas`, `capability index --project-root …`, `decision check --project-root …`, `estimation log --project-root …`, `estimation report --project-root …`, `upgrade --project-root …` o `session tokens --project-root …`
- THEN cada uno hace lo mismo que con `--path D:\code\reservas\.docs\sdd` (en `roadmap`, `capability` y `decision`), con `--root D:\code\reservas` (en `estimation`, `init` y `upgrade`) o con `--path D:\code\reservas` (en `session tokens`)
- AND con `--project-root` y el nombre de hoy a la vez, escribe `--path y --project-root no van juntas` (o `--root y --project-root no van juntas`) y el uso, y sale con 2
- AND `node sdd.js merge --path .` escribe `opción desconocida: «--path»; la raíz del proyecto va en --project-root` y el uso, y sale con 2; lo mismo con `--root` en `merge`, `id next`, `id claim` y `roadmap publish`

### El hook de sesión repara el `/tmp` de Git Bash

- GIVEN Windows con Git en el `PATH` y el `/tmp` de Git Bash montado sobre una carpeta que no existe
- WHEN corre `sdd hook session-start`, con `.docs/sdd/` o sin él
- THEN crea esa carpeta vacía, pone delante del `systemMessage` `sdd-kit: Git Bash tenía /tmp montado sobre una carpeta borrada; la he creado vacía: <ruta>` y sale con 0
- AND un `bash -c 'test -d /tmp'` de Git Bash sale con 0 sin aviso
- AND pregunta el montaje a un binario de Git con `execFile`, nunca con un `bash -c`
- AND en otro sistema, o sin Git en el `PATH`, no ejecuta nada
- AND con `--harness agy` o `--harness codex` no repara nada

### `sdd upgrade --project-hook` instala el hook del proyecto

- GIVEN un proyecto sin `.claude/hooks/sdd-kit-loaded.mjs`
- WHEN se ejecuta `sdd upgrade --root <raíz> --project-hook`
- THEN escribe el fichero y su entrada en `hooks.UserPromptSubmit` de `.claude/settings.json`, con una línea de salida por fichero, y sale con 0
- AND repetirlo no duplica la entrada y dice `sin cambios` en los dos
- AND con `--mark` sale con 2 y no escribe

### `sdd review comments` lista los comentarios añadidos que citan documentos

- GIVEN una rama sobre `develop` que añade a `src/save.ts`, en sus líneas 3, 4, 5 y 6, `// según la spec §3`, `// Task 4: validar antes de guardar`, `// moon hereda el entorno: sin limpiarlo usa otro workspace` y `const note = "// según la spec §3";`
- WHEN se ejecuta `node sdd.js review comments --base develop`
- THEN escribe `src/save.ts:3 · spec · // según la spec §3` y `src/save.ts:4 · task · // Task 4: validar antes de guardar`
- AND no escribe las líneas 5 y 6
- AND cierra con `2 comentarios citan documentos` y sale con 0

### `sdd review comments` sale con 0 sin encontrar nada

- GIVEN una rama cuyo diff no añade comentarios que citen documentos
- WHEN se ejecuta `node sdd.js review comments --base develop`
- THEN escribe `ningún comentario cita documentos` y sale con 0
- AND sin `--base` escribe el uso en stderr y sale con 2
- AND con una `--base` que no existe escribe en stderr `base: no se encuentra <ref>` y sale con 1

### `sdd review comments` mira solo las líneas añadidas

- GIVEN `src/old.ts` con `// Task 2: viejo` en `develop`, y una rama que añade otra línea de código a ese fichero y un fichero `docs/a.md` con `<!-- según la spec §3 -->`
- WHEN se ejecuta `node sdd.js review comments --base develop`
- THEN no escribe `src/old.ts` ni `docs/a.md`
- AND si la rama integró `develop` con un merge que trae `src/otra.ts` con `// Task 9`, tampoco lo escribe

### `sdd review comments` reconoce los comentarios de cada lenguaje

- GIVEN una rama que añade `# según la spec §3` a `a.py`, `-- Task 4` a `b.sql`, `<!-- constitution -->` a `c.html`, una línea interior de un `/* */` con `capabilities/booking.md` a `d.cs`, y `x = "# según la spec §3"` a `e.py`
- WHEN se ejecuta `node sdd.js review comments --base develop --json`
- THEN `comments` trae `a.py`, `b.sql`, `c.html` y `d.cs`, con `cites` `["spec"]`, `["task"]`, `["constitution"]` y `["capabilities/"]`, y no trae `e.py`
- AND un comentario `// requisito de la spec` lleva `cites` `["spec","requisito"]`, y `foo.spec.ts` dentro de un comentario no cuenta como `spec`

### `sdd review comments` dice qué no ha leído

- GIVEN una rama que añade `a.vue`, `b.json`, `c.md` y `.docs/sdd/changes/x/red/m.ts` con `// Task 4`
- WHEN se ejecuta `node sdd.js review comments --base develop`
- THEN escribe `sin leer: a.vue` antes de la línea de cierre, y no lista los otros tres
- AND con `--json`, `unread` es `["a.vue"]`

### `sdd roadmap causes` agrupa la deuda por causa y dice qué sigue abierto

- GIVEN el `debt.md` y la `releases/v1.3.0/retro.md` del requisito «Cada corte deja un repaso de la deuda por causa» de `project-retro`, más una fila de «En espera» con `regla lejos de su paso` y, en la retro anterior, «La fila cerrada» abierta desde `1.3.0`, que ya no está en «Lista»
- WHEN se ejecuta `node sdd.js roadmap causes --path .docs/sdd --version 1.4.0`
- THEN escribe `## Repaso por causa` y la tabla `| Causa | En espera | Lista |`, con `| regla lejos de su paso | 1 | 2 |` antes que `| defecto del producto | 0 | 1 |`, ordenada por «Lista» de mayor a menor y, a igualdad, por el nombre de la causa, y sale con 0
- AND después escribe `## Abiertas en «Lista»` y la tabla `| Ítem | Causa | Casos | Destino | Abierta desde |`, por `Abierta desde` ascendente y, a igualdad, en el orden de `debt.md`, con `| El anuncio sale 4 de 6 | regla lejos de su paso | 2 | sin fila | 1.2.0 |` primero y `1.4.0` en las otras dos
- AND la última línea es `Cerradas desde la 1.3.0: 1`
- AND una fila con prefijo `**[… saldada …]**` no cuenta como abierta ni en las causas
- AND un «Ítem» `a \| b [x](y)` en `debt.md` y en la tabla de la retro anterior sale igual y hereda su `Abierta desde`
- AND con `releases/v1.1.0/retro.md`, `releases/v1.10.0/retro.md`, una `releases/v1.3.0/retro.md` sin la sección `## Abiertas en «Lista»`, `releases/draft/retro.md` y `releases/v1.4.0/retro.md`, y `--version 1.11.0`, la retro anterior es la `v1.10.0`, y con `--version 1.4.0`, la `v1.1.0`, y la última línea nombra esa versión
- AND sin retro anterior válida, no hay esa línea y todas salen abiertas desde la versión dada
- AND una retro calcada de `retro-template.md` con esta salida se lee como retro anterior
- AND con `--json` escribe `{"causes":[…],"open":[…],"closedSinceLast":1}`; sin retro anterior válida, `"closedSinceLast":null`
- AND sin filas en «En espera» ni en «Lista» escribe `Sin deuda triada` y sale con 0
- AND sin `.docs/sdd/steering/debt.md` escribe en stderr `roadmap causes: no existe steering/debt.md` y sale con 2; sin `--version`, o con `--version 1.x`, escribe `--version debe ser X.Y.Z` y el uso, y sale con 2
- AND `--project-root D:\code\reservas` hace lo mismo que `--path D:\code\reservas\.docs\sdd`, y con las dos a la vez escribe `--path y --project-root no van juntas` y el uso, y sale con 2

### `sdd spec retired` falla con el sitio que la tabla no nombra

- GIVEN `capabilities/estimation.md:12` cita `- Real:`; la fila `- Real:` nombra `a.md:8`
- WHEN se ejecuta `node sdd.js spec retired --artifact <spec.md>`
- THEN escribe `fila 1 «- Real:»: .docs/sdd/capabilities/estimation.md:12 no sale en «Dónde aparece»` y sale con 1
- AND con «Dónde aparece» `a.md:8; estimation.md:12` escribe `Lo que se retira: nombrados todos los aciertos (literales: 1, filas: 1)` y sale con 0
- AND un `capabilities/nuevo.md` sin commitear también falla

### `sdd spec retired` no cuenta la evidencia ni lo generado

- GIVEN un repo con `skills/` y el literal en `changes/`, `specs/`, `decisions/`, `field-reports/`, `kit-feedback/` y `releases/` de `.docs/sdd/`, `CHANGELOG.md`, `tests/x-green.md`, `dist/a.md` (generado), `specs/a.md` y `tests/batteries/a/battery.md`
- WHEN se ejecuta `node sdd.js spec retired --artifact <spec.md>` sin nombrar ninguno
- THEN solo falla con `specs/a.md:<línea>` y `tests/batteries/a/battery.md:<línea>`
- AND sin `skills/` en la raíz, también falla con `tests/x-green.md:<línea>`

### `sdd spec retired` no cuenta la propia spec

- GIVEN la spec en `docs/spec.md`, fuera de las carpetas de eventos, con el literal `- Real:` en su tabla, y `- Real:` también en `docs/otro.md`, sin nombrar
- WHEN se ejecuta `node sdd.js spec retired --artifact docs/spec.md`
- THEN solo falla con `docs/otro.md:<línea>` y sale con 1
- AND con `--project-root apps/web` y la spec en `apps/web/docs/spec.md`, tampoco sale la spec

### `sdd spec retired` reconoce el fichero por sufijo o glob

- GIVEN aciertos del literal en `tests/batteries/a/battery.md:3`, `tests/batteries/b/battery.md:5` y `tests/upstream/x.ts:18` y `:88`
- WHEN «Dónde aparece» trae `a/battery.md:3; tests/upstream/x.ts:18,88`
- THEN solo falla `tests/batteries/b/battery.md:5`, y sale con 1
- AND con `tests/batteries/*/battery.md; x.ts:18,88` sale con 0; con `battery.md`, `tery.md` o `*` en lugar del glob, fallan los dos `battery.md`

### `sdd spec retired` busca solo los literales entre «» o comillas invertidas

- GIVEN tres filas en «Qué», escritas tal cual: etiqueta `- Real:` → `- Esfuerzo real:` · «the ticket offer of `sdd-archive` names it» · `ab\|cd`; y en el repo, sin nombrar, un acierto de `- Esfuerzo real:`, otro de `sdd-archive` suelto y otro de `ab|cd`
- WHEN se ejecuta `node sdd.js spec retired --artifact <spec.md>`
- THEN solo falla la fila 3, con el acierto de `ab|cd`, y sale con 1

### `sdd spec retired` no busca un literal vacío ni corto

- GIVEN las filas `.`, `  ` y `toBe('.')`
- WHEN se ejecuta `node sdd.js spec retired --artifact <spec.md>`
- THEN escribe `fila 1 «.»: menos de 4 caracteres, no se comprueba; cítalo con su contexto` y `fila 2 sin literal entre «» ni comillas invertidas: no se comprueba`
- AND solo busca `toBe('.')`; los dos avisos no cambian el código de salida

### `sdd spec retired` resume un literal demasiado común

- GIVEN el literal `CLAUDE.md` citado en 25 ficheros, ninguno en «Dónde aparece»
- WHEN se ejecuta `node sdd.js spec retired --artifact <spec.md>`
- THEN escribe una sola línea, `fila 1 «CLAUDE.md»: 25 ficheros sin nombrar (<tres primeros>…); si es contexto, quítale las comillas`, y sale con 1

### `sdd spec retired` exige la sección y acepta la tabla vacía

- GIVEN una spec sin `## Lo que se retira o cambia de forma`, y otra con solo la fila de ejemplo `<qué se retira o cambia de forma>`
- WHEN se ejecuta `node sdd.js spec retired --artifact <spec.md>` sobre cada una
- THEN la primera escribe `<spec>: falta la sección «## Lo que se retira o cambia de forma»` y sale con 1
- AND la segunda escribe `Lo que se retira: sin filas` y sale con 0

### `sdd spec retired` sale con 1 si git falla

- GIVEN `--project-root` en una carpeta que no es un repo git
- WHEN se ejecuta `node sdd.js spec retired --artifact <spec.md> --project-root <carpeta>`
- THEN escribe `git dijo: <primera línea del stderr de git>` y sale con 1, sin `nombrados todos los aciertos`
- AND sin `--artifact` sale con 2 y el uso; con un artefacto que no existe, `no existe el artefacto: <ruta>` y 1

### `sdd spec retired` busca desde la raíz del repo

- GIVEN un monorepo con el proyecto en `apps/web/` (`--project-root apps/web`) y el literal citado en `libs/a.md` y en `apps/web/.docs/sdd/changes/x/spec.md`
- WHEN se ejecuta `node sdd.js spec retired --artifact <spec.md> --project-root apps/web`
- THEN falla con `libs/a.md:<línea>`, con la ruta desde la raíz del repo
- AND no falla con `apps/web/.docs/sdd/changes/x/spec.md`

### `sdd anchor words` da las palabras de los documentos de anclaje frente a la release anterior

- GIVEN un proyecto con el tag `v1.3.0` sobre un commit con `PRODUCT.md` de 800 palabras, `.docs/sdd/capabilities/salas.md` de 1.200 y `.docs/sdd/steering/debt.md` de 500, y en el working tree, sin commitear, `PRODUCT.md` con 845, `salas.md` con 1.470, `.docs/sdd/capabilities/avisos.md` nuevo con 300, `debt.md` borrado y `.docs/sdd/capabilities/old/x.md` con 90
- WHEN se ejecuta `node sdd.js anchor words --path .docs/sdd --version 1.4.0`
- THEN escribe `## Documentos de anclaje`, la línea ``Desde `v1.3.0` hasta la 1.4.0.`` y la tabla `| Documento | Antes | Después | Diferencia |`, ordenada por ruta, con `` | `.docs/sdd/capabilities/avisos.md` | 0 | 300 | +300 | ``, `` | `.docs/sdd/capabilities/salas.md` | 1200 | 1470 | +270 | ``, `` | `.docs/sdd/steering/debt.md` | 500 | 0 | -500 | ``, `` | `PRODUCT.md` | 800 | 845 | +45 | `` y `| **Total** | 2500 | 2615 | +115 |`, y sale con 0
- AND `old/x.md` no sale: cuenta `PRODUCT.md`, `ROADMAP.md`, `.docs/sdd/steering/constitution.md`, `operations.md`, `architecture.md` y `debt.md`, y `.docs/sdd/capabilities/*.md` sin subcarpetas, con `split(/\s+/)` sin vacíos
- AND con el proyecto en `apps/salas/` de un repo cuya raíz es otra, la tabla es la misma, con las rutas relativas a `apps/salas/`
- AND con el tag `v1.4.0` ya puesto en HEAD, o con un tag `v1.4.0-rc1` posterior a `v1.3.0`, compara igual contra `v1.3.0`
- AND sin ningún tag `v[0-9]*` alcanzable, o fuera de un repositorio git, escribe `Sin release anterior: ningún tag v* antes de la 1.4.0.` en lugar de la línea «Desde…», con `—` en «Antes» y «Diferencia» de cada fila y del total, y sale con 0
- AND sin documentos de anclaje ni hoy ni en el tag, escribe `Sin documentos de anclaje` y sale con 0
- AND con `--json` escribe `{"from":"v1.3.0","documents":[{"path":".docs/sdd/capabilities/avisos.md","before":0,"after":300},…]}`; sin tag anterior, `"from":null` y `"before":null`
- AND sin `--version`, o con `--version 1.x`, escribe `--version debe ser X.Y.Z` y el uso, y sale con 2
- AND `--project-root D:\code\reservas` hace lo mismo que `--path D:\code\reservas\.docs\sdd`, y con las dos a la vez escribe `--path y --project-root no van juntas` y el uso, y sale con 2
- AND las filas se ordenan comparando la ruta por unidades de código, así que `.docs/…` va antes que `PRODUCT.md` en cualquier locale

### `sdd spec words` contrasta la tabla «Topes de palabras» de una spec con la base

- GIVEN un repo con `.docs/sdd/sdd-kit.json` con `"merge": { "into": "develop" }`, `origin/develop` con `.docs/sdd/steering/operations.md` de 20.907 palabras y `dist/skills/sdd-roadmap/` con `SKILL.md` de 2.800 y `references/migrations/v1.0.0.md` de 50, y una rama desde ahí con, en el disco, `operations.md` con 20.920 y `SKILL.md` con 2.790
- AND una spec cuya «Topes de palabras» tiene las filas `` | `.docs/sdd/steering/operations.md` | 20907 / 20927 | 20 | sin cambio · saldo ≤ 0 | `` y `` | `dist/skills/sdd-roadmap/` | 2800 / 3630 | 830 | sin cambio · saldo ≤ 0 | ``
- WHEN se ejecuta `node sdd.js spec words --artifact <spec.md>`
- THEN escribe `.docs/sdd/steering/operations.md: saldo +13 (origin/develop 20907 → 20920) y la spec promete saldo ≤ 0`, `dist/skills/sdd-roadmap/: 2800 → 2790 (-10), tope 3630` y `Topes de palabras: 1 de 2 filas no cumplen`, y sale con 1
- AND la carpeta suma sus `.md` en todos los niveles sin los de `references/migrations/`, en la base y en el disco
- AND con la fila de `operations.md` en `| 20907 / 20927 | 20 | Sin cambio |`, sin la marca, cumple (20.920 ≤ 20.927), y la salida es `Topes de palabras: 2 filas, todas cumplen` con 0; `saldo 0` o `saldo ≈ 0` en lugar de la marca tampoco piden saldo
- AND con «Tope propuesto» `` 20915 (`sdd spec words … → 20920`) `` el tope es 20.915 y escribe `.docs/sdd/steering/operations.md: 20920 palabras pasan del tope 20915 que promete la spec`, y sale con 1; con `` 20.915 (`a \| b`) · saldo ≤ 0 ``, escribe esa línea y la del saldo, y cuenta una fila que no cumple
- AND la fila `` | `dist/skills/sdd-roadmap/` | 2.800 / 3.630 | 830 | Sin cambio | `` se lee con tope 3.630 y escribe `dist/skills/sdd-roadmap/: 2800 → 2790 (-10), tope 3630`
- AND dos filas con la misma ruta, una con `sin cambio` y otra con `sin cambio · saldo ≤ 0`, se comprueban cada una: con `operations.md` en 20.920, la primera cumple y la segunda no
- AND las líneas salen en el orden de las filas de la tabla
- AND con «Tope propuesto» `saldo ≤ 0` sin `sin cambio`, o con las filas reales `| 4.182 / 3.920 (límite 4.900) | … | sin cambio |`, `| 4245 / 4900 · 8981 / 10000 | … | sin cambio |`, `| … | 1734 + 95 − 18 + 36 = 1847 |` o `| 15 752 / 19 650 | … | sin cambio |`, escribe `fila <n> «<ruta>»: sin tope en «Medido / tope» ni en «Tope propuesto»` y la cuenta como fila que no cumple; una fila `sin medir` no entra aquí
- AND un fichero que no está en la base cuenta 0 en ella; uno borrado del disco, 0 ahora
- AND una fila `` | `sdd-archive` `SKILL.md` y total | 2672 / 2729 | 57 | sin cambio | ``, cuya ruta no existe, escribe ``fila 1 «`sdd-archive` `SKILL.md` y total»: sin ruta que exista entre comillas invertidas`` y cuenta como fila que no cumple
- AND con `origin/develop` adelantado tras crear la rama, con un commit que deja `operations.md` en 20.900, el saldo sigue siendo +13 frente al merge-base, no +20 frente a la punta
- AND sin remoto, compara contra el merge-base con la rama local `develop` y los mensajes dicen `develop`; con `branch.develop.remote` en `upstream`, contra `upstream/develop`
- AND con `--base origin/main` compara contra el merge-base con `origin/main`, aunque `merge.into` diga `develop`
- AND con `--project-root <worktree>`, un `git worktree add --detach` de `HEAD` con `operations.md` alargado a 20.950 sin commitear, escribe `.docs/sdd/steering/operations.md: saldo +43 (origin/develop 20907 → 20950) y la spec promete saldo ≤ 0`, aunque el checkout principal tenga 20.920
- AND con el proyecto en `apps/web/` de un repo cuya raíz es otra (`--project-root apps/web`), las rutas de las filas y de la salida son relativas a `apps/web/`
- AND una fila con `sin medir` en «Medido / tope» o en «Tope propuesto», lea o no un tope (`` | `docs/a.md` | 52 / sin medir | — | sin medir, y al ✋ | `` o `` | `docs/a.md` | 52 / 60 | 8 | sin cambio, sin medir, y al ✋ | ``), con `docs/a.md` en 52 en `origin/develop` y en el disco, escribe `docs/a.md: tope sin medir, 52 → 52 (0)` y no la cuenta como fila que no cumple
- AND con `docs/a.md` en 55 en el disco, escribe `docs/a.md: tope sin medir y la rama lo cambia (52 → 55); mide el tope y escríbelo en la spec: es un desvío` y la cuenta como fila que no cumple; si además lee un tope o promete `saldo ≤ 0`, escribe también la línea de cada uno que incumple y cuenta la fila una vez

### `sdd spec words` sin tabla lista lo que cambia

- GIVEN una spec en `.docs/sdd/changes/x/spec.md` sin `## Topes de palabras`, o con la sección calcada de `spec-template.md` sin rellenar, y un disco con `PRODUCT.md` de 1.799 palabras en `origin/develop` y 1.830 ahora, `docs/viejo.md` de 25 borrado, `docs/nuevo.md`, sin seguimiento, con 40, y `.docs/sdd/changes/x/plan.md` nuevo
- WHEN se ejecuta `node sdd.js spec words --artifact .docs/sdd/changes/x/spec.md`
- THEN escribe `Sin tabla «Topes de palabras»: si alguno de estos tiene tope, la spec lleva su fila`, `PRODUCT.md: 1799 → 1830 (+31)`, `docs/nuevo.md: 0 → 40 (+40)` y `docs/viejo.md: 25 → 0 (-25)`, sin nada de `.docs/sdd/changes/x/`, y sale con 0
- AND con el proyecto en `apps/web/` (`--project-root apps/web`), lista solo los `.md` bajo `apps/web/`, con la ruta relativa a esa carpeta
- AND sin ningún `.md` que cambie, escribe `Sin tabla «Topes de palabras» y ningún .md cambia frente a origin/develop` y sale con 0

### `sdd spec words` sale con error sin base o sin git

- GIVEN un `sdd-kit.json` sin `merge.into`
- WHEN se ejecuta `node sdd.js spec words --artifact <spec.md>` sin `--base`
- THEN escribe `spec words: sin merge.into en sdd-kit.json; pasa --base <ref>` y el uso, y sale con 2
- AND con `--base origin/nada`, o con `--base origin/develop` y `--project-root` en una carpeta que no es un repo git, escribe `git dijo: <primera línea del stderr de git>` y sale con 1
- AND sin `--artifact` sale con 2 y el uso; con un artefacto que no existe, `no existe el artefacto: <ruta>` y 1

### `sdd spec measured` lista las reglas medidas de las skills y ficheros que la spec toca

- GIVEN una spec cuya «Lo que se retira o cambia de forma» nombra `skills/sdd-validate/SKILL.md` y `skills/sdd-templates/templates/spec-template.md`; la batería `tests/batteries/sdd-verify/battery.md` con una fila de «Procedencia de las reglas» cuya `Regla` nombra `sdd-validate` y otra que no nombra nada tocado; la batería `tests/batteries/sdd-validate/battery.md` con dos filas; y en `tests/batteries/sdd-propose/battery.md` una fila cuya `Origen` nombra solo `` `spec-template.md` `` (ningún nombre de skill tocada)
- WHEN se ejecuta `node sdd.js spec measured --artifact <spec.md>`
- THEN escribe, agrupadas por batería y ordenadas por batería y escenario, la fila de `sdd-verify` que nombra `sdd-validate`, las dos filas de `sdd-validate` (su batería es la de una skill tocada) y la fila de `sdd-propose` que cita `spec-template.md`, cada una con batería, escenarios y el texto de la regla, y sale con 0
- AND la fila de `sdd-verify` que no nombra nada tocado no sale
- AND la pertenencia a la batería de una skill tocada basta para listar una fila, nombre nada tocado o no
- AND una fila casa por un token de fichero (basename, ruta o glob) de `Regla` u `Origen`, no por la prosa que lo rodea
- AND una línea `- Entra:` del Scope cuenta como «Lo que se retira»: con «What is retired or changes form» entre «» lista la fila cuya `Regla` lo contiene; con `` `sdd-validate` `` (y `skills/sdd-validate/` en la raíz) lista la batería de `sdd-validate`; con `` `skills/x/guide.md` `` lista una fila cuyo `Origen` cita `` `guide.md` ``
- AND una línea `- Entra:` con `` `skills/sdd-spec-writing/SKILL.md` `` y «Get them describing» lee ese fichero de la raíz: el párrafo que contiene el literal (líneas seguidas sin una en blanco) nombra `` `sdd-grilling` ``, y se lista la batería de `sdd-grilling`; la de una skill que solo nombra otro párrafo no sale, y sin «literal» en la línea, o con una ruta absoluta o fuera de la raíz, el fichero no se lee
- AND lo que nombra una línea `- No entra:` no lista nada

### `sdd spec measured` sin candidatas, sin la sección y con usos mal formados

- GIVEN una spec cuya «Lo que se retira o cambia de forma» no nombra ninguna skill ni fichero con batería, o solo tiene la fila de ejemplo `<qué se retira…>`, y cuyas líneas `- Entra:` tampoco
- WHEN se ejecuta `node sdd.js spec measured --artifact <spec.md>`
- THEN escribe `sin reglas medidas candidatas` y sale con 0
- AND una spec sin la sección «## Lo que se retira o cambia de forma» sale con 1 y el mismo aviso que `sdd spec retired`: `<spec>: falta la sección «## Lo que se retira o cambia de forma»`
- AND sin `--artifact` sale con 2; con un artefacto inexistente, escribe `no existe el artefacto: <ruta>` y sale con 1; `--path` se rechaza como en el resto de verbos
- AND una fila de «Procedencia» cuya `Regla` solo contiene un literal tocado de menos de 4 caracteres no sale, y un nombre de skill tocada que aparece solo dentro de una ruta de evidencia de `Origen` (`tests/<n>-NNNN-green.md`) no la hace salir

### `sdd spec size` avisa del tamaño de una spec y de sus decisiones largas

- GIVEN una spec con cabecera (frontmatter, `# título` y 🦆, 300 palabras antes del primer `##`) y las secciones `## Intent` (200), `## Delta de comportamiento` (2.600), `## ✋ Decisiones que he tomado yo — valida estas` (1.800) con las decisiones numeradas `1.` de 80 palabras y `2.` de 40, y `## Dónde se prueba` (100): el fichero entero suma 5.000
- WHEN se ejecuta `node sdd.js spec size --artifact <spec.md>`
- THEN escribe `Aviso: la spec tiene 5000 palabras; pasa del umbral medido de 4875,5: sus secciones más largas son «Delta de comportamiento» (2600), «✋ Decisiones que he tomado yo — valida estas» (1800) y «Intent» (200); recorta dentro de ellas`
- AND escribe `Aviso: la 1.ª decisión del ✋ tiene 80 palabras; pasa de 65: una línea por decisión`, y ninguna para la 2.ª (40 ≤ 65)
- AND sale con 0: es un aviso, no un fallo
- AND con el fichero entero en 4.800 palabras (≤ 4875,5) escribe `Tamaño: la spec tiene 4800 palabras, no pasa de 4875,5`, y aun así avisa de la 1.ª decisión; sale con 0
- AND una spec sin ninguna sección `##` (todo es cabecera) cuenta ese total; si pasa de 4875,5, el `Aviso:` no nombra ninguna sección
- AND una decisión de 70 palabras repartida en una línea `3.` y dos de continuación sangradas cuenta como una (70 > 65, avisa), y una lista `1. …` dentro de `## Dónde se prueba` no es una decisión y no avisa: solo cuentan las `N. ` de dentro de `## ✋ Decisiones que he tomado yo — valida estas`
- AND con una sola sección `##` nombra solo esa; con dos, las dos; en un empate de palabras, el orden es el de aparición en el fichero
- AND sin la sección `## ✋ Decisiones que he tomado yo — valida estas`, no escribe ninguna línea de decisiones
- AND con un artefacto que no existe escribe `no existe el artefacto: <ruta>` y sale con 1; sin `--artifact`, o con una opción desconocida, sale con 2 y el uso

### `sdd plan size` avisa del tamaño de un plan

- GIVEN un plan con `## 2. Tasks` (3.000), `## 4. Self-review` (300) y `## 1. Decisiones técnicas` (200), una cabecera (frontmatter y `# título`, lo anterior al primer `##`) de 400 palabras, y dentro de «2. Tasks» un bloque de código con una línea `## comentario`
- WHEN se ejecuta `node sdd.js plan size --artifact <plan.md>`
- THEN escribe `Aviso: el plan tiene 3500 palabras sin la cabecera; pasa del umbral medido de 3210: sus secciones más largas son «2. Tasks» (3000), «4. Self-review» (300) y «1. Decisiones técnicas» (200); recorta dentro de ellas`, y sale con 0
- AND la cabecera no cuenta (3.500 es la suma de las `##`, no 3.900) y la línea `## comentario` dentro del fence no abre una sección
- AND con las `##` sumando 3.200 palabras (≤ 3210) escribe `Tamaño: el plan tiene 3200 palabras sin la cabecera, no pasa de 3210`, y con exactamente 3.210 escribe esa misma línea y no avisa (`>`); sale con 0
- AND un plan sin ninguna sección `##` cuenta 0 palabras sin la cabecera
- AND `sdd plan size` no comprueba decisiones del ✋
- AND con un artefacto que no existe escribe `no existe el artefacto: <ruta>` y sale con 1; sin `--artifact`, o con una opción desconocida, sale con 2 y el uso

### `sdd review brief` deja worktree, paquete y encargos en una llamada

- GIVEN la feature 0010 con `plan.md` (`Eje Arquitectura: no — solo la app de reservas`, un `## Review Focus` de dos líneas), su último commit `a1b2c3d` y `merge.into: develop`
- WHEN se ejecuta `sdd review brief <plan.md>`
- THEN crea el worktree desanclado `<padre del toplevel>/review-0010-a1b2c3d` en `a1b2c3d`, escribe en el workspace del plan `review-final-a1b2c3d.diff`, `review-spec-a1b2c3d.md` y `review-code-a1b2c3d.md`, y sale con 0
- AND imprime `worktree: <ruta>`, `paquete: <ruta>`, `encargo spec: <ruta> · sdd-kit:effort-high + opus`, `encargo code: <ruta> · sdd-kit:effort-high + sonnet` y `al volver: git worktree remove "<ruta>"`
- AND ningún encargo contiene un hueco `<…>` de los que rellena la orden, y cada uno lleva su valor: en todos, el bloque `### De código` del plan, literal; en Spec, las dos líneas del Review Focus, las rutas de `spec.md` y `plan.md`, la del ledger, las líneas de `sdd decision index --files` con los ficheros del diff (o `ninguna`) y la salida de `sdd capability index`; en Código, las líneas «Flujos core» (o «Camino crítico»), «Retries» y «Timeouts» de `operations.md` §Testing (o `sin E2E declarados`) y la salida de `sdd review comments`; en Arquitectura, la ruta de `architecture.md` (o `no existe`)
- AND solo una línea `Eje Arquitectura` cuyo valor empieza por `sí` saca el eje; `<sí | no>` sin rellenar o cualquier otro valor cuenta como `no`
- AND el modo sale del frontmatter de `spec.md` de la carpeta del plan, y la orden trabaja en el toplevel del directorio actual
- AND con cambios sin commitear en ficheros con seguimiento (borradores de cierre incluidos), imprime `aviso: <n> ficheros sin commitear no entran en la revisión` y sigue
- AND con `--architecture "Eje Arquitectura no → sí — dependencia nueva zod"` escribe también `review-architecture-a1b2c3d.md` con ese ruling, e imprime su línea con `opus`
- AND con `mode: spike` en la spec solo escribe el encargo de Spec
- AND con `review-0010-a1b2c3d` ya creado en `a1b2c3d` lo reutiliza y reescribe el paquete y los encargos de `a1b2c3d`
- AND con `merge.into: main`, el merge-base sale de `main`; `--base <ref>` manda sobre `merge.into`
- AND en modo lite, sin `plan.md`, con `<spec.md>`: el bloque «De código» es la primera sección de `constitution.md` cuyo encabezado contiene «Calidad de código» o «Code quality» (en este repo, «Art. X — Calidad de código»), hasta el siguiente encabezado de su nivel o superior; con `--constraints reglas.md` es el contenido de `reglas.md`, también si hay plan
- AND si `git worktree add` falla con `unable to stat just-written file` y no deja carpeta, lo repite hasta tres intentos en total e imprime antes de cada repetición `aviso: git worktree add falló y se repite (intento <n> de 3): <error de git>`; al tercer fallo, en cuanto falla con otro error o si quedó la carpeta, sale con 1 y `git worktree add: <error de git>`

### `sdd review brief --re-review` prepara la re-revisión

- GIVEN la 0010 revisada en `a1b2c3d`, la pasada de fix en `c7d8e9f` y los hallazgos abiertos en `hallazgos.md`
- WHEN se ejecuta `sdd review brief <plan.md> --re-review a1b2c3d --findings hallazgos.md`
- THEN crea `review-0010-c7d8e9f` en `c7d8e9f`, escribe `review-a1b2c3d..c7d8e9f.diff` y `re-review-c7d8e9f.md` con la cabecera de `encargo-revision.md`, `re-review-prompt.md` relleno y los hallazgos de `hallazgos.md` literales, e imprime `encargo re-review: <ruta> · sdd-kit:effort-high + opus`
- AND el encargo lleva, tras los hallazgos, el «What to Check» de los ejes que salieron en la revisión final, copiado de sus plantillas con la regla de ejes de la orden
- AND el paquete excluye lo mismo que el de la revisión final; la spec y el plan llegan por ruta
- AND sin `--findings` (la re-revisión que abre un commit tras una revisión final limpia), el encargo dice `sin hallazgos abiertos` y lleva igual el «What to Check»

### `sdd review brief` no toca nada si no puede prepararlo entero

- GIVEN la 0010 con su último commit `a1b2c3d`
- WHEN se ejecuta `sdd review brief <plan.md>` en cada uno de estos casos
- THEN sale sin crear worktree, paquete ni encargo, con el código y el mensaje de cada caso:
  - `review-0010-a1b2c3d` existe en `f0f0f0f`: 1, `el worktree <ruta> está en f0f0f0f, no en a1b2c3d`
  - `review-0010-a1b2c3d` es una carpeta que no es un worktree: 1, `<ruta> existe y no es un worktree de este repo: no la toco`
  - sin `merge.into` en `sdd-kit.json` ni `--base`: 2, `review brief: sin merge.into en sdd-kit.json; pasa --base <ref>`
  - `--re-review f0f0f0f`, que no existe: 1, `no existe el commit f0f0f0f`; `--re-review` igual a `HEAD`: 1, `nada que re-revisar: a1b2c3d es HEAD`
  - `--findings` o `--constraints` con un fichero que no existe: 2, `no existe el fichero: <ruta>`
  - modo lite sin «Calidad de código» ni «Code quality» en `constitution.md` y sin `--constraints`: 1, `no encuentro el bloque «De código»: pásalo con --constraints <fichero>`
  - `<plan.md>` no existe: 2, `no existe el plan: <ruta>`
  - `--findings` sin `--re-review`, o `--architecture` con `--re-review` o con `mode: spike`: 2 y el uso

### El hook de sesión responde a Antigravity con `--harness agy`

- GIVEN el kit 3.2.1 instalado en `agy` en `C:\Users\Ana López\.gemini\config\plugins\sdd-kit`, un proyecto en `D:\code\facturas` con `.docs/sdd/sdd-kit.json` en `3.1.0`, y `CLAUDE_PROJECT_DIR` con la ruta de otro proyecto
- WHEN `agy` ejecuta en la raíz del plugin `node ./cli/bin/sdd.js hook session-start --harness agy` con `{"hookEventName":"SessionStart","cwd":"D:\\code\\facturas","conversationId":"ec33ebf9"}` en stdin
- THEN escribe `{"injectSteps":[{"userMessage":"<texto>"}]}`, sin `systemMessage` ni `hookSpecificOutput`, y sale con 0
- AND `<texto>` lleva, en este orden, el aviso de migraciones de `D:\code\facturas`, la frase que pide contarlo, la orden de ofrecerlas, el texto de la CLI, la traducción de los despachos y `using-sdd`
- AND el texto de la CLI es «La CLI del kit se lanza con `node "<raíz>/cli/bin/sdd.js" <verbo>`: donde una skill escriba `${CLAUDE_PLUGIN_ROOT}`, pon `<raíz>`. Ejecútala siempre fuera del sandbox (`BypassSandbox: true`), desde el primer intento: dentro, `node` puede no arrancar.», con `<raíz>` = `C:/Users/Ana López/.gemini/config/plugins/sdd-kit`: la carpeta de donde se cargó `sdd.js`, absoluta y con `/`
- AND la traducción empieza por «Los despachos de subagentes de las skills y de los planes están escritos para Claude Code. Al escribir un plan, déjalos así, aunque la plantilla pida «effort: no disponible». Al lanzarlos en Antigravity, traduce cada uno con esta tabla; manda sobre lo que diga la skill, también si no encuentras el tipo de agente:»
- AND su tabla lleva `sdd-kit:effort-<nivel>` y `general-purpose` a `TypeName: self`; `opus` y `fable`, a `Model: inherit`; `sonnet` y `haiku`, a `Model: flash` si el modelo de la sesión es Gemini y a `Model: inherit` con cualquier otro
- AND acaba con «El effort no se traduce: vale el de la sesión. Si el encargo lanza `node`, dile al subagente que lo ejecute fuera del sandbox (`BypassSandbox: true`).»
- AND sin avisos, `<texto>` empieza por el texto de la CLI
- AND con Node 20.11.0, `sdd-kit necesita Node 22.18 o posterior; tienes 20.11.0` va en `<texto>` como último aviso, y sale con 0
- AND con un `cwd` sin `.docs/sdd/`, vacío o ausente, o con una entrada que no es JSON, escribe `{}` y sale con 0, también con Node 20.11.0
- AND con un `cwd` en `D:\code\facturas\src`, sin `.docs/sdd/` propio, escribe `{}`: no sube a buscar el proyecto, como hoy en Claude Code sin `CLAUDE_PROJECT_DIR`
- AND no escribe la marca de la sesión

### El hook de sesión responde a Codex con `--harness codex`

- GIVEN el kit 3.2.1 instalado en Codex en `C:\Users\Ana López\.codex\plugins\cache\sdd-kit\sdd-kit\3.2.1`, un proyecto en `D:\code\facturas` con `.docs/sdd/sdd-kit.json` en `3.1.0`, y `CLAUDE_PROJECT_DIR` con la ruta de otro proyecto
- WHEN Codex ejecuta `sdd hook session-start --harness codex` con `{"hook_event_name":"SessionStart","source":"startup","cwd":"D:\\code\\facturas"}` en stdin
- THEN escribe `{"systemMessage":"<avisos>","hookSpecificOutput":{"hookEventName":"SessionStart","additionalContext":"<texto>"}}`, y sale con 0
- AND `<texto>` lleva, en este orden, el aviso de migraciones de `D:\code\facturas`, la orden de ofrecerlas, el texto de la CLI, la traducción de los despachos y `using-sdd`
- AND el texto de la CLI es «La CLI del kit se lanza con `node "<raíz>/cli/bin/sdd.js" <verbo>`: donde una skill escriba `${CLAUDE_PLUGIN_ROOT}`, pon `<raíz>`.», con `<raíz>` = `C:/Users/Ana López/.codex/plugins/cache/sdd-kit/sdd-kit/3.2.1`: la carpeta de donde se cargó `sdd.js`, absoluta y con `/`
- AND la traducción empieza por «Los despachos de subagentes de las skills y de los planes están escritos para Claude Code. Al escribir un plan, déjalos así, aunque la plantilla pida «effort: no disponible». Al lanzarlos en Codex, traduce cada uno con esta tabla; manda sobre lo que diga la skill, también si no encuentras el tipo de agente:», y su tabla dice, para `spawn_agent`: `sdd-kit:effort-<nivel>`, sin tipo de agente y con `reasoning_effort: <nivel>`; `general-purpose`, sin tipo de agente; `opus`, `sonnet`, `haiku` y `fable`, sin modelo, porque hereda el de la sesión
- AND sin avisos no lleva `systemMessage`, y `<texto>` empieza por el texto de la CLI
- AND con Node 20.11.0, `sdd-kit necesita Node 22.18 o posterior; tienes 20.11.0` va como último aviso, y sale con 0
- AND con `source` `clear`, `compact`, `fork`, otro valor o ninguno, responde igual que con `startup`
- AND con un `cwd` en `D:\code\facturas\src`, sin `.docs/sdd/` propio, no escribe nada: no sube a buscar el proyecto
- AND con `"source":"resume"`, con un `cwd` sin `.docs/sdd/`, vacío o ausente, o con una entrada que no es JSON, no escribe nada y sale con 0
- AND no escribe la marca de la sesión

### `sdd spec proven` nombra lo nuevo de una spec que no lleva su salida

- GIVEN una spec con el `ADDED` «El README da una regla de permiso» en la línea 30, una decisión en la 12 con la expresión nueva `^node "[^"]*sala\.js"( |$)`, y la tabla `### Lo nuevo, ejecutado` del ✋ con una fila, la del `ADDED`, con `con el código` en «Debe cumplirse» y `leer el README → no hay regla` en «Debe fallar»
- WHEN se ejecuta `node sdd.js spec proven --artifact <spec.md>`
- THEN escribe «línea 12 «^node "[^"]*sala\.js"( |$)»: sin fila en «Lo nuevo, ejecutado»» y sale con 1
- AND con una fila 2 para la expresión, con `node "src/sala.js" libres` → casa y `node -e "1" src/sala.js` → no casa, escribe `Lo nuevo: todo con su salida (elementos: 2)` y sale con 0
- AND si la expresión está solo en el «Qué» de la fila del `ADDED`, esa fila falla con `fila 1 «Debe cumplirse»: «con el código» solo vale en «Debe cumplirse» de una fila que solo lleve ADDED`; igual en la fila de un objetivo, y en «Debe fallar» de cualquier fila, también de un `ADDED`
- AND una fila solo lleva `ADDED` si su «Qué», quitados los títulos exactos de los `ADDED` de la spec, con sus comillas invertidas, queda en blanco o en « · »; con otro texto (`<título>, con la orden Y`) cubre el `ADDED`, pero no admite `con el código`
- AND una celda vacía, sin `→`, sin texto a un lado o con un hueco de la plantilla (`<caso> → <salida>`) da `fila 2 «Debe fallar»: falta «<caso> → <salida>»` y sale con 1; la fila de la plantilla sin tocar no cubre nada ni da aviso
- AND con `sin medir — falta el programa agy` en una celda sale con 0 y escribe `Lo nuevo: sin fallos (elementos: 2, filas con sin medir: 1)`; con otro motivo o sin él, `fila 2 «Debe fallar»: di qué falta para ejecutarlo («sin medir — falta <qué>»)` y sale con 1
- AND la tabla es la que sigue a `### Lo nuevo, ejecutado` con la cabecera `| Qué | Debe cumplirse | Debe fallar |`; con otras columnas escribe `Lo nuevo, ejecutado: la cabecera es «| Qué | Debe cumplirse | Debe fallar |»` y sale con 1
- AND con `## Forma spike`, cada objetivo `O<n>` es un elemento, y `O1` no cubre `O10`
- AND un enlace a un fichero que no existe junto a la spec da `fila <n>: no existe <ruta>` y sale con 1
- AND un texto repetido es un elemento, con la línea en que sale primero; salen antes los elementos sin fila, por línea, y después los fallos de todas las filas, por fila, que se cuentan desde la primera tras la cabecera
- AND una orden escrita en el título de un `ADDED` va con él y no cuenta aparte; un `\|` de una tabla se compara como `|`
- AND sin elementos, haya tabla o no, escribe `Lo nuevo: nada que ejecutar` y sale con 0
- AND no ejecuta ninguna orden de la spec ni juzga si la salida es cierta: lo hace quien aprueba

### `sdd spec proven` solo pide lo que no estaba en la base

- GIVEN un proyecto con `merge.into: develop`, `git grep -n` escrito en `docs/guia.md` de `develop`, y una spec de la rama con `git grep -n`, `git grep` y `sdd spec proven --artifact <spec.md>` en sus decisiones
- WHEN se ejecuta `node sdd.js spec proven --artifact <spec.md>`
- THEN pide solo la tercera: la primera está en la base, y la segunda, dentro de ella
- AND busca en el merge-base de `HEAD` con `merge.into`, no en el working tree: una orden que la rama ya ha escrito en su código se sigue pidiendo
- AND lo que en la base solo está en `ROADMAP.md`, un `roadmap.md`, `debt.md`, un changelog o las carpetas `changes/`, `specs/`, `decisions/`, `field-reports/`, `kit-feedback/` y `releases/` de `.docs/sdd/` cuenta como nuevo
- AND `--base <ref>` manda sobre `merge.into`; sin ninguno de los dos, escribe `spec proven: sin merge.into en sdd-kit.json; pasa --base <ref>` y sale con 2; si git falla, «git dijo: …» con la primera línea de su error, y sale con 1

### `sdd spec proven` solo pide en una enmienda lo que cambia

- GIVEN una spec commiteada con `status: approved`, sin la tabla, con tres órdenes nuevas y dos `ADDED`, y una enmienda sin commitear que añade una orden y cambia un AND del segundo `ADDED`
- WHEN se ejecuta `node sdd.js spec proven --artifact <spec.md>`
- THEN pide dos elementos: la orden añadida y el segundo `ADDED`
- AND si la spec commiteada ya lleva la tabla y la fila de ese `ADDED` sigue igual, escribe `línea <n> «<título>»: ha cambiado y su fila no` y sale con 1
- AND es enmienda con cualquier `status` commiteado que no sea `draft` ni `in-review`; con esos dos, o sin commitear, pide todos sus elementos

## Reglas de la capacidad

- **Dónde viven los datos**: `sdd init` escribe `.claude/settings.json`, `.claude/hooks/sdd-kit-loaded.mjs`, `.gitignore` y `.docs/sdd/sdd-kit.json` del proyecto; la versión, de `.claude-plugin/plugin.json` del kit; el bloque de settings, de su constante en `cli/src/init/`, y el hook, de `hooks/project/` del kit. `sdd upgrade` lee las migraciones de `skills/sdd-upgrade/references/migrations/` del kit cargado y escribe `.docs/sdd/sdd-kit.json`, o, con `--project-hook`, el hook y su entrada en settings. `sdd hook session-start` escribe la marca de la sesión en la carpeta temporal del sistema; con `--harness agy` o `--harness codex` no la escribe, y lee el proyecto del `cwd` de stdin. `sdd hook session-end` lee el JSON de stdin, `CLAUDE_CODE_TMPDIR` y `CLAUDE_PROJECT_DIR`, borra esa marca y su `.warned`, y solo borra subcarpetas de `<CLAUDE_CODE_TMPDIR o la carpeta temporal del sistema>/claude/<carpeta del proyecto>/`. `sdd spec retired` lee la spec de `--artifact` y busca con `git grep` en el working tree de la raíz, ficheros sin seguimiento incluidos salvo los de `.gitignore`, y sin los eventos y las ADR de `.docs/sdd/`, los `tests/*.md` de un kit de skills, lo generado ni la propia spec; el atributo `linguist-generated` sale de `git check-attr`. `sdd anchor words` lee los documentos de anclaje de hoy del disco y los de la release anterior del tag `v*` con `git show`. `sdd spec words` lee la tabla «Topes de palabras» de la spec de `--artifact`, `merge.into` de `.docs/sdd/sdd-kit.json`, lo de hoy del disco de `--project-root` y lo de la base, el merge-base de `HEAD` con la ref, con `git ls-tree` y `git cat-file --batch`; `sdd spec measured` lee la spec de `--artifact` (su «Lo que se retira o cambia de forma» y las líneas `- Entra:` y `- Entra, si el RED lo exhibe:` de su `## Scope`), cada `tests/batteries/*/battery.md` del disco de `--project-root`, si existen `skills/<n>/` o `tests/batteries/<n>/` y, de una línea `- Entra:` con un «literal», el fichero que nombra entre comillas invertidas, relativo a `--project-root` y dentro de ella, sin git. `sdd spec size` y `sdd plan size` leen la spec o el plan de `--artifact`, sin git; sus umbrales (spec 4875,5 por el fichero entero, plan 3210 sin la cabecera anterior al primer `##`, decisión del ✋ 65) son constantes en `cli/src/spec/size.ts`, medidos en la research de la 0383 y revalidados con las specs de la 3.2.x (feature 0396). `sdd spec proven` lee la spec de `--artifact` y su versión de `HEAD` con `git show`, `merge.into` de `.docs/sdd/sdd-kit.json` y, con `git grep`, el merge-base de `HEAD` con esa ref; no escribe nada.
- **Idioma de los nombres**: las opciones y las claves en inglés; los mensajes, en castellano.
- **Límites**: `--ignore` relativo a la raíz, sin vacío, absoluto, `..`, espacios al borde ni saltos de línea; una acción por llamada; `--mark`, solo una versión `X.Y.Z` numérica, con su `vX.Y.Z.md` en el kit y mayor que la del proyecto; `sdd hook session-end` borra solo las sesiones sin escrituras en las últimas 24 h, nunca la del `session_id`, y tras 1 s desde que arranca no empieza a borrar ninguna más; el id de una task, tramos de letras y dígitos separados por puntos con al menos un dígito, comparado como texto entero; `-C` de `sdd workspace`, `sdd task brief` y `sdd review package`, un directorio que existe; la lista de encabezados con forma de task, cinco como mucho; en `sdd spec measured`, un literal de menos de 4 caracteres no empareja y el nombre de skill solo se busca en `Regla`, una línea `- No entra:` no cuenta y un nombre entre comillas invertidas sin `/` ni extensión es skill solo si existe su carpeta; de una línea `- Entra:`, con sus líneas de continuación sangradas, solo cuenta lo que va entre comillas invertidas o entre «»; una tabla de «Procedencia de las reglas» sin las columnas `Regla`, `Origen` y `Escenarios` no lista nada; en `sdd spec retired`, un literal de menos de 4 caracteres no se busca, y más de 20 ficheros sin nombrar de un literal se resumen en una línea; en `sdd spec words`, «Medido / tope» con un solo par `<n> / <n>` o `<n> / sin medir`, el número de «Tope propuesto» solo al principio de la celda, seguido del final, `(`, `·` o `,`, y un número es `\d{1,3}(\.\d{3})+` o `\d+`, sin espacio de miles; en `sdd spec size` y `sdd plan size`, el umbral se compara con `>` (igual al umbral no avisa), las tres secciones más largas se rankean solo entre las `##` y con menos de tres se nombran las que haya, por orden de aparición en caso de empate, una línea `## ` dentro de un bloque de código con fences no abre sección, y una decisión del ✋ es una línea `N. ` con sus continuaciones sangradas, el `k` es el número escrito, y solo cuentan las de dentro de `## ✋ Decisiones que he tomado yo — valida estas`; las palabras se cuentan con `split(/\s+/)` sin vacíos (`countWords`, como el resto de la CLI), la línea del `##` cuenta dentro de las palabras de su sección, y la cuenta de una decisión incluye su token `N.`; abren y cierran fences tanto ``` como `~~~`, un fence sin cerrar deja el resto como código y no abre más secciones, y un fichero sin ninguna `##` no tiene secciones que nombrar; en `sdd spec proven`, una orden o una expresión va entre una o dos comillas invertidas, también dentro de «» (las comillas rectas no cuentan), y es orden si empieza por `node`, `npx`, `pnpm`, `npm`, `yarn`, `bun`, `bunx`, `moon`, `git`, `gh`, `sdd`, `agy`, `claude`, `codex`, `bash`, `sh`, `pwsh`, `cmd`, `python`, `python3`, `uv`, `pip`, `orca`, `grep`, `rg`, `curl`, `docker`, `dotnet`, `make`, `cargo`, `go` o `psql`, con `.exe` y variables `CLAVE=valor` delante o sin ellos, y lleva algo detrás; es una expresión si lleva «.*», «.+», una barra invertida seguida de b, d, s o w, un grupo «(?:», «(?=», «(?!» o «(?<», o una clase entre corchetes seguida de «*» o «+»; no lo es una ruta de Windows ni un texto con «» dentro; no lee los bloques de código cercados, la cabecera ni las secciones «Lo que se retira o cambia de forma», «Reglas medidas que se mueven», «Topes de palabras», «Previsión de coste», «Enmiendas» y «Aprobaciones», ni la propia tabla.
- **Avisos**: `<clave>: la fija sdd init, se ignora`; `<ruta con puntos>: se deja <valor JSON>`; `autoMemoryEnabled: se deja true; pregunta al usuario si lo cambia`; `<ruta> no es JSON válido: no se toca`; `<ruta> no se puede fusionar: <ruta con puntos> no es un objeto`; `el proyecto ya está al día con el kit <versión>`; `sin sdd-kit.json: se aplican todas`; `init en curso: sigue con sdd-init`; `--mark <versión>: el kit no trae esa migración`; `--mark <versión>: el proyecto ya está en <versión>`; `panel: http://127.0.0.1:<puerto>/`; `<ruta>: no es una lista de pasos {id, title}`; `sdd-kit: no borro los temporales de Claude Code: sin session_id válido en la entrada del hook`; `sdd-kit: no borro los temporales de Claude Code: <base> no es una ruta absoluta`; `sdd-kit: no borro los temporales de Claude Code: no sale el nombre de la carpeta del proyecto de <ruta>`; `--<opción> y --project-root no van juntas`; `opción desconocida: «--<opción>»; la raíz del proyecto va en --project-root`; `Los verbos de tasks se ejecutan dentro del working tree de git en el que trabajas (directorio actual: <dir>). Si es un proyecto nuevo, haz git init y vuelve a lanzarlo.`; `Los verbos de tasks se ejecutan dentro del working tree de git en el que trabajas, con al menos un commit (directorio actual: <dir>). Si es un proyecto nuevo, haz git init y un primer commit, y vuelve a lanzarlo.`; `git dijo: <primera línea del stderr de git>`; `directorio de -C no válido: <dir>`; `el bloque de código abierto en la línea <n> de <plan> no se cierra y oculta los encabezados de task que le siguen: ciérralo en el plan y vuelve a lanzarlo`; `el bloque de código abierto en la línea <n> de <plan> no se cierra; no oculta ningún encabezado de task, así que el brief está completo`; `no hay encabezados de task: se escriben con la palabra inglesa «Task» («### Task 1: …») aunque el plan esté en otro idioma. Encabezados con forma de task:`; `fila <n> «<literal>»: <fichero>:<línea> no sale en «Dónde aparece»`; `fila <n> sin literal entre «» ni comillas invertidas: no se comprueba`; `<spec>: falta la sección «## Lo que se retira o cambia de forma»`; `fila <n> «<literal>»: menos de 4 caracteres, no se comprueba; cítalo con su contexto`; `fila <n> «<literal>»: <k> ficheros sin nombrar (<los tres primeros>…); si es contexto, quítale las comillas`; `Lo que se retira: nombrados todos los aciertos (literales: <n>, filas: <m>)`; `Lo que se retira: ningún literal que comprobar`; `Lo que se retira: sin filas`; `sin reglas medidas candidatas`; `<batería> · <escenarios> · «<regla>»`; `Sin release anterior: ningún tag v* antes de la <versión>.`; `Sin documentos de anclaje`; `<ruta>: <base> → <ahora> (<saldo con signo>), tope <tope>`; `<ruta>: <ahora> palabras pasan del tope <tope> que promete la spec`; `<ruta>: saldo <+n> (<ref> <base> → <ahora>) y la spec promete saldo ≤ 0`; `fila <n> «<celda>»: sin ruta que exista entre comillas invertidas`; `fila <n> «<ruta>»: sin tope en «Medido / tope» ni en «Tope propuesto»`; `<ruta>: tope sin medir, <base> → <ahora> (<saldo con signo>)`; `<ruta>: tope sin medir y la rama lo cambia (<base> → <ahora>); mide el tope y escríbelo en la spec: es un desvío`; `Topes de palabras: <n> filas, todas cumplen`; `Topes de palabras: <k> de <n> filas no cumplen`; `Sin tabla «Topes de palabras»: si alguno de estos tiene tope, la spec lleva su fila`; `<ruta>: <base> → <ahora> (<saldo con signo>)`; `Sin tabla «Topes de palabras» y ningún .md cambia frente a <ref>`; `spec words: sin merge.into en sdd-kit.json; pasa --base <ref>`; `no existe el artefacto: <ruta>`; `Tamaño: la spec tiene <n> palabras, no pasa de 4875,5`; `Tamaño: el plan tiene <n> palabras sin la cabecera, no pasa de 3210`; `Aviso: la spec tiene <n> palabras; pasa del umbral medido de 4875,5: sus secciones más largas son «<s1>» (<w1>), «<s2>» (<w2>) y «<s3>» (<w3>); recorta dentro de ellas`; `Aviso: el plan tiene <n> palabras sin la cabecera; pasa del umbral medido de 3210: sus secciones más largas son «<s1>» (<w1>), «<s2>» (<w2>) y «<s3>» (<w3>); recorta dentro de ellas`; `Aviso: la <k>.ª decisión del ✋ tiene <w> palabras; pasa de 65: una línea por decisión`; `línea <n> «<elemento>»: sin fila en «Lo nuevo, ejecutado»`; `línea <n> «<título>»: ha cambiado y su fila no`; `fila <n> «<columna>»: falta «<caso> → <salida>»`; `fila <n> «<columna>»: di qué falta para ejecutarlo («sin medir — falta <qué>»)`; `fila <n> «<columna>»: «con el código» solo vale en «Debe cumplirse» de una fila que solo lleve ADDED`; `fila <n>: no existe <ruta>`; `Lo nuevo: todo con su salida (elementos: <n>)`; `Lo nuevo: sin fallos (elementos: <n>, filas con sin medir: <k>)`; `Lo nuevo, ejecutado: la cabecera es «| Qué | Debe cumplirse | Debe fallar |»`; `Lo nuevo: nada que ejecutar`; `spec proven: sin merge.into en sdd-kit.json; pasa --base <ref>`.
- **Regla ante conflicto**: en `settings.json`, la hoja que ya existe manda sobre la de la init, salvo `autoMemoryEnabled` con `--memory-off`; en `sdd-kit.json`, `channel` y `updated` los fija la CLI, `version` la fija la CLI salvo que ya exista (la de un template), y en el resto gana el `--config`; con `sdd upgrade --mark`, `version` es la que se marca y el resto de claves se queda; en `sdd task start` y `sdd task brief`, para la primera comprobación que falla, en este orden: el directorio de `-C`, el repo, `tasks.md`, el bloque sin cerrar y la task no encontrada; un `.temp/sdd/.gitignore` que ya existe manda sobre el de la CLI; en `sdd spec retired`, un «» manda sobre las comillas invertidas que lleva dentro, y lo que va a la derecha de una `→` fuera de las comillas no se busca; en `sdd spec words`, `--base` manda sobre `merge.into`, una fila que incumple tope y saldo escribe dos líneas y cuenta una vez, y dos filas con la misma ruta se comprueban cada una con su promesa; en `sdd spec size`, el aviso de tamaño y el de decisiones del ✋ son independientes (cada uno escribe su línea aunque el total quepa), y `sdd plan size` no mira decisiones; los dos verbos salen siempre con 0 salvo el uso mal formado (sin `--artifact` u opción desconocida, 2; artefacto inexistente, 1); en `sdd spec proven`, `--base` manda sobre `merge.into`, las comillas invertidas mandan sobre el «» que las rodea, y una fila que no lleva solo `ADDED` se rige por la regla de las órdenes.
