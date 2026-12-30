# Capacidad — roadmap

## Propósito

La forma del roadmap —las secciones, tablas y estados de la plantilla, que comprueba `sdd roadmap check`—, cómo marcan los cierres las filas de «Deuda técnica» y «Backlog», y cuándo sale una fila. Los estados de las filas de feature viven en `control-profiles`.

## Requisitos

### Cerrar una fila de deuda o de backlog deja un prefijo contable

- GIVEN una fila de «Deuda técnica» o de «Backlog» del roadmap 2.x que una feature o un patch salda entera o en parte
- WHEN se cierra con `sdd-archive`
- THEN la celda «Ítem» empieza por `**[<Feature|Patch> <id>, <AAAA-MM-DD>: saldada — <enlace>]**`, o por `**[<Feature|Patch> <id>, <AAAA-MM-DD>: parcial — <enlace>; queda: <lo pendiente>]**` si queda algo, con el enlace al `walkthrough.md` o al `patch.md`
- AND el texto con que se abrió la fila sigue detrás del prefijo, sin reescribir
- AND `grep -E '\| \*\*\[(Feature|Task|Patch) [^],]+, [0-9]{4}-[0-9]{2}-[0-9]{2}: saldada — '` sobre el roadmap lista esa fila si está saldada, y no la lista si es `parcial`
- AND la fila saldada dura hasta el corte de la release siguiente: el `grep` cuenta lo saldado desde la última release cerrada
- AND el prefijo `Task` de antes de la 2.0.0 se sigue leyendo igual que `Feature` y ya no se escribe

### Cada feature de una release declara los ficheros que toca

- GIVEN un `sdd-roadmap` que escribe la fila de una feature en Next de `ROADMAP.md`, o en la sección «Release N» de un roadmap 2.x
- WHEN añade la fila
- THEN en `ROADMAP.md` su brief lleva `**Toca:**` con los ficheros o módulos previstos; en el roadmap 2.x la tabla sigue la cabecera de `roadmap-template.md`, `| id | Feature | Origen | Ficheros que toca | Estado |`, y la celda «Ficheros que toca» los nombra
- AND el freno de alcance de una enmienda (`control-profiles.md`) encuentra ese «Toca:» o esa columna

### Una re-medición que contradice una fila la reescribe

- GIVEN una fila de «Deuda técnica» o de «Backlog» que un patch re-mide, al abrirse o en su cierre, sin saldarla
- WHEN el resultado contradice lo que la fila afirma (su evidencia, su recuento, su propuesta)
- THEN las celdas que lo afirman se reescriben con la medición nueva, su fecha y su evidencia
- AND la fila ya no afirma el estado contradicho: añadir la re-medición y dejar el texto viejo no cuenta

### Una fila saldada antes de la última release está de más

- GIVEN una fila de «Deuda técnica» que empieza por `**[Patch 0018, 2026-09-10: saldada — …]**`, una de «Backlog» por `**[Task 0012, 2026-09-20: saldada — …]**`, otra de «Deuda técnica» por `**[Feature 0030, 2026-09-25: saldada — …]**`, y `### v1.2.0 — 2026-09-20` como primera subsección de «Releases cerradas»
- WHEN se ejecuta `sdd roadmap check --path .docs/sdd`
- THEN escribe `roadmap.md: línea <n>: fila saldada el 2026-09-10, no posterior a la v1.2.0 (2026-09-20): sale en el corte` y la misma línea para la del 2026-09-20, y sale con 1
- AND la fila del 2026-09-25 no da fallo, ni una fila `parcial` de cualquier fecha
- AND sin ninguna subsección en «Releases cerradas», ninguna fila saldada da fallo
- AND con el tag `v1.2.0` en git, una fila saldada del 2026-09-20 que enlaza el artefacto da el fallo solo si el commit que añadió ese fichero es ascendiente del tag; fusionada tras el corte del mismo día, no da fallo. El enlace cuenta igual si es `specs/<carpeta>/…` o `changes/<carpeta>/…`

### El título de una release cerrada lleva versión y fecha

- GIVEN un roadmap con `### v1.2.0 - 2026-09-20` (guion corto) en la línea 37, bajo «Releases cerradas»
- WHEN se ejecuta `sdd roadmap check`
- THEN escribe `roadmap.md: línea 37: «v1.2.0 - 2026-09-20» no es «### v<versión> — <AAAA-MM-DD>»` y sale con 1
- AND `### v1.2.0 — 20 de septiembre` y `### Notas` dan el mismo fallo, cada uno con su título
- AND `### v1.2.0 — 2026-09-20` no da fallo

### Un patch publicado sale de «Patches» en el corte

- GIVEN una fila de «Patches» con fecha `2026-09-20`, otra con `2026-09-22`, y `### v1.2.0 — 2026-09-20` como primera subsección de «Releases cerradas»
- WHEN se ejecuta `sdd roadmap check`
- THEN escribe `roadmap.md: línea <n>: patch del 2026-09-20, no posterior a la v1.2.0 (2026-09-20): sale en el corte` y sale con 1
- AND la fila del 2026-09-22 no da fallo
- AND sin ninguna subsección en «Releases cerradas», ninguna fila de «Patches» da fallo
- AND con el tag `v1.2.0` en git, la fila del 2026-09-20 que enlaza su `patch.md` da el fallo solo si el commit que añadió ese fichero es ascendiente del tag: un patch fusionado tras el corte del mismo día da `Roadmap válido`; sin tag o sin enlace, decide la fecha. El enlace cuenta igual con las dos formas de «Una fila saldada antes de la última release está de más»

### El roadmap solo lleva las secciones de la plantilla

- GIVEN un roadmap con las secciones «Próximo», «Versión siguiente», «Backlog», «Deuda técnica», «Decisiones tomadas», «Patches» y «Releases cerradas»
- WHEN se ejecuta `sdd roadmap check`
- THEN escribe `roadmap.md: línea <n>: sección «Versión siguiente» fuera de la plantilla` y la misma línea para «Decisiones tomadas», y sale con 1
- AND un roadmap con «Próximo», «Release 2.3.0», «Backlog», «Deuda técnica», «Patches» y «Releases cerradas», en ese orden, escribe `Roadmap válido` y sale con 0; también sin ninguna sección de release, y con «Release 1.3» y «Release 1.4» seguidas
- AND un roadmap sin «Patches» escribe `roadmap.md: falta la sección «Patches»` y sale con 1
- AND con «Backlog» antes que «Próximo» escribe `roadmap.md: línea <n>: «Próximo» va antes que «Backlog»`, y con dos «Release 1.3» escribe `roadmap.md: línea <n>: sección «Release 1.3» repetida`
- AND `## Release próxima` o `## Release` a secas escriben `roadmap.md: línea <n>: «Release próxima» no lleva versión: «## Release <versión>»`

### El roadmap no lleva prosa fuera de las releases cerradas

- GIVEN un roadmap con el párrafo «Criterio de orden (dev-lead, 2026-09-21): primero lo que ven los usuarios» en la línea 13, bajo `## Backlog`, y una cita `> nota` en la línea 30, bajo `## Patches`
- WHEN se ejecuta `sdd roadmap check`
- THEN escribe `roadmap.md: línea 13: prosa en «Backlog»; fuera de «Releases cerradas» el roadmap solo lleva tablas` y la misma línea para la 30 en «Patches», y sale con 1
- AND el resumen, la línea de smoke y la línea `validaciones pendientes:` bajo `### v1.2.0 — 2026-09-20` no dan fallo
- AND una sola línea «en preparación» entre `## Release 1.3` y su tabla no da fallo; una segunda línea de texto en esa sección, sí

### Las cabeceras de tabla y los estados son los de la plantilla

- GIVEN una sección de release cuya tabla empieza por `| id | Task | Tamaño | Estado |`, una fila de «Próximo» con el estado `pendiente` y otra con `❌ descartado`
- WHEN se ejecuta `sdd roadmap check`
- THEN escribe `roadmap.md: línea <n>: la cabecera de «Release 1.3» debe ser «| id | Feature | Origen | Ficheros que toca | Estado |»`, y para cada una de las dos filas `roadmap.md: línea <n>: estado «<texto>» no admitido: ⏳, 🔄, ✅, 🧪 validación diferida a…, ⏸️ aparcada: …`, y sale con 1
- AND una fila suelta, una fila vacía o una cabecera descuadrada con su separador dan su mensaje con el prefijo `roadmap.md: `, fijado en los tests de `cli/test/roadmap/`
- AND una fila de «Próximo» que acaba en `. || ✅ |` da `roadmap.md: línea <n>: la fila tiene 4 celdas y la cabecera 3`, y una de «Deuda técnica» con un `|` sin escapar dentro de un código da `roadmap.md: línea <n>: la fila tiene 4 celdas y la cabecera 3`; un `\|` escapado no cuenta; lo mismo en las tablas de `ROADMAP.md` y de `debt.md`
- AND los tests fijan el número de línea exacto de cada fixture

### Una feature publicada no sigue como fila de una sección abierta

- GIVEN una fila `| 0021 | … | 🧪 validación diferida al primer correo real |` en `## Release 1.3`, una fila `| 0024 | … tras 0021 … | ⏳ |` en la misma sección, y `### v1.2.0 — 2026-09-20` con el resumen «Aviso por correo al liberar una sala (0021) y el patch 0020»
- WHEN se ejecuta `sdd roadmap check`
- THEN escribe `roadmap.md: línea <n>: la 0021 ya está en la v1.2.0: su fila sale de «Release 1.3»` y sale con 1
- AND la fila 0024 no da fallo

### Una release cerrada guarda sus validaciones pendientes en una línea

- GIVEN un roadmap con la 0016 y la 0017 en `🧪 validación diferida`, las dos publicadas en la 1.1.0, ya cerrada
- WHEN la migración a v2.3.0 termina
- THEN la subsección `### v1.1.0 — 2026-09-05` lleva la línea `validaciones pendientes: 0016, 0017`, y el disparador y el dueño de cada una siguen en su walkthrough
- AND una release sin validaciones pendientes no lleva la línea

### Los cierres de feature y de patch avisan del roadmap fuera de forma sin bloquear

- GIVEN un roadmap con la sección heredada `## Versión siguiente`, que `sdd roadmap check` rechaza, y la feature 0030 (o el patch 0031) que se cierra
- WHEN `sdd-archive` marca su fila (o añade la del patch a «Patches»)
- THEN tras editar el roadmap y antes del commit de cierre ejecuta `sdd roadmap check`, y un fallo en una línea que escribió el cierre lo corrige
- AND los fallos de líneas que el cierre no escribió no se tocan ni paran el cierre: el mensaje final dice cuántos son y que los arregla el paso «Roadmap en la forma de la plantilla» de la migración a v2.3.0

### El roadmap vive en `ROADMAP.md`, en la raíz del proyecto

- GIVEN un proyecto `<x>` con `<x>/ROADMAP.md` y sin `<x>/.docs/sdd/roadmap.md`
- WHEN se ejecuta `sdd roadmap check --path <x>/.docs/sdd`
- THEN valida `ROADMAP.md` con las reglas de `now-next-later-template.md` y cada línea de fallo y de aviso empieza por `ROADMAP.md:`
- AND con solo `.docs/sdd/roadmap.md` (un proyecto en la 2.x) lo valida con las reglas de `roadmap-template.md`, con `roadmap.md:`
- AND con los dos, valida `ROADMAP.md`, escribe `ROADMAP.md: aviso: también existe .docs/sdd/roadmap.md, que no se lee` y, sin fallos, termina con `Roadmap válido` y sale con 0
- AND si existe `<x>/.docs/sdd/steering/debt.md`, lo valida en la misma ejecución, con sus líneas empezando por `debt.md:`; un fallo de `debt.md` también sale con 1

### `ROADMAP.md` tiene Now, Next y Later, solo con tablas

- GIVEN un `ROADMAP.md` en la raíz con `## Now`, el párrafo «Criterio: primero lo que ven los usuarios» en la línea 9, `## Backlog` en la línea 12 y `## Next` en la línea 18, sin `## Later`
- WHEN se ejecuta `sdd roadmap check --path .docs/sdd`
- THEN escribe `ROADMAP.md: línea 9: prosa en «Now»; el roadmap solo lleva tablas`, `ROADMAP.md: línea 12: sección «Backlog» fuera de la plantilla` y `ROADMAP.md: falta la sección «Later»`, y sale con 1
- AND con `## Next` antes que `## Now` escribe `ROADMAP.md: línea <n>: «Now» va antes que «Next»`
- AND una línea `Perfil de control: delegate` entre `## Now` y su tabla no da fallo; otra línea de texto en ese hueco, o esa misma bajo `## Next`, da el fallo de prosa
- AND `now-next-later-template.md` calcada sin sus bloques de ayuda escribe `Roadmap válido` y sale con 0, y calcada sin tocar solo falla por la prosa de esos bloques

### El título de Now dice la release en preparación

- GIVEN un `ROADMAP.md` cuya línea 5 es `## Now — 2.4.0`
- WHEN se ejecuta `sdd roadmap check`
- THEN escribe `ROADMAP.md: línea 5: «Now — 2.4.0» no es «## Now» ni «## Now — <versión> · en preparación|comprometida»` y sale con 1
- AND `## Now — 2.4.0 · próxima` y `## Now: 2.4.0` dan el mismo fallo, cada uno con su título
- AND `## Now`, `## Now — 2.4.0 · en preparación` y `## Now — 2.4.0 · comprometida` no dan fallo

### Las filas de `ROADMAP.md` tienen la cabecera, el estado, la Tarea y el tamaño de la plantilla

- GIVEN un `ROADMAP.md` con, en Now, la fila 0012 con estado `hecho` en la línea 8, la 0013 cuya «Tarea» empieza por `Aviso semanal` en la línea 9, la 0014 sin `<details>` en su «Tarea» en la línea 10 y la 0015 con «Tras» `0099` y tamaño `XL` en la línea 11; en Next, la cabecera `| Id | Tarea | Estado |` en la línea 14; y en Later, la fila `B3` en la línea 22, en un proyecto con `ids.mode: sequence`
- WHEN se ejecuta `sdd roadmap check`
- THEN escribe `ROADMAP.md: línea 8: estado «hecho» no admitido: ⏳, 🔄, ✅, 🧪 validación diferida a…, ⏸️ aparcada: …` y sale con 1
- AND escribe `ROADMAP.md: línea 9: la «Tarea» no empieza por «**<título>**»` y `ROADMAP.md: línea 10: la fila 0014 no lleva brief («<details>»)`
- AND escribe `ROADMAP.md: línea 11: «Tras» nombra 0099, que no está en el roadmap ni en CHANGELOG.md` y `ROADMAP.md: línea 11: tamaño «XL» no admitido: S, M, L`
- AND escribe `ROADMAP.md: línea 14: la cabecera de «Next» debe ser «| Id | Externo | Tarea | Estado | Tras | Tamaño | Asignada a | Reporta | Prioridad |»` y `ROADMAP.md: línea 22: el id «B3» no es de la secuencia: resérvale uno con sdd id next --reserve`
- AND una fila de Later sin brief y sin tamaño no da fallo; una de Now o Next sin tamaño da `tamaño «» no admitido: S, M, L`
- AND en `sequence`, un id `B3`, `—` o `0000` en Now, Next o Later da ese mismo fallo, y una fila de Later con el id `0020` no da fallo
- AND en `tracker` (declarado o por ausencia de `ids`), un id `B3` da `ROADMAP.md: línea <n>: el id «B3» ya no se usa: usa el del ticket o 0000`, y una fila de Later con `0000` no da fallo
- AND una fila de Later con estado `🔄` o `✅` da `ROADMAP.md: línea <n>: estado «🔄» no admitido en «Later»: ⏳, ⏸️ aparcada: …`
- AND «Tras» vacío no da fallo, ni «Tras» `0011` si el changelog nombra `0011` como palabra entera; con solo `0110` en el changelog, «Tras» `0011` da el fallo

### `debt.md` tiene una sección por estado, y «Lista» exige evidencia

- GIVEN un `.docs/sdd/steering/debt.md` con `## Por triar` en la línea 3 y el párrafo «Revisar cada lunes» en la línea 4; `## Lista` en la línea 9, con la fila «`libres --planta 2` lista salas de la planta 1», «Causa» `defecto del producto` y «Evidencia» `—` en la línea 12; y `## En espera` en la línea 15, con una fila con «Fecha» `ayer` en la línea 18
- WHEN se ejecuta `sdd roadmap check`
- THEN escribe `debt.md: línea 4: prosa en «Por triar»; debt.md solo lleva tablas`, `debt.md: línea 12: fila de «Lista» sin «Evidencia»`, `debt.md: línea 15: «En espera» va antes que «Lista»` y `debt.md: línea 18: «Fecha» «ayer» no es AAAA-MM-DD`, y sale con 1
- AND el orden de las secciones es «Por triar», «En espera» y «Lista»
- AND una cabecera que no es la de su sección da `debt.md: línea <n>: la cabecera de «<sección>» debe ser «<cabecera>»`, con `| Ítem | Origen | Fecha |` en «Por triar», `| Ítem | Causa | Origen | Impacto | Falta | Fecha |` en «En espera» y `| Ítem | Causa | Origen | Impacto | Evidencia | Remedio temporal | Arreglo | Destino |` en «Lista»
- AND una sección que falta da `debt.md: falta la sección «<sección>»`, y una «Evidencia» vacía da el mismo fallo que `—`
- AND una sección `## Descartadas` da `debt.md: línea <n>: sección «Descartadas» fuera de la plantilla`: lo descartado sale del fichero
- AND una fila de «Lista» con «Destino» vacío o `—` da `debt.md: línea <n>: fila de «Lista» sin «Destino»`
- AND sin `debt.md` no hay ninguna línea `debt.md:`, y `debt-template.md` calcada sin sus bloques de ayuda escribe `Roadmap válido`

### Una fila en espera caduca tras dos releases sin 2.º caso

- GIVEN un `debt.md` con dos filas en «En espera», una con «Fecha» `2026-07-01` en la línea 8 y otra con `2026-08-01` en la línea 9, y un `CHANGELOG.md` con `## [1.4.1] - 2026-10-05`, `## [1.4.0] - 2026-09-01` y `## [1.3.0] - 2026-07-20`
- WHEN se ejecuta `sdd roadmap check`
- THEN escribe `debt.md: aviso: línea 8: en espera desde 2026-07-01, dos releases sin 2.º caso: caduca`, tras los fallos si los hay, y por los avisos solos sale con 0
- AND la fila del 2026-08-01 no avisa: después solo hay una release, la 1.4.0, porque la 1.4.1 es un patch y no cuenta
- AND una release es una versión `X.Y.0`; sin changelog ninguna fila avisa, y `## [Unreleased]` no cuenta
- AND sin fallos, la última línea es `Roadmap válido`; las líneas salen en este orden: fallos del roadmap, fallos de `debt.md`, avisos del roadmap y avisos de `debt.md`

### El roadmap 2.x avisa de un cierre fuera de la plantilla

- GIVEN un roadmap 2.x con una fila de «Deuda técnica» con «Destino» `Decidir dev-lead: patch` en la línea 26, y una de «Backlog» que empieza por `**[Feature 0031, 2026-09-25: saldada, salvo el GO — …]**` en la línea 20
- WHEN se ejecuta `sdd roadmap check`
- THEN escribe `roadmap.md: aviso: línea 20: el prefijo de cierre no casa con «**[<Feature|Patch> <id>, <AAAA-MM-DD>: saldada — <enlace>]**» ni con «…: parcial — <enlace>; queda: <lo pendiente>]**»` y ninguna línea de la 26
- AND sin fallos, la última línea es `Roadmap válido` y sale con 0; con fallos, los avisos van tras ellos y sale con 1
- AND el prefijo `saldada — ` que no avisa es el mismo que el corte saca: con fecha no posterior a la última release, falla con «sale en el corte»

### Con `ROADMAP.md`, lo hecho queda en Now y la deuda saldada sale de «Lista»

- GIVEN un proyecto con `ROADMAP.md` en la raíz, la fila 0081 en Now con `🔄`, y en «Lista» de `.docs/sdd/steering/debt.md` la fila «El recordatorio sale dos veces» con «Destino» `0081` y la fila «Los recordatorios no respetan la zona horaria» con «Destino» `0081`, que la 0081 salda solo en parte
- WHEN `sdd-archive` cierra la 0081 validada
- THEN la fila 0081 queda en Now con `✅` (o `🧪 validación diferida a <disparador>`), en el sitio que le da `sdd roadmap sort` dentro del orden de Now
- AND «El recordatorio sale dos veces» sale de «Lista»
- AND «Los recordatorios no respetan la zona horaria» se queda en «Lista» con «Ítem» reescrito a lo que falta
- AND `sdd roadmap check` pasa tras el cierre

### En el roadmap 2.x, la fila «Patch:» de Próximo se marca y se queda

- GIVEN un roadmap 2.x con la fila `| 0190 | Patch: **El gate de cierre no corre a la vez…** | ⏳ |` en «Próximo»
- WHEN `sdd-archive` cierra el patch 0190
- THEN esa fila queda con `✅` en «Próximo», y además el patch tiene su fila en «Patches»

### Un id repetido se avisa sin fallar

- GIVEN un `roadmap.md` con la fila `| 0210 | x | ⏳ |` en la línea 12 y otra fila con el id `0210` en la línea 30, en tablas cuya columna de id se llama `#`, `id` o `Id`
- WHEN se ejecuta `sdd roadmap check`
- THEN escribe, después de los fallos, `roadmap.md: aviso: línea 30: el id «0210» ya está en la línea 12`, y sin otros fallos sale con 0
- AND las tablas sin esa columna (las de «Patches», que empiezan por la fecha, y la deuda) no se miran
- AND en `ROADMAP.md` de la 3.0.0, un id repetido entre Now, Next o Later se avisa igual, con el prefijo `ROADMAP.md: `
- AND `0000` repetido no se avisa: es el comodín de «sin ticket»

### El roadmap 2.x avisa de una fila que apunta a una tarea ya cerrada

- GIVEN un roadmap 2.x con la fila `0149` ✅ en «Próximo», la fila `0047` ⏳ en la línea 12 con «**Absorbida por la propuesta 0131 → 0149**», la fila `0048` ⏳ con «**Absorbida por la propuesta 0131 → 0149 y 0150**» y la `0150` ⏳, y en «Deuda técnica» una fila de la línea 30 con «Destino» `**Actuar → 0149**, patch de la CLI` sin prefijo de cierre en su «Ítem»
- WHEN se ejecuta `sdd roadmap check`
- THEN escribe `roadmap.md: aviso: línea 12: apunta a 0149, ya ✅: sáldala` y `roadmap.md: aviso: línea 30: apunta a 0149, ya ✅: sáldala`, y ningún aviso de la fila `0048`, porque la `0150` no está ✅
- AND una fila «Absorbida» o de deuda cuya «Ítem» ya empieza por `**[Feature <id>, <fecha>: saldada — …]**` no avisa, ni una cuyo destino está 🧪
- AND sin fallos, la última línea es `Roadmap válido` y sale con 0
- AND un «Destino» `**Actuar** → 0149 · causa: herramienta del kit · arreglo: mover regla` avisa igual

### Cada fila triada de `debt.md` lleva una causa de la lista, y «Lista» un tipo de arreglo

- GIVEN un `debt.md` con una fila de «En espera» con «Causa» `mala suerte` en la línea 8, y en «Lista» una con «Causa» `prueba o molde` y «Arreglo» `más cuidado` en la línea 14, otra con «Causa» `sin determinar` en la línea 15 y otra con «Causa» `prueba o molde` y «Arreglo» `—` en la línea 16
- WHEN se ejecuta `sdd roadmap check`
- THEN escribe, entre otras, `debt.md: línea 8: causa «mala suerte» no admitida: entorno de la máquina, carga o paralelismo, herramienta del kit, regla lejos de su paso, decisión que no era del agente, fusión de registros, prueba o molde, defecto del producto, sin determinar`, `debt.md: línea 14: arreglo «más cuidado» no admitido: comprobación automática, conectar comprobación, mover regla, línea nueva`, `debt.md: línea 15: una fila de «Lista» no admite la causa «sin determinar»` y la misma de arreglo para la 16 con `arreglo «—»`, y sale con 1
- AND una fila de «Lista» con «Causa» `defecto del producto` y «Arreglo» `—` no da fallo de arreglo; una con «Causa» `defecto del producto` y «Arreglo» `más cuidado` da el fallo de arreglo
- AND una celda vacía da el mismo fallo que `—`
- AND una fila de «Lista» cuyo «Ítem» empieza por `**[Feature 0009, 2026-07-20: saldada — …]**` no exige causa ni arreglo
- AND una fila de «Por triar» no lleva causa y no da fallo
- AND `debt-template.md` nombra cada causa y cada arreglo que el check admite

### Una fila de problema lleva su remedio temporal

- GIVEN cuatro filas de «Lista» con «Remedio temporal» `—`: en la línea 14 con «Origen» `[ticket](a.md), [ticket](b.md)`, en la 15 con `[ticket](a.md#1), [ticket](a.md#2)`, en la 16 con `[ticket](a.md), [ticket](a.md)` y en la 17 con `[ticket](a.md)`; y otras dos con `[ticket](a.md), [ticket](b.md)`, una con `lanza desde D:\r` y otra con `ninguno`
- WHEN se ejecuta `sdd roadmap check`
- THEN escribe `debt.md: línea 14: fila de problema sin «Remedio temporal»` y la misma línea para la 15, y sale con 1
- AND las líneas 16 y 17 no dan ese fallo: el mismo enlace repetido cuenta una vez
- AND las filas con el remedio o con `ninguno` no dan ese fallo, y una celda vacía da el mismo fallo que `—`

### Dos filas abiertas que tocan lo mismo sin «tras» entre ellas se avisan

- GIVEN un roadmap 2.x con, en «Próximo», la fila `0040` ⏳ en la línea 7 con «Ficheros: `skills/sdd-verify/`» y la fila `0041` 🔄 en la línea 8 con «Ficheros: `skills/sdd-verify/references/spec-reviewer-prompt.md`, `cli/src/roadmap/`», sin «tras» ni «antes de» entre ellas
- WHEN se ejecuta `sdd roadmap check`
- THEN escribe `roadmap.md: aviso: línea 8: la 0041 y la 0040 (línea 7) tocan `skills/sdd-verify/references/spec-reviewer-prompt.md` sin «tras» entre ellas`, y sin fallos termina en `Roadmap válido` y sale con 0
- AND con «tras 0040» o «Fila tras la 0040» en la 0041, «tras 0041» o «antes de 0041» en la 0040, o «antes de 0040» en la 0041, no avisa; «tras 0039, 0040 y 0042» cuenta igual; y con la 0041 tras una `0030` que va tras la 0040, tampoco avisa
- AND con una tercera fila `0042` ⏳ en la línea 9 con «Ficheros: `skills/sdd-verify/`» y sin «tras», los avisos salen en este orden: `línea 8: la 0041 y la 0040 (línea 7)`, `línea 9: la 0042 y la 0040 (línea 7) tocan `skills/sdd-verify/``, `línea 9: la 0042 y la 0041 (línea 8) tocan `skills/sdd-verify/references/spec-reviewer-prompt.md``; van tras el aviso de id repetido y antes de los de `debt.md`
- AND `skills/sdd-verify` cubre `skills/sdd-verify/x.md` y no cubre `skills/sdd-verify-old/x.md`; `.\skills\sdd-verify\x.md` cuenta como `skills/sdd-verify/x.md`; dos rutas iguales avisan con esa ruta, y varias rutas solapadas salen en el mismo aviso separadas por `, `
- AND `sdd roadmap check` entre comillas invertidas en las dos filas no avisa: sin `/` ni `.` no es una ruta
- AND una fila `⏸️ aparcada: …`, `✅` o `🧪 validación diferida a…` no avisa, ni una de «Próximo» sin «Ficheros:» aunque cite `skills/sdd-verify/` en su prosa; con dos «Ficheros:» en la celda «Ítem» cuentan las rutas del último
- AND dos filas con el id `0210` no se comparan entre sí; dos con `0000` sí
- AND una fila de «Próximo» y una de `## Release 3.1` avisan igual, con las rutas entre comillas invertidas de la celda «Ficheros que toca» de la release
- AND en `ROADMAP.md` (3.0.0), con la `0013` 🔄 en Now en la línea 10, la `0014` ⏳ en Next en la línea 16 con «Tras» `0012, 0013` y la `0015` ⏳ en Next en la línea 17 con «Tras» `—`, las tres con `**Toca:** `src/avisos.js``, escribe `ROADMAP.md: aviso: línea 17: la 0015 y la 0013 (línea 10) tocan `src/avisos.js` sin «tras» entre ellas` y `ROADMAP.md: aviso: línea 17: la 0015 y la 0014 (línea 16) tocan `src/avisos.js` sin «tras» entre ellas`, y ningún aviso de la 0014; con «Tras» `0014` en la 0015 no avisa ninguna, porque la 0014 ya va tras la 0013
- AND en `ROADMAP.md`, una fila de Now o Next con `✅`, `🧪 validación diferida a…` o `⏸️ aparcada: …`, una sin `**Toca:**` y una de Later no avisan
- AND con `ROADMAP.md` y `.docs/sdd/roadmap.md` a la vez, solo se comparan las filas de `ROADMAP.md`

### Cada fila vive en la sección de su estado

- GIVEN un `ROADMAP.md` con una fila `| 0101 | — | **…** | ✅ | — | S | — | — | — |` y una fila `| 0103 | — | **…** | 🔄 | — | S | Ana | — | — |` en `## Next`, una fila `| 0102 | — | **…** | ⏸️ aparcada: a la espera | — | — | — | — | — |` en `## Now` y una fila `| 0104 | — | **…** | ⏳ | — | S | Ana | — | — |` en `## Now`
- WHEN se ejecuta `sdd roadmap check --path .docs/sdd`
- THEN escribe `ROADMAP.md: línea <n>: la 0101 está ✅: va en Now`, `ROADMAP.md: línea <n>: la 0103 está 🔄: va en Now`, `ROADMAP.md: línea <n>: la 0102 está ⏸️ aparcada: va en Later` y `ROADMAP.md: línea <n>: la 0104 está ⏳: va en Next`, y sale con 1
- AND una fila `🧪 validación diferida a …` en Next o Later da el fallo «va en Now» (si está en Next) o el fallo vigente «estado … no admitido en «Later»» (si está en Later)
- AND una `⏳` en Next o en Later no da este fallo
- AND una `🔄`, `🧪` o `✅` en Later sigue dando **solo** el fallo vigente «estado «<estado>» no admitido en «Later»: ⏳, ⏸️ aparcada: …», no el de «va en Now»: el mensaje de «va en Now» se limita a Next

### Now se ordena por estado y por persona, y Later ordena ⏳ antes de ⏸️

- GIVEN un `ROADMAP.md` cuyo `## Now` lleva, en este orden, la 0202 `🔄` asignada a Ana, la 0203 `✅` y la 0204 `🔄` asignada a Ana
- WHEN se ejecuta `sdd roadmap check`
- THEN escribe, una sola vez, en la línea de la primera fila de `Now` cuya posición difiere de la salida de `sort` (aquí la 0202, que debería ir tras la 0203), `ROADMAP.md: línea <n>: Now no está ordenada: el orden es ✅, 🧪, 🔄 y, dentro de cada estado, las filas de cada persona juntas`, y sale con 1
- AND un `Now` con una `🔄` sin asignar por encima de una asignada a Ana, o con tres `🔄` de Ana, Bea y Ana (dos personas intercaladas), da ese mismo fallo; de Ana, Ana y Bea no lo da; con `🧪`, igual
- AND un `## Later` con una fila `⏸️ aparcada: …` por encima de una `⏳` da `ROADMAP.md: línea <n>: Later no está ordenada: ⏳ antes de ⏸️` y sale con 1
- AND a igual prioridad, `Next` no da fallo de orden aunque lleve una `⏳` asignada a Ana antes de una sin asignar, ni `Later` por el orden entre dos `⏳` o entre dos `⏸️`: solo se agrupa por persona en `Now`
- AND el check de orden no cuenta las filas que ya dan el fallo de sección: una `✅` en Next no genera además un fallo de orden de Now, ni una `⏳` en Now uno de orden
- AND un `Now` ya en orden ✅, 🧪, 🔄 con las filas de cada persona contiguas, y un `Later` con las ⏳ antes de las ⏸️, no dan fallo; lo que `sort` deja es siempre válido para `check`

### `sdd roadmap sort` recoloca y ordena

- GIVEN un `ROADMAP.md` con una fila `✅` en `## Next`, una fila `🔄` asignada a Ana por debajo de una fila `⏳` en `## Now`, otras filas `🔄` de Ana y una `✅` nativa en `Now`, y en `## Next` la `⏳` 0301 por delante de la `⏳` 0302
- WHEN se ejecuta `sdd roadmap sort ROADMAP.md --project-root <raíz>`
- THEN la fila `✅` que venía de `Next` queda en `Now` detrás de la `✅` nativa (desempate: nativas primero, luego las recolocadas en orden Now→Next→Later), la `🔄` de Ana queda junto a las demás `🔄` de Ana, la `⏳` que estaba en `Now` pasa a `Next` por delante de la 0301 y la 0302, y el orden relativo de las filas de un mismo estado y persona, y en Next de un mismo nivel de prioridad, no cambia
- AND `sdd roadmap check` da error antes de `sort` y escribe `Roadmap válido` después
- AND una segunda ejecución de `sdd roadmap sort` sobre el resultado no cambia el fichero (idempotente), y el resto del fichero (cabecera, `Perfil de control:`, cabeceras de tabla, CRLF, línea final) no cambia
- AND con una fila de una sección abierta cuyo estado no empieza por ninguno de los cinco prefijos, `sort` escribe `sdd roadmap sort: estado no reconocido en la línea <n>: corre sdd roadmap check` y sale con ≠ 0 sin reescribir; lo mismo (abortar sin reescribir, remitiendo a `check`) si falta `## Now`, `## Next` o `## Later`, si una cabecera de tabla no es la literal ni la de seis u ocho columnas, o si una fila tiene un número de celdas distinto del de la cabecera y no es de seis ni de ocho; con un positional que no es `ROADMAP.md` por su basename, o con el roadmap 2.x, sale con ≠ 0 y lo dice

### `roadmap publish` ordena `ROADMAP.md` antes de commitear

- GIVEN una publicación `sdd roadmap publish ROADMAP.md … --project-root <raíz>` cuyo `ROADMAP.md` tiene una fila `✅` en `Next`
- WHEN se ejecuta la publicación
- THEN antes del commit `sort` reescribe `ROADMAP.md` en el árbol de trabajo (la `✅` pasa a `Now`), el commit publicado contiene ese contenido ordenado, el árbol de trabajo queda igual que el commit, y `sdd roadmap check` sobre él da `Roadmap válido`
- AND un `roadmap publish` cuyos ficheros no incluyen `ROADMAP.md` (por basename) no ordena nada
- AND si el `ROADMAP.md` tiene un estado no reconocido y `sort` aborta, `roadmap publish` falla con el mensaje de `sort` y no commitea

### La persona de una fila va en «Asignada a», no en el Estado

- GIVEN un `ROADMAP.md` de nueve columnas con, en Next, la fila `| 0943 | — | **…** | ⏳ Ana | — | S | — | — | — |`
- WHEN se ejecuta `sdd roadmap check --path .docs/sdd`
- THEN escribe `ROADMAP.md: línea <n>: estado «⏳ Ana» con texto de más: la persona va en «Asignada a»` y sale con 1
- AND `🔄 Ana` y `✅ Ana` dan ese mismo fallo; `✅ → 0500, 0501` no lo da
- AND con el Estado `⏳` y «Asignada a» `Ana`, no da fallo; tampoco con las dos celdas vacías o con `—`
- AND una fila aparcada o cerrada conserva su «Asignada a»

### `sdd roadmap sort` completa un roadmap de seis columnas

- GIVEN un `ROADMAP.md` con la cabecera `| Id | Externo | Tarea | Estado | Tras | Tamaño |` y las filas 0942 `⏳`, 0943 `⏳ Ana`, 0944 `🔄 Luis`, 0945 `✅ → 0950`, 0946 `🔄 en curso`, 0947 `🧪 validación diferida a la 1.6` y 0948 `⏸️ aparcada: espera al cliente`, en un repositorio donde nadie firma commits como «Ana»
- WHEN se ejecuta `sdd roadmap sort ROADMAP.md`
- THEN las tres tablas llevan `| Id | Externo | Tarea | Estado | Tras | Tamaño | Asignada a | Reporta | Prioridad |`, la 0943 queda `⏳` y asignada a `Ana`, la 0944 `🔄` y asignada a `Luis`, la 0946 `🔄`, y las demás con su Estado intacto y sin asignar; «Reporta» y «Prioridad» son `—` en todas
- AND escribe `Ana: 1 ⏳ asignada (0943); nadie firma commits como «Ana»` y `Roadmap ordenado`, y `sdd roadmap check` escribe `Roadmap válido`
- AND una segunda ejecución escribe lo mismo y no cambia el fichero: la línea de cada persona sale del roadmap, no de la conversión
- AND si alguien firma commits como «Ana», también cuando `.mailmap` lleva a «Ana» el nombre con el que firma, la línea es solo `Ana: 1 ⏳ asignada (0943)`
- AND con ocho o nueve columnas y el Estado `⏳ Ana`, `sort` no mueve el nombre: sale con 1 sin reescribir y remite a `sdd roadmap check`
- AND una fila de seis u ocho celdas bajo una cabecera de nueve se completa igual; con otro número de celdas, aborta como hasta ahora
- AND `sdd roadmap publish` no convierte: con seis u ocho columnas falla con el mensaje de `sort` y no commitea
- AND un `ROADMAP.md` de ocho columnas solo gana la última, «Prioridad», con `—` en cada fila; las demás celdas no cambian

### Next se ordena por prioridad

- GIVEN un `ROADMAP.md` con, en Next y en este orden, la 0950 con «Prioridad» `—`, la 0951 `Minor` y la 0952 `Critical`
- WHEN se ejecuta `sdd roadmap sort ROADMAP.md`
- THEN Next queda 0952, 0950 y 0951: el orden es `Blocker`, `Critical`, `Major`, `Minor` y `Trivial`, y una celda `—` o vacía cuenta como `Major`
- AND dos filas del mismo nivel conservan su posición, también entre una `Major` y una vacía; con todas vacías, Next no cambia
- AND antes de `sort`, `sdd roadmap check` escribe `ROADMAP.md: línea <n>: Next no está ordenada: el orden es Blocker, Critical, Major (o vacía), Minor y Trivial`, con la línea de la primera fila que `sort` movería, y sale con 1
- AND Later no se ordena por prioridad ni da ese fallo, y Now tampoco; una fila conserva la suya al cambiar de sección

### Una prioridad fuera de los cinco niveles es un fallo

- GIVEN un `ROADMAP.md` con la 0950 con «Prioridad» `Alta` en la línea 14
- WHEN se ejecuta `sdd roadmap check`
- THEN escribe `ROADMAP.md: línea 14: prioridad «Alta» no admitida: Blocker, Critical, Major, Minor, Trivial` y sale con 1; `critical`, en minúscula, da el mismo fallo con su texto
- AND el fallo sale en las tres secciones, y una celda `—` o vacía no lo da
- AND `sdd roadmap sort` no reescribe: escribe `sdd roadmap sort: prioridad no reconocida en la línea 14: corre sdd roadmap check` y sale con 1

### Una fila en curso sin commits avisa

- GIVEN `ROADMAP.md` con la 0942 `🔄` asignada a Ana en la línea 7, cuyo último commit es del jueves 2026-12-24
- WHEN se ejecuta `sdd roadmap check` el miércoles 2026-12-30
- THEN escribe `ROADMAP.md: aviso: línea 7: la 0942 (Ana) lleva 4 días laborables sin commits`, y el código de salida es el mismo que sin el aviso
- AND el martes 2026-12-29 no avisa: son 3, porque sábado y domingo no cuentan
- AND el último commit es el más reciente, en cualquier rama local o remota, entre los que nombran la 0942 y el último de una rama con ese id en su nombre (`feature/0942-x`); `10942` no la nombra
- AND sin asignar, dice `(sin asignar)`
- AND no avisa si un commit del martes 2026-12-29 nombra la 0942 solo en una rama remota, ni si ese commit es el último de `feature/0942-x` y no la nombra
- AND no avisa de una fila `⏳`, `✅`, `🧪` o `⏸️`, ni sin repositorio git, ni si ningún commit la nombra
- AND no cambia la fila ni quita la asignación

## Reglas de la capacidad

- **Dónde viven los datos**: el roadmap 3.0.0, en `ROADMAP.md` de la raíz, con la forma de `now-next-later-template.md`; la deuda, en `.docs/sdd/steering/debt.md`, con la de `debt-template.md`, cuya ayuda define las causas y los tipos de arreglo que `sdd roadmap check` admite; el roadmap 2.x, en `.docs/sdd/roadmap.md`, con la de `roadmap-template.md`, cuyo bloque de ayuda de «Deuda técnica» guarda el formato de cierre que citan los cierres y el de «Release N», la cabecera de su tabla. Quien hace o va a hacer una fila de `ROADMAP.md` vive en «Asignada a», y quien la pide, en «Reporta»; su nivel, en «Prioridad»; vacías se escriben `—`, y el Estado no lleva nombres. Qué va en cada sección, en los bloques de ayuda de cada plantilla; lo comprueba `sdd roadmap check`.
- **Idioma de los nombres**: las secciones de `ROADMAP.md`, `Now`, `Next` y `Later`, en inglés, como las nombra la propuesta 0131; sus columnas, las secciones de `debt.md`, los estados `saldada` y `parcial`, la etiqueta `validaciones pendientes:` y los mensajes del validador, en castellano, como el resto del roadmap. Los niveles de «Prioridad», `Blocker`, `Critical`, `Major`, `Minor` y `Trivial`, en inglés, como en Jira. La persona de una fila es el nombre de `git config user.name`, unificado con `.mailmap`, una sola por fila; `sort` y `check` lo comparan literal, y `id claim` y `sdd-roadmap`, con `.mailmap`. Sin `user.name`, `id claim` para y `sdd-roadmap` pregunta el nombre.
- **Límites**: cada roadmap solo lleva las secciones de su plantilla y solo tablas, salvo «Releases cerradas» en la 2.x; `debt.md`, sus tres secciones y solo tablas. Una fila saldada y una fila de «Patches» del roadmap 2.x duran hasta el corte de la release siguiente. Una fila de «En espera» caduca con dos releases (versiones `X.Y.0` del changelog) posteriores a su fecha, y lo descartado o caducado sale de `debt.md`. En `ROADMAP.md` (3.0.0), `Now` lleva las filas `✅`, `🧪` y `🔄`; `Next`, solo `⏳`; `Later`, solo `⏳` y `⏸️`. Una fila pasa de `Next` a `Now` al arrancarse, cuando `sdd id claim` la marca `🔄`. `Now` se ordena ✅, 🧪, 🔄 y, dentro de cada estado, las filas de cada persona («Asignada a») contiguas, en orden de primera aparición, las sin asignar al final; `Next`, por «Prioridad», de `Blocker` a `Trivial`, con la vacía como `Major`; `Later`, las `⏳` antes de las `⏸️`. Dentro de cada grupo desempata la posición. Una fila `🔄` está parada con más de 3 días laborables sin commits, contados desde el día siguiente al último hasta hoy, en la hora local, sin sábados ni domingos; un festivo cuenta. La única línea de texto de `ROADMAP.md` es `Perfil de control: <perfil>`, bajo `## Now`.
- **Avisos**: una línea por fallo del validador, con la regla incumplida. En `ROADMAP.md`, son fallos: un texto tras `⏳`, `🔄` o `✅` que no sea el `→` del cierre de un spike, una fila `🔄`, `🧪` o `✅` en Next (da «va en Now»), una `⏳` en Now (da «va en Next»), una `⏸️` en Now o Next (da «va en Later»), `Now` o `Next` en un orden distinto del canónico, una «Prioridad» que no es uno de los cinco niveles y `Later` con una `⏸️` por encima de una `⏳`. Son avisos, sin fallo: la fila `🔄` parada, el prefijo de cierre fuera de forma (2.x), la fila de «En espera» que caduca, el roadmap que no se lee cuando están los dos, el id repetido en la columna de id de dos filas, la fila 2.x que apunta a una tarea ya ✅ y dos filas abiertas (`⏳` o `🔄`) que tocan la misma ruta, o una dentro de la carpeta de la otra, sin que una llegue a la otra por una cadena de «tras» (o «antes de», en la 2.x). Los cierres de feature y de patch y `sdd-roadmap` resumen en su mensaje final los fallos que no escribieron; `sdd-release` no cierra con ninguno.
- **Regla ante conflicto**: el fichero decide las reglas: `ROADMAP.md`, las de la 3.0.0; `.docs/sdd/roadmap.md`, las de la 2.x. `sdd roadmap sort` solo actúa sobre `ROADMAP.md` (por basename); ante un estado o una prioridad que no reconoce, aborta y remite a `sdd roadmap check` en vez de recolocar a ciegas. Con los dos a la vez, `roadmap check` lee `ROADMAP.md` y avisa del otro; `id next` lee los dos (`feature-ids`). Una fila lleva un solo prefijo de cierre; un cierre posterior lo sustituye. Una feature que está en una release cerrada no tiene fila en una sección abierta: manda la release cerrada.
