---
id: 20261209-182002-feature-0415-measured-rules-listing
feature: 0000 · 0415
title: El repaso de coherencia lista las reglas medidas que la spec toca
mode: full
status: approved
created: 2026-12-09
author: Àngel Delgado
approvers:
  - name: Àngel Delgado
    approved_at: 2026-12-10
---

# Spec — El repaso de coherencia lista las reglas medidas que la spec toca

🦆 Hoy, al preparar una spec que mueve o reescribe texto de una skill, buscas a mano en las baterías qué reglas medidas actúan ahí; si olvidas una, salta en la review como Crítico, o peor, en campo, con rondas de REFACTOR caras (24,4 $ en la 0404). Con esto, el repaso de coherencia corre un verbo que lista las filas de «Procedencia de las reglas» candidatas —las de la batería de cada skill que la spec toca, más las de otras baterías cuyo texto nombra un fichero o una sección que la spec toca, como la de la `Política de modelos:` que vive en la batería de `sdd-verify` y nombra `sdd-validate`— y tú dejas en «Reglas medidas que se mueven» una fila por cada regla que de verdad se mueve.

Validación: agente — es un verbo de CLI y una línea de guía de skill, medibles con tests de Vitest, con la propia pasada del verbo y con `measured-rules.test.ts`; este repo valida en campo (`validation.mode: field`).

## Capacidades

- Modificadas: `cli` — el nuevo verbo `sdd spec measured` (su salida, sus códigos de salida y el listado de verbos del help) y las entradas de catálogo que lo nombran
- Modificadas: `feature-flow` — el repaso de coherencia corre `sdd spec measured` y deja una fila por regla medida que se mueve (enmienda de la revisión final)

## ✋ Decisiones que he tomado yo — valida estas

Review de spec propuesta: dos revisores — señales: MODIFIED (requisito «La CLI se ejecuta con Node y sin dependencias» de `cli`), contrato público (la salida de `sdd spec measured` la consume el repaso de coherencia) · tamaño: ~140 líneas en 5 ficheros
- Dominio (sonnet): si la regla de emparejamiento (decisión 2) captura el caso 0404 (señal: contrato público) — DISPACHADO, Ronda 1, 1 Crítico aceptado
- Técnica (sonnet): si `measured.ts` reutiliza los helpers de `retired.ts` y los códigos de salida casan con `spec retired` (señal: MODIFIED); lee `architecture.md` — DISPACHADO, Ronda 1
- Mínimo razonable: un revisor con los siete puntos — deja sin cubrir el cruce dominio/arquitectura, donde se escondieron los bugs de 0388 y 0404

Review: Ronda 1 20 hallazgos, 20 aceptados; Ronda 2 (obligatoria, decisión central reescrita) 10 hallazgos, 10 aceptados → review.md. El Crítico de Ronda 2 (previsión corta) se acepta ampliando los sujetos de control; su subparte «añade una fila de «Reglas medidas» para la frase de plantilla» se descarta: ninguna fila de «Procedencia» tiene ese texto, `co9` cubre §1 y `mr2` va en la previsión. Sin Crítico rechazado. Enmienda 2026-12-10: 10 hallazgos, 9 aceptados → review.md.

1. **Verbo nuevo `sdd spec measured`, no plegado en `sdd spec retired`** (punto «Abierto» 2) — `retired` es pass/fail (sale con 1 mientras un literal retirado no esté nombrado); esto es un listado para triar, sin veredicto. Mezclarlos enturbiaría el verde/rojo de `retired`. Reutiliza los helpers de `cli/src/spec/retired.ts` (`sectionTable`, `splitCells`, `retiredRows`, `isNamed`). Alternativa descartada: plegarlo en `retired`.
2. **Qué toca la spec y cómo se empareja** (punto «Abierto» 1, reescrito tras el Crítico de dominio) — la señal sale de la tabla «Lo que se retira o cambia de forma» vía `retiredRows`: los `tokens` (ficheros de «Dónde aparece») y los `literals` (lo entrecomillado de «Qué», que incluye secciones). Del lado de la batería, de cada celda `Regla` y `Origen` se extraen los **tokens de fichero** con la misma lógica que `fileTokens` de `retired.ts`: solo lo entre comillas invertidas y las palabras con `/` o con extensión `.md`, nunca la prosa libre (`tickets de las features 0236 §3…`). El verbo barre cada `tests/batteries/*/battery.md` y lista una fila de «Procedencia de las reglas» cuando: su batería es la de una skill tocada; **o** su celda `Regla` nombra un nombre de skill tocada o un literal de «Qué»; **o** un token de fichero de su `Regla` u `Origen` casa un fichero tocado por `isNamed` (basename único, ruta o glob; mismo criterio que `sdd spec retired`). Un `SKILL.md` suelto no es basename único, así que casa por ruta. El nombre de skill se casa solo en `Regla`; un literal de menos de 4 caracteres no empareja; la comparación normaliza espacios (como `measured-rules.ts`). Las filas de «Procedencia» citan ficheros, no skills (p. ej. las de `sdd-propose` nombran `spec-template.md` y §1 de `sdd-spec-approval`), así que emparejar por fichero es lo que las captura. **Enmienda 2026-12-10**: la señal también sale de las líneas de `## Scope` que empiezan por `- Entra:` o `- Entra, si el RED lo exhibe:` (nunca `- No entra:`). De cada una, lo entre comillas invertidas con `/` o extensión es fichero tocado; lo entre comillas invertidas sin `/` ni extensión es skill tocada solo si existe `skills/<n>/` o `tests/batteries/<n>/` en la raíz; lo entre «» de 4 caracteres o más es literal. Sin `## Scope`, solo cuenta «Lo que se retira»; sin «Lo que se retira», el verbo sigue saliendo con 1. Motivo: una spec que añade texto a una sección medida no la pone en «Lo que se retira», porque no se retira ni cambia de forma; sobre esta misma spec, el verbo de la Task 1 no listaba `co9`.
3. **Límite del verbo** (hallazgo dominio 7) — solo ve una fila de «Procedencia» que nombra algo que la spec toca (skill, fichero o sección). Una fila cuyo texto no nombra nada tocado es invisible para el verbo; esas las sigue leyendo a mano el repaso. Tras la enmienda 2026-12-10, también depende de que la spec cite lo tocado entre «» o comillas invertidas en «Lo que se retira» o en una línea `- Entra:`: una sección nombrada sin comillas («el paso 1 de §1») no cuenta. En el fallo original de la 0404, la regla vivía en «The axes» de `sdd-verify` sin nombrar `sdd-validate`; el verbo la captura hoy porque la fila `mp1` ya nombra `sdd-validate`, no por el texto antiguo.
4. **Sobre-listar es seguro, sin sumidero de descartes** (hallazgo dominio 5) — el verbo lista candidatas; el repaso añade fila solo a las reglas que de verdad se mueven. Una candidata que no aplica no necesita registro, como `sdd spec retired` no registra cada acierto; `measured-rules.test.ts` solo falla si una regla sale de su origen sin su destino. Así el ruido de listar la batería entera de una skill tocada no obliga a nada.
5. **El verbo no usa git y acepta `--project-root`** (hallazgos técnica 3, 4) — lee ficheros del disco de la raíz (`--project-root`, por defecto el cwd); rechaza `--path` como el resto de verbos (aviso `--<opción> y --project-root no van juntas` ya catalogado). No hay fallo de git que propagar.
6. **Códigos de salida** (hallazgos técnica 2, dominio 8) — 0 cuando lista (también sin candidatas); 1 sin la sección «## Lo que se retira o cambia de forma» (reutiliza el aviso de `sdd spec retired`) o con artefacto inexistente; 2 sin `--artifact`. «Como `retired`» solo para 1 y 2.
7. **Corrección de un error mío** (hallazgo dominio 2) — `sdd-spec-approval` y `spec-template.md` SÍ se miden, en `tests/batteries/sdd-propose/battery.md` (no tienen carpeta propia bajo `tests/batteries/`). Por eso esta spec lleva su fila en «Reglas medidas que se mueven» (`co9`, el párrafo §1 que gana la pasada del verbo) y su previsión de control. El párrafo §1 solo gana una frase; `co9` no cambia de texto.
8. **Formato de salida** (hallazgo dominio 9) — una línea por fila listada, agrupada por batería y ordenada por batería y escenario: `` <batería> · <escenarios> · «<regla>» ``. Sin candidatas: `sin reglas medidas candidatas`.
9. **Saldo de palabras ≤ 0** (hallazgos técnica 5, 6; regla 6 de CLAUDE.md) — solo se sustituye la primera mitad de la frase de `spec-template.md:86` (la que pide buscar las filas a mano) por una más corta que remite al verbo; la segunda mitad («al renombrar, retirar o fusionar, una por paso, red flag y racionalización (Art. I), con Procedencia `sin medir`») se queda literal, porque el verbo no cubre ese caso (no hay fila de «Procedencia» previa). Ese recorte compensa la frase que gana §1 de `sdd-spec-approval`. Pendiente (va a ✋ si no cuadra): el recuento de ambas frases y el saldo conjunto se miden al escribir el texto, en `sdd task done` y `word-budget.test.ts`; si la sustituta no compensa, es un desvío.
- Delta en copia (verificado en el repaso): `sdd capability merge` sobre una copia de `.docs/sdd` → 1 `MODIFIED` y 2 `ADDED` en `cli.md`, sin rechazos.
- `sdd spec retired` sobre la spec (verificado en el repaso): `literales: 2, filas: 2`, sale con 0.
- Re-verificado tras la enmienda 2026-12-10 (Task 3): `capability merge` sobre una copia de `cli.md` de la base → 1 `MODIFIED` y 2 `ADDED`, sin rechazos; `sdd spec retired` → `literales: 2, filas: 2`, sale con 0.
- El catálogo «Reglas de la capacidad» de `cli.md` se edita directo y aditivo (no es un `MODIFIED` encubierto: describe el verbo nuevo, no cambia un requisito vigente); `capability merge` solo toca las entradas que el delta nombra, así que no lo pisa.
- Pendiente: el saldo de `sdd-spec-approval` y `sdd-templates` al escribir las frases; si crece, a ✋ como desvío.
- Política de modelos (solo en `delegate`): revisores de la spec Sonnet (Ronda 1 dos, Ronda 2 uno) · ejes de la revisión final: Spec opus+high, Código sonnet+high, Arquitectura según el plan · sujetos: 10 de control en Sonnet (`mr2`, `co9`, `co7`, `co8`, `t1`), por tandas dentro del tope · en paralelo hasta `control.maxParallelAgents` (3)

## Intent

El repaso de coherencia de `sdd-spec-approval` corre `sdd spec retired` para «Lo que se retira o cambia de forma», pero nada le lista las reglas medidas que la spec toca o deja de leer en su punto. La plantilla pide buscarlas a mano, y `measured-rules.test.ts` solo comprueba las filas escritas, no las que faltan. Resultado: filas que faltan. En la 0404, la regla de la 0185 se quedó en «The axes» de `sdd-verify` al mover el paso: `mp1` 0/1 y 0/2, dos rondas de REFACTOR, 24,4 $. En la 0388, la tabla se quedó corta dos veces y la review la marcó Crítico dos veces. Éxito: para una spec que mueve un paso cuya regla medida la nombra en otra skill, el verbo nombra esa regla y el repaso deja su fila. El criterio de éxito es una guarda de regresión sobre el estado de hoy (la fila `mp1` ya nombra `sdd-validate`), no una reproducción del fallo original de la 0404 (texto en «The axes» que no nombraba nada tocado): ese caso cae en el límite de la decisión 3. Anti-objetivo: que el verbo dé un veredicto; solo lista, el repaso decide.

## Scope

- Entra: un verbo `sdd spec measured --artifact <spec.md> [--project-root <raíz>]` en `cli/src/spec/` (un módulo `measured.ts` y su registro en `verbs.ts`), con su test, que lista las filas de «Procedencia de las reglas» candidatas de una spec.
- Entra: sustituir en `spec-template.md` («Reglas medidas que se mueven») la frase que pide buscar las filas a mano por una, más corta, que remite al verbo.
- Entra: añadir al repaso de coherencia de `sdd-spec-approval` (§1 «What is retired or changes form») la pasada del verbo, decidiendo cada fila listada.
- Entra: `cli.md`, el listado de verbos del help (delta `MODIFIED`) y las entradas de catálogo «Reglas de la capacidad» que nombran el verbo (`Dónde viven los datos`, `Límites`, `Avisos`) por edición directa del catálogo, aditiva.
- Entra: que `sdd spec measured` exista antes de que `sdd-spec-approval` lo nombre (lo exige `docs-claims.test.ts`).
- No entra: la previsión de controles tras la última edición de la guía (es la 0416).
- No entra: cambiar `measured-rules.test.ts` (sigue comprobando las filas escritas; el verbo cubre las que faltan).
- No entra: un sumidero de descartes en la plantilla (decisión 4).

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| frase «Una fila por fila de «Procedencia de las reglas» cuya regla está en el texto que cambia» | `skills/sdd-templates/templates/spec-template.md:86` | decisión 9 · se sustituye por la que remite a `sdd spec measured` |
| lista de verbos `spec retired\|words` del help | `.docs/sdd/capabilities/cli.md:13` | delta, `MODIFIED` (añade `measured`) |

- Filas que implementa: 0415 → la nombra `ROADMAP.md` (fila 0415) y `.docs/sdd/steering/debt.md` (fila «Lista»); las marca el cierre.

## Reglas medidas que se mueven

| Regla | Procedencia | Origen | Destino |
| --- | --- | --- | --- |
| «spec retired --artifact <spec.md>» | `sdd-propose` · co9 | `skills/sdd-spec-approval/SKILL.md` | literal en `skills/sdd-spec-approval/SKILL.md` |

La pasada del verbo sobre §1 solo añade una frase; la regla de `co9` (los literales de «Qué» y `sdd spec retired` hasta que pasa) no cambia de texto, se queda literal en su skill. Las demás candidatas que lista el verbo sobre esta spec (`a5`, `co4`, `cr1`, `s1`, `sp1` y las que suma el Scope tras la enmienda) tienen su regla en otras frases que esta spec no toca: el repaso las descarta sin fila (decisión 4). La salida completa queda como evidencia en `measured-output.txt` de esta carpeta, con el veredicto de cada una.

## Approach

- Módulo nuevo `cli/src/spec/measured.ts`: una función pura que recibe las líneas de la spec y el contenido de las baterías y devuelve las filas candidatas; se prueba sola, como `retired.ts`. No toca git. Cuesta un módulo y un test.
- Descartado: plegarlo en `checkRetired` — mezcla un listado con un check pass/fail.
- Descartado: barrer el diff de la rama para saber qué toca — en el repaso no hay edits aún; la señal sale de la spec.
- Descartado (Crítico de dominio): emparejar solo por nombre de skill — las filas de «Procedencia» citan ficheros, así que el verbo no se vería ni a sí mismo.
- Elegido: verbo nuevo, señal desde «Lo que se retira o cambia de forma», emparejamiento por fichero/skill/sección con `isNamed`.

El cómo que fija el elegido:
- `measured.ts` reutiliza `retiredRows(specLines)` para sacar `tokens` (rutas) y `literals` (lo entrecomillado de «Qué»); de los tokens, los nombres de skill (`skills/<n>/…`, `tests/batteries/<n>/…`); un glob o sufijo sin nombre no aporta skill. Enmienda 2026-12-10: suma lo de las líneas `- Entra:` del Scope (decisión 2); para reconocer una skill, el verbo mira si existe su carpeta en la raíz.
- Barre `tests/batteries/*/battery.md`, lee cada «Procedencia de las reglas» con `sectionTable` y `splitCells`.
- Lista una fila según la decisión 2 (batería de skill tocada; o `Regla` con nombre de skill o literal de «Qué»; o `Regla`/`Origen` con fichero tocado por `isNamed`).
- Salida y códigos: decisiones 6 y 8.
- `verbs.ts` registra `specMeasuredVerb` junto a `specRetiredVerb` y `specWordsVerb` (el help lista los verbos del registro `VERBS`, sin string estático).

## Dónde se prueba

- El verbo lista las filas candidatas: test unitario nuevo en `cli/test/spec/`, como el de `sdd spec retired`, con una spec de fixture y baterías de fixture (una fila que nombra la skill, una que nombra solo un fichero, una que no nombra nada, y la batería de una skill tocada).
- El caso 0404 (criterio de aceptación): el mismo test, con una spec cuya «Lo que se retira» nombra `skills/sdd-validate/SKILL.md` y una batería `sdd-verify` con una fila cuya `Regla` nombra `sdd-validate`.
- El verbo sobre esta propia spec: lista `sdd-propose · co9 …` (y las candidatas que el repaso descarta); evidencia a producir en la implementación.
- El help lista `measured`: el requisito «La CLI se ejecuta con Node y sin dependencias» de la capacidad `cli` (test de capacidades existente).
- `sdd-spec-approval` nombra `sdd spec measured`: lo exige `docs-claims.test.ts`, que pasa solo si el verbo existe.
- El repaso corre el verbo y deja la fila (`MODIFIED` de `feature-flow`, enmienda de la revisión final): los controles `mr2` de la batería de `sdd-propose` (2/2 en `control/verdict.md`, sobre `45a50bc`).

## Términos y ADR

- Términos resueltos: ninguno
- ADR candidatas: ninguna

## Delta de comportamiento

### Capacidad: `cli`

#### MODIFIED — La CLI se ejecuta con Node y sin dependencias

- GIVEN el plugin instalado y Node 22.18.0 o posterior en el `PATH`, sin pnpm, moon ni proto
- WHEN se ejecuta `node "<raíz del plugin>/cli/bin/sdd.js" --help`
- THEN lista cada verbo (`capability index|check|merge`, `decision check|index`, `roadmap check|publish|causes`, `id next|claim`, `merge`, `estimation log|report`, `init`, `upgrade`, `session tokens`, `watch subagent|command`, `hook session-start|session-end`, `task start|done|brief`, `review package|comments|session`, `workspace`, `ledger rulings`, `lock run`, `spec retired|words|measured`, `anchor words`) con una línea de ayuda, y sale con 0
- AND `cli/package.json` no tiene `dependencies`, y el plugin no necesita `pnpm install` para ejecutar ningún verbo

#### ADDED — `sdd spec measured` lista las reglas medidas de las skills y ficheros que la spec toca

- GIVEN una spec cuya «Lo que se retira o cambia de forma» nombra `skills/sdd-validate/SKILL.md` y `skills/sdd-templates/templates/spec-template.md`; la batería `tests/batteries/sdd-verify/battery.md` con una fila de «Procedencia de las reglas» cuya `Regla` nombra `sdd-validate` y otra que no nombra nada tocado; la batería `tests/batteries/sdd-validate/battery.md` con dos filas; y en `tests/batteries/sdd-propose/battery.md` una fila cuya `Origen` nombra solo `` `spec-template.md` `` (ningún nombre de skill tocada)
- WHEN se ejecuta `node sdd.js spec measured --artifact <spec.md>`
- THEN escribe, agrupadas por batería y ordenadas por batería y escenario, la fila de `sdd-verify` que nombra `sdd-validate`, las dos filas de `sdd-validate` (su batería es la de una skill tocada) y la fila de `sdd-propose` que cita `spec-template.md`, cada una con batería, escenarios y el texto de la regla, y sale con 0
- AND la fila de `sdd-verify` que no nombra nada tocado no sale
- AND la pertenencia a la batería de una skill tocada basta para listar una fila, nombre nada tocado o no
- AND una fila casa por un token de fichero (basename, ruta o glob) de `Regla` u `Origen`, no por la prosa que lo rodea
- AND una línea `- Entra:` del Scope cuenta como «Lo que se retira»: con «What is retired or changes form» entre «» lista la fila cuya `Regla` lo contiene; con `` `sdd-validate` `` (y `skills/sdd-validate/` en la raíz) lista la batería de `sdd-validate`; con `` `skills/x/guide.md` `` lista una fila cuyo `Origen` cita `` `guide.md` ``
- AND lo que nombra una línea `- No entra:` no lista nada

#### ADDED — `sdd spec measured` sin candidatas, sin la sección y con usos mal formados

- GIVEN una spec cuya «Lo que se retira o cambia de forma» no nombra ninguna skill ni fichero con batería, o solo tiene la fila de ejemplo `<qué se retira…>`, y cuyas líneas `- Entra:` tampoco
- WHEN se ejecuta `node sdd.js spec measured --artifact <spec.md>`
- THEN escribe `sin reglas medidas candidatas` y sale con 0
- AND una spec sin la sección «## Lo que se retira o cambia de forma» sale con 1 y el mismo aviso que `sdd spec retired`: `<spec>: falta la sección «## Lo que se retira o cambia de forma»`
- AND sin `--artifact` sale con 2; con un artefacto inexistente, escribe `no existe el artefacto: <ruta>` y sale con 1; `--path` se rechaza como en el resto de verbos
- AND una fila de «Procedencia» cuya `Regla` solo contiene un literal tocado de menos de 4 caracteres no sale, y un nombre de skill tocada que aparece solo dentro de una ruta de evidencia de `Origen` (`tests/<n>-NNNN-green.md`) no la hace salir

### Capacidad: `feature-flow`

#### MODIFIED — La spec se repasa antes del gate

- GIVEN una spec redactada en la que un mismo literal (una expresión, un fichero, un umbral) aparece en una decisión y en un escenario que se contradicen
- WHEN el agente termina `spec.md` y entra en `sdd-spec-approval`, con o sin review de spec
- THEN corrige la contradicción, o la señala, antes de pedir la aprobación
- AND para cada `MODIFIED` busca en el código dónde se implementa lo que cambia y lista en el Scope cada fichero que lo implementa, o dice por qué queda fuera: con «Búsqueda por cliente» en `src/search.js` y en `src/phone.js` y un Scope que solo nombra el primero, el Scope pasa a nombrar los dos
- AND lo que cambió aparece en «Decisiones que he tomado yo»
- AND si la spec retira algo o cambia la forma o el sitio de un documento (un literal de plantilla incluido: una etiqueta, un encabezado, una línea fija), escribe en «Qué» de «Lo que se retira o cambia de forma» cada forma del literal —la cadena y su valor suelto, con el contexto que lo hace buscable— entre «» o comillas invertidas, ejecuta `sdd spec retired --artifact <spec.md>` hasta que pasa, dando a cada acierto que falla su fila o su fichero en «Dónde aparece», con su destino: el delta, el Scope o una decisión con su motivo; con `"base": "."` pasado a `"./out"` en `config.json`, el `toBe('.')` de `test/config.test.js` sale en esa sección, aunque no esté en `capabilities/`, en los documentos ni en `skills/`
- AND ejecuta `sdd spec measured --artifact <spec.md>` y deja en «Reglas medidas que se mueven» una fila por cada regla medida que se mueve, la liste el verbo o no: con una spec que mueve un paso de `sdd-validate` y la fila `mp1` de la batería de `sdd-verify`, cuya regla nombra `sdd-validate`, el verbo lista `mp1` y la tabla lleva su fila con su destino
- AND con la etiqueta `- Real:` pasada a `- Esfuerzo real:` en `patch-template.md` y dos requisitos de `estimation` que la nombran, los dos van al delta como `MODIFIED`
- AND cada caso real que la spec cita (un `fichero:línea`, un sha) se pasa por el THEN que lo debe atrapar: con un THEN que solo rechaza importes negativos y un caso citado, `src/invoice.js:42`, que es un importe cero, el agente cambia el THEN o lo señala antes del gate
- AND cada recuento de una comprobación que la spec fija se pasa por lo que da correrla, sobre el texto de hoy o sobre una copia con el cambio hecho, y si no se puede correr antes del gate va al ✋ como `sin medir`: con «lint da exactamente una línea» y un lint que, corrido sobre la copia con el texto movido, da tres, el agente corrige el recuento o lo señala antes del gate
- AND al retirar algo con pasos numerados busca también esos pasos: con una skill retirada cuyo «paso 3» citan dos requisitos sin nombrarla, los dos salen en esa sección con su destino
- AND la misma sección lleva cada id de fila que la spec implementa con los ficheros que la nombran («la define la 0009» en `docs/config.md` → Scope), o «nada: comprobado con `git grep -n 0009`», y no se borra con los bloques de ayuda
- AND antes del gate ejecuta `sdd capability merge --path <copia> --artifact <spec.md>` sobre una copia de `.docs/sdd` fuera del repo, corrige en la spec lo que rechace y escribe la línea del resultado en «Decisiones que he tomado yo»; la `capabilities/` del repo no cambia

## Topes de palabras

| Fichero | Medido / tope | Margen | Tope propuesto |
| --- | --- | --- | --- |
| `dist/skills/sdd-spec-approval/SKILL.md` | 1171 / 1250 | 79 | sin cambio (crece poco, se mantiene bajo tope) |
| `dist/skills/sdd-templates/` (total) | 17947 / 18010 | 63 | sin cambio, `saldo ≤ 0` (la frase sustituida acorta) |

Las dos las mide `cli/test/kit/word-budget.test.ts` en la suite; `sdd task done` las comprueba al cerrar la task que las cambia. El saldo conjunto de las skills tocadas queda igual o baja (decisión 9).

## Previsión de coste

| Tanda | Sujetos (batería) | $ |
| --- | --- | --- |
| RED | ninguno — el RED son los tickets 0388 §1 y 0404 §1 (el repaso manual perdió filas); los escenarios ya pasan hoy y quedan como regresión | 0 |
| GREEN | ninguno nuevo — el comportamiento lo lleva el verbo (Vitest) y `measured-rules.test.ts`; §1 solo gana una frase | 0 |
| REFACTOR ×2 y relanzamiento | ninguno | 0 |
| Controles | `SCENARIOS="mr2 co9 co7 co8 t1" N=2 node tests/headless/battery.mjs plan tests/batteries/sdd-propose/battery.md` → `suma: 10 sujetos · coste previsto: 7.47 $` — `mr2` (el repaso llena «Reglas medidas» con el verbo), `co9` (§1 editado) y sus controles `co7`, `co8`, `t1` | 7.47 |
| Medición tras la revisión final | `mr2` ×2 (`PHASE=control-fix`): la pasada de fix `aa587fd` reescribió la frase de `spec-template.md`; aprobado por el dev-lead («1 · Apruebo las dos y relanzas `mr2` ×2», ~2 $) | ~2 |
| Relanzamiento tras la Task 4 | `mr2` ×2 (`PHASE=control-fix2`): `mr2-2` de `control-fix` dejó sin fila la candidata que el verbo listó; §1 pasa a decir qué hacer con la salida (aprobado por el dev-lead, «1 · Arreglo en §1 y relanzo `mr2` ×2», ~1,6 $) | ~1,6 |
| Suma | 14 sujetos | ~11,1 |

## Enmiendas

- 2026-12-10 — la señal del verbo suma las líneas `- Entra:` del Scope (decisiones 2 y 3, Approach, dos AND del primer `ADDED`, el GIVEN del segundo, «Reglas medidas» y una línea del Scope): sobre esta spec, la Task 1 no listaba `co9`, que «Dónde se prueba» prometía. Revisada por un revisor Sonnet (10 hallazgos, 9 aceptados → review.md) y aprobada por el dev-lead («1 · Apruebo la enmienda»). Lo hace una Task 3 al final del plan; la Task 1 queda `afectada por enmienda 2026-12-10 → Task 3`.
- 2026-12-10, revisión final — aprobada por el dev-lead («1 · Apruebo las dos y relanzas `mr2` ×2»): el eje Spec (opus+high, sobre `760c442`) vio que el repaso de coherencia gana la pasada de `sdd spec measured` y que el requisito «La spec se repasa antes del gate» de `feature-flow`, que enumera lo que corre ese repaso, no la recoge. La enmienda añade `feature-flow` a «Capacidades», su `MODIFIED` con un AND (la pasada y una fila por regla medida que se mueve, la liste el verbo o no, como pide la decisión 3) y su línea en «Dónde se prueba». No cambia código ni skills: el texto ya lo hacen §1 de `sdd-spec-approval` y la frase de `spec-template.md` de la pasada de fix (`aa587fd`).

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| Àngel Delgado | 2026-12-10 | aprobada (opción «1 · Apruebo») |
| Àngel Delgado | 2026-12-10 | enmienda 2026-12-10 aprobada (opción «1 · Apruebo la enmienda») |
| Àngel Delgado | 2026-12-10 | enmienda de la revisión final aprobada (opción «1 · Apruebo las dos y relanzas `mr2` ×2») |
| Àngel Delgado | 2026-12-10 | Task 4 y relanzamiento de `mr2` ×2 aprobados (opción «1 · Arreglo en §1 y relanzo `mr2` ×2») |
