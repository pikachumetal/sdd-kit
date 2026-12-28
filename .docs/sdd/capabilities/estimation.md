# Capacidad — estimation

## Propósito

Cómo se acumulan los tiempos de features y patches en `estimation-log.md` y quién lo genera, y cómo se miden los tokens y el coste de una sesión de Claude Code. El método de estimación vive en `estimation.md`.

## Requisitos

### El estimation-log se genera desde los artefactos de cierre

- GIVEN un proyecto con `estimation.md` en `.docs/sdd/steering/` (3.0.0) o en `.docs/sdd/` (2.x) y al menos un `walkthrough.md` o `patch.md` con bloque de tiempo en `.docs/sdd/changes/` o en `.docs/sdd/specs/`
- WHEN se ejecuta `sdd estimation log --root <proyecto>`
- THEN `estimation-log.md` se regenera entero, en la carpeta de `estimation.md`, con una fila por artefacto (fecha, id, tipo, estimado, real, ratio, tokens del hilo, tokens de subagentes, sujetos ($), sesión ($), carpeta), ordenado por carpeta
- AND un proyecto con `specs/20260920-100000-feature-0079-b/walkthrough.md` y `changes/20261010-090000-feature-0160-c/walkthrough.md` tiene las dos filas, `0079` y `0160`
- AND con `estimation.md` en las dos rutas, el log va a `steering/` y escribe por stderr que también existe `.docs/sdd/estimation.md`
- AND `sdd merge`, cuando regenera el log tras un conflicto, lo escribe en esa misma carpeta
- AND la fecha de la fila es la de cierre: la primera línea `created: AAAA-MM-DD` o `date: AAAA-MM-DD` del artefacto; sin ella, o con el placeholder de la plantilla, la fecha de la carpeta, que es la de apertura
- AND `Sesión ($)` es la cifra de `Coste de la sesión`; «sin precio» y «no medido» aparecen tal cual, y sin la línea la celda es `—`
- AND el fichero lleva cabecera "AUTO-GENERADO — no editar a mano"
- AND con `.docs/sdd/steering/estimation.md` y sin `changes/` ni `specs/`, sale con 0 y `.docs/sdd/steering/estimation-log.md` tiene la cabecera y ninguna fila
- AND sin `.docs/sdd/` ni `docs/sdd/`, sale con error y dice qué carpetas buscó

### El script vive en el kit y las skills de cierre lo invocan

- GIVEN un proyecto con `.docs/sdd/estimation.md` y el kit instalado
- WHEN `sdd-archive` llega al paso estimation-log
- THEN ejecuta `sdd estimation log` desde el kit, sin buscar ni crear copia en el proyecto

### El parseo tolera el formato real de las plantillas

- GIVEN un bloque de tiempo con negrita, `~`, coma decimal, unidad con espacio o rango (`2 h (rango 1,5–3)`)
- WHEN el script lo lee
- THEN obtiene estimado 2 y el real correspondiente, sin descartar la fila
- AND un `walkthrough.md` con `Estimación: —` entra con estimado vacío y ratio vacío
- AND `hotfix.md` se lee como `patch.md` con tipo `hotfix`
- AND la unidad `h`, `hora` u `horas`, o ninguna, deja la cifra en horas; `min`, `mins`, `minuto` o `minutos` la dividen entre 60 (`30 min` → 0,5)
- AND los minutos que siguen a las horas se suman (`~1 h 20 min` → 1,33)
- AND otra unidad (`2 días`) deja la celda vacía y avisa con el texto y el fichero, sin adivinar la conversión; si es el real, la fila se excluye con el aviso del requisito siguiente

### El log muestra el factor global y por Tipo

- GIVEN filas con ratio
- WHEN se genera el log
- THEN aparece el factor global (mediana real/estimado, n) con la media al lado
- AND una tabla Tipo | n | Mediana | p25–p75, donde p25–p75 es `—` en los tipos con menos de 5 artefactos con ratio
- AND con menos de 10 filas con ratio el log avisa de que la calibración es orientativa

### Un bloque presente sin esfuerzo real avisa

- GIVEN un walkthrough o patch con sección de tiempo cuyo esfuerzo real no se puede leer
- WHEN se genera el log
- THEN el script emite un warning con la carpeta afectada y excluye la fila, en vez de descartarla en silencio
- AND un estimado ilegible no avisa: la fila entra con estimado vacío (requisito anterior)
- AND un `patch.md` sin sección «Tiempo» que escribe `Real:`, `Estimación:` o `Estimado:` en otra parte (`Estimado: 0,5 h · Real: 0,7 h` en una línea) también avisa con su ruta y no da fila; sin ninguna de esas etiquetas, se omite sin aviso

### El log resume la dispersión de los ratios

- GIVEN 5 o más filas con ratio
- WHEN se genera el log
- THEN aparecen el p25–p75 y el p80, con una línea que explica que el p80 sirve para comprometer fechas (la estimación × p80 cubre 4 de cada 5 artefactos)
- AND un histograma por tramos del ratio (`<0.5`, `0.5–0.8`, `0.8–1.25`, `1.25–2`, `≥2`) con n y %
- AND el % dentro de ±25 % (ratio de 0,75 a 1,25), el % de sobreestimadas (<0,75) y el % de infraestimadas (>1,25)
- AND el error absoluto |real − estimado| en horas, con media y mediana
- AND con menos de 5 filas con ratio, todo lo anterior se sustituye por «n insuficiente (hacen falta 5)», sin dividir entre cero

### El log muestra la tendencia del ratio

- GIVEN 20 o más filas con ratio
- WHEN se genera el log
- THEN aparece la mediana de las 10 primeras frente a la de las 10 últimas, en el orden del log
- AND con menos de 20, la tendencia dice «n insuficiente (hacen falta 20)»

### El log agrupa por release

- GIVEN un `CHANGELOG.md` en la raíz del proyecto (3.0.0) o un `<docs>/changelog.md` (2.x) con versiones `## [X.Y.Z] - AAAA-MM-DD` (o con `—`)
- WHEN se genera el log
- THEN aparece una tabla Release | Artefactos | Horas reales | Mediana | Sujetos ($) | Sesión ($), de la release más antigua a la más reciente
- AND con los dos changelogs, manda `CHANGELOG.md` y escribe por stderr que también existe `<docs>/changelog.md`
- AND `Sesión ($)` suma las cifras de los artefactos de la release que la tienen; sin ninguna, `—`
- AND cada artefacto va a la primera versión cuyo tag `vX.Y.Z` contiene el commit que lo añadió, y a la primera con fecha igual o posterior a la de su fila (la de cierre) si la versión no tiene tag; dos versiones del mismo día van de la anterior a la siguiente; los que no caen en ninguna van a «sin publicar», y los que no tienen fecha, a «sin fecha»
- AND una carpeta que nació en `specs/`, entró en el tag `v1.0.0` y se movió después a `changes/` con `git mv` va a `1.0.0`: el commit que la añadió es el de `specs/`, no el del movimiento
- AND sin changelog, o sin versiones con fecha, la tabla no aparece

### El walkthrough registra el modelo y el effort del hilo en cada fase

- GIVEN una feature cuya spec y plan corrieron con Opus 5.5 y effort medium, y cuya ejecución corrió con Sonnet 5 y effort medium tras un `/model`
- WHEN el agente rellena «Modelo del hilo» del walkthrough
- THEN escribe los dos, con su fase: «Opus 5.5, effort medium (spec y plan) → Sonnet 5, effort medium (ejecución)»
- AND si no sabe el effort de una fase, escribe «effort no registrado» en esa fase, no un valor supuesto

### La sesión se mide desde los transcripts

- GIVEN un worktree `D:\w\t1` y, en `<proyectos>/D--w-t1/`, una sesión con dos respuestas de `claude-sonnet-5`: la `msg_A` en tres líneas con salida 8, 8 y 4.000 (entrada 2, escritura en caché 1h 100.000, lectura 1.000.000 en las tres), y la `msg_B` en una línea (entrada 3, lectura 1.500.000, salida 1.000), más una línea `<synthetic>`
- WHEN se ejecuta `sdd session tokens --path D:\w\t1`
- THEN el hilo suma, para `claude-sonnet-5`: entrada 5, escritura 1h 100.000, lectura 2.500.000 y salida 5.000, en total 2.605.005 tokens
- AND la línea `<synthetic>` no aparece en ningún modelo

### Los subagentes se miden aparte del hilo

- GIVEN la sesión anterior con `subagents/agent-x1.jsonl` (una respuesta de `claude-opus-5-5`: entrada 10, lectura 500.000 y salida 10.000, entre las 10:00 y las 10:12) y su `agent-x1.meta.json` con `description` «Revisión final de rama»
- WHEN se ejecuta el script
- THEN la línea empieza por `Tokens de subagentes: 510.010 en 1 despacho — Revisión final de rama claude-opus-5-5 510.010 / 12 min` (con dos o más, «despachos» y los despachos separados por `; `)
- AND los tokens del subagente no se suman a los del hilo
- AND un despacho cuya última respuesta no acaba en texto ni en `SubagentHandback` (sigue trabajando) sale con `, en curso` detrás de los minutos: `… 510.010 / 12 min, en curso`
- AND con 10 despachos ninguna línea de texto que imprime pasa de 120 columnas, salvo las filas de la tabla: la que pasaría se parte por palabras y cada continuación empieza por dos espacios, con el total en la primera línea, que `sdd estimation log` sigue leyendo igual que en el formato de una línea

### El coste sale de la tabla de precios del proyecto

- GIVEN la sesión y el subagente anteriores, y un `sdd-kit.json` con `pricing.usdPerMillionTokens` para `claude-sonnet-5` (2 / 2,5 / 4 / 0,2 / 10) y para `claude-opus-5-5` (4 / 5 / 8 / 0,2 / 20)
- WHEN se ejecuta el script
- THEN la línea es `Coste de la sesión: 1,25 $ (hilo 0,95 $ + subagentes 0,30 $)`: el hilo cuesta 0,00001 + 0,4 + 0,5 + 0,05 = 0,95001 $ y el subagente 0,00004 + 0,1 + 0,2 = 0,30004 $, redondeados a céntimos
- AND sin la clave `pricing`, o con un modelo que tiene tokens y no está en la tabla ni puede tomar el precio de su familia, la línea es `Coste de la sesión: sin precio (<motivo>)` y nombra los modelos que faltan
- AND una respuesta con `usage.speed: "fast"` cuenta con el modelo `claude-sonnet-5:fast`, que necesita su fila o la de otro `:fast` de su familia

### Con `--branch` solo cuenta la rama de la feature

- GIVEN la sesión del primer requisito, con todas sus líneas en la rama `feature/0068`, y una segunda sesión con la respuesta `msg_C` de `claude-sonnet-5` (lectura 900.000) en la rama `develop`
- WHEN se ejecuta el script con `--branch feature/0068`
- THEN el hilo suma 2.605.005 tokens: `msg_C` queda fuera
- AND sin `--branch`, el hilo suma 3.505.005
- AND con `feature/0068` fusionada en `merge.into` (su último commit de merge, a las 10:00Z), las respuestas de la rama posteriores a las 10:00Z no cuentan, en ninguna de las cuatro líneas
- AND si ese merge solo llevó la reserva del id y a la rama le quedan commits de trabajo sin fusionar, la rama sigue abierta: cuentan sus respuestas hasta la última

### Sin `--projects-root`, junta todas las configuraciones de Claude Code

- GIVEN un home con `~/.claude/projects/<carpeta del worktree>/` y `~/.claude-gco/projects/<carpeta del worktree>/`, cada una con una sesión, y `CLAUDE_CONFIG_DIR` que apunta a `~/.claude-gco` o a otra carpeta
- WHEN se ejecuta `sdd session tokens` sin `--projects-root`
- THEN el hilo suma las sesiones de `CLAUDE_CONFIG_DIR`, `~/.claude` y todas las `~/.claude-*` que tengan carpeta del worktree
- AND una carpeta que nombran a la vez `CLAUDE_CONFIG_DIR` y el home cuenta una sola vez

### Sin transcripts, «no medido»

- GIVEN un worktree sin carpeta en `<proyectos>/`
- WHEN se ejecuta el script
- THEN la rama se mide por ventana («Una rama sin transcripts propios se mide por ventana de tiempo»); si la ventana tampoco tiene respuestas, las cuatro líneas dicen `no medido (sin transcripts de Claude Code para <ruta>)` y el script sale con código 0
- AND con la carpeta pero sin ninguna respuesta de la rama pedida, la rama se mide igual por ventana; si la ventana tampoco tiene respuestas, las cuatro dicen `no medido (sin respuestas de <rama> en los transcripts)`
- AND con respuestas del hilo y ningún subagente, la línea de subagentes dice `no aplica` y la del coste lleva solo el hilo: `Coste de la sesión: 0,95 $ (hilo 0,95 $)`

### El cierre rellena los tokens y el coste de la sesión

- GIVEN una feature o un patch en Claude Code que llega al paso de tiempo real de `sdd-archive`, en un proyecto con `.docs/sdd/estimation.md`
- WHEN se rellena la sección 2 del walkthrough o la §5 de `patch.md`
- THEN `Esfuerzo real` (en los dos) y `Tokens del hilo`, `Tokens de subagentes` y `Coste de la sesión` (en el walkthrough) son las líneas que imprimió `sdd session tokens --path <worktree> --branch <rama> --artifact <carpeta del artefacto>`, ejecutado desde el kit
- AND `timing.json` queda en la carpeta del artefacto, y entra en el commit de cierre
- AND en otro harness, las cuatro dicen «no medido», con el motivo, y el esfuerzo real se aproxima con las marcas de los commits y se dice

### El log lee las features y las tasks heredadas

- GIVEN `specs/20260920-100000-task-0063-a/walkthrough.md` con `task: 0063` y `specs/20261001-091500-feature-0079-b/walkthrough.md` con `feature: 0079`, los dos con su bloque de tiempo
- WHEN se ejecuta `sdd estimation log --root <proyecto>`
- THEN `estimation-log.md` tiene dos filas, con ids `0063` y `0079`
- AND la cabecera de la tabla es `| Fecha | Id | Tipo | Est (h) | Real (h) | Ratio | Hilo (tokens) | Subagentes (tokens) | Sujetos ($) | Sesión ($) | Carpeta |`

### El log lee igual los walkthroughs de antes y de después de la evidencia por THEN

- GIVEN un walkthrough cerrado con la tabla 4.2 vieja (`| # | Caso | Resultado |`) y otro con la forma nueva (fila por THEN con evidencia y duración de la suite en 4.1)
- WHEN se ejecuta `sdd estimation log`
- THEN los dos dan su fila con el mismo tipo, estimación, esfuerzo real, tokens y coste que declara su bloque «2. Tiempo y coste», sin aviso

### La estimación de un patch se escribe antes del fix

- GIVEN un proyecto con `.docs/sdd/estimation.md` y un patch clasificado por `sdd-propose`
- WHEN el agente abre el patch
- THEN la estimación en horas suma la duración del gate de cierre, de su última medida en el proyecto o de su «Gate de cierre», y la nombra: «0,5 h + 0,55 h del gate de cierre (33 min, patch 0212)»
- AND si pregunta el carril, la pregunta lleva la estimación
- AND, pregunte o no, `patch.md` §5 la escribe antes del fix, y la hora de inicio en UTC en la línea siguiente: `- Estimación: 0,5h` y `- Inicio: 2026-10-09T11:20Z`, con `- Esfuerzo real:` debajo al cerrar
- AND `sdd estimation log` lee `- Estimación: 0,5h` como hoy, y `- Inicio:` no cuenta como estimación ni como real
- AND un `patch.md` cerrado antes con `- Real:` se sigue leyendo igual

### La sesión mide el esfuerzo real sin las esperas al dev-lead

- GIVEN un worktree con un transcript que empieza a las 12:26 en `develop`, pasa a `feature/0181` a las 12:40 y termina a las 13:35, con un turno del agente que se cierra a las 12:40 y el usuario contesta a las 12:58, y una pregunta del agente a las 13:28 que el usuario contesta a las 13:30
- WHEN se ejecuta `sdd session tokens --path <worktree> --branch feature/0181`
- THEN la cuarta línea es `- Esfuerzo real: 0,82 h — reloj de la sesión 1,15 h desde 2026-10-14T12:26Z, sin 20 min de espera al dev-lead (2 esperas)`
- AND una espera va del cierre de turno del agente (una respuesta con `stop_reason` `end_turn` o `stop_sequence`) al siguiente mensaje tecleado, si antes no llega el aviso de una tarea en segundo plano, o de una llamada a `AskUserQuestion` a su resultado; un mensaje tecleado con el turno abierto no abre ni cierra una espera
- AND el resumen de una compactación (`isCompactSummary`), una entrada `isMeta` o una etiqueta del harness no es un mensaje tecleado: no abre ni cierra una espera
- AND con el turno ya cerrado, la respuesta sintética que escribe el harness al volver (`model` `<synthetic>`, «No response requested.») no lo cierra de nuevo: GIVEN el turno se cierra a las 19:00, la sintética llega a las 07:00 del día siguiente y el usuario escribe a las 07:30, THEN la espera va de las 19:00 a las 07:30
- AND con dos transcripts de la rama, el reloj suma los dos, el inicio es el del más antiguo y la línea dice `reloj de 2 sesiones`
- AND un transcript sin ninguna respuesta de la rama pedida no cuenta
- AND `--json` lleva `real: { measured: true, hours: 0.82, clockHours: 1.15, start: "2026-10-14T12:26Z", waitMinutes: 20, waits: 2, processMinutes: 0, processWaits: 0, idleMinutes: 0, idleGaps: 0 }`
- AND `sdd estimation log` lee esa línea como real 0,82 en un walkthrough y en §5 de un `patch.md`

### Una estimación de patch escrita al cerrar queda `post hoc` y no calibra

- GIVEN un proyecto con `estimation.md` y un `patch.md` cuya estimación llegó en el commit de cierre: `- Estimación: 0,5h (post hoc)`, con la forma de §5 de `patch-template.md`, y un real de 0,75 h
- WHEN se ejecuta `sdd estimation log`
- THEN da su fila con estimado 0.5, real 0.75 y `post hoc` en la columna Ratio
- AND esa fila no entra en el factor global, la dispersión, la tendencia, la tabla por tipo ni la mediana de su release
- AND sus horas reales sí suman en «Horas reales» de su release

### El patch registra el coste de sus sujetos

- GIVEN un `patch.md` con `- Coste de sujetos: 1,20 $ en 2 sujetos sonnet` en §5
- WHEN se ejecuta `sdd estimation log`
- THEN su fila lleva `1.2` en «Sujetos ($)»

### Una rama sin transcripts propios se mide por ventana de tiempo

- GIVEN la rama `feature/0211-y`, sin respuestas suyas en los transcripts de su worktree, creada (reflog) a las 10:05Z desde una sesión abierta en el worktree de `feature/0210-x`, que se fusionó en `develop` a las 10:00Z y sigue respondiendo con `gitBranch` `feature/0210-x` hasta las 10:40Z
- WHEN se ejecuta `sdd session tokens --path <worktree de la 0211> --branch feature/0211-y` con «ahora» a las 10:45Z
- THEN cuenta las respuestas de esa sesión entre las 10:05Z y las 10:45Z, con sus subagentes y sus esperas, y el reloj empieza a las 10:05Z
- AND imprime las cuatro líneas de siempre y una quinta: `- Medición: por ventana — transcripts de <ruta del worktree de la 0210> desde 2026-10-19T10:05Z (la rama no tiene transcripts propios)`; `--json` lleva `window: { folder, from, to }`
- AND con otro worktree en `feature/0212-z`, sin fusionar, que responde en la misma ventana, sus respuestas no cuentan
- AND si otra rama local sin transcripts propios se creó a las 10:30Z, la ventana de la 0211 acaba a las 10:30Z
- AND sin reflog de la rama, las cuatro dicen `no medido (sin reflog de feature/0211-y: no se sabe cuándo se creó)`

### La compactación no cierra la espera de un turno

- GIVEN un transcript de la rama donde el agente cierra el turno a las 07:33 esperando un comando en segundo plano, Claude Code compacta la conversación a las 08:28 (una entrada `isCompactSummary`), el aviso del comando llega a las 09:46 y el agente trabaja hasta cerrar a las 10:00
- WHEN se ejecuta `sdd session tokens --branch <rama>`
- THEN la línea dice `sin 0 min de espera al dev-lead (0 esperas), sin 2,22 h de espera a procesos (1 espera)` y `reloj de la sesión 2,45 h`, con esfuerzo real 0,23 h

### La sesión descuenta los huecos sin actividad

- GIVEN un transcript de la rama donde el agente trabaja de las 21:00 a las 21:03 del 2026-10-21, el usuario lo interrumpe a las 21:03 (`[Request interrupted by user]`), la siguiente entrada es el «No response requested.» del agente a las 06:48 del 2026-10-22 con `stop_reason` `stop_sequence`, el usuario escribe «sigue» a las 06:50 y el agente trabaja hasta cerrar a las 07:00
- WHEN se ejecuta `sdd session tokens --branch <rama>`
- THEN la cuarta línea es `- Esfuerzo real: 0,22 h — reloj de la sesión 10,00 h desde 2026-10-21T21:00Z, sin 2 min de espera al dev-lead (1 espera), sin 9,75 h sin actividad (1 hueco)`
- AND `--json` lleva `idleMinutes: 585, idleGaps: 1`
- AND un hueco cuenta como sin actividad si pasa de 60 min entre dos entradas seguidas, con el turno del agente abierto y sin herramienta en curso: una llamada cuyo resultado llega después en el transcript
- AND un subagente en primer plano que tarda 90 min es una herramienta en curso: su hueco es trabajo
- AND un hueco de más de 60 min que acaba en el aviso de un proceso, con el turno abierto y sin herramienta en curso, es espera a un proceso: GIVEN el usuario interrumpe al agente a las 10:01 y el aviso llega a las 11:30, THEN no hay hueco sin actividad y la línea lleva `sin 1,48 h de espera a procesos (1 espera)`; si el aviso es de un subagente, o un subagente en segundo plano sigue en marcha, es trabajo
- AND un hueco dentro de una espera cuenta solo como espera
- AND sin huecos, la línea acaba en `(<n> esperas)`, como hoy

### El cierre guarda el desglose por fase de la sesión

- GIVEN el transcript de una feature con `sdd-propose` a las 13:48, el commit de apertura a las 14:54, `sdd-implement` a las 14:54, `sdd task start` de la task 1 a las 14:57, `sdd-verify` a las 15:35 y `sdd-retro` a las 15:59
- WHEN se ejecuta `sdd session tokens --path <worktree> --branch <rama> --artifact <carpeta>`
- THEN `<carpeta>/timing.json` lleva `version: 1` y las fases `apertura`, `implementacion`, `revision` y `cierre`, en ese orden, cada una con `agentSeconds`, `execSeconds`, `waitSeconds`, `processSeconds`, `idleSeconds` y `ceremony` (`true` salvo en `implementacion`)
- AND `processSeconds` es la espera a procesos en segundo plano, que no suma en `execSeconds`; un `timing.json` escrito sin esa clave se lee igual
- AND GIVEN en `implementacion` (de 14:54 a 15:35) un turno cerrado a las 15:00 y el aviso de un comando a las 15:10, sin más paradas ni herramientas que tarden, THEN esa fase lleva `processSeconds: 600`, `execSeconds: 0`, `waitSeconds: 0` y `agentSeconds: 1860`
- AND `implementacion` lleva `tasks` con la task 1, `source: "events"`
- AND `|agente + ejecución + espera + espera a procesos + hueco − reloj|`, sumado en todas las fases, es de 60 s o menos, o del 1 % del reloj si es mayor, y `withinMargin` es `true`
- AND agente + ejecución de todas las fases da el `Esfuerzo real` de la cuarta línea, con la misma salida en las cuatro líneas que sin `--artifact` mientras el artefacto no lleve `Inicio:`
- AND fuera del margen, el fichero lleva `withinMargin: false`, la CLI avisa por stderr con las dos cifras y sale con 0
- AND sin `--artifact` no escribe ningún fichero
- AND regenerarlo sin cambios en los transcripts ni en la rama deja el fichero idéntico
- AND las claves del fichero van en inglés y los nombres de fase, sin tilde: es un contrato que leen otros verbos

### Una fase sin eventos no da cifra

- GIVEN el transcript de una feature sin ninguna invocación de `sdd-archive` ni de `sdd-retro`, con la rama sin fusionar
- WHEN se ejecuta `sdd session tokens --artifact <carpeta>`
- THEN la fase `cierre` lleva `measured: false`, sus tiempos son `null` y `reason` es `sin eventos: su tiempo queda en revision`
- AND la suma sigue dentro del margen: ese tiempo está en `revision`
- AND un transcript sin `sdd task start` y con los commits de la rama distintos de las tasks del plan da `implementacion` sin `tasks`
- AND con tantos commits entre apertura y cierre como tasks tiene el plan, y sin `sdd task start`, `tasks` sale con `source: "commits"`
- AND sin transcripts, `timing.json` es `{ "version": 1, "measured": false, "reason": "sin transcripts de Claude Code para <ruta>" }`

### El gate se atribuye por el comando del «Gate de cierre»

- GIVEN un `steering/operations.md` con `- **Gate de cierre**: \`moon run kit:test-headless cli:typecheck cli:test --affected --base develop\``, y en la fase `cierre` una llamada `moon run kit:test-headless cli:typecheck cli:test --affected --base develop 2>&1 | tail -5` de 240 s y otra `npx vitest run test/session/` de 30 s
- WHEN se escribe `timing.json`
- THEN `cierre` lleva `gateSeconds: 240`, y `execSeconds` incluye los 270 s
- AND `gateCommand` es el literal del gate
- AND una llamada `moon run cli:test` no suma en `gateSeconds`
- AND sin «Gate de cierre» declarado, `gateCommand` y `gateSeconds` son `null`

### Cada fase lleva su estimado

- GIVEN un `plan.md` con `- Esfuerzo spec + plan: 0,5h`, `- Estimación de implementación: 1h`, `- Estimación de revisión: 0,25h` y `- Estimación de cierre: 0,25h`
- WHEN se escribe `timing.json` en su carpeta
- THEN `estimateHours` es 0.5, 1, 0.25 y 0.25 en las fases, por ese orden
- AND un `plan.md` sin las dos últimas líneas da `estimateHours: null` en `revision` y `cierre`
- AND una carpeta lite, sin `plan.md`, con `- Esfuerzo spec: 0,5h` y `- Estimación de implementación: 1h` en `spec.md`, da 0.5 y 1, y `null` en `revision` y `cierre`
- AND una carpeta sin `plan.md` ni esas líneas da `estimateHours: null` en todas

### El log suma los tiempos por fase y el % de ceremonia

- GIVEN dos carpetas con `timing.json` medido: la A con `apertura` 600 s de agente y 300 de ejecución, estimado 0,5 h, e `implementacion` 900 de agente y 2.700 de ejecución, estimado 1 h; la B igual en `implementacion` y con `apertura` `measured: false`
- WHEN se ejecuta `sdd estimation log`
- THEN el log lleva `## Tiempos por fase` con la cabecera `| Fase | n | Agente (h) | Ejecución (h) | Espera (h) | Gate (h) | % del trabajo | Ceremonia | Est (h) | Real (h) | Ratio |`
- AND la fila `apertura` tiene n 1, agente 0.17, ejecución 0.08, espera 0, gate 0, 11 % del trabajo, estimado 0.5, real 0.25 y ratio 0.5, con `sí` en Ceremonia
- AND la fila `implementación` tiene n 2, 89 % del trabajo, `no` en Ceremonia, estimado 2, real 2 y ratio 1
- AND bajo la tabla, `Ceremonia: 20 % del trabajo (1 tareas, 1 fuera por una fase sin eventos).`: solo cuenta la A, 900 s de 4.500 s de trabajo
- AND la tabla principal del log y su ratio son los mismos que sin `timing.json`
- AND una carpeta con `withinMargin: false` no entra, y el log avisa por stderr con su nombre
- AND sin ningún `timing.json` medido, la sección dice `Sin datos: ninguna tarea tiene timing.json.`

### La causa de una desviación cita las esperas medidas

- GIVEN una feature con dos esperas en el transcript, de 45 min a las 14:59Z y de 12 min a las 15:40Z
- WHEN se ejecuta `sdd session tokens --branch <rama>`
- THEN imprime `- Esperas y huecos: 14:59Z 45 min; 15:40Z 12 min`, la última línea, también tras `Medición`
- AND una espera a un proceso sale en su orden de hora y con su marca: GIVEN esas dos esperas y un turno cerrado a las 17:00Z cuyo proceso avisa 900 min después, THEN la línea es `- Esperas y huecos: 14:59Z 45 min; 15:40Z 12 min; 17:00Z 900 min (proceso)`
- AND sin esperas ni huecos, con «no medido» o en `--json`, esa línea no sale
- AND con una desviación de más del ±30 %, `sdd-archive` escribe en «Causa de la desviación» esas horas y minutos, o «sin medir»

### Con un `Inicio:` en el artefacto, la sesión se mide desde él

- GIVEN una sesión con actividad desde las 14:04Z y un `patch.md` con `- Inicio: 2026-11-02T16:19Z`, cerrado a las 16:29Z
- WHEN se ejecuta `sdd session tokens --path <worktree> --branch <rama> --artifact <carpeta del patch>`
- THEN `Esfuerzo real` es de 0,2 h o menos, y su `desde` es la primera entrada del transcript a partir del `Inicio:` (16:19Z si hay actividad a esa hora)
- AND las respuestas anteriores al `Inicio:` no cuentan tampoco en los tokens ni en el coste, y `timing.json` sigue dentro del margen
- AND sin `Inicio:` en `patch.md`, o con el marcador de la plantilla, cuenta toda la sesión, como sin `--artifact`
- AND una rama medida por ventana sigue contando desde su creación

### El informe atribuye cada cierre a quien lo escribió

- GIVEN un repo git donde Ana commitea `.docs/sdd/specs/20260910-100000-feature-0010-a/walkthrough.md` y Luis commitea `.docs/sdd/specs/20260912-100000-patch-0011-b/patch.md`, los dos con bloque de tiempo; después Pepe mueve `specs/` a `changes/` con `git mv` en el commit `chore(sdd): migrar al kit v3.0.1`, y Luis corrige un typo de `changes/20260910-100000-feature-0010-a/walkthrough.md`
- AND un cierre `changes/20260915-100000-feature-0012-c/walkthrough.md` que entra por primera vez en ese mismo commit de migración
- WHEN se ejecuta `sdd estimation report --root <proyecto>`
- THEN la tabla por persona tiene `Ana` con n `1 *` y `Luis` con n `1 *`, y `sin atribuir` con n `1 *`, la última; `Pepe` no aparece
- AND el autor es el del commit más antiguo que añade o modifica `<carpeta>/<fichero>`, sea en `specs/` o en `changes/`; si ese commit es de migración (asunto que empieza por `chore(sdd): migrar al kit`), el cierre es `sin atribuir`

### El informe da la versión del kit de cada cierre

- GIVEN el repo anterior, con `.docs/sdd/sdd-kit.json` a `version` `2.3.4` en los commits de Ana y Luis y a `3.0.1` tras la migración, y un cuarto cierre `changes/20261110-100000-feature-0020-d/walkthrough.md` de Ana commiteado con el marcador a `3.0.1`
- WHEN se ejecuta `sdd estimation report --root <proyecto>`
- THEN la tabla `| Versión marcada del kit | …` tiene `2.3.4` con n `2 *`, `3.0.1` con n `1 *` y `sin marcador` con n `1 *` (el cierre `sin atribuir`), en ese orden
- AND la versión es la de `.docs/sdd/sdd-kit.json` en el commit que atribuye el cierre; sin el fichero, o sin `version`, `sin marcador`
- AND la tabla de versiones va por SemVer: `3.9.0` antes de `3.10.0`, y `sin marcador` al final

### El informe agrega por persona, carril y versión del kit

- GIVEN un proyecto fuera de todo repositorio git con dos cierres `feature` con estimado 1 h y real 1 h, y estimado 2 h y real 3 h, y un `patch` con estimado `0,5 h (post hoc)` y real 1 h
- WHEN se ejecuta `sdd estimation report --root <proyecto>`
- THEN avisa una vez por stderr `Sin historial de git en <ruta>: persona y versión salen sin atribuir y sin marcador.` y sale con 0
- AND la tabla por carril es `| Carril | n | Real (h) | Ratio | Real > est |`, con `| feature | 2 * | 2 | 1.25 | 1 |` y `| patch | 1 * | 1 | — | 0 |`, y acaba en `* n < 5: mediana orientativa.`
- AND «Real (h)» es la mediana del real, «Ratio» la mediana de real/estimado y «Real > est» cuántas filas tienen ratio > 1; una fila sin estimado o `post hoc` cuenta en n y en el real, no en las otras dos
- AND hay una tabla igual por persona (`| Persona | …`) y otra por versión (`| Versión marcada del kit | …`); aquí las dos tienen una sola fila, `sin atribuir` y `sin marcador`, con n `3 *`
- AND con tres cierres `feature` más (real 1 h, estimado 1 h), la fila es `| feature | 5 | 1 | 1 | 1 |`, sin `*`; si ninguna fila de la tabla tiene `*`, no hay nota
- AND sin ningún cierre, cada tabla se sustituye por `Sin cierres.` y el verbo sale con 0

### El informe da las fases por persona

- GIVEN, sin git, dos cierres con `timing.json` versión 1, `measured` y `withinMargin`: en el primero `implementacion` mide `agentSeconds` 1800 + `execSeconds` 1800 con `estimateHours` 0,5, y `revision` tiene `measured: false`; en el segundo `implementacion` mide 3600 + 1800 con `estimateHours` 1, y `apertura` mide 600 + 0 sin estimado
- AND un tercer cierre con un `timing.json` `withinMargin: false`, y un cuarto sin `timing.json`
- WHEN se ejecuta `sdd estimation report --root <proyecto>`
- THEN la tabla `| Fase | Persona | n | Real (h) | Ratio |` tiene, en este orden, `| apertura | sin atribuir | 1 * | 0.17 | — |` y `| implementación | sin atribuir | 2 * | 1.25 | 1.75 |`, y ninguna fila de `revisión`
- AND «Real (h)» es la mediana de agente + ejecución de cada cierre (1 h y 1,5 h → 1,25); «Ratio», la mediana de ese real entre `estimateHours` en las fases con estimado (2 y 1,5 → 1,75); `waitSeconds` y `gateSeconds` no cuentan
- AND el `timing.json` fuera del margen no entra, con el aviso `timing.json fuera del margen, fuera de la tabla de fases: <carpeta>.`, y su cierre sigue contando en las tablas de persona, carril y versión (n `4 *` en cada una)
- AND las fases van en el orden `apertura`, `implementación`, `revisión`, `cierre`, y dentro de cada una las personas por nombre
- AND sin ningún `timing.json` válido, la tabla se sustituye por `Sin datos: ninguna tarea tiene timing.json.`

### Con `--release` solo cuentan los cierres de esa release

- GIVEN un repo git con `CHANGELOG.md` que tiene `## [3.1.0] - 2026-11-20` y `## [3.0.5] - 2026-11-18`; el cierre `0030` (`created: 2026-11-17`) commiteado antes del tag `v3.0.5`; el `0031` (`created: 2026-11-19`) después del tag; y el `0032` (`created: 2026-11-22`) después
- WHEN se ejecuta `sdd estimation report --root <proyecto> --release 3.1.0`
- THEN las tablas cuentan solo `0031`: la tabla por carril tiene n `1 *`
- AND escribe por stderr `Fuera de toda release: 1 cierres sin publicar o sin fecha; no cuentan en la 3.1.0.` y sale con 0
- AND con `--release 3.0.5` cuenta solo `0030`, y sin `--release` los tres
- AND con `--release 9.9.9` sale con 1 y escribe `La versión 9.9.9 no está con fecha en el changelog (<ruta>): nada que informar.`; sin changelog, sale con 1 y escribe `Sin changelog en <ruta>: --release necesita las versiones del changelog.`
- AND una release sin cierres saca `Sin cierres en la <X.Y.Z>.` en cada tabla y sale con 0

### El cierre guarda el coste por fase de la sesión

- GIVEN el transcript de una feature con `sdd-propose` a las 13:48, `sdd-plan-writing` a las 14:30, el commit de apertura y `sdd-implement` a las 14:54, `sdd-validate` a las 15:20, `sdd-verify` a las 15:35 y `sdd-retro` a las 15:59, todo con `claude-sonnet-5` (lectura a 0,2 $ por millón); respuestas del hilo con lectura de 1.000.000 a las 13:50, 2.000.000 a las 14:31, 3.000.000 a las 15:00, 4.000.000 en una respuesta que empieza a las 15:19:50 y acaba a las 15:20:30, 5.000.000 a las 15:25 y 6.000.000 a las 16:00; y un subagente con lectura de 500.000, cuya primera respuesta es a las 15:22 y la última a las 16:05
- WHEN se ejecuta `sdd session tokens --path <worktree> --branch <rama> --artifact <carpeta>`
- THEN `<carpeta>/timing.json` lleva `cost.measured: true` y `cost.phases` con `spec`, `plan`, `implementacion`, `revision` y `cierre`, en ese orden, cada una con `threadTokens`, `subagentTokens`, `threadUsd`, `subagentUsd` y `usd`
- AND `threadTokens` es 1.000.000, 2.000.000, 7.000.000, 5.000.000 y 6.000.000: la respuesta de las 15:19:50 cuenta en `implementacion`, y `revision` empieza en `sdd-validate`, no en `sdd-verify`
- AND `subagentTokens` es 500.000 en `revision` y 0 en las demás: el subagente entero cuenta donde empieza
- AND `usd` es 0,2, 0,4, 1,4, 1,1 y 1,2, y su suma (4,3) es `Coste de la sesión`; la de `threadTokens` (21.000.000), `Tokens del hilo`; la de `subagentTokens` (500.000), `Tokens de subagentes`
- AND `phases` y su `version: 1` no cambian respecto a hoy
- AND sin `sdd-plan-writing` (modo lite), `plan` lleva `measured: false`, cifras `null` y `reason: "sin eventos: su coste queda en spec"`, y su respuesta cuenta en `spec`
- AND sin `sdd-validate`, `revision` empieza donde la empieza el reloj
- AND en un patch con `Inicio: 15:10` en `patch.md`, las respuestas anteriores a las 15:10 no cuentan en `cost`, como no cuentan en los totales; una rama medida por ventana lleva `cost: { "measured": false, "reason": "medida por ventana: sin fases" }`
- AND si la respuesta de las 16:00 es de un modelo sin precio, `cierre` lleva sus tres `Usd` a `null` y `threadTokens` 6.000.000, y las otras fases conservan sus dólares
- AND sin transcripts, `cost` no aparece: `timing.json` es el «no medido» de hoy

### El log da el coste por fase de cada cierre

- GIVEN tres carpetas con `timing.json`: la `0395`, con `cost` de `spec` 9.400.000 tokens y 4,85 $, `plan` sin medir, `implementacion` 20.000.000 y 6 $, `revision` 16.000.000 de `threadTokens` y 2.000.000 de `subagentTokens` y 9 $ y `cierre` 15.000.000 y 4 $, y `withinMargin: false`; la `0396`, con `spec` 8.000.000 y 3,15 $, `plan` 1.000.000 y 0,5 $, `implementacion` 25.000.000 y 7 $, `revision` 20.000.000 y 10 $ y `cierre` 16.000.000 sin precio; y una tercera sin `cost`
- WHEN se ejecuta `sdd estimation log --root <proyecto>`
- THEN tras `## Tiempos por fase` va `## Coste por fase` con la cabecera `| Id | spec | plan | implementación | revisión | cierre | Total ($) |`
- AND las filas son `| 0395 | 9.4 M · 4.85 $ | — | 20 M · 6 $ | 18 M · 9 $ | 15 M · 4 $ | 23.85 $ |` y `| 0396 | 8 M · 3.15 $ | 1 M · 0.5 $ | 25 M · 7 $ | 20 M · 10 $ | 16 M · sin precio | sin precio |`
- AND la última es `| **Mediana** | 8.7 M · 4 $ | 1 M · 0.5 $ | 22.5 M · 6.5 $ | 19 M · 9.5 $ | 15.5 M · 4 $ | 23.85 $ |`
- AND la `0395` tiene fila aunque su reloj esté fuera del margen, y no hay aviso por ello en esta sección
- AND la tercera carpeta no tiene fila, y la tabla principal y `## Tiempos por fase` son las mismas que sin `cost`
- AND sin ningún `timing.json` con `cost`, la sección dice `Sin datos: ningún timing.json lleva coste.`

### Un modelo sin fila toma el precio de su familia, con aviso

- GIVEN la sesión anterior, con el subagente en `claude-opus-5-7`, y un `pricing` con `claude-sonnet-5` (2 / 2,5 / 4 / 0,2 / 10), `claude-opus-5` (5 / 6,25 / 10 / 0,5 / 25) y `claude-opus-5-6` (4 / 5 / 8 / 0,2 / 20)
- WHEN se ejecuta `sdd session tokens`
- THEN la línea es `Coste de la sesión: 1,25 $ (hilo 0,95 $ + subagentes 0,30 $) (claude-opus-5-7 con precio de claude-opus-5-6)`; con varios modelos prestados, separados por `, `
- AND la fila de la tabla es `| Subagentes | claude-opus-5-7 | 10 | 0 | 0 | 500.000 | 10.000 | 510.010 | 0,30 |`, sin marca
- AND con el hilo en `claude-sonnet-5-7` y sin fila para él, el paréntesis del aviso es `(claude-sonnet-5-7 con precio de claude-sonnet-5, claude-opus-5-7 con precio de claude-opus-5-6)`, y la línea se parte a 120 columnas con la cifra en la primera
- AND el precio es el de la versión anterior más cercana de la familia: con filas para `claude-opus-4-5`, `claude-opus-5` y `claude-opus-5-6`, `claude-opus-5-3` toma el de `claude-opus-5`; con filas para la `5-9` y la `5-10`, `claude-opus-5-12` toma el de la `5-10`
- AND si no hay ninguna anterior, es el de la más antigua de la tabla: con el subagente en `claude-opus-4-8`, la línea es `Coste de la sesión: 1,45 $ (hilo 0,95 $ + subagentes 0,50 $) (claude-opus-4-8 con precio de claude-opus-5)`
- AND la fecha final del id no cuenta como versión: con el subagente en `claude-haiku-4-5` y la fila `claude-haiku-4-5-20251001` (1 / 1,25 / 2 / 0,1 / 5), la línea es `Coste de la sesión: 1,05 $ (hilo 0,95 $ + subagentes 0,10 $) (claude-haiku-4-5 con precio de claude-haiku-4-5-20251001)`; y `claude-sonnet-4-20250514` es la versión 4
- AND un modelo cuya familia no está en la tabla da `sin precio (modelos sin precio: <modelo>)`, aunque otro de la sesión tenga precio prestado; igual un id con otra forma, como `claude-3-5-sonnet-20241022`
- AND un `:fast` sin fila solo toma el precio de otro `:fast` de su familia: con el subagente en `claude-opus-5-7:fast` y la fila `claude-opus-5-6:fast` (8 / 10 / 16 / 0,4 / 40), la línea es `Coste de la sesión: 1,55 $ (hilo 0,95 $ + subagentes 0,60 $) (claude-opus-5-7:fast con precio de claude-opus-5-6:fast)`; con filas normales solamente, da «sin precio»
- AND un modelo normal no toma el precio de una fila `:fast`
- AND un modelo con fila a la que le falta un precio que necesita da «sin precio», sin tomar el de otra versión; igual si la incompleta es la fila que presta, sin pasar a la siguiente
- AND el coste por fase de `timing.json` usa el mismo precio, sin marcarlo: una respuesta de `claude-sonnet-5-7` en `cierre` con lectura de 6.000.000, y solo la fila `claude-sonnet-5`, da `usd` 1,2
- AND con `--json`, `cost.borrowedPrices` es `[{ "model": "claude-opus-5-7", "from": "claude-opus-5-6" }]`, y `[]` sin precios prestados o si la sesión queda «sin precio»
- AND `sdd estimation log` lee 1.25 en `Sesión ($)` de esa línea

### La espera a un proceso en segundo plano sale aparte

- GIVEN un transcript de la rama donde el agente trabaja desde las 16:00 del 2026-10-21, cierra el turno a las 17:00 con un comando en segundo plano en marcha, su aviso (`<task-notification>` con `<summary>Background command "suite" completed (exit code 0)</summary>`) llega a las 08:00 del 2026-10-22 y el agente trabaja hasta cerrar a las 09:00
- WHEN se ejecuta `sdd session tokens --branch <rama>`
- THEN la cuarta línea es `- Esfuerzo real: 2,00 h — reloj de la sesión 17,00 h desde 2026-10-21T16:00Z, sin 0 min de espera al dev-lead (0 esperas), sin 15,00 h de espera a procesos (1 espera)`
- AND `--json` lleva `processMinutes: 900, processWaits: 1`
- AND con el turno cerrado no hay tope: GIVEN la sesión empieza a las 09:50, el agente cierra el turno a las 10:00, el aviso de un comando llega a las 10:18 y el agente cierra a las 10:30, THEN la línea es `- Esfuerzo real: 0,37 h — reloj de la sesión 0,67 h desde 2026-10-14T09:50Z, sin 0 min de espera al dev-lead (0 esperas), sin 0,30 h de espera a procesos (1 espera)`
- AND la espera a un subagente es trabajo: GIVEN esa misma sesión, pero con el `<summary>` del aviso empezando por `Agent "`, THEN la línea es `- Esfuerzo real: 0,67 h — reloj de la sesión 0,67 h desde 2026-10-14T09:50Z, sin 0 min de espera al dev-lead (0 esperas)`
- AND un aviso cuyo `<summary>` no empieza por `Agent "`, o que no lo lleva, es de un proceso; también el de una sesión cortada (`2 background agents didn't finish before the previous session ended`)
- AND si el aviso de un proceso llega con un subagente en segundo plano todavía en marcha, la espera es trabajo: GIVEN un subagente lanzado a las 09:50 que avisa a las 10:40, un turno cerrado a las 10:00 y el aviso de un comando a las 10:20, THEN no hay espera a procesos
- AND un subagente que ya avisó no retiene la espera: GIVEN uno lanzado a las 09:50 que avisa a las 10:05, un turno cerrado a las 10:10 y el aviso de un comando a las 10:40, THEN la línea lleva `sin 0,50 h de espera a procesos (1 espera)`
- AND un subagente reanudado vuelve a estar en marcha: GIVEN uno que ya avisó, reanudado con `SendMessage` a las 10:08, que avisa a las 11:00, un turno cerrado a las 10:10 y el aviso de un comando a las 10:40, THEN no hay espera a procesos
- AND un subagente sin aviso propio en el transcript, en primer plano o muerto con la sesión, no está en marcha: GIVEN uno lanzado a las 16:50 que nunca avisa, un turno cerrado a las 17:00 y el aviso de un comando a las 08:00 del día siguiente, THEN la línea lleva `sin 15,00 h de espera a procesos (1 espera)`
- AND con el turno abierto solo se aparta si pasa de 60 min: GIVEN el usuario interrumpe al agente a las 10:01 y el aviso de un comando llega a las 10:40, THEN no hay espera a procesos
- AND si el usuario escribe antes del aviso, ese hueco es espera al dev-lead: GIVEN la sesión empieza a las 09:50, el agente cierra a las 10:00, el usuario escribe a las 10:12, el agente cierra a las 10:15, el aviso de un comando llega a las 10:18 y el agente cierra a las 10:30, THEN la línea es `- Esfuerzo real: 0,42 h — reloj de la sesión 0,67 h desde 2026-10-14T09:50Z, sin 12 min de espera al dev-lead (1 espera), sin 0,05 h de espera a procesos (1 espera)`
- AND varias esperas se suman: GIVEN la sesión empieza a las 09:50, el agente cierra a las 10:00, avisa un comando a las 10:18, el agente cierra a las 10:20, avisa otro a las 10:40 y el agente cierra a las 10:45, THEN la línea es `- Esfuerzo real: 0,28 h — reloj de la sesión 0,92 h desde 2026-10-14T09:50Z, sin 0 min de espera al dev-lead (0 esperas), sin 0,63 h de espera a procesos (2 esperas)`
- AND con esperas a procesos y huecos sin actividad, la línea nombra primero las esperas a procesos
- AND sin esperas a procesos, la línea es la de siempre
- AND `sdd estimation log` lee la línea del primer escenario como real 2 en un walkthrough y en §5 de un `patch.md`, y no 15

## Reglas de la capacidad

- **Dónde viven los datos**: los bloques de tiempo de `walkthrough.md` (§2) y de `patch.md` (§5) de cada carpeta de artefactos, con la estimación previa del patch y su hora de inicio en §5, escritas antes del fix, y la marca `post hoc` si la estimación llega en el commit de cierre; el desglose por fase, en `timing.json` de cada carpeta de artefactos, y el estimado de cada fase, en su `plan.md`; el coste por fase, en `cost` de ese mismo `timing.json`, con sus cinco fases (`spec`, `plan`, `implementacion`, `revision`, `cierre`), y su revisión empieza en `sdd-validate`, no en el último `sdd-verify` como la del reloj; `sdd merge` vuelve a medir ese `cost` al arrancar y lo deja en el último commit que crea en el destino (el de merge o su commit de limpieza de registros); el esfuerzo real y las esperas, de los transcripts de Claude Code; para una rama sin transcripts propios, de los transcripts de los demás worktrees del repo, entre la creación de la rama (su reflog) y su último merge en `merge.into`; el log, generado, en la carpeta de `estimation.md`; la persona y la versión marcada del kit de cada cierre, del historial de git (autor del commit más antiguo de su artefacto y `sdd-kit.json` en ese commit); el informe, solo por stdout.
- **Idioma de los nombres**: columnas, etiquetas y avisos del log y del informe en castellano, como las plantillas que lee; las claves de `timing.json` en inglés y sus nombres de fase sin tilde, como contrato que leen otros verbos; en las tablas, la fase con tilde (`implementación`, `revisión`).
- **Límites**: la ventana de una rama sin transcripts propios va de la primera entrada de su reflog hasta su último merge en `merge.into`, la creación de otra rama local sin transcripts propios o ahora, lo que llegue antes. Un merge en `merge.into` solo es el final de la rama si no le quedan commits sin fusionar, sin contar los de merge; con la reserva del id fusionada y ningún commit posterior, la medida acaba en ese merge. Un hueco sin actividad pasa de 60 min, igual que la espera a un proceso con el turno abierto; con el turno cerrado, la espera a un proceso no tiene tope ni mínimo. Las fases suman el reloj con un margen de 60 s o del 1 % del reloj, lo que sea mayor. En el informe, un grupo con menos de 5 cierres lleva su mediana como orientativa. El coste del cierre cuenta hasta que arranca `sdd merge`: lo posterior (la verificación, el ticket, el aviso a `develop`) no entra. La enmienda de el último commit que crea `sdd merge` en el destino, con su hook, corre dentro del cerrojo de merge; la medida, fuera.
- **Avisos**: por stderr y sin cambiar el código de salida: un bloque de tiempo sin esfuerzo real legible (la fila se excluye), un log mantenido a mano que se sobrescribe, un documento presente en sus dos rutas, un `timing.json` fuera del margen (al escribirlo y, con la tarea fuera de la tabla, al generar el log o el informe), un informe sin historial de git, con `--release`, los cierres que no caen en ninguna release, y `timing: no remedido (<motivo>)` de `sdd merge`. La línea `- Medición: por ventana …` no es un aviso: es parte de la salida, por stdout, como `timing: remedido hasta el merge (<carpeta>)` de `sdd merge`. Los errores de `--release` (versión sin fecha en el changelog, o sin changelog) no son avisos: salen con 1. El precio prestado de `Coste de la sesión` tampoco es un aviso por stderr: va dentro de esa línea, por stdout.
- **Regla ante conflicto**: con un documento en su ruta 3.0.0 y en la 2.x a la vez (`steering/estimation.md` y `estimation.md`, `CHANGELOG.md` y `<docs>/changelog.md`), manda la 3.0.0 y el verbo avisa por stderr del otro, también `estimation report` con `--release`. Las carpetas de artefactos (`changes/` y `specs/`) se leen las dos. Con el mismo `<carpeta>/<fichero>` en las dos, el autor es el del commit más antiguo de cualquiera de ellas. El `cost` que escribe `sdd merge` sustituye al del cierre; gana la medida más reciente, y relanzar `sdd merge` tras deshacer un merge vuelve a medir. «Idioma de los nombres» no cambia: ya dice claves de `timing.json` en inglés y fases sin tilde. Con dos filas de `pricing` de la misma familia y versión, presta la primera de la tabla. Si el aviso de un proceso llega con un subagente en segundo plano en marcha, manda el subagente: la espera es trabajo.
