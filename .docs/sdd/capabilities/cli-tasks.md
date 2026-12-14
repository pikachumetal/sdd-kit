# Capacidad — cli-tasks

## Propósito

Los verbos de las tasks, el workspace y el cerrojo de suites: `sdd task`, `sdd workspace`, `-C` y `sdd lock run`.

## Requisitos

### `sdd task done` no registra una task sin commits

- GIVEN un plan y `HEAD` en el mismo commit que la `BASE` de la task, por ejemplo porque el pre-commit rechazó su commit
- WHEN se ejecuta `node sdd.js task done <plan> <n> <base> -- <comando>`
- THEN escribe en stderr `Task <n> NOT recorded: sin commits en el rango: ¿falló el pre-commit?`, sale con 1, no ejecuta el comando y no escribe en el ledger

### `sdd lock run` corre un comando con el cerrojo de las suites del clon

- GIVEN el worktree de `feature/0210` con `sdd lock run -- pnpm exec vitest run slow.test` en marcha desde las 19:30:00 del 2026-10-25
- WHEN otro worktree del mismo clon lanza `sdd lock run -- pnpm exec vitest run test/kit/headless`
- THEN el segundo escribe «Esperando el cerrojo de suites: vas 1.º en la cola; lo tiene feature/0210 (D:\code\sdd-kit-0210, PID 4120) desde 2026-10-25 19:30:00.» y no arranca su comando hasta que acaba el primero
- AND `sdd lock run` sale con el código del comando

### `sdd task start` abre una spec lite como brief

- GIVEN una `spec.md` con `mode: lite` en el frontmatter y sin ningún encabezado `Task <n>`
- WHEN se ejecuta `node sdd.js task start <spec.md> 1`
- THEN escribe la spec entera en `task-1-brief.md` del workspace, imprime `brief: <ruta>` y `base: <sha de HEAD>`, y sale con 0
- AND con un plan sin `mode: lite` y sin `Task 1`, sale con 1 y `task 1 not found in <plan> (no heading matching 'Task 1')`, como hoy

### El vigía no da por terminado un subagente reanudado

- GIVEN el transcript de un subagente cuya última respuesta acaba en `end_turn` y, después, un mensaje `user` de una reanudación con `SendMessage`
- WHEN se ejecuta `sdd watch subagent` sobre él
- THEN no escribe `TERMINADO:`: el veredicto es `EN MARCHA:` o `SILENCIO:` según los minutos sin escribir, como un subagente que trabaja
- AND sin mensaje `user` tras el `end_turn`, escribe `TERMINADO: <etiqueta> devolvió su resultado`, como hoy

### Un `sdd lock run` dentro de otro no vuelve a pedir el cerrojo

- GIVEN `sdd lock run -- moon run kit:test-headless cli:test-min` en marcha en `feature/0228`, con el cerrojo de suites cogido por su PID 7100
- WHEN `kit:test-headless`, hijo de ese proceso, lanza `sdd lock run -- pnpm --dir cli exec vitest run test/kit/headless`
- THEN el comando arranca sin esperar ni escribir «Esperando el cerrojo», y el cerrojo sigue siendo del PID 7100 hasta que acaba el `moon run` entero
- AND un `sdd lock run` con `SDD_SUITE_LOCK_OWNER=7100` heredado cuando el cerrojo lo tiene otro PID, o cuando no lo tiene nadie, lo pide como cualquier otro

### La espera del cerrojo de suites va por orden de llegada y dice el puesto

- GIVEN `feature/0210` con el cerrojo de suites desde las 17:05:12 del 2026-10-27, y `feature/0211` esperándolo desde las 17:06:00
- WHEN `feature/0212` lanza `sdd lock run` a las 17:07:00
- THEN escribe «Esperando el cerrojo de suites: vas 2.º en la cola; lo tiene feature/0210 (D:\code\sdd-kit-0210, PID 4120) desde 2026-10-27 17:05:12; delante de ti, feature/0211 (D:\code\sdd-kit-0211, PID 5332).»
- AND al soltarlo la 0210 a las 17:31:40, lo coge la 0211 aunque la 0212 sondee antes, y la 0212 escribe «Esperando el cerrojo de suites: vas 1.º en la cola; lo tiene feature/0211 (D:\code\sdd-kit-0211, PID 5332) desde 2026-10-27 17:31:40.»
- AND una espera cuyo proceso muere sale de la cola, y quien iba detrás sube de puesto

### `task start` y `task brief` exigen `tasks.md` con más de una task

- GIVEN un plan, fuera de lite, con más de una task y sin `tasks.md` en su carpeta
- WHEN se ejecuta `sdd task start` o `sdd task brief` sobre él
- THEN sale con código 1 y el mensaje `plan with <n> tasks and no tasks.md: write <ruta> before the first task (status and commit per task)`, sin escribir el brief

### `-C` sitúa los verbos del workspace en otro working tree

- GIVEN el repo de una feature con `plan.md` commiteado y un worktree de revisión `review-0300-abc1234` creado con `git worktree add --detach` junto a él
- WHEN desde el worktree de revisión se ejecuta `sdd workspace -C <worktree de la feature> plan.md`
- THEN imprime `<worktree de la feature>\.temp\sdd\plan` (en Windows; `/` en Linux y macOS), sale con 0 y el worktree de revisión no tiene `.temp/sdd/`
- AND `sdd task brief -C <worktree de la feature> plan.md 1` y `sdd review package -C <worktree de la feature> plan.md <base> <head>` escriben en ese mismo workspace, y la ruta del plan se resuelve desde `<worktree de la feature>`
- AND `--directory` vale lo mismo que `-C`, y `sdd workspace --help`, `sdd task brief --help` y `sdd review package --help` lo enseñan como `[--directory <valor>]`
- AND con un `-C` que no existe escribe `directorio de -C no válido: <dir>` y el uso, y sale con 2 sin escribir nada
- AND `sdd task start -C <dir> plan.md 1` y `sdd task done -C <dir> …` salen con 2 y `opción desconocida: «-C»`

### Los verbos de tasks paran fuera de un repo o sin commits

- GIVEN un directorio fuera de cualquier repo git con `plan.md`
- WHEN se ejecuta `sdd review package plan.md HEAD~1 HEAD`, `sdd task done plan.md 1 HEAD -- node -v` o `sdd task start plan.md 1`
- THEN escribe en stderr `Los verbos de tasks se ejecutan dentro del working tree de git en el que trabajas, con al menos un commit (directorio actual: <dir>). Si es un proyecto nuevo, haz git init y un primer commit, y vuelve a lanzarlo.`, en la línea siguiente `git dijo: ` con la primera línea del stderr de git, y el uso; sale con 2 sin escribir nada
- AND `sdd workspace plan.md` y `sdd task brief plan.md 1` escriben `Los verbos de tasks se ejecutan dentro del working tree de git en el que trabajas (directorio actual: <dir>). Si es un proyecto nuevo, haz git init y vuelve a lanzarlo.`, la línea `git dijo: ` y el uso, y salen con 2 sin escribir nada
- AND `sdd task brief plan.md 1 brief.md`, con OUTFILE, escribe el brief sin pedir repo
- AND en un repo recién creado sin commits y con `plan.md` sin commitear, `sdd task start plan.md 1`, `sdd task done plan.md 1 HEAD -- node -v` y `sdd review package plan.md HEAD HEAD` dan el mensaje con «al menos un commit», salen con 2, y `task start` no escribe el brief
- AND en ese repo sin commits, `sdd workspace plan.md` y `sdd task brief plan.md 1` funcionan como en uno con commits

### El id de una task admite letras y puntos

- GIVEN un plan con `## Task 6`, `## Task 6b`, `## Task A1`, `## Task Overview`, `## Task 2` y `## Task 2.1`, en ese orden, y `tasks.md` junto a él
- WHEN se ejecuta `sdd task brief plan.md 6b`
- THEN el brief tiene solo la sección de `## Task 6b`, hasta el siguiente encabezado de task, y sale con 0
- AND el brief de `6` no tiene `## Task 6b`, el de `2` no tiene `## Task 2.1`, y el de `A1` tiene `## Task Overview` y lo que le sigue, porque un encabezado sin dígito en el id no corta una task
- AND en otro plan con `### Task 7`, `#### Task 7a`, `### Task 8`, `### Task 1` y `#### Task 12`, en ese orden, el brief de `7` incluye `#### Task 7a` y el de `1` no incluye `#### Task 12`
- AND `sdd task start`, `sdd task brief` y `sdd task done` aceptan los mismos ids, y un id sin dígito (`Overview`), con otros caracteres (`6*`) o con un punto al borde (`6.`) sale con 2 y el uso

### Un bloque de código sin cerrar no alarga el brief

- GIVEN un plan con `tasks.md` junto a él, cuya `## Task 1` abre en la línea 7 un bloque con tres comillas invertidas que no se cierra, con `## Task 2` después
- WHEN se ejecuta `sdd task brief plan.md 1`
- THEN escribe `el bloque de código abierto en la línea 7 de plan.md no se cierra y oculta los encabezados de task que le siguen: ciérralo en el plan y vuelve a lanzarlo`, sale con 1 y no escribe el brief
- AND `sdd task brief plan.md 2` escribe esa misma línea antes de `task 2 not found in plan.md (no heading matching 'Task 2')` y sale con 1
- AND en un plan con `## Task 1` y `## Task 2`, con bloques cerrados, cuya última línea es otra con solo tres comillas invertidas dentro de la `## Task 2`, `sdd task brief plan.md 2` escribe el brief, avisa en stderr con `el bloque de código abierto en la línea <n> de plan.md no se cierra; no oculta ningún encabezado de task, así que el brief está completo` y sale con 0
- AND en ese mismo plan, `sdd task brief plan.md 1` escribe el brief sin aviso y sale con 0, porque el bloque se abre después de la task pedida

### Un plan sin encabezados `Task` dice por qué no encuentra la task

- GIVEN un plan sin `mode: lite`, con `## Tarea 1: Login` y `## Tarea 2: Logout` y sin ningún encabezado `Task`
- WHEN se ejecuta `sdd task brief plan.md 1`
- THEN escribe en stderr `no hay encabezados de task: se escriben con la palabra inglesa «Task» («### Task 1: …») aunque el plan esté en otro idioma. Encabezados con forma de task:`, debajo `  ## Tarea 1: Login` y `  ## Tarea 2: Logout`, y después `task 1 not found in plan.md (no heading matching 'Task 1')`; sale con 1
- AND con más de cinco encabezados así lista solo los cinco primeros
- AND una `spec.md` con `mode: lite` y `## Fase 1` se abre entera como brief, sin la lista, como hoy

### El workspace no pisa su `.gitignore`

- GIVEN un repo con `.temp/sdd/.gitignore` que dice `*` y `!*/progress.md`
- WHEN se ejecuta `sdd workspace plan.md`
- THEN el fichero conserva sus dos líneas
- AND sin `.temp/sdd/.gitignore`, lo crea con `*`

### `sdd task done` no lanza un Vitest con lentos sin `--test-timeout`

- GIVEN un plan con commits en el rango de la task
- WHEN se ejecuta `node sdd.js task done <plan> <n> <base> -- npx vitest run <filtros>` sin `--test-timeout`, y algún filtro está en la ruta de un `*.slow.test.ts` (o no hay filtros)
- THEN escribe en stderr `Task <n> NOT recorded: vitest corre <ficheros> sin --test-timeout: añade --test-timeout 120000`, sale con 1 y no ejecuta el comando
- AND con `--test-timeout <ms>`, o sin ningún lento entre los filtros, lo lanza como hasta ahora

### Un cerrojo cuyo PID reutilizó otro programa se rompe

- GIVEN el cerrojo de suites de `feature/0210` (D:\code\sdd-kit-0210, PID 37368) desde 2026-11-12 00:10:00, y el PID 37368 vivo en la misma máquina, pero arrancado a las 08:46 por otro programa
- WHEN otro worktree del mismo clon lanza `sdd lock run` y lleva más de 3 s esperando
- THEN escribe «Cerrojo huérfano: lo tenía feature/0210 (D:\code\sdd-kit-0210, PID 37368) desde 2026-11-12 00:10:00.», borra el cerrojo y lo coge
- AND con el PID arrancado antes de coger el cerrojo, espera como con cualquier dueño vivo
- AND sin poder leer la hora de arranque del PID (sin PowerShell en Windows, sin `ps` fuera de él, sin permiso o sin respuesta en 5 s), espera como con cualquier dueño vivo

### `sdd task start` y `sdd task done` paran tras una compactación sin su ruling

- GIVEN un plan de 4 tasks, el ledger con `# SDD ledger — plan: plan.md` y `Task 1: complete`, y el transcript `<CLAUDE_CODE_SESSION_ID>.jsonl` de la sesión con un `compact_boundary` cuyo `timestamp` es posterior a la fecha de `plan-path` del workspace
- WHEN se ejecuta `sdd task done plan.md 2 <base> -- node -v`
- THEN sale con 3, no ejecuta `node -v` ni escribe en el ledger, y escribe en stderr `compactación: la sesión se compactó y quedan 3 tasks sin su línea complete. Con la herramienta Agent, anota en <ruta del ledger> la línea «Task 2: Ruling: compactación — sigo con SDD — quedan 3 tasks» e invoca sdd-implement-subagent con Skill: las tasks sin empezar las despacha él sobre este mismo ledger. Sin ella, anota la línea «Task 2: Ruling: compactación — sigo con Native — quedan 3 tasks» y vuelve a lanzar este mismo comando.` y `Antes, vuelve a lanzar este sdd task done para cerrar la Task 2.`
- AND con esa línea en el ledger, el mismo `task done` ejecuta el test y escribe `Task 2: complete …` como hoy
- AND con esa línea escrita `Task 2: Ruling: compactaciÃ³n â€” sigo con SDD — quedan 3 tasks` (tilde y raya estropeadas por la codificación), cuenta igual
- AND con `Task 1`, `Task 2` y `Task 3: complete` y la compactación sin ruling, `sdd task start plan.md 4` sale con 3, no escribe `task-4-brief.md` y escribe `compactación: la sesión se compactó y queda 1 task: sigue en Native. Anota en <ruta del ledger> la línea «Task 4: Ruling: compactación — sigo con Native — queda 1 task» y vuelve a lanzar este mismo comando.`; con esa línea, escribe el brief y sale con 0
- AND con un segundo `compact_boundary` posterior y una sola línea `Ruling: compactación`, vuelve a parar
- AND sin `CLAUDE_CODE_SESSION_ID`, con el `compact_boundary` anterior o igual a la fecha de `plan-path`, o sin `timestamp`, funciona como hoy y no escribe nada más
- AND con `CLAUDE_CODE_SESSION_ID` y sin su transcript, escribe en stderr `aviso: no encuentro el transcript de la sesión <id>; no compruebo la compactación` y funciona como hoy; sin `CLAUDE_CODE_SESSION_ID` y con `CLAUDECODE=1`, escribe `aviso: Claude Code no da el id de la sesión (CLAUDE_CODE_SESSION_ID); no compruebo la compactación` y funciona como hoy
- AND con la compactación sin ruling y un plan sin `tasks.md`, sale con 3, no con el error de `tasks.md`

### Tras un ruling `sigo con SDD`, la CLI no deja seguir en Native

- GIVEN el plan de 4 tasks con `Task 1: complete`, `Task 2: Ruling: compactación — sigo con SDD — quedan 3 tasks` y `Task 2: complete …` en el ledger, y la compactación de antes en el transcript
- WHEN se ejecuta `sdd task start plan.md 3`
- THEN sale con 3, no escribe `task-3-brief.md` y escribe en stderr `compactación: el ledger dice «sigo con SDD»: despacha la Task 3 con sdd-implement-subagent (sdd task brief), no con task start.`
- AND `sdd task done plan.md 3 <base> -- node -v` sale con 3 y el mismo mensaje con `Task 3`, sin ejecutar el test; `sdd task done plan.md 2 …`, la task del ruling, funciona como hoy
- AND con un segundo `compact_boundary` posterior sin su ruling, gana la parada del ruling pendiente, con su mensaje `compactación: la sesión se compactó…` y `k` y `N` del comando
- AND `sdd task brief plan.md 3` funciona como hoy
- AND con `Task 2: Ruling: compactación — sigo con Native — quedan 3 tasks` como único ruling (una sesión sin `Agent`), `sdd task start plan.md 3` escribe el brief y `sdd task done plan.md 3 …` ejecuta el test, como hoy

### `sdd task done` no registra una task que rompe «Topes de palabras»

- GIVEN un repo con `"merge": { "into": "develop" }`, `origin/develop` con `docs/a.md` de 52 palabras y `docs/b.md` de 10, y una rama con `plan.md` y `spec.md` en la misma carpeta, cuya «Topes de palabras» tiene `` | `docs/a.md` | 52 / 60 | 8 | sin cambio · saldo ≤ 0 | `` y `` | `docs/nuevo.md` | 0 / 30 | 30 | sin cambio | ``
- AND una Task 2 que deja `docs/a.md` en 55 palabras, commiteada
- WHEN se ejecuta `node sdd.js task done plan.md 2 <base> -- node -v`
- THEN escribe en stderr `docs/a.md: saldo +3 (origin/develop 52 → 55) y la spec promete saldo ≤ 0` y `Task 2 NOT recorded: «Topes de palabras» de <carpeta>/spec.md: 1 de 1 filas no cumplen`, sale con 1, no ejecuta `node -v` y no escribe en el ledger
- AND `docs/nuevo.md`, que no existe todavía, no se comprueba ni se nombra; si la task lo crea con 35 palabras, escribe `docs/nuevo.md: 35 palabras pasan del tope 30 que promete la spec` y no registra la task
- AND con `docs/a.md` en 50 palabras, escribe `docs/a.md: 52 → 50 (-2), tope 60`, ejecuta el comando y escribe `Task 2: complete …` como hoy; con `docs/a.md` borrado, `docs/a.md: 52 → 0 (-52), tope 60` y lo mismo
- AND con `docs/a.md` reescrito en 52 palabras distintas, no la nombra
- AND con una fila `` | `docs/guia/` | 300 / 320 | 20 | sin cambio | `` y una task que suma 30 palabras en `docs/guia/b.md`, escribe `docs/guia/: 330 palabras pasan del tope 320 que promete la spec` y no registra la task
- AND con `docs/a.md` en 55 y la task que crea `docs/nuevo.md` con 20 palabras, escribe en stderr `docs/a.md: saldo +3 (origin/develop 52 → 55) y la spec promete saldo ≤ 0`, `docs/nuevo.md: 0 → 20 (+20), tope 30` y `Task 2 NOT recorded: «Topes de palabras» de <carpeta>/spec.md: 1 de 2 filas no cumplen`
- AND con una task que solo toca `docs/b.md`, sin fila, no escribe ninguna línea de «Topes de palabras»
- AND con una Task 1 que deja `docs/a.md` en 55 y una Task 2 que lo devolvería a 50, la Task 1 no se registra: el saldo se mide en cada task
- AND con `` | `docs/a.md` | 52 / sin medir | — | sin medir, y al ✋ | ``, o con `` | `docs/a.md` | 52 / 60 | 8 | sin cambio, sin medir, y al ✋ | ``, y `docs/a.md` en 55, escribe `docs/a.md: tope sin medir y la rama lo cambia (52 → 55); mide el tope y escríbelo en la spec: es un desvío` y no registra la task; con `docs/a.md` en 52, no la nombra
- AND sin `spec.md` junto al plan, o con la sección sin filas, no escribe nada de «Topes de palabras» y sigue como hoy
- AND sin `merge.into`, con filas, escribe una vez en stderr `aviso: sin merge.into en sdd-kit.json; task done no mide «Topes de palabras»` y sigue como hoy; si git no puede calcular el merge-base, escribe `Task 2 NOT recorded: git dijo: <primera línea del stderr>` y sale con 1
- AND tras una compactación sin su ruling, sale con 3 y el mensaje de la compactación, aunque `docs/a.md` incumpla

### El brief de la última task acaba en el siguiente encabezado del plan

- GIVEN un plan con `### Task 1 — A`, `### Task 2 — B` con un `#### Paso 1` y un bloque de código que contiene `## Ejemplo dentro de la valla`, y después `---` y `## Estimación y esfuerzo`
- WHEN se ejecuta `sdd task brief plan.md 2`
- THEN el brief acaba en la valla que cierra el bloque, sin `---` ni `## Estimación y esfuerzo`
- AND lleva `#### Paso 1` y `## Ejemplo dentro de la valla`
- AND el brief de `1` sigue acabando en `### Task 2 — B`

### El paquete de revisión lleva el mensaje entero de cada commit

- GIVEN un repo con un commit `feat: añadir a` cuyo cuerpo es «Porque la Task 1 lo pide en su cuerpo.»
- WHEN se ejecuta `sdd review package plan.md <base> <head> <fichero>`
- THEN la sección «Commits» del fichero lleva el cuerpo del commit
- AND con el id de un árbol como BASE sale con código distinto de 0 y `bad BASE: <id>`

## Reglas de la capacidad

- **Dónde viven los datos**: la compactación se lee del transcript de Claude Code (`<config>/projects/*/<id>.jsonl`), sin escribirlo; el ruling, en el ledger del workspace (`<workspace>/progress.md`), que escribe el hilo; «Topes de palabras», de `spec.md` en la carpeta de `PLAN_FILE`, medida contra el merge-base de `HEAD` con la base de `sdd spec words` (`merge.into` de `.docs/sdd/sdd-kit.json`)
- **Idioma de los nombres**: mensajes en castellano, con el prefijo `compactación:` y el ruling literal `Task <N>: Ruling: compactación — sigo con <Native | SDD> — <quedan k tasks | queda 1 task>`
- **Límites**: con 2 o más tasks sin `complete`, SDD con la herramienta `Agent` y Native sin ella; con 1, Native; código de salida de la parada, 3
- **Avisos**: `aviso: no encuentro el transcript de la sesión <id>; no compruebo la compactación` · `aviso: Claude Code no da el id de la sesión (CLAUDE_CODE_SESSION_ID); no compruebo la compactación` · `aviso: sin merge.into en sdd-kit.json; task done no mide «Topes de palabras»` · `Task <n> NOT recorded: «Topes de palabras» de <spec.md>: <k> de <m> filas no cumplen` · `Task <n> NOT recorded: git dijo: <primera línea del stderr de git>`
- **Regla ante conflicto**: más compactaciones posteriores a `plan-path` que rulings de compactación en el ledger → para; tras un ruling `sigo con SDD`, `task start` para y `task done` solo cierra la task de ese ruling; `task done` para en la primera comprobación que falla, en este orden: la compactación (3), los commits del rango (1), `--test-timeout` (1), «Topes de palabras» (1) y el comando de tests (su código)
