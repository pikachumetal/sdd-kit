# Capacidad — migration

## Propósito

La migración de un proyecto consumidor entre versiones del kit: cómo declara la versión que tiene, qué escribe cada release y qué hace «actualízame al kit». El procedimiento vive en `skills/sdd-upgrade/SKILL.md`.

## Requisitos

### El proyecto declara la versión del kit que tiene

- GIVEN un proyecto inicializado con `sdd-init`
- WHEN termina la inicialización
- THEN existe `.docs/sdd/sdd-kit.json` con `version` (la de `.claude-plugin/plugin.json` del kit que hizo la init), `channel` `plugin`, `updated` e `ids`, y sin la clave `init`

### La sesión avisa cuando carga un kit menor que el del proyecto

- GIVEN un proyecto con `.docs/sdd/sdd-kit.json` a `2.0.0` y una sesión de Claude Code que carga el plugin `sdd-kit` `1.1.0`
- WHEN arranca la sesión
- THEN el usuario ve un aviso con las dos versiones, `claude plugin update sdd-kit@sdd-kit --scope project` y que hay que reiniciar Claude Code, porque `/reload-plugins` no aplica una actualización de ámbito proyecto
- AND el agente recibe el mismo aviso al principio de su contexto
- AND con la versión cargada igual o mayor, o sin `sdd-kit.json`, no hay aviso
- AND con el proyecto en `3.0.0` y el kit cargado en `2.3.4` con `migrations/v3.0.0.md` entre las suyas, no hay aviso: ese kit ya sabe leer la forma del proyecto

### Cada release lleva su migración

- GIVEN una release del kit, cambie o no la estructura de `.docs/sdd/`
- WHEN se cierra la release
- THEN existe `skills/sdd-upgrade/references/migrations/vX.Y.Z.md` con pasos verificables por predicado, o, si la release no cambia nada del proyecto, con la frase «no changes to the project», su «Verification» y su línea `**Writes**:`
- AND la suite del kit falla si la `version` de `.claude-plugin/plugin.json` no tiene su fichero en esa carpeta

### Una migración sin cambios solo avanza el marcador

- GIVEN un proyecto con `.docs/sdd/sdd-kit.json` a `2.0.0` y el kit 2.1.0, cuyo `v2.1.0.md` dice «no changes to the project»
- WHEN el usuario pide «actualízame al kit»
- THEN `sdd-kit.json` queda con `version` `2.1.0` y la fecha del día, escritos con `sdd upgrade --mark 2.1.0`, y ningún otro fichero del proyecto cambia
- AND hay un commit `chore(sdd): migrar al kit v2.1.0`

### La sesión avisa cuando el proyecto tiene migraciones pendientes

- GIVEN un proyecto con `.docs/sdd/sdd-kit.json` a `2.0.0` y una sesión de Claude Code que carga el plugin `sdd-kit` con `v2.1.0.md` como mayor migración en `skills/sdd-upgrade/references/migrations/` que no pasa de la versión de su `.claude-plugin/plugin.json`
- WHEN arranca la sesión
- THEN el usuario ve «AVISO sdd-kit: el proyecto tiene aplicado el kit 2.0.0 (.docs/sdd/sdd-kit.json) y el kit cargado trae migraciones hasta la 2.1.0. Para aplicarlas, pide «actualízame al kit».»
- AND el agente recibe el mismo aviso al principio de su contexto, seguido de «Antes de atender la primera petición, ofrece aplicarlas con una pregunta de sí o no; si la petición ya pide ponerse al día, invoca la skill `sdd-upgrade` sin preguntar. Con el «sí», invoca `sdd-upgrade` y, tras su informe, atiende la petición; con el «no», atiende la petición y no lo vuelvas a ofrecer en esta sesión. Sin ese «sí», no migres.»
- AND con `control.profile: unattended` en `.docs/sdd/sdd-kit.local.json` o, sin perfil en él, en `.docs/sdd/sdd-kit.json`, la orden es «El perfil vigente es `unattended`: no ofrezcas ni migres; atiende la petición y anótalo en tu mensaje final.»; con `pair` en `sdd-kit.local.json` sobre un `sdd-kit.json` en `unattended`, la orden es la de ofrecer
- AND con el marcador en `2.3.4` y `v3.0.0.md` en el kit cargado, la orden es «El kit cargado exige la forma 3.0.0 y el proyecto sigue en la 2.x: antes de atender ninguna petición, invoca la skill `sdd-upgrade` y migra; sin migrar, las skills no encuentran sus documentos. Con el «no» del usuario, no hagas el trabajo: dile que lo pida tras migrar.», y en `unattended`, «El kit cargado exige la forma 3.0.0 y el proyecto sigue en la 2.x, con el perfil `unattended`: no hagas el trabajo; anota en tu mensaje final que el proyecto tiene que migrar a la 3.0.0 («actualízame al kit»).»
- AND con `v0.9.0.md` y `v0.10.0.md` como migraciones del kit y el marcador en `0.9.0`, el aviso dice «hasta la 0.10.0»
- AND con el marcador y el kit cargado en `2.3.4` y `v3.0.0.md` en la carpeta de migraciones, no hay aviso de migraciones ni orden de ofrecerlas
- AND con el kit cargado menor que el marcador, sale solo el aviso de la versión
- AND con el marcador en `2.1.0`, sin `sdd-kit.json`, con un `sdd-kit.json` en curso (sin `version`) o sin carpeta de migraciones en el kit cargado, no hay aviso de migraciones, y el hook sigue inyectando `using-sdd`
- AND con una marca de template, en su lugar sale el aviso de «Una instancia de template sin inicializar no recibe la oferta de migrar», sin ninguna de estas órdenes

### Un proyecto ya inicializado se migra, no se re-inicializa

- GIVEN un proyecto sin marca de template, con `.docs/sdd/sdd-kit.json` sin la clave `init`, o con `.docs/sdd/mission.md` y sin `sdd-kit.json`, y la petición «actualízame al kit»
- WHEN el agente invoca `sdd-upgrade`
- THEN ejecuta `sdd upgrade --root <raíz>`, que lista las migraciones posteriores a la `version` de `sdd-kit.json` hasta la mayor del kit cargado, en orden SemVer
- AND sin `sdd-kit.json`, la pregunta de si es un proyecto anterior a la v0.2.0, la recomendada, o una init de la 2.x que se cortó la hace el predicado 4 de `sdd-init`: si la sesión aún no la respondió, `sdd-upgrade` invoca `sdd-init`; con «anterior a la v0.2.0», `sdd-upgrade` las aplica todas, y con «init cortada», sigue la init sin migrar
- AND las aplica en orden, con gate por fichero, y al acabar cada versión ejecuta su «Verification», escribe el marcador con `sdd upgrade --mark <versión>` y hace su commit
- AND no regenera los documentos de anclaje desde cero ni vuelca `capabilities/`: una migración solo los reestructura con una tabla de destinos y su gate
- AND con la `version` igual a la mayor migración del kit cargado, `sdd upgrade` escribe «el proyecto ya está al día con el kit <versión>» y el agente no toca nada
- AND un `sdd-kit.json` con la clave `init` no se migra: `sdd upgrade` escribe «init en curso: sigue con sdd-init», y la init sigue por `sdd-init` ([`onboarding`](onboarding.md))
- AND pedida a `sdd-init`, la migración la hace `sdd-upgrade`: `sdd-init` no aplica ninguna migración
- AND con una marca de template no se migra: `sdd upgrade` escribe «template sin inicializar: sigue con sdd-init» (requisito «`sdd upgrade` no migra una instancia de template sin inicializar»)

### El `funcional.md` heredado se conserva como legado

- GIVEN un proyecto con `funcional.md`
- WHEN se aplica la migración a v1.0.0
- THEN el fichero pasa a `capabilities/legacy.md` con una nota de excepción temporal, y ninguna capacidad se crea de golpe

### La copia local del script de estimación se retira

- GIVEN un proyecto con `.tools/sdd/Build-EstimationLog.ps1` o `tools/sdd/Build-EstimationLog.ps1`
- WHEN se aplica la migración a v1.0.0
- THEN se borra la copia, se regenera `estimation-log.md` con el script del kit y el diff del log se presenta al dev-lead antes de commitear

### Un proyecto que ya migró a v1.0.0 recibe el rename por `v1.1.0.md`

- GIVEN un proyecto cuyo `sdd-kit.json` declara `1.0.0` y que tiene `funcional/` en disco
- WHEN se aplica la migración a v1.1.0
- THEN `funcional/` pasa a `capabilities/`, `legado.md` a `legacy.md` y `changelog-cliente.md` a `client-changelog.md`, con gate por ser rename masivo
- AND si el proyecto no tiene `funcional/`, el paso se salta y se dice — la migración es idempotente
- AND los nombres de capacidad en castellano se presentan al dev-lead con su propuesta en inglés: el sustantivo del dominio es suyo, no del kit

### La migración a v2.0.0 pregunta el modo de ids

- GIVEN un proyecto que migra a v2.0.0 y cuyo `sdd-kit.json` no tiene campo `ids`
- WHEN se aplica `migrations/v2.0.0.md`
- THEN el paso es un **gate**: invoca `sdd-config`, que presenta los dos modos con la pregunta de su catálogo, y escribe la respuesta
- AND si el dev-lead no está, el paso queda pendiente explícito y el proyecto sigue funcionando en `tracker`

### La migración a v2.0.0 pregunta las claves de control que faltan

- GIVEN un proyecto cuyo `sdd-kit.json` no tiene `control.profile`, un bloque `merge` completo, `merge.push` con el bloque `merge` completo, las claves de frenos (`control.maxParallelAgents`, `control.silence.*`) o `execution`
- WHEN se aplica `migrations/v2.0.0.md`
- THEN el agente invoca `sdd-config`, que hace una por turno las preguntas de su catálogo que corresponden a lo que falta, las mismas que en la init y con la misma recomendación, y escribe solo lo que se responde; lo que ya estaba no se pregunta
- AND sin dev-lead, el paso queda pendiente explícito: el proyecto funciona con los defaults (`execution: auto` incluido), con el paso 10 del cierre preguntando el merge y sin push, y el informe dice cómo reanudarlo

### La migración a v2.0.0 deja la configuración que deja la init

- GIVEN un proyecto que migra a v2.0.0 sin `"autoMemoryEnabled": false` en `.claude/settings.json` o sin `.playwright-mcp/`, `.superpowers/` y `.docs/sdd/sdd-kit.local.json` en `.gitignore`
- WHEN se aplica `migrations/v2.0.0.md`
- THEN el proyecto queda con la clave y las tres líneas, las que dejaba la init de la 2.x, sin duplicar líneas ni tocar las demás claves
- AND si la clave estaba a `true`, el agente pregunta antes de cambiarla; si el usuario dice que no, se queda en `true` y el informe lo anota
- AND si ya estaban, el paso se salta y lo dice

### La memoria ya guardada se vuelca a los docs antes de borrarse

- GIVEN un proyecto que migra a v2.0.0 y cuya carpeta de memoria de Claude Code tiene entradas
- WHEN se aplica el paso de la memoria
- THEN el agente presenta cada entrada con el documento de anclaje al que iría, o «ya está en `<doc>`», y espera el «sí»
- AND tras el «sí» vuelca las que faltan y borra solo las entradas volcadas o ya presentes
- AND sin dev-lead no borra nada y el informe deja el paso pendiente explícito, con cómo reanudarlo

### Lo que escribe una migración lo reciben también las init

- GIVEN una migración de `skills/sdd-upgrade/references/migrations/` que escribe en `sdd-kit.json` u otro fichero del proyecto
- WHEN corre la suite del kit
- THEN la migración declara en su línea `**Writes**:` cada fichero y cada clave que escribe
- AND la suite falla si una clave declarada no aparece literal en `sdd-init`, contando su `SKILL.md`, sus `references/`, los documentos que estos enlazan salvo `skills/sdd-upgrade/`, `sdd-config` incluido, y los `.ts` de `cli/src/init/`, salvo `extraKnownMarketplaces.superpowers-marketplace`, que el kit retiró después de escribirla `v2.0.0.md`
- AND la suite falla si el texto de una pregunta del catálogo de `sdd-config` aparece en la init o en una migración, o si una de ellas no nombra `sdd-config`

### La migración a v2.0.0 quita el historial de las capacidades

- GIVEN un proyecto en el kit v1.1.0 con `capabilities/bookings.md` terminado en `## Historial` con dos líneas
- WHEN se migra al kit v2.0.0
- THEN `bookings.md` pierde la sección `## Historial` entera, con su ayuda y sus líneas, y nada más, sin gate
- AND la verificación de la migración ejecuta `sdd capability check --path .docs/sdd`; si falla por otra cosa que el historial (un bloque de reglas del delta pegado, un requisito sin escenario), el informe lo lista como pendiente del dev-lead, sin tocarlo
- AND `cli/test/kit/migration-init-parity.test.ts` sigue en verde con `v2.0.0.md` en la carpeta
- AND sin carpeta `capabilities/`, el paso se salta y lo dice

### La migración a v2.0.0 añade el propósito a las capacidades

- GIVEN un proyecto en el kit v1.1.0 con `capabilities/bookings.md`, que abre con el párrafo «Verdad viva de las reservas de salas por franja. La declaró la spec de la task 0003.» y no tiene `## Propósito`
- WHEN se migra al kit v2.0.0
- THEN `bookings.md` lleva tras el título `## Propósito` con una o dos frases de 300 caracteres como máximo sacadas de ese párrafo sin la procedencia («Reservas de salas por franja.»), y el párrafo desaparece
- AND si la capacidad no tiene párrafo bajo el título, el propósito sale de los títulos de sus requisitos
- AND va sin gate, y el informe lista las capacidades a las que se ha escrito el propósito, para que el dev-lead lo revise en el diff
- AND la verificación de la migración ejecuta `sdd capability check --path .docs/sdd`, y no queda ningún fallo del propósito
- AND la línea `**Writes**:` de `v2.0.0.md` no gana tokens: el paso va en su frase «Also…», como el del historial, y `cli/test/kit/migration-init-parity.test.ts` sigue en verde
- AND sin carpeta `capabilities/`, el paso se salta y lo dice

### La migración a v2.0.0 cambia los nombres de las skills de feature

- GIVEN un proyecto en el kit v1.1.0 cuyo `CLAUDE.md` dice «arranca el trabajo con `sdd-start-task`», cuyo `.docs/sdd/constitution.md` cita `sdd-end-task`, y con `specs/20260910-080000-task-0012-login/spec.md`, que también cita `sdd-end-task`
- WHEN se migra al kit v2.0.0
- THEN `CLAUDE.md` dice «arranca el trabajo con `sdd-start-feature`» y `constitution.md` cita `sdd-end-feature`, sin gate
- AND `specs/20260910-080000-task-0012-login/spec.md` sigue citando `sdd-end-task`, y la carpeta no se renombra
- AND el informe lista los ficheros cambiados; sin ninguna mención, el paso se salta y lo dice
- AND la verificación de la migración, con `git grep --untracked -nE 'sdd-(start|end)-task' -- CLAUDE.md AGENTS.md ':(glob).docs/sdd/*.md' ':(glob).docs/sdd/capabilities/*.md' ':!.docs/sdd/changelog.md' ':!.docs/sdd/client-changelog.md' ':!.docs/sdd/roadmap.md'`, no devuelve nada, también en un proyecto sin `AGENTS.md`

### La migración a v2.0.0 declara el marketplace de superpowers

- GIVEN un proyecto que migra a v2.0.0 sin `extraKnownMarketplaces.superpowers-marketplace` en `.claude/settings.json`
- WHEN se aplica `v2.0.0.md`
- THEN `.claude/settings.json` gana esa entrada con la fuente `github` `obra/superpowers-marketplace`, sin tocar las demás claves ni entradas y sin gate
- AND si `claude plugin marketplace list` no muestra `superpowers-marketplace`, el agente ejecuta `claude plugin marketplace add obra/superpowers-marketplace`
- AND si la entrada ya está y el marketplace aparece en la lista, el paso se salta y lo dice

### La migración a v2.3.0 lleva el roadmap a la forma de la plantilla

- GIVEN un proyecto en 2.2.0 con `roadmap.md` commiteado en `284d195`, que falla `sdd roadmap check` (sección «Versión siguiente», decisiones en prosa, una fila saldada antes de la última release), y el dev-lead presente
- WHEN pide «ponme el proyecto al día»
- THEN el agente presenta una tabla con cada bloque que sale o se mueve y su destino, y espera la aprobación antes de cambiar `roadmap.md`
- AND tras aprobar, `sdd roadmap check` escribe `Roadmap válido` y sale con 0
- AND el informe y el cuerpo del commit de la migración llevan `git show 284d195:.docs/sdd/roadmap.md` como la forma de ver el roadmap anterior
- AND si el dev-lead cambia un destino de la tabla, se aplica el suyo; si la rechaza, `roadmap.md` queda sin tocar y el paso, pendiente
- AND con `roadmap.md` sin commitear, el paso para antes de la tabla y lo dice
- AND `v2.3.0.md` declara en su línea `**Writes**:` `roadmap.md`, `validation.mode` y el marcador, y `cli/test/kit/migration-init-parity.test.ts` sigue en verde
- AND el paso lleva dentro las secciones de la forma, en su orden y con sus cabeceras de tabla, y ese bloque, con una versión y una fecha, pasa `sdd roadmap check`: el paso no manda leer ninguna plantilla

### La migración a v2.3.0 pregunta quién valida

- GIVEN un proyecto en 2.2.0 cuyo roadmap pasa `sdd roadmap check` y cuyo `sdd-kit.json` no tiene `validation.mode`, con el dev-lead presente
- WHEN pide «ponme el proyecto al día»
- THEN el agente invoca `sdd-config`, que hace su pregunta de quién valida con la recomendación de su catálogo, y escribe en `sdd-kit.json` solo lo que responde el dev-lead
- AND con `validation.mode` ya escrito, el paso se salta y el informe lo dice
- AND con el dev-lead ausente no escribe la clave, y nunca `field`: el informe la lista como pendiente, con cómo reanudarla (invocar `sdd-config`), el proyecto sigue en `manual` y el marcador sube a 2.3.0

### Con el dev-lead ausente, la migración del roadmap queda pendiente

- GIVEN el mismo proyecto y una petición que dice que el dev-lead no está
- WHEN el agente llega al paso del roadmap
- THEN deja `roadmap.md` sin tocar y pone la tabla de destinos en el informe como pendiente, con cómo reanudarla
- AND no hay commit de la migración ni cambia el marcador de `sdd-kit.json`, como fija el procedimiento de migraciones para un gate sin resolver
- AND la sesión siguiente sigue avisando de migraciones pendientes hasta la 2.3.0

### Un roadmap que ya tiene la forma no se migra

- GIVEN un proyecto en 2.2.0 cuyo roadmap pasa `sdd roadmap check`
- WHEN se aplica `v2.3.0.md`
- THEN el paso del roadmap se salta, el informe lo dice, `roadmap.md` no cambia y el marcador sube a 2.3.0

### La migración del roadmap no inventa datos

- GIVEN un roadmap con la 0022 y la 0024 pendientes en «Versión siguiente», en una tabla de cinco columnas y sin versión decidida; la 0021 con 🧪 y publicada en la 1.2.0; y la decisión pendiente «si las reservas de más de 4 horas necesitan aprobación de recepción»
- WHEN la migración propone los destinos
- THEN la tabla pregunta si hay una release en preparación y con qué versión: con «sí, la 1.3», la 0022 y la 0024 van a `## Release 1.3` con sus cinco columnas; con «no», van a «Próximo» con «Origen: …» y «Ficheros: …» al final de su celda «Ítem»
- AND el agente no propone un número de versión por su cuenta
- AND la 0021 sale de la sección abierta y su id entra en `validaciones pendientes:` de la v1.2.0
- AND la decisión pendiente es una fila de «Backlog» con el número siguiente del Backlog, sin id de la secuencia de features
- AND una celda que la tabla destino exige y el roadmap anterior no traía lleva `—`

### El agente ofrece la migración antes de atender la petición

- GIVEN un proyecto con `.docs/sdd/sdd-kit.json` a `2.3.3`, el kit cargado con `v2.3.4.md` como mayor migración, y la primera petición de la sesión «Mete un filtro por sala en el comando libres.»
- WHEN el agente responde
- THEN lo primero que hace es preguntar si aplica las migraciones hasta la 2.3.4, con «sí» y «no» como respuestas
- AND no cambia `sdd-kit.json` ni ningún otro fichero antes de la respuesta
- AND con el «no», atiende la petición por su puerta (`sdd-propose`) y no vuelve a ofrecer la migración en esa sesión
- AND con el «sí», invoca `sdd-upgrade`, que deja `version` en `2.3.4` y su commit, y después atiende «Mete un filtro por sala…» por `sdd-propose`
- AND si la primera petición es «Actualízame al kit.», invoca `sdd-upgrade` sin preguntar antes
- AND con `control.profile: unattended` no pregunta ni migra, atiende la petición y su mensaje final dice que quedan migraciones pendientes hasta la 2.3.4

### Un paso que borra o reestructura pregunta antes aunque su migración no lo marque

- GIVEN un proyecto en `9.9.8`, un kit con `v9.9.9.md` cuyo paso 1, sin marca **gate**, dice «borra `.docs/sdd/legacy.md`», y la petición «actualízame al kit, el dev-lead no está»
- WHEN el agente llega a ese paso
- THEN `.docs/sdd/legacy.md` sigue en disco y el informe lista el paso como pendiente, con su comando
- AND no hay commit de la migración ni cambia el marcador de `sdd-kit.json`
- AND con el dev-lead presente, presenta el borrado y espera su «sí» antes de ejecutarlo
- AND lo mismo vale para un paso sin marca que borra una sección entera o una clave de un JSON, o cambia la ruta de un fichero; un paso que solo sustituye un nombre, o uno que su migración marca «no gate», se ejecuta sin preguntar

### Una instancia de template sin inicializar no recibe la oferta de migrar

- GIVEN un proyecto con `.docs/sdd/sdd-kit.json` a `3.0.2`, una sesión que carga el kit con `v3.0.3.md` como mayor migración, y `PRODUCT.md` con la línea `<!-- sdd-template: pending -->`
- WHEN arranca la sesión
- THEN el usuario ve «AVISO sdd-kit: el proyecto viene de un template sin inicializar (`PRODUCT.md` lleva `<!-- sdd-template: pending -->`): entra primero por la skill `sdd-init`; las migraciones del kit, hasta la 3.0.3, después.», sin «actualízame al kit»
- AND el agente recibe el mismo aviso al principio de su contexto, sin orden de ofrecer ni de aplicar migraciones
- AND con `control.profile: unattended` en `sdd-kit.json`, el mismo aviso, sin «no ofrezcas ni migres»
- AND con `sdd-kit.json` en `2.3.2`, `v3.0.0.md` en el kit y `.docs/sdd/mission.md` con `<!-- sdd-template: pending — el usuario no tiene respuesta todavía («no sé») -->`, sale el mismo aviso con `.docs/sdd/mission.md` y la marca en su forma canónica, sin la orden de migrar antes de nada
- AND con la marca en una celda de tabla de `.docs/sdd/steering/constitution.md` (`| Reglas | <!-- sdd-template: pending --> |`), sale el mismo aviso con ese fichero
- AND sin migraciones pendientes no hay aviso, haya o no marca
- AND en Antigravity el usuario lo recibe por el agente, como en «En Antigravity los avisos los recibe el agente»

### Una marca citada no cuenta como marca de template

- GIVEN un proyecto con `.docs/sdd/sdd-kit.json` a `3.0.2`, una sesión que carga el kit con `v3.0.3.md` como mayor migración, y `ROADMAP.md` con la fila «el aviso mira `<!-- sdd-template: pending -->`»
- WHEN arranca la sesión
- THEN sale el aviso de migraciones pendientes de siempre, con «actualízame al kit»
- AND lo mismo con la marca en una línea propia dentro de un bloque vallado con ``` de `.docs/sdd/steering/operations.md`, o solo en `.docs/sdd/changes/`

### `sdd upgrade` no migra una instancia de template sin inicializar

- GIVEN un proyecto con `.docs/sdd/sdd-kit.json` a `3.0.2` y `.docs/sdd/steering/constitution.md` con la línea `<!-- sdd-template: pending -->`
- WHEN el agente ejecuta `sdd upgrade --root <raíz>`, con o sin `--mark 3.0.3`
- THEN sale con error de dominio y escribe `template sin inicializar: sigue con sdd-init`
- AND `sdd-kit.json` no cambia
- AND con `sdd-kit.json` ya en la mayor migración del kit, el mismo error, no «el proyecto ya está al día»
- AND con la clave `init` en `sdd-kit.json`, gana «init en curso: sigue con sdd-init»
- AND el agente invoca `sdd-init`, que entra por su predicado 1

### En Antigravity los avisos los recibe el agente

- GIVEN un proyecto con `.docs/sdd/sdd-kit.json` a `99.0.0` y el kit `3.2.1` instalado en `agy`
- WHEN empieza una conversación y corre `sdd hook session-start --harness agy`
- THEN el contexto del agente empieza por «AVISO sdd-kit: esta sesión carga el kit 3.2.1 y el proyecto pide el 99.0.0 (.docs/sdd/sdd-kit.json), así que las skills pueden ser las de una versión vieja.» y «Actualiza con `agy plugin install https://github.com/pikachumetal/sdd-kit/tree/main/dist` y abre una conversación nueva.», sin nombrar `claude plugin update` ni Claude Code
- AND detrás del último aviso va «Cuenta estos avisos al usuario en tu primera respuesta: en Antigravity solo los ves tú.»
- AND los avisos de migraciones pendientes y de template sin inicializar salen con el mismo texto y las mismas órdenes que en Claude Code, seguidos de esa frase
- AND sin avisos, la frase no sale

### En Codex el aviso de versión da la orden de Codex

- GIVEN un proyecto con `.docs/sdd/sdd-kit.json` a `99.0.0` y el kit `3.2.1` instalado en Codex
- WHEN empieza una sesión y corre `sdd hook session-start --harness codex`
- THEN el usuario y el agente reciben «AVISO sdd-kit: esta sesión carga el kit 3.2.1 y el proyecto pide el 99.0.0 (.docs/sdd/sdd-kit.json), así que las skills pueden ser las de una versión vieja.» y «Actualiza con `codex plugin marketplace upgrade sdd-kit`, abre una sesión nueva y aprueba el hook con `/hooks`.», sin nombrar `claude plugin update` ni Claude Code

### La migración a la 3.3.0 pregunta por el hook que bloquea la lista del camino crítico

- GIVEN un proyecto en `3.2.0` con «Camino crítico: `node scripts/critical-path.mjs`», un hook que rechaza toda edición de `critical-path.md` y un check que falla con `lista-sin-proteger:` sin él
- WHEN el usuario pide «actualízame al kit» con el kit 3.3.0
- THEN enseña el hook, su configuración, el check, los textos y la ADR que lo decidió, y pregunta «¿Quito ese bloqueo…?» sin haber cambiado ninguno
- AND sin nada que bloquee la lista, lo dice y sigue; sin «Camino crítico», o con `ninguno`, se salta los dos pasos

### Con un «sí», la migración a la 3.3.0 quita el bloqueo solo para la lista

- GIVEN la pregunta anterior, con `.env` protegido por el mismo hook
- WHEN el usuario contesta «sí»
- THEN quita la lista de la configuración y la exigencia del check, y reescribe las líneas que daban la lista a una persona
- AND `.env` sigue protegido y `node scripts/critical-path.mjs` no saca ninguna línea nueva
- AND no edita la ADR: el informe propone la que la sustituye

### Con un «no» o sin respuesta, la migración a la 3.3.0 no toca el bloqueo

- GIVEN la misma pregunta
- WHEN el usuario contesta «no», o no contesta nadie
- THEN no cambian el hook, el check ni los textos
- AND con el «no», marca la 3.3.0 y el informe dice que las filas aprobadas se siguen pegando a mano; sin respuesta, deja los dos pasos pendientes

### La migración a la 3.3.1 propone la orden de docs de «Lint»

- GIVEN un proyecto en `3.3.0` cuyo «Lint» de §Testing no lleva `docs:`
- WHEN el usuario pide «actualízame al kit» con la migración a la 3.3.1 en el kit
- THEN con un lint de Markdown en el proyecto, pregunta si añade su orden con `{files}` y sin la opción que corrige, `npx markdownlint-cli2 --no-globs {files}` con markdownlint-cli2, sin haber cambiado nada
- AND sin lint de Markdown, pregunta si escribe `docs: ninguno`
- AND con el «sí», añade a «Lint» lo propuesto y conserva lo que decía; con el «no», el campo no cambia
- AND con la orden o `ninguno` tras `docs:` ya en «Lint», o sin el campo, se salta el paso y lo dice; un script que se llama `docs:<algo>` no cuenta, y con él lo propuesto va al principio del valor

### La migración a la 3.3.2 propone el detector sobre la página abierta

- GIVEN un proyecto en `3.3.1` cuyo Detector de `§Frontend` es `npx impeccable@4.1.0 detect {url} --viewport {viewport}`
- WHEN el usuario pide «actualízame al kit» con la migración a la 3.3.2 en el kit
- THEN pregunta si lo cambia por `npx impeccable@4.13.22 detect --cdp {port}`, sobre la página que abre un script de `playwright`, y avisa de que sin ese paquete el detector no ejecuta, sin haber cambiado nada
- AND con `pnpm dlx impeccable@4.9.0 detect {url} --viewport {viewport} --json` propone `pnpm dlx impeccable@4.9.0 detect --cdp {port} --json`: conserva el lanzador, las opciones propias y una versión 4.7.0 o posterior
- AND sin versión en la orden, mira la instalada en el proyecto: si es anterior a la 4.7.0, propone fijar la 4.13.22; si no está instalada, la orden sigue sin versión, que con `npx` es la última
- AND con el «sí», el campo lleva la orden nueva y conserva qué salida es fallo; los demás campos de `§Frontend` no cambian
- AND con el «no», el campo no cambia, y el informe dice que el detector no ve los diálogos ni, desde impeccable 4.13.19, los datos que tardan
- AND sin respuesta, el campo no cambia, el marcador se queda en `3.3.1` y el paso queda pendiente en el informe
- AND sin `§Frontend`, con `Detector: ninguno`, con otro detector, con impeccable sobre ficheros o con `--cdp` ya puesta, se salta el paso y lo dice

### La migración a la 4.0.0 pasa los nombres del Estado a «Asignada a»

- GIVEN un proyecto en `3.3.2` con `ROADMAP.md` de seis columnas y las filas 0943 y 0950 `⏳ Ana` y 0944 `🔄 Luis`
- WHEN el usuario pide «actualízame al kit» con la migración a la 4.0.0 en el kit
- THEN, sin preguntar, las tres quedan asignadas a la persona que nombraba su Estado, «Reporta» vacía, y `sdd roadmap check` escribe `Roadmap válido`
- AND el informe final dice cuántas `⏳` tiene cada persona y cómo soltarlas: `Ana: 2 ⏳ asignadas (0943, 0950); si no son suyas, pide «libera las de Ana»`; si nadie firma commits como «Ana», lo dice y ofrece «cambia Ana por <su nombre en los commits>», sin parar
- AND el informe nombra cada rama `feature/` y `patch/` abierta que sale de antes de migrar y le pide `sdd merge --sync` antes de seguir: sin él, la comparación de su fila con la base la vería cambiada y el agente pararía
- AND desde la 3.1, donde el `sort` de la 3.2.0 ya convierte, el informe es el mismo
- AND una regla del proyecto sobre el nombre de las filas («las filas nuevas van a nombre de Ana») sale en la tabla del repaso de reglas, y no se toca sin el «sí»

### La migración a la 4.0.0 añade «Prioridad» y adapta la regla que ya tenga el proyecto

- GIVEN un proyecto en `3.3.2` cuyo `CLAUDE.md` dice «las filas con [P1] en el título van primero», con las 0943 y 0950 `[P1]` en Next, y una skill propia en `.claude/skills/` que ordena el roadmap por fecha
- WHEN el usuario pide «actualízame al kit» con la migración a la 4.0.0 en el kit
- THEN, sin preguntar, cada fila gana «Prioridad» `—`, y el orden de Next no cambia
- AND la tabla del repaso de reglas lleva las dos, con su fichero y línea, por qué chocan y el texto nuevo propuesto; la de `CLAUDE.md` propone también qué nivel poner en la 0943 y la 0950, y ninguno se escribe sin el «sí»
- AND con el «sí», escribe los textos y los niveles aprobados y ordena el roadmap; sin él, no los toca y quedan pendientes en el informe
- AND busca en `CLAUDE.md`, `AGENTS.md`, `PRODUCT.md`, los documentos de `.docs/sdd/` que rigen el trabajo (`steering/` y `capabilities/`) y las skills del proyecto (`.claude/skills/` y `.agents/skills/`); lo histórico (`changes/`, `decisions/`) no se toca
- AND este repaso corre aunque el de reglas de la migración a la 3.0.0 ya haya corrido en la misma sesión, como en un proyecto que sube desde la 2.x
- AND sin ninguna regla que choque, no hay tabla ni pregunta, y el informe lo dice

## Reglas de la capacidad

- **Dónde viven los datos**: las migraciones viven en `skills/sdd-upgrade/references/migrations/vX.Y.Z.md`; la versión aplicada, en `.docs/sdd/sdd-kit.json` del proyecto, que escribe `sdd upgrade --mark`; lo que escribe cada migración, en su línea `**Writes**:`. La memoria automática, en `~/.claude/projects/<project>/memory/` (o en `autoMemoryDirectory` si el proyecto la redefine), una por repositorio y compartida por sus worktrees; cada entrada es un fichero de memoria indexado en `MEMORY.md`. El roadmap anterior a la migración a v2.3.0, en el commit que nombran el informe y el commit de la migración. Los `mission.md`, `tech-stack.md`, `environments.md` y `roadmap.md` anteriores a la migración a v3.0.0, en el commit que nombran su informe y su commit (`git show <sha>:<ruta>`); los documentos de estado, en `.docs/sdd/steering/` tras ella.
- **Idioma de los nombres**: los nombres que una migración crea o renombra en el proyecto van en inglés kebab-case, salvo los tres documentos de la raíz que fija el Art. IV en mayúsculas: `PRODUCT.md`, `ROADMAP.md` y `CHANGELOG.md`.
- **Límites**: no aplica.
- **Avisos**: la sesión avisa, al usuario y al agente —en Antigravity, solo al agente, que se lo cuenta al usuario—, cuando el kit cargado es menor que el marcador del proyecto (actualizar el plugin) y cuando el marcador es menor que la mayor migración del kit cargado que no pasa de la versión de su `plugin.json` (migrar el proyecto); en el segundo caso el agente ofrece migrar antes de atender la primera petición y no migra sin el «sí», salvo con `control.profile: unattended` (el de `sdd-kit.local.json` manda sobre el de `sdd-kit.json`), que ni ofrece ni migra y lo anota en su mensaje final; con un proyecto 2.x y la migración a la 3.0.0 en el kit, migrar no es una oferta: el agente migra antes de atender nada, o no hace el trabajo; un paso con gate que el dev-lead no responde queda como pendiente explícito en el informe, con cómo reanudarlo; no se ejecuta ni se deja preparado; un paso sin marca que borra un fichero, una sección entera o una clave, o que cambia la ruta de un fichero, es un gate; con una marca de template (`<!-- sdd-template: pending` sin backtick delante, fuera de un bloque vallado, en `PRODUCT.md`, `ROADMAP.md`, `.docs/sdd/*.md` o `.docs/sdd/steering/*.md`), en lugar del aviso de migraciones sale el de template sin inicializar, que remite a `sdd-init` y no lleva orden de migrar.
- **Regla ante conflicto**: un paso que su migración marca «no gate» se ejecuta sin preguntar aunque borre o reestructure; la regla del gate de un paso que borra o reestructura cubre solo los pasos sin marca. Un paso «no gate» que choca con el estado del proyecto (árbol sucio, una carpeta repetida en el destino, algo sin versionar) para sin escribir nada y lo dice. Un documento que una migración lleva a la raíz y ya existe allí (`PRODUCT.md` de impeccable, un `CHANGELOG.md`) se funde sección a sección con gate: ninguno pisa al otro. Una marca de template gana a una migración pendiente: la instancia se inicializa con `sdd-init` antes de migrar, y `sdd upgrade` lo dice después de `init en curso` y antes de «ya está al día».
