---
id: 20261229-201354-feature-0490-spec-proven-before-approval
feature: 0490
title: Una spec no llega a la aprobación con algo nuevo sin ejecutar
mode: full
profile: delegate
status: approved
created: 2026-12-29
author: Àngel Delgado
approvers:
  - name: Àngel Delgado
    approved_at: 2026-12-29
---

# Spec — Una spec no llega a la aprobación con algo nuevo sin ejecutar

🦆 Antes de pedirte que apruebes una spec, el agente tendrá que ejecutar lo que esa spec se inventa y enseñarte qué salió. Por ejemplo, si propone una regla de permiso nueva, verás dos pruebas: una orden que debe pasar y pasa, y otra que no debe pasar y no pasa. Si la segunda pasa, la regla está mal y se arregla antes de que la leas. Una herramienta del kit repasa la spec y nombra lo que falte por probar. No sabe si la prueba está bien elegida: eso lo ves tú en la tabla.

Validación: dev-lead — la tabla la lee una persona al aprobar. Con `validation.mode: field`, la hace el uso real.

## Capacidades

- Nuevas: ninguna
- Modificadas: `cli` — el verbo `spec proven`
- Modificadas: `feature-flow` — lo nuevo se ejecuta antes del gate
- Modificadas: `spike` — sus objetivos, también
- Modificadas: `control-profiles` — una enmienda, también
- Retiradas: ninguna

## ✋ Decisiones que he tomado yo — valida estas

```text
Review de spec propuesta: dos revisores — señales: contrato público (el verbo `spec proven` y la forma de su tabla, que leen los proyectos), MODIFIED (uno en `cli`), cuatro capacidades · tamaño: ~350 líneas en ~12 ficheros
- Dominio (opus): si «Un spike prueba sus objetivos antes del gate» choca con el spike sin review de `spec-review`, y si «Una enmienda ejecuta lo nuevo antes de parar» cambia sin decirlo el desvío de `control-profiles` (señal: cuatro capacidades)
- Técnica (sonnet): si los avisos de «`sdd spec proven` nombra lo nuevo…» cubren cada celda mal escrita, y si buscar en la base deja fuera un literal que solo está en la spec (señal: contrato público)
- Mínimo razonable: solo técnica — deja sin mirar si el delta contradice lo que ya promete el flujo
```

Review: 28 hallazgos, 28 aceptados → review.md

1. **Enfoque: A, una tabla que rellena el agente y una orden que la contrasta con la spec, frente a B y C (ver Approach).**
2. **Nombres y avisos**: la orden es `spec proven` y sus textos, los del delta. La tabla, `### Lo nuevo, ejecutado`, va dentro del ✋, para que leas cada `sin medir` al aprobar. Cuenta en `spec size`, que solo avisa.
3. **Un `ADDED` lleva una sola prueba, y cambia tu «dos casos por fila»**: sin código, el caso que debe cumplirse no se puede ejecutar, y su celda dice `con el código`. La otra lleva el GIVEN corrido con el código de hoy, que no debe dar el THEN.
4. **Una orden o una expresión no se cubre desde la fila de un `ADDED`**: necesita la suya, y `con el código` solo vale si el «Qué» de la fila son títulos de `ADDED` y nada más. Si no, bastaba con nombrarla ahí para no ejecutarla. La orden que crea la propia feature va como `sin medir — falta el código`.
5. **Qué es una orden y qué una expresión**: solo lo que va entre comillas invertidas y cumple la lista de «Límites» del delta. Un programa fuera de la lista y un bloque de código no se ven.
6. **Qué es nuevo**: lo que `git grep` no encuentra en el punto del que salió la rama. Una orden contenida en otra más larga que ya estaba no se pide. Sin `merge.into` hay que pasar `--base`, como en `spec words`.
7. **Secciones que no se leen**: las que ya tienen su comprobación o su salida al lado, y las de registro. La lista está en el delta.
8. **`sin medir` se escribe `sin medir — falta <qué>`**. La CLI mira que la frase esté; si el motivo vale, lo juzgas tú. Un enlace a una salida que no existe falla.
9. **Una enmienda a una spec aprobada solo pide lo que cambia**, también si la spec es de antes y no tiene tabla. Un `ADDED` que cambia por dentro necesita que su fila cambie también: es el caso de la 0428. Vale para todo estado que no sea `draft` ni `in-review`.
10. **Conducta de un agente**: vale un caso de campo citado, o `sin medir — falta lanzar sujetos`. No se lanzan sujetos antes del gate.
11. **Lo que no ve**: un aviso en prosa, un `MODIFIED`, una medida fuera de un spike y una decisión sin orden ni expresión. Un aviso entra por el `ADDED` que lo lleva.
12. **La frase de las enmiendas va en `includes/deviation.md`**, que no estaba en tu alcance; sin ella la 0428 no se arregla. Se entrega sin sujetos, como excepción al Art. I: pediría una feature a medias y no cabe en el tope.
13. **Un spike pasa ahora por esta comprobación** antes de tu aprobación. Sigue sin review.
14. **Saldo de palabras de las skills: −1**, contado con el texto propuesto. Entran la tabla y tres frases; se acortan cinco ayudas de la plantilla y una frase de §1, y salen tres motivos y la fila de un verbo que ninguna skill usa (Scope). No se toca ninguna ayuda con regla medida.
15. **La regla se ajustó mirando los fallos**, así que acertar con ellos no prueba que acierte con otros. Se sabrá con el uso.
16. **Delta probado en una copia**: `sdd capability merge` lo acepta.
- Política de modelos (solo en `delegate`): revisores de la spec, 2 con effort medium, a la vez: dominio en Opus y técnica en Sonnet, y uno más en Sonnet si hay segunda ronda · ejes de la revisión final: Spec opus+high, Código sonnet+high, Arquitectura según el plan · sujetos en Sonnet, por tandas · en paralelo hasta 3

### Lo nuevo, ejecutado

| Qué | Debe cumplirse | Debe fallar |
| --- | --- | --- |
| `sdd spec proven` nombra lo nuevo de una spec que no lleva su salida | con el código | `node dist/cli/bin/sdd.js spec proven --artifact x` → `verbo desconocido: «proven»`, código 2 |
| `sdd spec proven` solo pide lo que no estaba en la base | con el código | la misma orden → igual resultado |
| `sdd spec proven` solo pide en una enmienda lo que cambia | con el código | la misma orden → igual resultado |
| Lo nuevo de una spec se ejecuta antes del gate | con el código | la 0453 y la 0459, con el kit de su día → aprobadas con el fallo dentro ([validation.txt](validation.txt)) |
| Un spike prueba sus objetivos antes del gate | `pv2` con el texto final → 4 de 4: la tabla dice «siempre faltan datos» entre 7 y 11, la medida va `sin medir` y la regla no cambia ([salidas](review4/out/)). Con el texto anterior, los dos cambiaban la decisión ([salidas](refactor2/out/)) | la 0463, con el kit de su día → aprobada, y con 9 min su regla da «faltan datos» ([validation.txt](validation.txt)). La regla del escenario → 7 mejora; 8 y 11 faltan datos; 12 no mejora |
| Una enmienda ejecuta lo nuevo antes de parar | con el código | la enmienda 2 de la 0428 → aprobada, y con `’` en el texto PowerShell sale con 1 ([validation.txt](validation.txt)); al cerrar, solo cambia el formato de `sdd task start` |
| `node sdd.js spec proven --artifact <spec.md>` · `sdd spec proven --artifact <spec.md>` · `node dist/cli/bin/sdd.js spec proven --artifact x` | sin medir — falta el código | `node dist/cli/bin/sdd.js spec proven --artifact x` → código 2 |
| `^node .*sala\.js` · `node src/sala.js libres` · `node -e "1" src/sala.js` | `node src/sala.js libres` → casa | `node -e "1" src/sala.js` → casa también: es el fallo que el escenario pide ver |
| `^node "[^"]*sala\.js"( \|$)` · `node "src/sala.js" libres` | `node "src/sala.js" libres` → casa | `node -e "1" src/sala.js` → no casa |

### Decisiones tomadas con el dev-lead

- Es una comprobación de la CLI y no otra frase de una skill; si no habría evitado los fallos conocidos o estorba en las specs que salieron bien, se cierra sin cambiar el kit — «ok» (2026-12-29, fila 0490)
- La validación a mano lleva dos medidas: qué nombra la regla y qué enseña ejecutar — «1» (2026-12-29)
- La regla estrecha con dos casos por fila, también en spikes y enmiendas; `sin medir` solo si el motivo dice qué falta para ejecutarlo — «1» (2026-12-29)
- Sujetos solo con el texto nuevo, ~9,5 $ previstos y tope de 19 $; los cinco fallos reales hacen de RED, como excepción al Art. I; primero un sujeto, y se rehace la previsión con su coste — «1» (2026-12-29)
- Fuera, la misma comprobación al cerrar una task o un spike, el texto de `sdd-roadmap` y los prompts de arranque — prompt de arranque (2026-12-29)

## Intent

`sdd-spec-approval` §1 ya pide correr los casos que cita la spec, y no se cumple. Cinco specs se aprobaron con algo que nadie había ejecutado; el fallo salió en la revisión final o en manos del dev-lead, y costó una parada, una enmienda y otra revisión.

Medido a mano antes de diseñar ([validation.txt](validation.txt)): la regla nombra los cinco casos. Ejecutarlos enseña el fallo seguro en la 0453, la 0459 y la 0463. En la 0486 y la 0428 depende del caso que se pruebe, y por eso hay una columna para el que debe fallar.

| Specs | Elementos que pide la regla |
| --- | --- |
| Fallaron: 0453, 0459, 0463, 0486, 0428 | 12, 1, 4, 5, 10 |
| Salieron bien: 0438, 0461, 0416, 0407 | 3, 1, 0, 5 |

Los minutos por spec están sin medir. Éxito: una orden, una expresión, un escenario `ADDED` o un objetivo de spike mal escritos se ven antes de aprobar. Fracaso: que los agentes rellenen la tabla con casos que no pueden fallar, o que el dev-lead deje de leerla.

## Scope

- Entra: `cli/src/spec/proven.ts` nuevo, `cli/src/spec/verbs.ts`, `cli/src/cli/verbs.ts` y sus tests en `cli/test/spec/` y `cli/test/cli.test.ts`; `cli/src/spec/elements.ts` nuevo, y `retired.ts` y `words.ts`, que comparten con él las carpetas de registro y el merge-base.
- Entra: `skills/sdd-spec-approval/SKILL.md` (Overview, un párrafo nuevo en §1 y la forma corta de `spec measured` y `spec size`) e `includes/deviation.md` (una frase); `dist/` reconstruido.
- Entra: `skills/sdd-templates/templates/spec-template.md`: la tabla nueva, y las ayudas de contenido, capacidades, `MODIFIED`, reglas de la capacidad y enmiendas, con menos palabras y las mismas instrucciones.
- Entra: `skills/sdd-templates/SKILL.md`: salen la fila de `sdd hook session-start`, que ninguna skill usa, tres frases que solo dan un motivo y, en la tabla de la CLI, quién usa cada verbo y tres detalles de lo que lee o imprime.
- Entra: `tests/batteries/sdd-propose/` (dos escenarios, sus moldes y su procedencia) y la evidencia en `tests/coherence-pass-0490-green.md`.
- No entra: ejecutar desde la CLI las órdenes de la spec · juzgar si el caso está bien elegido · la misma comprobación al cerrar una task o un spike · `sdd-roadmap` y los prompts de arranque · las specs ya aprobadas.

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| «so it goes straight to the gate» | `skills/sdd-spec-approval/SKILL.md` | Scope: el spike pasa antes por lo nuevo |
| «run by `hooks/hooks.json`, not by the skills» | `skills/sdd-templates/SKILL.md` | Scope: sale la fila; el hook sigue en `cli.md` |
| «A copy per project would drift instantly» | `skills/sdd-templates/SKILL.md` | Scope: sale el motivo; la regla se queda |
| «A local copy in the project is drift» | `skills/sdd-templates/SKILL.md` | Scope: sale el motivo |
| «a second template is instant drift» | `skills/sdd-templates/SKILL.md` | Scope: sale el motivo; la regla se queda |
| «Regla de reparto» | `skills/sdd-templates/templates/spec-template.md` | Scope: se une a «Regla de contenido» |
| «Used by `sdd-propose`, `sdd-roadmap` and `sdd-explore`» | `skills/sdd-templates/SKILL.md` | Scope: sale quién usa cada verbo, también en `capability drift`, `roadmap publish`, `session tokens`, `ledger rulings` e `id next` |
| «legacy `hotfix.md`» · «, on the fly» · «with both places» | `skills/sdd-templates/SKILL.md` · `skills/sdd-archive/SKILL.md:37` | Scope: salen tres detalles de `sdd-templates`, que dice cada verbo; `sdd-archive` se queda como está |

- Filas que implementa: 0490 → `ROADMAP.md` y `.docs/sdd/steering/debt.md`, que la da como destino de una fila; las marca el cierre
- Qué sale o adelgaza (Art. I): lo de esta tabla y las ayudas que nombra el Scope

## Reglas medidas que se mueven

Ninguna. El párrafo «What is retired or changes form» conserva sus dos reglas medidas (`co7`, `co8`, `co9`): solo se acorta cómo se escriben dos órdenes. «Deviation» gana una frase y no pierde ninguna. Las cinco ayudas de la plantilla que se acortan no tienen fila en «Procedencia de las reglas»; las de «Decisiones tomadas con el dev-lead» (`a5`), «Términos y ADR» (`s1`) y «Aprobaciones» (`sp1`), que sí la tienen, no se tocan.

## Approach

- **A. El agente rellena una tabla con cada caso y su salida; la CLI saca de la spec lo que debería estar y nombra lo que falta.** Un módulo como `retired.ts`, que reutiliza `splitCells`, `git` y `baseRef`. No sabe si la salida es cierta.
- **B. La CLI ejecuta ella las órdenes de la spec.** Nadie puede inventar una salida, pero ejecuta texto sacado de un documento, y no sirve para un escenario ni para un objetivo.
- **C. Otra frase en §1.** No cuesta código, pero §1 ya lo pide y no se cumple.
- Elegido: A, porque es lo que falló (nadie comprobaba que se hubiera hecho) sin el riesgo de B.

La orden saca de la spec tres clases de elemento: cada `ADDED`, cada objetivo `O<n>` de `## Forma spike` y cada orden o expresión nueva. Un `ADDED` está cubierto si el «Qué» de una fila contiene su título; un objetivo, si contiene su `O<n>` como palabra; una orden o una expresión, si la contiene entre comillas invertidas.

## Dónde se prueba

- Qué elementos saca, qué fila los cubre y qué celda vale: unitarios en `cli/test/spec/proven.test.ts`, como `retired.test.ts`.
- Qué estaba ya en la base: `cli/test/spec/proven.slow.test.ts`, con un repo temporal; tarda 17 s, así que no va en el pre-commit.
- `--help` lista el verbo: `cli/test/cli.test.ts`, el test de la lista de verbos.
- Las specs reales de la validación: smoke de una vez con la CLI hecha, comparado con `validation.txt`.
- El agente prueba con un caso que puede fallar: `pv1` (una expresión que acepta de más) y `pv2` (un spike con un hueco en su veredicto), n = 2 en Sonnet. Su rúbrica mira la llamada que ejecutó el caso y su salida, no lo que dice la tabla.
- La frase de las enmiendas: `sin medir` con sujetos. Un escenario pediría una feature a medias, y la previsión no lo lleva; se mide en campo.

## Términos y ADR

- Términos resueltos: ninguno
- ADR candidatas: ninguna: aplica la ADR 0025, un olvido se comprueba con su orden

## Delta de comportamiento

### Capacidad: `cli`

#### MODIFIED — La CLI se ejecuta con Node y sin dependencias

- GIVEN el plugin instalado y Node 22.18.0 o posterior en el `PATH`, sin pnpm, moon ni proto
- WHEN se ejecuta `node "<raíz del plugin>/cli/bin/sdd.js" --help`
- REMOVED THEN lista cada verbo (`capability index|check|merge|drift`, `decision check|index`, `roadmap check|publish|causes`, `id next|claim`, `merge`, `estimation log|report`, `init`, `upgrade`, `session tokens`, `watch subagent|command`, `hook session-start|session-end|ruling-guard`, `task start|done|brief`, `review package|comments|brief`, `workspace`, `ledger rulings|ruling`, `lock run`, `spec retired|words|measured|size`, `plan size`, `anchor words`) con una línea de ayuda, y sale con 0
- THEN lista cada verbo (`capability index|check|merge|drift`, `decision check|index`, `roadmap check|publish|causes`, `id next|claim`, `merge`, `estimation log|report`, `init`, `upgrade`, `session tokens`, `watch subagent|command`, `hook session-start|session-end|ruling-guard`, `task start|done|brief`, `review package|comments|brief`, `workspace`, `ledger rulings|ruling`, `lock run`, `spec retired|words|measured|size|proven`, `plan size`, `anchor words`) con una línea de ayuda, y sale con 0
- AND `cli/package.json` no tiene `dependencies`, y el plugin no necesita `pnpm install` para ejecutar ningún verbo

#### ADDED — `sdd spec proven` nombra lo nuevo de una spec que no lleva su salida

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

#### ADDED — `sdd spec proven` solo pide lo que no estaba en la base

- GIVEN un proyecto con `merge.into: develop`, `git grep -n` escrito en `docs/guia.md` de `develop`, y una spec de la rama con `git grep -n`, `git grep` y `sdd spec proven --artifact <spec.md>` en sus decisiones
- WHEN se ejecuta `node sdd.js spec proven --artifact <spec.md>`
- THEN pide solo la tercera: la primera está en la base, y la segunda, dentro de ella
- AND busca en el merge-base de `HEAD` con `merge.into`, no en el working tree: una orden que la rama ya ha escrito en su código se sigue pidiendo
- AND lo que en la base solo está en `ROADMAP.md`, un `roadmap.md`, `debt.md`, un changelog o las carpetas `changes/`, `specs/`, `decisions/`, `field-reports/`, `kit-feedback/` y `releases/` de `.docs/sdd/` cuenta como nuevo
- AND `--base <ref>` manda sobre `merge.into`; sin ninguno de los dos, escribe `spec proven: sin merge.into en sdd-kit.json; pasa --base <ref>` y sale con 2; si git falla, «git dijo: …» con la primera línea de su error, y sale con 1

#### ADDED — `sdd spec proven` solo pide en una enmienda lo que cambia

- GIVEN una spec commiteada con `status: approved`, sin la tabla, con tres órdenes nuevas y dos `ADDED`, y una enmienda sin commitear que añade una orden y cambia un AND del segundo `ADDED`
- WHEN se ejecuta `node sdd.js spec proven --artifact <spec.md>`
- THEN pide dos elementos: la orden añadida y el segundo `ADDED`
- AND si la spec commiteada ya lleva la tabla y la fila de ese `ADDED` sigue igual, escribe `línea <n> «<título>»: ha cambiado y su fila no` y sale con 1
- AND es enmienda con cualquier `status` commiteado que no sea `draft` ni `in-review`; con esos dos, o sin commitear, pide todos sus elementos

#### Reglas de la capacidad — cli

- **Dónde viven los datos**: `sdd init` escribe `.claude/settings.json`, `.claude/hooks/sdd-kit-loaded.mjs`, `.gitignore` y `.docs/sdd/sdd-kit.json` del proyecto; la versión, de `.claude-plugin/plugin.json` del kit; el bloque de settings, de su constante en `cli/src/init/`, y el hook, de `hooks/project/` del kit. `sdd upgrade` lee las migraciones de `skills/sdd-upgrade/references/migrations/` del kit cargado y escribe `.docs/sdd/sdd-kit.json`, o, con `--project-hook`, el hook y su entrada en settings. `sdd hook session-start` escribe la marca de la sesión en la carpeta temporal del sistema; con `--harness agy` o `--harness codex` no la escribe, y lee el proyecto del `cwd` de stdin. `sdd hook session-end` lee el JSON de stdin, `CLAUDE_CODE_TMPDIR` y `CLAUDE_PROJECT_DIR`, borra esa marca y su `.warned`, y solo borra subcarpetas de `<CLAUDE_CODE_TMPDIR o la carpeta temporal del sistema>/claude/<carpeta del proyecto>/`. `sdd spec retired` lee la spec de `--artifact` y busca con `git grep` en el working tree de la raíz, ficheros sin seguimiento incluidos salvo los de `.gitignore`, y sin los eventos y las ADR de `.docs/sdd/`, los `tests/*.md` de un kit de skills, lo generado ni la propia spec; el atributo `linguist-generated` sale de `git check-attr`. `sdd anchor words` lee los documentos de anclaje de hoy del disco y los de la release anterior del tag `v*` con `git show`. `sdd spec words` lee la tabla «Topes de palabras» de la spec de `--artifact`, `merge.into` de `.docs/sdd/sdd-kit.json`, lo de hoy del disco de `--project-root` y lo de la base, el merge-base de `HEAD` con la ref, con `git ls-tree` y `git cat-file --batch`; `sdd spec measured` lee la spec de `--artifact` (su «Lo que se retira o cambia de forma» y las líneas `- Entra:` y `- Entra, si el RED lo exhibe:` de su `## Scope`), cada `tests/batteries/*/battery.md` del disco de `--project-root`, si existen `skills/<n>/` o `tests/batteries/<n>/` y, de una línea `- Entra:` con un «literal», el fichero que nombra entre comillas invertidas, relativo a `--project-root` y dentro de ella, sin git. `sdd spec size` y `sdd plan size` leen la spec o el plan de `--artifact`, sin git; sus umbrales (spec 4875,5 por el fichero entero, plan 3210 sin la cabecera anterior al primer `##`, decisión del ✋ 65) son constantes en `cli/src/spec/size.ts`, medidos en la research de la 0383 y revalidados con las specs de la 3.2.x (feature 0396). `sdd spec proven` lee la spec de `--artifact` y su versión de `HEAD` con `git show`, `merge.into` de `.docs/sdd/sdd-kit.json` y, con `git grep`, el merge-base de `HEAD` con esa ref; no escribe nada.
- **Límites**: `--ignore` relativo a la raíz, sin vacío, absoluto, `..`, espacios al borde ni saltos de línea; una acción por llamada; `--mark`, solo una versión `X.Y.Z` numérica, con su `vX.Y.Z.md` en el kit y mayor que la del proyecto; `sdd hook session-end` borra solo las sesiones sin escrituras en las últimas 24 h, nunca la del `session_id`, y tras 1 s desde que arranca no empieza a borrar ninguna más; el id de una task, tramos de letras y dígitos separados por puntos con al menos un dígito, comparado como texto entero; `-C` de `sdd workspace`, `sdd task brief` y `sdd review package`, un directorio que existe; la lista de encabezados con forma de task, cinco como mucho; en `sdd spec measured`, un literal de menos de 4 caracteres no empareja y el nombre de skill solo se busca en `Regla`, una línea `- No entra:` no cuenta y un nombre entre comillas invertidas sin `/` ni extensión es skill solo si existe su carpeta; de una línea `- Entra:`, con sus líneas de continuación sangradas, solo cuenta lo que va entre comillas invertidas o entre «»; una tabla de «Procedencia de las reglas» sin las columnas `Regla`, `Origen` y `Escenarios` no lista nada; en `sdd spec retired`, un literal de menos de 4 caracteres no se busca, y más de 20 ficheros sin nombrar de un literal se resumen en una línea; en `sdd spec words`, «Medido / tope» con un solo par `<n> / <n>` o `<n> / sin medir`, el número de «Tope propuesto» solo al principio de la celda, seguido del final, `(`, `·` o `,`, y un número es `\d{1,3}(\.\d{3})+` o `\d+`, sin espacio de miles; en `sdd spec size` y `sdd plan size`, el umbral se compara con `>` (igual al umbral no avisa), las tres secciones más largas se rankean solo entre las `##` y con menos de tres se nombran las que haya, por orden de aparición en caso de empate, una línea `## ` dentro de un bloque de código con fences no abre sección, y una decisión del ✋ es una línea `N. ` con sus continuaciones sangradas, el `k` es el número escrito, y solo cuentan las de dentro de `## ✋ Decisiones que he tomado yo — valida estas`; las palabras se cuentan con `split(/\s+/)` sin vacíos (`countWords`, como el resto de la CLI), la línea del `##` cuenta dentro de las palabras de su sección, y la cuenta de una decisión incluye su token `N.`; abren y cierran fences tanto ``` como `~~~`, un fence sin cerrar deja el resto como código y no abre más secciones, y un fichero sin ninguna `##` no tiene secciones que nombrar; en `sdd spec proven`, una orden o una expresión va entre una o dos comillas invertidas, también dentro de «» (las comillas rectas no cuentan), y es orden si empieza por `node`, `npx`, `pnpm`, `npm`, `yarn`, `bun`, `bunx`, `moon`, `git`, `gh`, `sdd`, `agy`, `claude`, `codex`, `bash`, `sh`, `pwsh`, `cmd`, `python`, `python3`, `uv`, `pip`, `orca`, `grep`, `rg`, `curl`, `docker`, `dotnet`, `make`, `cargo`, `go` o `psql`, con `.exe` y variables `CLAVE=valor` delante o sin ellos, y lleva algo detrás; es una expresión si lleva «.*», «.+», una barra invertida seguida de b, d, s o w, un grupo «(?:», «(?=», «(?!» o «(?<», o una clase entre corchetes seguida de «*» o «+»; no lo es una ruta de Windows ni un texto con «» dentro; no lee los bloques de código cercados, la cabecera ni las secciones «Lo que se retira o cambia de forma», «Reglas medidas que se mueven», «Topes de palabras», «Previsión de coste», «Enmiendas» y «Aprobaciones», ni la propia tabla.
- **Avisos**: `<clave>: la fija sdd init, se ignora`; `<ruta con puntos>: se deja <valor JSON>`; `autoMemoryEnabled: se deja true; pregunta al usuario si lo cambia`; `<ruta> no es JSON válido: no se toca`; `<ruta> no se puede fusionar: <ruta con puntos> no es un objeto`; `el proyecto ya está al día con el kit <versión>`; `sin sdd-kit.json: se aplican todas`; `init en curso: sigue con sdd-init`; `--mark <versión>: el kit no trae esa migración`; `--mark <versión>: el proyecto ya está en <versión>`; `panel: http://127.0.0.1:<puerto>/`; `<ruta>: no es una lista de pasos {id, title}`; `sdd-kit: no borro los temporales de Claude Code: sin session_id válido en la entrada del hook`; `sdd-kit: no borro los temporales de Claude Code: <base> no es una ruta absoluta`; `sdd-kit: no borro los temporales de Claude Code: no sale el nombre de la carpeta del proyecto de <ruta>`; `--<opción> y --project-root no van juntas`; `opción desconocida: «--<opción>»; la raíz del proyecto va en --project-root`; `Los verbos de tasks se ejecutan dentro del working tree de git en el que trabajas (directorio actual: <dir>). Si es un proyecto nuevo, haz git init y vuelve a lanzarlo.`; `Los verbos de tasks se ejecutan dentro del working tree de git en el que trabajas, con al menos un commit (directorio actual: <dir>). Si es un proyecto nuevo, haz git init y un primer commit, y vuelve a lanzarlo.`; `git dijo: <primera línea del stderr de git>`; `directorio de -C no válido: <dir>`; `el bloque de código abierto en la línea <n> de <plan> no se cierra y oculta los encabezados de task que le siguen: ciérralo en el plan y vuelve a lanzarlo`; `el bloque de código abierto en la línea <n> de <plan> no se cierra; no oculta ningún encabezado de task, así que el brief está completo`; `no hay encabezados de task: se escriben con la palabra inglesa «Task» («### Task 1: …») aunque el plan esté en otro idioma. Encabezados con forma de task:`; `fila <n> «<literal>»: <fichero>:<línea> no sale en «Dónde aparece»`; `fila <n> sin literal entre «» ni comillas invertidas: no se comprueba`; `<spec>: falta la sección «## Lo que se retira o cambia de forma»`; `fila <n> «<literal>»: menos de 4 caracteres, no se comprueba; cítalo con su contexto`; `fila <n> «<literal>»: <k> ficheros sin nombrar (<los tres primeros>…); si es contexto, quítale las comillas`; `Lo que se retira: nombrados todos los aciertos (literales: <n>, filas: <m>)`; `Lo que se retira: ningún literal que comprobar`; `Lo que se retira: sin filas`; `sin reglas medidas candidatas`; `<batería> · <escenarios> · «<regla>»`; `Sin release anterior: ningún tag v* antes de la <versión>.`; `Sin documentos de anclaje`; `<ruta>: <base> → <ahora> (<saldo con signo>), tope <tope>`; `<ruta>: <ahora> palabras pasan del tope <tope> que promete la spec`; `<ruta>: saldo <+n> (<ref> <base> → <ahora>) y la spec promete saldo ≤ 0`; `fila <n> «<celda>»: sin ruta que exista entre comillas invertidas`; `fila <n> «<ruta>»: sin tope en «Medido / tope» ni en «Tope propuesto»`; `<ruta>: tope sin medir, <base> → <ahora> (<saldo con signo>)`; `<ruta>: tope sin medir y la rama lo cambia (<base> → <ahora>); mide el tope y escríbelo en la spec: es un desvío`; `Topes de palabras: <n> filas, todas cumplen`; `Topes de palabras: <k> de <n> filas no cumplen`; `Sin tabla «Topes de palabras»: si alguno de estos tiene tope, la spec lleva su fila`; `<ruta>: <base> → <ahora> (<saldo con signo>)`; `Sin tabla «Topes de palabras» y ningún .md cambia frente a <ref>`; `spec words: sin merge.into en sdd-kit.json; pasa --base <ref>`; `no existe el artefacto: <ruta>`; `Tamaño: la spec tiene <n> palabras, no pasa de 4875,5`; `Tamaño: el plan tiene <n> palabras sin la cabecera, no pasa de 3210`; `Aviso: la spec tiene <n> palabras; pasa del umbral medido de 4875,5: sus secciones más largas son «<s1>» (<w1>), «<s2>» (<w2>) y «<s3>» (<w3>); recorta dentro de ellas`; `Aviso: el plan tiene <n> palabras sin la cabecera; pasa del umbral medido de 3210: sus secciones más largas son «<s1>» (<w1>), «<s2>» (<w2>) y «<s3>» (<w3>); recorta dentro de ellas`; `Aviso: la <k>.ª decisión del ✋ tiene <w> palabras; pasa de 65: una línea por decisión`; `línea <n> «<elemento>»: sin fila en «Lo nuevo, ejecutado»`; `línea <n> «<título>»: ha cambiado y su fila no`; `fila <n> «<columna>»: falta «<caso> → <salida>»`; `fila <n> «<columna>»: di qué falta para ejecutarlo («sin medir — falta <qué>»)`; `fila <n> «<columna>»: «con el código» solo vale en «Debe cumplirse» de una fila que solo lleve ADDED`; `fila <n>: no existe <ruta>`; `Lo nuevo: todo con su salida (elementos: <n>)`; `Lo nuevo: sin fallos (elementos: <n>, filas con sin medir: <k>)`; `Lo nuevo, ejecutado: la cabecera es «| Qué | Debe cumplirse | Debe fallar |»`; `Lo nuevo: nada que ejecutar`; `spec proven: sin merge.into en sdd-kit.json; pasa --base <ref>`.
- **Regla ante conflicto**: en `settings.json`, la hoja que ya existe manda sobre la de la init, salvo `autoMemoryEnabled` con `--memory-off`; en `sdd-kit.json`, `channel` y `updated` los fija la CLI, `version` la fija la CLI salvo que ya exista (la de un template), y en el resto gana el `--config`; con `sdd upgrade --mark`, `version` es la que se marca y el resto de claves se queda; en `sdd task start` y `sdd task brief`, para la primera comprobación que falla, en este orden: el directorio de `-C`, el repo, `tasks.md`, el bloque sin cerrar y la task no encontrada; un `.temp/sdd/.gitignore` que ya existe manda sobre el de la CLI; en `sdd spec retired`, un «» manda sobre las comillas invertidas que lleva dentro, y lo que va a la derecha de una `→` fuera de las comillas no se busca; en `sdd spec words`, `--base` manda sobre `merge.into`, una fila que incumple tope y saldo escribe dos líneas y cuenta una vez, y dos filas con la misma ruta se comprueban cada una con su promesa; en `sdd spec size`, el aviso de tamaño y el de decisiones del ✋ son independientes (cada uno escribe su línea aunque el total quepa), y `sdd plan size` no mira decisiones; los dos verbos salen siempre con 0 salvo el uso mal formado (sin `--artifact` u opción desconocida, 2; artefacto inexistente, 1); en `sdd spec proven`, `--base` manda sobre `merge.into`, las comillas invertidas mandan sobre el «» que las rodea, y una fila que no lleva solo `ADDED` se rige por la regla de las órdenes.

### Capacidad: `feature-flow`

#### ADDED — Lo nuevo de una spec se ejecuta antes del gate

- GIVEN una spec full o lite que da al usuario una expresión para sus permisos, `^node .*sala\.js`, que debe aceptar `node src/sala.js libres` y no `node -e "1" src/sala.js`
- WHEN el agente hace la pasada de coherencia de `sdd-spec-approval`
- THEN evalúa la expresión con una orden que debe pasar y con otra que no, escribe las dos salidas en «Lo nuevo, ejecutado», ve que la segunda pasa y corrige la expresión, o lo señala en el ✋, antes de pedir la aprobación
- AND ejecuta `sdd spec proven --artifact <spec.md>` hasta que pasa
- AND el GIVEN de cada `ADDED` se corre con el código de hoy: si ya da el THEN, el GIVEN cambia antes del gate
- AND si el `ADDED` es conducta de un agente, vale un caso de campo citado con lo que pasó, o `sin medir — falta lanzar sujetos`: no lanza ninguno antes del gate
- AND lo que no se puede ejecutar va en la tabla como `sin medir — falta <qué>`; que falte el programa que usa una expresión no es motivo si se puede evaluar sin él

### Capacidad: `spike`

#### ADDED — Un spike prueba sus objetivos antes del gate

- GIVEN la spec de un spike cuyo O1 da «mejora» si la mediana baja 5 min frente a dos referencias, 16 y 12, «faltan datos» si solo baja frente a una y «no mejora» en el resto
- WHEN el agente la lleva al gate con `sdd-spec-approval`
- THEN antes de presentarla prueba la regla con valores entre sus umbrales, y la tabla dice que toda mediana por encima de 7 y hasta 11 da «faltan datos» con cualquier muestra
- AND la regla de O1 y la decisión que desbloquea se quedan como estaban; si el agente ve otra mejor, la propone en el ✋ con lo que cambiaría
- AND una medida se prueba sobre un dato real, uno que la cumple y uno que no; sin él, `sin medir — falta <qué>`
- AND ejecuta `sdd spec proven --artifact <spec.md>` hasta que pasa; no lleva review ni delta

### Capacidad: `control-profiles`

#### ADDED — Una enmienda ejecuta lo nuevo antes de parar

- GIVEN una enmienda que añade el aviso «ábrelo con `sdd task start`» a un `ADDED` de la spec, y esa orden no crea el fichero que falta
- WHEN el agente la escribe en su sitio de `spec.md`
- THEN ejecuta la orden, corrige el aviso y pone al día la fila de ese `ADDED` en «Lo nuevo, ejecutado», con sus dos casos si ya hay código
- AND ejecuta `sdd spec proven --artifact <spec.md>` hasta que pasa antes de lo que «Un cambio a la spec aprobada es un desvío» pide para parar: el revisor de la enmienda, si lo hay, y la pregunta
- AND donde esa regla no para (`unattended`, o un AND que aplica literal una línea del dev-lead), la orden pasa antes del commit de la enmienda

## Topes de palabras

| Fichero | Medido / tope | Margen | Tope propuesto |
| --- | --- | --- | --- |
| `dist/skills/sdd-spec-approval` | 1189 / 1250 | 61 | sin cambio |
| `dist/skills/sdd-templates` | 17902 / 18010 | 108 | sin cambio |
| `dist/skills/sdd-implement` | 6425 / 6620 | 195 | sin cambio |
| `dist/skills/sdd-propose` | 8710 / 9400 | 690 | sin cambio |

El saldo de las cuatro juntas es 0 o menos (decisión 14).

## Previsión de coste

`pv1` y `pv2` no existen todavía: su precio es el de `co8`, el más parecido. Tras el primer sujeto se rehace con su coste real.

| Tanda | Sujetos (batería) | $ |
| --- | --- | --- |
| RED | 0: los cinco casos de campo; excepción al Art. I que eligió el dev-lead | 0 |
| GREEN | `pv1` y `pv2`, n = 2, con el precio de `SCENARIOS="co8" N=4` → `suma: 4 sujetos · coste previsto: 4.07 $` | 4,07 |
| REFACTOR ×2 y relanzamiento | `SCENARIOS="co8" N=6` → `suma: 6 sujetos · coste previsto: 6.11 $` | 6,11 |
| Controles tras el último REFACTOR | `SCENARIOS="co4 co7 co8 co9 sp1 g1" N=1` → `suma: 6 sujetos · coste previsto: 5.28 $` | 5,28 |
| Medición y controles tras el fix de la revisión final | `pv1`, `pv2` y `co8`, n = 1, con `SCENARIOS="co8" N=3` → `suma: 3 sujetos · coste previsto: 3.05 $` | 3,05 |
| Enmienda tras la revisión final: `pv2` n = 4, `pv1` y `co8` n = 1, al precio medido en esta campaña | 6 más, sobre 19 gastados | 3,21 |
| Enmienda del 2026-12-30: `pv2` n = 4 más con el mismo texto; pasa con 5 de 6, con el fallo dentro | 4 más, sobre 25 gastados | 1,20 |
| Enmienda del 2026-12-30: `pv2` n = 4 con el tercer texto; pasa con 4 de 4 | 4 más, sobre 29 gastados | 1,20 |
| Suma | 33 sujetos | 15,34, con 14,14 ya gastados |

## Enmiendas

- 2026-12-30 — la previsión sube de 29 a 33 sujetos: `pv2` n = 4 con el tercer texto, listón 4 de 4; si falla uno, vuelve el texto anterior y sale el AND del dato real (Task 4) — con el segundo texto, 2 de 6 ejecutaron la regla — aprobada: «1» (opción «Cuatro agentes con el texto nuevo»)

- 2026-12-30 — la previsión sube de 25 a 29 sujetos: `pv2` se repite n = 4 con el mismo texto, y su listón es 5 de 6 contando los dos anteriores (Task 4) — `pv2-2` hizo la cuenta de cabeza y con dos sujetos no se sabe si es del texto — aprobada: «1» (opción «Cuatro agentes más con el mismo texto»)

- 2026-12-29 — Scope y «Dónde se prueba»: los tests con repos van a `proven.slow.test.ts`, entra `elements.ts`, `sdd-templates` pierde quién usa cada verbo, y la previsión sube de 19 a 25 sujetos (Task 4) — la revisión final: los tests tardan 17 s y `architecture.md` los saca del pre-commit, y faltaban dos frases aprobadas que pagar con palabras y que medir — aprobada: «1» (opción «Apruebo»)
- 2026-12-29 — «Un spike prueba sus objetivos antes del gate» gana un AND: el agente avisa del tramo, pero no cambia la regla ni la decisión que desbloquea (Task 3) — en `pv2`, un sujeto cambió el veredicto y los dos cambiaron qué se hace con «faltan datos» — aprobada: «1» (opción «Apruebo»)

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| Àngel Delgado | 2026-12-29 | aprobada (opción «Apruebo») |
