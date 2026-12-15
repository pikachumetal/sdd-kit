# Review de spec — feature 0427

## Ronda 1

Dominio (opus):

1. **Aceptado** — Crítico: `sdd-archive/references/records.md` §Roadmap manda una `⏳` en Now al cerrar un spike, y el check nuevo rompería ese commit → decisión 12 (al final de Next), Scope, «Lo que se retira», «Reglas medidas» (fila de `sp1`), «Topes» (`sdd-archive`), coste (`sp1` RED y GREEN), `SP2` por posición.
2. **Aceptado** — Crítico: la verificación de la migración `v3.0.0` pasa a Now filas `⏳` y exige `Roadmap válido` con la CLI nueva → decisión 10: la verificación corre antes `sdd roadmap sort`; Scope; control `s4` de `sdd-upgrade`.
3. **Aceptado** — Crítico · Art. IX: la fila de la batería «…la recomendada sigue siendo la primera `⏳` de Now ya ordenada» (`wn3`) cambia → fila en «Reglas medidas que se mueven».
4. **Aceptado en parte** — Crítico: el `ADDED` de `claim` cambia requisitos de `feature-ids` sin declararlos → «Lo que se retira» decía `MODIFIED` de «Al arrancar, el push…» sin traerlo: se corrige a «no cambia», porque sus THEN no son exclusivos y el relanzado no marca (la fila ya está `🔄`); la renumeración con marcado y la etiqueta con marcado se fijan en el `ADDED` (orden de commits y de líneas; la etiqueta apunta a `develop` con el marcado), sin tocar «Si otro publicó antes…» ni «Con la integración protegida», cuyos THEN siguen siendo ciertos.
5. **Aceptado** — Importante: el fixture de solape de `roadmap` pone la `0013` `⏳` en Now → `MODIFIED` de «Dos filas abiertas…» con la `0013` `🔄`; decisión 17.
6. **Aceptado** — Importante: marcar una `⏳` de Later (sin brief ni tamaño) o un `0000` con varias filas → decisiones 4 y 5: solo una única `⏳` de Next; Later, `0000` y varias filas no marcan y lo dicen; solo `claim` escribe `🔄`.
7. **Aceptado** — Importante: el Intent promete «sin excepciones» y quedan filas arrancadas antes de la `v3.2.0` en `⏳` → Intent acotado a la excepción de la decisión 11, que se acaba sola; marcar en la migración por rama abierta queda en «No entra» (saber si una rama está viva no es mecánico).
8. **Aceptado** — Importante: faltan «Reglas de la capacidad» de `feature-ids` → «Avisos» de `feature-ids` en el delta; decisión 18 dice por qué las otras reglas no cambian.
9. **Aceptado en parte** — Menor: textos que suponen filas nuevas en Now → `MODIFIED` de `feature-ids` «En modo secuencia el id lo reserva…» y de `roadmap` «Cada feature de una release declara…»; el «Destino» de «Lista» («fila de Now o Next, nueva o existente») se queda, porque una fila existente puede estar `🔄` en Now (decisión 17); `nombrado.md` y `patch-flow.md` nombran el claim por el id, no por la fila (decisión 13).
10. **Aceptado** — Menor: «ya estaba…; nada que publicar» junto a un marcado que publica se contradice → con marcado escribe `id: <id> ya estaba en <remoto>/<integración>` sin «nada que publicar» (decisión 7 y `ADDED`).

Técnica (sonnet):

1. **Aceptado** — Crítico: con commits propios la rama no avanza, el cierre escribe `✅` sobre la fila vieja y `merge-records` deja dos filas del id → decisión 6: si la rama tiene trabajo propio, `claim` no marca (la fila sigue `⏳` y la cierra el cierre), así nunca hay `🔄` en la integración y `⏳` en la rama; test lento del cierre completo con una sola fila `✅`.
2. **Aceptado** — Importante: una `⏳` de Later subiría a Now sin brief ni tamaño → decisión 5 y su THEN.
3. **Aceptado** — Importante: `sortRoadmap` del fichero entero mezcla la migración y aborta con un estado roto → decisión 4: solo se reescriben la fila propia y la tabla de Now; THEN de un estado no reconocido en otra fila.
4. **Aceptado** — Importante: escribir en la integración en caminos que antes no escribían choca con un destino con cambios → decisión 8 y THEN: `destino con cambios`, exit 1, como hoy en el camino que publica. Que `develop` no exista en local lo resuelve el `withIntegrationTarget` vigente, sin cambio.
5. **Aceptado** — Importante: el orden de salida no está fijado → decisión 7 y THEN con el orden completo (`id:`, `push:`, `roadmap:`, `rama:`, `worktree:`); sin línea `roadmap:` si se agotan los reintentos; el commit de marcado no cuenta como reserva ajena.
6. **Aceptado** — Importante: renumeración con marcado sin escenario → THEN con `chore(roadmap)` antes de `docs(roadmap)` y la línea con el id final.
7. **Aceptado** — Importante: `tracker` solo con el camino feliz → THEN de `--id`, sin id, `0000` y protegido; decisión 9 dice quién leía el exit 1 (nadie fuera del test del aviso, que pasa a `id next`).
8. **Aceptado en parte** — Importante: `MODIFIED` que faltan y el prefijo `docs(roadmap)` compartido con `roadmap publish` → «Al arrancar…» no cambia (ver dominio 4); «Sin fila, el claim comprueba…» tampoco: su fila `| 0176 | Validar la franja horaria | ⏳ |` no es una fila de Next del `ROADMAP.md` 3.0, que es lo único que se marca; el asunto no importa porque `unpublishedReservations` mira ids añadidos, no asuntos (decisión 7).
9. **Aceptado** — Importante: Scope sin enumerar → Scope enumera los fixtures conocidos, `records.md`, la verificación de `v3.0.0`, la fila de `architecture.md`, las rúbricas `ID1` y `SP2`; el `ROADMAP.md` del repo no tiene `⏳` en Now (comprobado); ningún test compara la última migración con `plugin.json` (decisión 10).
10. **Aceptado** — Menor: la rúbrica no discrimina → decisión 16: `M5`, `M7`, `SP2` por posición en `ROADMAP.md`; `ID1` por la fila `🔄` y el commit en el `develop` del molde.

## Ronda 2

Un revisor (sonnet), los siete puntos, sobre la spec corregida y esta ronda 1:

1. **Aceptado** — Crítico · Art. IX: las rúbricas `V2` y `V17` de `sdd-upgrade` miden filas `⏳` en Now que la verificación de `v3.0.0` con `sort` delante (y la migración `v3.2.0`) lleva a Next → fila en «Reglas medidas que se mueven», rúbricas reescritas («en Next»; la 0031, la primera de Next), Scope, y `v1` y `v5` como control en lugar de `s4` (coste: 32 sujetos, 7,22 $).
2. **Aceptado** — Importante: el AND «`origin/develop` tiene una fila que tu `develop` no tiene → nada que publicar» de «Sin fila, el claim comprueba…» pasa por el camino que ahora marca → `MODIFIED` de ese requisito: si es la única `⏳` del id en Next o Now del 3.0, la marca y la línea `id:` va sin «nada que publicar».
3. **Aceptado** — Importante: «Sin remoto» marcaba con commits propios, contra la decisión 6 → una sola regla, con remoto o sin él: con trabajo propio no se marca; AND de «Sin remoto» y decisión 8 alineados.
4. **Aceptado** — Importante: «cambios sin commitear» no decía si cuentan los ficheros sin seguimiento → decisión 6 y `ADDED`: trabajo propio son commits por delante o cambios en ficheros con seguimiento; los sin seguimiento no cuentan (no chocan con `ROADMAP.md`) y el `fastForward` usa el mismo criterio.
5. **Aceptado** — Importante: falta la salida inversa y qué hace el claim con una `⏳` ya en Now → decisión 5: aparcar o abandonar sigue siendo `⏸️` de `sdd-roadmap`, y `check` admite `🔄` sin rama; decisión 4 y `ADDED`: la `⏳` del id en Now (sin migrar) también se marca.
6. **Aceptado** — Importante: reescribir la tabla de Now con `orderedRows` metería la migración en el commit → decisión 4: solo se mueve la fila propia, detrás de la última `🔄` de su persona o de la última `✅`/`🧪`/`🔄`; THEN con otra `⏳` en Now que no se mueve.
7. **Aceptado** — Importante: «Límites» de `feature-ids` y las reglas de `planning` sin declarar → «Límites» de `feature-ids` en el delta (en `tracker`, número de cualquier longitud y sin marcar el `0000`); decisión 18 dice por qué las de `planning` no cambian.
8. **Aceptado** — Importante: el `0000` de `tracker` arrancado queda `⏳` en Next contra el Intent → es una excepción declarada en la decisión 11 y en el Intent.
9. **Aceptado** — Menor: «única excepción» es falso (la 0014 de `salas-3-family`) → decisión 11 enumera las excepciones y cita las dos filas.
10. **Aceptado** — Menor: «No entra» excluía `sdd-archive` y el Scope lo cambia → «salvo `references/records.md` §Roadmap».

Sin tercera ronda (ningún Crítico rechazado). Pasada de coherencia repetida: `sdd spec retired` → «nombrados todos los aciertos (literales: 17, filas: 14)»; `sdd spec words` → 4 filas, todas cumplen; `sdd capability merge` sobre una copia → exit 0, 21 cambios.
