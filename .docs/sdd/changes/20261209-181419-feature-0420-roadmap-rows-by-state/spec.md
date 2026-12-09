---
id: 20261209-181419-feature-0420-roadmap-rows-by-state
feature: 0420
title: Cada fila del roadmap vive en la sección de su estado y en orden fijo
mode: full
status: approved
created: 2026-12-09
author: Àngel Delgado
approvers:
  - name: Àngel Delgado
    approved_at: 2026-12-09
---

# Spec — Cada fila del roadmap vive en la sección de su estado y en orden fijo

🦆 Hoy una tarea arrancada, acabada o pausada puede quedarse en la sección equivocada del roadmap, y nadie avisa: una tarea acabada que se quedó en «Next» no sale en la siguiente entrega, y las tareas de dos personas se mezclan. Con el cambio, cada tarea vive donde le toca por su estado —lo arrancado, en marcha o acabado arriba del todo, lo pausado al final— y las de cada persona van seguidas. Un comando recoloca y ordena todo de golpe, y el validador se queja si algo está fuera de su sitio. Ejemplo: una fila acabada (`✅`) que estaba en «Next» y una `🔄 Ana` que estaba por debajo de una pendiente (`⏳`) en «Now»; al correr el comando, la `✅` pasa a la cabeza de «Now» y la `🔄 Ana` queda junto a las demás `🔄 Ana`; antes de correrlo el validador daba error, después da «válido».

Validación: agente — es herramienta de la CLI, texto de skills y una plantilla; nada que una persona observe que el agente no mida (tests de `cli/test/roadmap/` y `cli/test/kit/`, `sdd roadmap check`, A/B de las skills). En este repo `validation.mode: field`: se cierra con la verificación del agente registrada como «Validación en campo».

## Capacidades

- Modificadas: `roadmap` — una fila solo es válida en la sección de su estado; `Now` lleva un orden fijo por estado y por persona; `Later` ordena ⏳ antes de ⏸️; un verbo nuevo `sdd roadmap sort` recoloca y ordena, y `roadmap publish` lo corre sobre `ROADMAP.md` antes de commitear.

## ✋ Decisiones que he tomado yo — valida estas

Review de spec propuesta: dos revisores — señales: `MODIFIED` (un requisito de `roadmap` y cinco de sus «Reglas de la capacidad»: «Dónde viven los datos», «Idioma de los nombres», «Límites», «Avisos» y «Regla ante conflicto»), contrato de formato/CLI (el verbo `sdd roadmap sort` y la forma de `ROADMAP.md` que leen las skills y el CI) · tamaño: ~90 líneas de código en 4 ficheros más texto de 3 skills.
- Dominio (sonnet): si los nuevos checks y `sort` casan con la capacidad `roadmap` y con «qué sigue» de `sdd-roadmap`, y si el formato de «persona» queda declarado (señal: MODIFIED + dato nuevo)
- Técnica (sonnet): si el orden estable, la recolocación entre secciones y el cableado en `publish` quedan sin ambigüedad para un test (señal: contrato de formato/CLI)
- Mínimo razonable: un solo revisor con los siete puntos — dejaría sin doble lectura la interacción entre el orden estable y la recolocación entre secciones

Política de modelos (delegate): revisores de la spec dos, sonnet · revisión final: Spec opus+high, Código sonnet+high, Arquitectura según el plan · sin otros despachos en paralelo · en paralelo hasta `control.maxParallelAgents` (3). Al aprobar la spec, esta línea confirma paralelizar lo que nombra.

Review: ronda 1, 20 hallazgos (dos revisores), 19 aceptados (uno en parte); ronda 2 (tras 6 Críticos aceptados), 10 hallazgos, 9 aceptados y 1 en parte. Ningún Crítico rechazado; dos subpuntos menores rechazados (mantener `document-manager` en Intent). Detalle en review.md.

Pasada de coherencia (2026-12-09): `sdd spec retired` → «nombrados todos los aciertos»; `sdd capability merge` sobre una copia de `.docs/sdd` → exit 0 (la copia se borra, `capabilities/` del repo no cambia).

1. **Persona** de una fila: en una celda de estado `⏳`, `🔄` o `✅` seguida de texto, la persona es ese texto con los espacios de los extremos recortados (`🔄 Ana` → «Ana»; `✅` a secas → sin persona); la comparación es exacta, sensible a mayúsculas, sin normalizar acentos ni separadores (los nombres los escribe el equipo de una sola forma, como document-manager con `🔄 <nombre>`). `🔄 Ana y Bea` es una sola persona, la cadena «Ana y Bea» — porque partir nombres es inventar una regla que nadie pidió.
2. Las filas `🧪 validación diferida a <disparador>` y `⏸️ aparcada: <motivo>` **no llevan persona**: el texto tras su prefijo es el disparador o el motivo; ordenan por posición de origen dentro de su grupo.
3. La **agrupación por persona solo ordena `Now`**: dentro de cada estado de `Now`, los grupos de persona salen en orden de primera aparición de cada persona (al recorrer las filas candidatas del estado en el orden de concatenación del punto 5), y las filas sin persona van al final del estado; dentro de cada grupo el orden relativo no cambia (es la prioridad). `Next` (solo ⏳) y `Later` **no agrupan por persona**: son estables por estado (Next mantiene la prioridad; Later, ⏳ y luego ⏸️, cada bloque en su orden), aunque una fila lleve persona. `check` válido equivale a `sort` sin cambios: lo que `sort` deja, `check` lo da por válido.
4. Orden de `Now`: ✅, 🧪, 🔄, ⏳; `Next` solo admite ⏳, así que su orden sigue siendo la prioridad de las filas; `Later` lleva las ⏳ y luego las ⏸️, cada bloque en el orden en que estaban.
5. **Desempate de las filas recolocadas**: dentro de un estado, primero las filas nativas de la sección (en su orden), después las que `sort` trae de otra sección, en el orden de concatenación Now→Next→Later; la primera aparición de una persona se calcula sobre esa concatenación — así el resultado es determinista aunque `Now` ya tuviera filas de ese estado.
6. `sort` **no reordena según «Tras»**: el orden lo manda el estado y la persona, y agrupar puede dejar una fila por delante de una de la que depende; el aviso vigente de dos filas abiertas que tocan lo mismo sin «tras» entre ellas sigue cazándolo, y «Tras» es orden aconsejado, no un fallo.
7. `sort` recibe `ROADMAP.md` como positional y `--project-root <raíz>` (como `roadmap publish`), **reescribe el fichero en sitio**, solo las tablas de `Now`, `Next` y `Later`, y es **idempotente**. Sale con 0 al reescribir; si el positional no se llama `ROADMAP.md` por su basename, o es el roadmap 2.x, sale con ≠ 0 y lo dice. `sort` **aborta y no reescribe** (sale con ≠ 0, remitiendo a `sdd roadmap check`) ante cualquier roadmap que `check` no daría por bien formado: una fila de sección abierta con un estado que no empieza por ninguno de los cinco prefijos (`sdd roadmap sort: estado no reconocido en la línea <n>: corre sdd roadmap check`), una sección `## Now`/`## Next`/`## Later` ausente, una cabecera de tabla que no es la literal, o una fila con un número de celdas distinto del de la cabecera. No crea secciones ni corrige la forma: solo recoloca y ordena filas de un roadmap ya bien formado.
8. `roadmap publish` corre `sort` sobre el `ROADMAP.md` que publica (reconocido por su basename; si no está entre los ficheros, no ordena nada), reescribiéndolo en sitio antes del commit, dentro del cerrojo de merge que `publish.ts` ya toma (`withMergeLock`); así el commit publicado y el árbol de trabajo quedan iguales. Si `sort` aborta (roadmap inválido), `publish` falla con el mensaje de `sort` y no commitea.
9. Mensajes de error de `roadmap check` con la forma vigente `ROADMAP.md: línea <n>: <regla>`. El check de orden de `Now` corre `sort` internamente y compara: si la salida difiere, da el fallo **una vez**, en la línea de la **primera fila de `Now` cuya posición cambia** respecto a la salida de `sort`. Textos exactos en el Delta.
10. El check de orden **ignora las filas fuera de la sección de su estado** (esas ya dan el fallo de sección): no cuenta dos veces la misma fila.
11. **Caminos que escriben estado**: solo dos lo hacen sobre el roadmap, y los dos quedan cubiertos: `sdd-archive` (commit de cierre, que corre `sort` tras marcar la celda) y `sdd-roadmap` (`roadmap publish`, que ya ordena). El arranque de una feature **no** cambia el estado de la fila: la rama `feature/<id>-*` abierta es el marcador de «en curso» (`sdd-roadmap`), y una fila `⏳` con rama abierta es válida.
12. **«Qué sigue»**: la tarea recomendada de `sdd-roadmap` sigue siendo la primera `⏳` **en el orden de `Now` tras `sort`** (dependencias cerradas); como las `⏳` con persona van delante de las `⏳` sin persona, «la primera `⏳`» puede cambiar respecto al orden sin ordenar, pero sigue siendo determinista. Se añade `wn3` a «Reglas medidas» y a «Dónde se prueba», con una `⏳` sin persona y una `⏳ Ana` en el fixture.
13. **`🧪` en `Later`**: mantiene el fallo vigente «estado … no admitido en «Later»» (el código ya lo da: `LATER_STATE_PREFIXES = ['⏳', '⏸️ aparcada:']`), no el de «va en Now»; el mensaje «va en Now» se limita a las filas de `Next`.
14. Código: `cli/src/roadmap/sort.ts` (función pura sobre líneas), verbo en `verbs.ts`, checks nuevos en `now-next-later.ts`, llamada en `publish.ts`; tests en `cli/test/roadmap/`.

### Decisiones tomadas con el dev-lead

- Estados por sección: 🔄, 🧪 y ✅ en Now; ⏸️ en Later; en Next solo ⏳ — «Una tarea que esta arrancada, diferida o acabada tiene que estar en Now», «Una tarea pausada tiene que ir a later», «En Next solo puede haber tareas en ⏳».
- Orden y agrupación — «ordenar por ✅/🧪/🔄/⏳ y si estan asignadas a alguien las de cada persona una detras de otra».
- ⏸️ al final de Later, sin sección nueva, ⏳ antes de ⏸️ — respondió «1» a la pregunta del gate (opción «Al final de Later, sin sección nueva»).

## Intent

Hoy ninguna skill mueve una fila a `Now`: `sdd-archive` solo cambia la celda «Estado» (`records.md` da por hecho que la fila ya está en Now) y el paso 1 de `sdd-end-release` solo recoge las ✅ y 🧪 de `Now`, así que una ✅ cerrada en `Next` no sale en la release. `sdd roadmap check` tampoco mira si un estado casa con su sección ni si `Now` está ordenada. Resultado medido: 14 ✅ en `Next` en este repo (recolocadas a mano el 2026-12-09) y, en un proyecto de campo del equipo (document-manager), 7 🔄, una 🧪 y cuatro ⏸️ fuera de su sitio, con cuatro reordenaciones a mano. Éxito: `roadmap check` da error con una fila fuera de la sección de su estado o con `Now` fuera de orden, y `sdd roadmap sort` lo deja válido de una pasada; ninguna ✅ se pierde en la entrega por estar en la sección equivocada. Fracaso aunque funcione: que recolocar cambie la prioridad relativa de filas que ya estaban en su grupo.

## Scope

- Entra: los checks de sección-estado y de orden de `Now` y `Later` en `roadmap check`; el verbo `sdd roadmap sort`; que `roadmap publish` ordene `ROADMAP.md` antes de commitear; la actualización de `now-next-later-template.md`, de `records.md` (sdd-archive) y de la entrada «Reorder or change» de `sdd-roadmap`; la capacidad `roadmap`; una **migración** `skills/sdd-upgrade/references/migrations/vX.Y.Z.md` que corre `sdd roadmap sort` sobre `ROADMAP.md` (Art. V: el check invalida un `ROADMAP.md` que hoy pasa); su número de versión es el del corte de la release (lo fija `sdd-end-release`), y si `sort` aborta (estado no reconocido u otra forma mala), la migración para y remite a `sdd roadmap check` para que la persona lo corrija a mano. El ejemplo de `now-next-later-template.md` y las fixtures de `cli/test/roadmap/`, que han de cumplir el orden nuevo.
- Entra: la fila `a9` (N1, N2) de la batería `tests/batteries/sdd-archive/battery.md`, cuyo escenario comprueba que tras el cierre la fila queda en Now; su texto se mantiene, pero el escenario se revisa para que `sort` sea quien la coloque.
- No entra: una sección «Pausadas» propia (descartada: rompería la forma cerrada de tres secciones); el roadmap 2.x (`.docs/sdd/roadmap.md`), que no tiene Now/Next/Later; un orden por persona en `Next` (solo lleva ⏳) ni ordenar entre estados en `Later` más allá de ⏳ antes de ⏸️.
- No entra: cambiar `sdd-end-release` (sigue recogiendo de `Now`; con las ✅/🧪 ya en `Now` por el orden, deja de perderlas); cambiar el arranque (`sdd-propose`, `sdd-implement`, `sdd-worktrees`): no escribe estado en el roadmap.

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| «**La prioridad es el orden de las filas**: la de arriba va antes, en cada tabla y de Now a Later. No hay columna de prioridad.» | `skills/sdd-templates/templates/now-next-later-template.md:5` | decisión 3 y 4: se sustituye por el orden por estado y persona, manteniendo que la prioridad es el orden dentro de cada grupo |
| «Later solo admite `⏳` y `⏸️`.» (bloque de ayuda de Estado) | `skills/sdd-templates/templates/now-next-later-template.md:9` | delta (MODIFIED «Reglas de la capacidad» · Límites): se amplía a qué estado va en qué sección y al orden |
| «A dependency goes in the «Tras» column, with no owner column. The order of the rows is the priority.» | `skills/sdd-roadmap/SKILL.md:79` (entrada «Reorder or change») | se sustituye por el orden por estado y persona y la mención a `sdd roadmap sort` |
| «the row stays in Now … only changes its «Estado» cell» (se **conserva** el literal de la regla medida; se le **añade** la orden de correr sort tras marcar la celda) | `skills/sdd-archive/references/records.md` (§Roadmap, paso 4 del cierre) | decisión 11: el texto de la regla a1/A6 se mantiene; se añade una frase con el verbo de orden, que es quien recoloca |
| THEN «la fila 0081 se queda en Now con `✅` … y no se mueve de sección» | `.docs/sdd/capabilities/roadmap.md` (requisito «Con `ROADMAP.md`, lo hecho queda en Now…») | delta (MODIFIED): la fila queda en Now en el sitio que le da `sort`; lo saldado sigue saliendo de «Lista» |

- Filas que implementa: 0420 → ninguna fila de deuda que saldar (brief «**Salda:** —»).

## Reglas medidas que se mueven

> El texto de las reglas medidas de `records.md` (a1/A6, a9, a2/P1, sp1) se **conserva** literal; la feature solo añade a esa sección la orden de correr `sort`. a1/A6 mide que el cierre toca **solo la celda «Estado»** (no que la fila no se mueva): la posición la fija `sort`, que corre aparte, así que el literal sigue siendo cierto. Igual con a2/P1 («se marca ✅ y se queda» en Now: sigue en Now, reordenada) y sp1 (la fila del spike nace en Now; `sort` la coloca). Si al implementar la frase añadida rozara el literal de alguna, se trataría como cambio de texto de regla con su RED. La frase «The order of the rows is the priority.» de `sdd-roadmap` no tiene fila en «Procedencia de las reglas» (no es regla medida); su sustitución está en «Lo que se retira o cambia de forma».

Ninguna regla medida **se mueve** en esta feature: las cuatro de `records.md` (a1/A6, a9, a2/P1, sp1) y `wn3` de `sdd-roadmap` se conservan literales en su mismo fichero; la feature solo añade texto nuevo (la orden de correr `sort` en `records.md`, el orden por estado y persona en `sdd-roadmap`), sin sacar ninguna regla de su sitio. Por eso esta tabla va vacía (el checker `measured-rules` solo vigila reglas que cambian de fichero). Que sigan midiéndose intactas lo comprueba Task 4 por sus baterías (a9 en `sdd-archive`, wn3 en `sdd-roadmap`); si al implementar la frase añadida rozara el literal de alguna, se trataría como cambio de texto de regla con su RED y entraría aquí con su evidencia.

## Approach

- Función pura `sortRoadmap(lines)` en `cli/src/roadmap/sort.ts`: parsea las tres tablas con `parse.ts`/`tables.ts`, reclasifica cada fila abierta a su sección por el prefijo de estado, ordena cada sección por (rango de estado, grupo de persona, posición de origen) con un sort estable, y reescribe solo las filas de esas tablas dejando el resto del fichero byte a byte igual. ~40 líneas, probada sola.
- Alternativa descartada: incrustar el orden en `publish.ts` sin verbo propio — no da un `sdd roadmap sort` que `sdd-archive` pueda correr suelto antes del commit de cierre.
- Alternativa descartada: que `roadmap check` recoloque además de avisar — mezcla validar con escribir; el check solo avisa, `sort` escribe.
- Elegido: función pura + verbo, con `publish` llamándola. Los checks nuevos van en `now-next-later.ts`, que ya calcula sección y estado de cada fila.

Orden canónico de estados: `Now` = `['✅', '🧪', '🔄', '⏳']`; `Later` = `['⏳', '⏸️']`. `sort` reutiliza `STATE_PREFIXES` y el parseo de bloques de `tables.ts`/`parse.ts`. La agrupación por persona (orden de primera aparición, sin persona al final) solo se aplica dentro de cada estado de `Now`; `Next` y `Later` ordenan solo por estado, estables. La persona se extrae solo de ⏳/🔄/✅ (decisión 1). El resto del fichero (cabecera `# Roadmap`, línea `Perfil de control:`, cabeceras de tabla, finales de línea CRLF, línea final en blanco) no cambia; una tabla que se vacía (p. ej. `Next` sin filas) queda con su cabecera y su separador, sin filas.

## Dónde se prueba

- Checks nuevos de `roadmap check` (sección-estado, orden de Now, orden de Later, el orden ignora las filas fuera de su sección): por los tests de `cli/test/roadmap/`, como los fixtures de línea exacta que ya fijan los mensajes de `ROADMAP.md`; fixtures con una `🔄` sin persona sobre `🔄 Ana`, con dos personas intercaladas, con una `⏳` con persona, y con una fila que infringe sección y orden a la vez.
- `sdd roadmap sort` (recoloca, agrupa por persona, estable, idempotente, aborta con estado desconocido, rechaza el 2.x, preserva CRLF y tabla vaciada): test de la función pura en `cli/test/roadmap/`, con el escenario del criterio de aceptación y un `Now` que ya tiene una `✅` antes de recolocar.
- `roadmap publish` ordena antes de commitear, y falla si `sort` aborta: como los tests de `publish` de `cli/test/roadmap/`, comprobando que el commit sale ordenado y que el árbol de trabajo queda igual.
- `sdd-archive` corre `sort` tras marcar la celda (a9): la batería `sdd-archive`, escenario `a9` (N1, N2), con su texto de regla conservado.
- «Qué sigue» de `sdd-roadmap` con el orden nuevo: la batería `sdd-roadmap`, escenario `wn3` (la recomendada sigue siendo la primera ⏳).
- El texto movido en `sdd-roadmap` y la plantilla: la plantilla, por `now-next-later` de `roadmap check`; «Reorder or change», por lectura (no es regla medida).
- La migración: un test del kit (`cli/test/kit/`) o la batería `sdd-upgrade` comprueba que, sobre un `ROADMAP.md` con una fila fuera de su sección, la migración lo deja válido; y que si `sort` aborta, la migración para sin tocar el fichero.

## Términos y ADR

- Términos resueltos: «persona» de una fila — el texto tras el prefijo de estado de emoji simple (⏳/🔄/✅); «grupo» — las filas de un mismo estado y persona, contiguas.
- ADR candidatas: ninguna.

## Delta de comportamiento

### Capacidad: `roadmap`

#### ADDED — Cada fila vive en la sección de su estado

- GIVEN un `ROADMAP.md` con una fila `| 0101 | — | **…** | ✅ | — | S |` y una fila `| 0103 | — | **…** | 🔄 Ana | — | S |` en `## Next`, y una fila `| 0102 | — | **…** | ⏸️ aparcada: a la espera | — | — |` en `## Now`
- WHEN se ejecuta `sdd roadmap check --path .docs/sdd`
- THEN escribe `ROADMAP.md: línea <n>: la 0101 está ✅: va en Now`, `ROADMAP.md: línea <n>: la 0103 está 🔄: va en Now` y `ROADMAP.md: línea <n>: la 0102 está ⏸️ aparcada: va en Later`, y sale con 1
- AND una fila `🧪 validación diferida a …` en Next o Later da el fallo «va en Now» (si está en Next) o el fallo vigente «estado … no admitido en «Later»» (si está en Later); una `⏳` en cualquiera de las tres secciones no da este fallo
- AND una `🔄`, `🧪` o `✅` en Later sigue dando **solo** el fallo vigente «estado «<estado>» no admitido en «Later»: ⏳, ⏸️ aparcada: …», no el de «va en Now»: el mensaje de «va en Now» se limita a Next

#### ADDED — Now se ordena por estado y por persona, y Later ordena ⏳ antes de ⏸️

- GIVEN un `ROADMAP.md` cuyo `## Now` lleva, en este orden, `| 0201 | … | ⏳ |`, `| 0202 | … | 🔄 Ana |`, `| 0203 | … | ✅ |` y `| 0204 | … | 🔄 Ana |`
- WHEN se ejecuta `sdd roadmap check`
- THEN escribe, una sola vez, en la línea de la primera fila de `Now` cuya posición difiere de la salida de `sort` (aquí la 0201, que debería ir la última), `ROADMAP.md: línea <n>: Now no está ordenada: el orden es ✅, 🧪, 🔄, ⏳ y, dentro de cada estado, las filas de cada persona juntas`, y sale con 1
- AND un `Now` con una `🔄` sin persona por encima de una `🔄 Ana`, o con `🔄 Ana`, `🔄 Bea`, `🔄 Ana` (dos personas intercaladas), da ese mismo fallo; `🔄 Ana`, `🔄 Ana`, `🔄 Bea` no lo da
- AND un `## Later` con una fila `⏸️ aparcada: …` por encima de una `⏳` da `ROADMAP.md: línea <n>: Later no está ordenada: ⏳ antes de ⏸️` y sale con 1
- AND `Next` no da fallo de orden aunque lleve `⏳ Ana` antes de una `⏳` sin persona, ni `Later` por el orden entre dos `⏳` o entre dos `⏸️`: solo se agrupa por persona en `Now`
- AND el check de orden no cuenta las filas que ya dan el fallo de sección: una `✅` en Next no genera además un fallo de orden de Now
- AND un `Now` ya en orden ✅, 🧪, 🔄, ⏳ con las filas de cada persona contiguas, y un `Later` con las ⏳ antes de las ⏸️, no dan fallo; lo que `sort` deja es siempre válido para `check`

#### ADDED — `sdd roadmap sort` recoloca y ordena

- GIVEN un `ROADMAP.md` con una fila `✅` en `## Next`, una fila `🔄 Ana` por debajo de una fila `⏳` en `## Now`, y otras filas `🔄 Ana` y una `✅` nativa en `Now`
- WHEN se ejecuta `sdd roadmap sort ROADMAP.md --project-root <raíz>`
- THEN la fila `✅` que venía de `Next` queda en `Now` detrás de la `✅` nativa (desempate: nativas primero, luego las recolocadas en orden Now→Next→Later), la fila `🔄 Ana` queda junto a las demás `🔄 Ana` y por encima de la `⏳`, y el orden relativo de las filas de un mismo estado y persona no cambia
- AND `sdd roadmap check` da error antes de `sort` y escribe `Roadmap válido` después
- AND una segunda ejecución de `sdd roadmap sort` sobre el resultado no cambia el fichero (idempotente), y el resto del fichero (cabecera, `Perfil de control:`, cabeceras de tabla, CRLF, línea final) no cambia
- AND con una fila de una sección abierta cuyo estado no empieza por ninguno de los cinco prefijos, `sort` escribe `sdd roadmap sort: estado no reconocido en la línea <n>: corre sdd roadmap check` y sale con ≠ 0 sin reescribir; lo mismo (abortar sin reescribir, remitiendo a `check`) si falta `## Now`, `## Next` o `## Later`, si una cabecera de tabla no es la literal, o si una fila tiene un número de celdas distinto del de la cabecera; con un positional que no es `ROADMAP.md` por su basename, o con el roadmap 2.x, sale con ≠ 0 y lo dice

#### ADDED — `roadmap publish` ordena `ROADMAP.md` antes de commitear

- GIVEN una publicación `sdd roadmap publish ROADMAP.md … --project-root <raíz>` cuyo `ROADMAP.md` tiene una fila `✅` en `Next`
- WHEN se ejecuta la publicación
- THEN antes del commit `sort` reescribe `ROADMAP.md` en el árbol de trabajo (la `✅` pasa a `Now`), el commit publicado contiene ese contenido ordenado, el árbol de trabajo queda igual que el commit, y `sdd roadmap check` sobre él da `Roadmap válido`
- AND un `roadmap publish` cuyos ficheros no incluyen `ROADMAP.md` (por basename) no ordena nada
- AND si el `ROADMAP.md` tiene un estado no reconocido y `sort` aborta, `roadmap publish` falla con el mensaje de `sort` y no commitea

#### MODIFIED — Con `ROADMAP.md`, lo hecho queda en Now y la deuda saldada sale de «Lista»

- GIVEN un proyecto con `ROADMAP.md` en la raíz, la fila 0081 en Now con `🔄`, y en «Lista» de `.docs/sdd/steering/debt.md` la fila «El recordatorio sale dos veces» con «Destino» `0081` y la fila «Los recordatorios no respetan la zona horaria» con «Destino» `0081`, que la 0081 salda solo en parte
- WHEN `sdd-archive` cierra la 0081 validada
- THEN la fila 0081 queda en Now con `✅` (o `🧪 validación diferida a <disparador>`), en el sitio que le da `sdd roadmap sort` dentro del orden de Now
- AND «El recordatorio sale dos veces» sale de «Lista»
- AND «Los recordatorios no respetan la zona horaria» se queda en «Lista» con «Ítem» reescrito a lo que falta
- AND `sdd roadmap check` pasa tras el cierre

#### Reglas de la capacidad — roadmap

- **Dónde viven los datos**: el roadmap 3.0.0, en `ROADMAP.md` de la raíz, con la forma de `now-next-later-template.md`; la deuda, en `.docs/sdd/steering/debt.md`, con la de `debt-template.md`, cuya ayuda define las causas y los tipos de arreglo que `sdd roadmap check` admite; el roadmap 2.x, en `.docs/sdd/roadmap.md`, con la de `roadmap-template.md`, cuyo bloque de ayuda de «Deuda técnica» guarda el formato de cierre que citan los cierres y el de «Release N», la cabecera de su tabla. La **persona** de una fila de `ROADMAP.md`, cuando la hay, vive en la celda «Estado», tras el prefijo de emoji simple (⏳/🔄/✅). Qué va en cada sección, en los bloques de ayuda de cada plantilla; lo comprueba `sdd roadmap check`.
- **Idioma de los nombres**: las secciones de `ROADMAP.md`, `Now`, `Next` y `Later`, en inglés, como las nombra la propuesta 0131; sus columnas, las secciones de `debt.md`, los estados `saldada` y `parcial`, la etiqueta `validaciones pendientes:` y los mensajes del validador, en castellano, como el resto del roadmap. La persona de una fila es un nombre propio, escrito tal cual una sola vez; `sort` y `check` lo comparan literal, sin normalizar.
- **Límites**: cada roadmap solo lleva las secciones de su plantilla y solo tablas, salvo «Releases cerradas» en la 2.x; `debt.md`, sus tres secciones y solo tablas. Una fila saldada y una fila de «Patches» del roadmap 2.x duran hasta el corte de la release siguiente. Una fila de «En espera» caduca con dos releases (versiones `X.Y.0` del changelog) posteriores a su fecha, y lo descartado o caducado sale de `debt.md`. En `ROADMAP.md` (3.0.0), `Now` lleva las filas `✅`, `🧪`, `🔄` y `⏳`; `Next`, solo `⏳`; `Later`, solo `⏳` y `⏸️`. `Now` se ordena ✅, 🧪, 🔄, ⏳ y, dentro de cada estado, las filas de cada persona (el texto tras el prefijo de ⏳/🔄/✅) contiguas, en orden de primera aparición, las sin persona al final; `Later`, las `⏳` antes de las `⏸️`. Dentro de cada grupo de estado y persona, la prioridad sigue siendo el orden de las filas. La única línea de texto de `ROADMAP.md` es `Perfil de control: <perfil>`, bajo `## Now`.
- **Avisos**: una línea por fallo del validador, con la regla incumplida. En `ROADMAP.md`, son fallos nuevos: una fila `🔄`, `🧪` o `✅` en Next (da «va en Now»), una `⏸️` en Now o Next (da «va en Later»), `Now` en un orden distinto del canónico y `Later` con una `⏸️` por encima de una `⏳`. Son avisos, sin fallo: el prefijo de cierre fuera de forma (2.x), la fila de «En espera» que caduca, el roadmap que no se lee cuando están los dos, el id repetido en la columna de id de dos filas, la fila 2.x que apunta a una tarea ya ✅ y dos filas abiertas (`⏳` o `🔄`) que tocan la misma ruta, o una dentro de la carpeta de la otra, sin que una llegue a la otra por una cadena de «tras» (o «antes de», en la 2.x). Los cierres de feature y de patch y `sdd-roadmap` resumen en su mensaje final los fallos que no escribieron; `sdd-end-release` no cierra con ninguno.
- **Regla ante conflicto**: el fichero decide las reglas: `ROADMAP.md`, las de la 3.0.0; `.docs/sdd/roadmap.md`, las de la 2.x. `sdd roadmap sort` solo actúa sobre `ROADMAP.md` (por basename); ante un estado que no reconoce, aborta y remite a `sdd roadmap check` en vez de recolocar a ciegas. Con los dos a la vez, `roadmap check` lee `ROADMAP.md` y avisa del otro; `id next` lee los dos (`feature-ids`). Una fila lleva un solo prefijo de cierre; un cierre posterior lo sustituye. Una feature que está en una release cerrada no tiene fila en una sección abierta: manda la release cerrada.

## Topes de palabras

> El tope no sube en ninguna (`saldo ≤ 0`, regla 6 de `CLAUDE.md`): lo que la feature añade se compensa dentro de la misma skill. Medido frente a `develop` con `sdd spec words`: `sdd-roadmap` queda en saldo 0 (la frase de orden nueva sustituye a «The order of the rows is the priority» y se retira el aviso de «release section/version in Now», que ya gobiernan §Prepare a release y la plantilla); `sdd-archive` baja 6 (la orden de correr `sort` en `records.md` se paga apretando el bullet §Roadmap); `sdd-templates` queda en saldo 0 (el orden nuevo sustituye «La prioridad es el orden de las filas» y la colocación por estado reemplaza «Later solo admite ⏳ y ⏸️»; la enumeración del orden la da el checker, no el doc). `sdd task done` mide cada fichero que la task cambia y no registra la task si el saldo no cumple; si alguna no llegara a `saldo ≤ 0`, para en el gate.

| Fichero | Medido / tope | Margen | Tope propuesto |
| --- | --- | --- | --- |
| `skills/sdd-roadmap` (total) | 3156 / 3630 | 474 | sin cambio, `saldo ≤ 0` |
| `skills/sdd-archive` (total, por `records.md`) | 8001 / 8251 | 250 | sin cambio, `saldo ≤ 0` |
| `skills/sdd-templates` (total, por `now-next-later-template.md`) | 17932 / 18010 | 78 | sin cambio, `saldo ≤ 0` |

## Enmiendas

> —

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| Àngel Delgado | 2026-12-09 | aprobada (opción «Apruebo») |
