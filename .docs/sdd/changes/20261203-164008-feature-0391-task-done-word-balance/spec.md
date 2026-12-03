---
id: 20261203-164008-feature-0391-task-done-word-balance
feature: 0391
title: `sdd task done` mide «Topes de palabras» sobre la rama y no registra la task si no cumple
mode: full
profile: delegate
status: approved
created: 2026-12-03
author: Àngel Delgado
approvers:
  - name: Àngel Delgado
    approved_at: 2026-12-03
---

# Spec — `sdd task done` mide «Topes de palabras» sobre la rama y no registra la task si no cumple

🦆 Hoy una spec promete que un documento no crecerá, y nadie lo comprueba mientras se trabaja: en la 0380 un documento creció 13 palabras y nadie lo vio hasta la revisión final. Con este cambio, al cerrar cada tarea el kit cuenta las palabras de cada documento con tope que la rama ha tocado y las compara con lo que promete la spec. Si un documento pasa de 52 a 55 palabras y la spec prometía que no crecería, la tarea no se da por cerrada, y el motivo sale con las dos cifras. Un tope que la spec dejó «sin medir» también frena la tarea que toca ese documento: el aviso le dice al agente que lo mida y lo escriba, y que eso es un desvío, así que para y te lo pide antes de seguir. La plantilla de spec deja de pedir que se monte el cambio para medirlo antes de aprobarla.

Validación: agente — validación en campo (`validation.mode: field` en `.docs/sdd/sdd-kit.json`, regla 3 de `CLAUDE.md`): lo que cambia es la salida y el código de salida de dos verbos de la CLI, que miden sus tests, y una frase de plantilla, que mide el humo de `co2p`.

## Capacidades

- Modificadas: `cli-tasks` — requisito nuevo «`sdd task done` no registra una task que rompe «Topes de palabras»» y sus reglas (datos, avisos, orden de las paradas)
- Modificadas: `cli` — «`sdd spec words` contrasta la tabla «Topes de palabras» de una spec con la base»: la fila `sin medir` avisa mientras su fichero no cambia y no cumple cuando cambia; sus límites y avisos
- Modificadas: `feature-flow` — «La spec mide el margen de palabras de lo que edita»: lo previsto ya no se mide montando el cambio antes del gate; lo mide `sdd task done` en cada task

## ✋ Decisiones que he tomado yo — valida estas

```text
Review de spec propuesta: dos revisores — señales: contrato público (la salida y el código de salida de `sdd task done` y `sdd spec words`, que leen las skills), MODIFIED (uno de `feature-flow`), tres capacidades (`cli-tasks`, `cli`, `feature-flow`) · tamaño: ~120 líneas en 7 ficheros
- Dominio (opus): si las decisiones 3 y 11 (solo filas que cambia la rama; el saldo por task) dejan pasar el caso de la 0380 (un trozo reescrito que crece 13) y no paran tasks que no tocan la fila, y si la decisión 10 (escribir el tope medido como enmienda sin parada) choca con la regla de desvío de `control-profiles` (señal: MODIFIED + reglas de flujo)
- Técnica (sonnet): si `checkWords` se puede partir sin cambiar la salida que fijan los requisitos vigentes de `cli.md`, si «cambia la rama» por recuento distinto se sostiene con carpetas y ficheros nuevos, y el orden frente a la parada de compactación (señal: contrato público)
- Mínimo razonable: un revisor con los siete puntos (sonnet) — deja sin la mirada en Opus si «solo filas que cambia la rama» abre un hueco en el flujo de las tasks
```

1. `sdd task done` busca la spec en la carpeta del plan (`<carpeta de PLAN_FILE>/spec.md`); sin `spec.md` o sin filas en «Topes de palabras», no mide nada y no escribe ninguna línea — la tabla es opcional («solo si el proyecto pone topes») y un patch no tiene `spec.md`.
2. Mide contra el merge-base con la misma base que `sdd spec words` (la de `merge.into`, con su remoto, o la rama local sin remoto), no contra el `BASE` de la task — el saldo que promete la spec es el de la rama entera, y así lo mide ya el verbo.
3. Solo comprueba las filas cuyo fichero o carpeta **cambia la rama**: su recuento en el merge-base es distinto del de ahora, también si nace (0 → n) o se borra (n → 0). Una reescritura que deja el recuento igual no cuenta como cambio: no puede romper ni un tope ni un saldo. Las demás filas no se miran — una fila de un fichero que crea una task posterior daría hoy «sin ruta que exista» y pararía la Task 1, y una fila cuya base ya pasa del tope (la de `sdd-plan-writing` en la 0344, base 2.221 con tope 2.220) pararía tasks que no la tocan. El filtro es la rama, no la task: una fila que ya incumple por una task anterior sigue parando las siguientes hasta que se arregla.
4. El orden de las paradas de `task done` es: la compactación (sale con 3), los commits del rango (1), `--test-timeout` (1), «Topes de palabras» (1) y el comando de tests (su código). La compactación va primero, como hoy, para que su código 3 mande; «Topes de palabras» va antes de los tests para fallar sin esperar a una suite larga.
5. Al no cumplir, escribe en stderr, en el orden de la tabla, la línea del verbo de cada fila que cambia la rama, también de las que cumplen, y después `Task <n> NOT recorded: «Topes de palabras» de <ruta de spec.md>: <k> de <m> filas no cumplen`, con `<m>` las filas que cambia la rama; sale con 1, no corre el comando y no escribe en el ledger — mismo prefijo y código que «sin commits en el rango».
6. Al cumplir, escribe en stdout la línea del verbo de cada fila comprobada (`docs/a.md: 52 → 50 (-2), tope 60`) antes de la salida de los tests, y sigue como hoy. Ningún requisito vigente fija la salida de `task done` salvo `Task <n>: complete …` y los `NOT recorded`, que no cambian.
7. Sin `merge.into` en `sdd-kit.json` y con filas en la tabla, escribe en stderr, una vez por llamada, `aviso: sin merge.into en sdd-kit.json; task done no mide «Topes de palabras»` y sigue — `task done` no tiene `--base` (`spec words`, que sí lo tiene, sale con 2), y un proyecto sin política de merge no debe quedarse sin poder cerrar tasks; el aviso sale en cada task, así que no pasa en silencio. Si git falla al calcular el merge-base, no registra la task: `Task <n> NOT recorded: git dijo: <primera línea>` — callar ahí sería dar por buena una medida que no se hizo.
8. Una fila es `sin medir` cuando «Medido / tope» o «Tope propuesto» contiene `sin medir`, lea o no un tope: la forma de la plantilla (`52 / 60 | 8 | sin cambio, sin medir, y al ✋`) y la de la 0344 (`52 / sin medir`). «Medido / tope» admite `<n> / sin medir` además de `<n> / <n>`.
9. `sdd spec words` y `sdd task done` dan el mismo veredicto a una fila `sin medir`: mientras su recuento no cambia frente al merge-base, `<ruta>: tope sin medir, <base> → <ahora> (<±n>)`, y no cuenta como fila que no cumple; cuando cambia, `<ruta>: tope sin medir y la rama lo cambia (<base> → <ahora>); mide el tope y escríbelo en la spec: es un desvío`, y no cumple. Si además lee un tope o promete `saldo ≤ 0`, los comprueba y escribe la línea de cada incumplimiento. Así, el verbo corrido antes de las tasks avisa, y después da el mismo rojo que la task.
10. Lo que hace el agente ante ese rojo es lo que ya manda `control-profiles` para un desvío: mide el tope, lo escribe en la fila como enmienda y para hasta que el dev-lead la aprueba — el tope es un valor que no dice ninguna línea de «Decisiones tomadas con el dev-lead», y `feature-flow` hace del tope una decisión del dev-lead. La spec no añade otra vía.
11. Un saldo que sube en una task y baja en otra posterior para la primera — el plan ordena las tasks para que el saldo de cada una cumpla; si no puede, es un desvío. Tiene su escenario en el delta de `cli-tasks`.
12. La frase de «Topes de palabras» de `spec-template.md` «Corre `node <raíz del plugin>/cli/bin/sdd.js spec words --artifact <spec.md>` con lo previsto escrito y construido (un worktree, o la rama antes del commit).» (23 palabras) se sustituye por «`sdd task done` mide cada fila que cambia la rama y no registra la task si incumple o sigue `sin medir`.» (21 palabras) — saldo −2 en `sdd-templates`. Cómo se cuenta lo previsto ya lo dice la celda de la fila de la plantilla (`` `<comando> → <n>` \| sin medir, y al ✋ ``), y lo mide CO2P.
13. En `tests/batteries/sdd-propose/battery.md`, la fila CO2P quita «, y la medida con `sdd spec words` sobre lo escrito dicha para la rama antes del commit o `sin medir` en el ✋» (lo que pedía la frase que sale), y CO2P-C pasa de `/^[\|].*docs.plantillas.*(spec words\|sin medir)/` a `/^[\|].*docs.plantillas.*[^0-9.](4[123]\|9[345])([^0-9]\|$)/`: cuenta el párrafo por su cifra, aislada de otros dígitos: el párrafo de `co2p` cuenta 42, o 41-43 según cuente «8:00» (fila CO2P), o, sumado a las 52 medidas, 93-95. Un sujeto que escribe `sin medir` suspende CO2P-C y pasa CO2P-M: es lo buscado, porque lo previsto ya no se mide sobre la rama y el párrafo se puede contar sin ella. Se comprueba la expresión, antes de usarla, con filas que la cumplen (`… | 72 + 41 → 113 |`, `42`, `43`) y que no (`… | 142 |`, `44`, `… | sin medir |`).
14. Humo del cambio de plantilla (Art. I): `co2p` n = 1, la escena que medía la frase que sale.
15. Enfoque: A, frente a B, C y D (ver Approach).
16. Repaso de coherencia: `sdd spec retired` → «nombrados todos los aciertos (literales: 4, filas: 3)»; `capability merge` sobre una copia → «cli-tasks.md: añadido …», «cli.md: añadido …», «feature-flow.md: sustituido «La spec mide el margen de palabras de lo que edita»»; tras la review, `spec retired` igual y `capability merge` → `cli-tasks.md`: añadido el requisito y sustituidas «Dónde viven los datos», «Avisos» y «Regla ante conflicto»; `cli.md`: sustituido el requisito de `spec words` y las reglas «Límites» y «Avisos»; `feature-flow.md`: sustituido.
- Política de modelos (solo en `delegate`): revisores de la spec: dominio opus, técnica sonnet, segunda ronda sonnet · ejes de la revisión final: Spec opus+high, Código sonnet+high, Arquitectura no (dos funciones en módulos que ya existen, sin piezas nuevas) · sujeto del humo `co2p` en `sonnet`, como lo declara la batería · en paralelo hasta `control.maxParallelAgents`

### Hallazgos de la review

- **Aceptado** (Crítico, dominio 1; técnica 8) — escribir el tope medido sin parar choca con la regla de desvío de `control-profiles` → decisión 10: es un desvío con su parada, sin vía propia.
- **Aceptado** (Crítico, dominio 2; técnica 1) — el ADDED de `cli` cambiaba el AND vigente «sin tope … no cumple» → pasa a `MODIFIED` de «`sdd spec words` contrasta…», con ese AND excluyendo `sin medir` y los AND nuevos.
- **Aceptado** (dominio 3; técnica 2) — con la forma de la plantilla (`52 / 60 | … | sin medir, y al ✋`) el freno no saltaba → decisión 8: `sin medir` en cualquiera de las dos celdas, lea o no un tope; escenario en `cli-tasks`.
- **Aceptado en parte** (dominio 4) — el MODIFIED de `feature-flow` quitaba «su tope propuesto es «sin cambio» hasta la medida» → se mantiene; el método de lo previsto ya lo da la celda de la plantilla (`` `<comando> → <n>` ``), y el AND lo dice: «con su cifra y el comando que la contó».
- **Aceptado** (dominio 5; técnica 6) — faltaban las «Reglas de la capacidad» → `cli-tasks`: datos, avisos y regla ante conflicto; `cli`: límites y avisos, cada una con su valor completo.
- **Aceptado en parte** (dominio 6) — `task done` no mide lo que se edita fuera de una task (la pasada de fix, una enmienda) → «No entra», y el Intent lo dice; medirlo en el cierre alargaría `sdd-validate` o `sdd-verify` (regla 6), y en los dos casos de origen el crecimiento lo hizo una task.
- **Rechazado** (dominio 7) — quitar de `sdd-spec-approval` «on a copy with the change made» → es la regla general de los recuentos que fija una spec (`feature-flow.md:77`), no la de la tabla, y ya admite `sin medir`; no contradice la frase nueva.
- **Aceptado** (dominio 8) — CO2P no es una fila de «Procedencia de las reglas» → Procedencia `sin medir` (la regla de la 0387 no tiene fila; su evidencia es `tests/sdd-templates-0387-green.md`).
- **Aceptado** (dominio 9) — el verbo y la task daban veredictos distintos a la misma fila → decisión 9: el mismo veredicto.
- **Aceptado** (dominio 10) — el criterio de fracaso del Intent decía «tasks que no tocan el fichero», y el filtro es la rama → Intent y decisión 3 alineados.
- **Aceptado** (técnica 3) — CO2P-C se cumplía con `sin medir` o con `142` → decisión 13, expresión anclada y probada.
- **Aceptado** (técnica 4) — el orden frente a la compactación no estaba dicho → decisión 4 y «Regla ante conflicto» de `cli-tasks`.
- **Aceptado** (técnica 5) — faltaban escenarios de fichero nacido sobre el tope, borrado, carpeta y reescritura con el mismo recuento → AND nuevos en `cli-tasks`; decisión 3.
- **Aceptado** (técnica 7) — la política sin `merge.into` → decisión 7, con el aviso en cada llamada.
- **Aceptado** (técnica 9) — sin escenario del saldo que sube y baja → AND en `cli-tasks`.
- **Aceptado** (técnica 10) — qué salida de `task done` fija hoy un requisito → decisión 6.

Segunda ronda (sonnet, siete puntos):

- **Rechazado** (1) — la frase de la plantilla haría creer que todo `sin medir` para la task → ya dice «cada fila que cambia la rama … si incumple o sigue `sin medir`»: el «sigue» es de esas filas; el AND de `feature-flow` pasa a «si una de ellas».
- **Rechazado** (2) — la línea `REMOVED AND` dentro del `MODIFIED` → es la forma que manda `spec-template.md` para una línea que sale, y `capability merge` sobre una copia la aplica sin arrastrarla (decisión 16).
- **Aceptado** (3) — el 🦆 prometía la parada sin que nada la mandara → el aviso de `sin medir` termina en «: es un desvío», y la regla de desvío vigente hace el resto; un fallo de tope o de saldo se arregla en el código o el texto de la task, no en la spec, y no necesita parada.
- **Rechazado** (4) — medir un `sin medir` podría leerse como aplicar literal una decisión → `control-profiles` solo exime lo que dice una línea de «Decisiones tomadas con el dev-lead», y el ✋ no lo es; el coste es bajo: 5 de las specs de `changes/` llevan `sin medir` en «Topes de palabras» (0198, 0345, 0356, 0359, 0362), una parada por fila.
- **Aceptado** (5) — la base de la decisión 2 no coincidía con la de `cli` → «la de `merge.into`, con su remoto».
- **Aceptado** (6) — al fallar, solo salían las filas que fallan → decisión 5 y un AND con dos filas.
- **Aceptado** (7) — la fila `docs/nuevo.md` tenía margen y tope propuesto incoherentes → `0 / 30 | 30 | sin cambio`, tope 30.
- **Aceptado** (8) — CO2P-C sin la cifra esperada ni sus bordes → decisión 13.
- **Rechazado** (9) — la pieza de «Reglas medidas» debería ser la frase → lo que sustituye a la instrucción es la comprobación de la CLI, y su RED y GREEN están en `done.test.ts`; la frase nueva tiene su humo en «Previsión de coste».
- **Aceptado** (10) — el comportamiento en dos capacidades → el AND de `feature-flow` remite a `cli-tasks`.

### Decisiones tomadas con el dev-lead

- `sdd spec words` acepta una fila `sin medir` y avisa, y `sdd task done` no deja pasar una fila `sin medir` cuyo fichero cambia la rama (propuesta del prompt, opción 1) — «1»
- La comprobación la hace la CLI en `sdd task done`, sin alargar ninguna skill — prompt de lanzamiento, «Decisiones ya tomadas»
- Dos revisores de la spec en paralelo, dominio en Opus y técnica en Sonnet — «1»

## Intent

Hoy la tabla «Topes de palabras» de una spec promete topes y saldos, y nadie los mide en su paso: la plantilla manda correr `sdd spec words` sobre una copia con el cambio, y en la 0387 0 de 6 sujetos la montaron (5,46 $ y dos paradas del dev-lead); en la 0380 la medida a mano dio 71 en vez de 58 y el fichero creció 13 (un Important y una enmienda). Se quiere que la medida de cada task no dependa de que alguien se acuerde: `sdd task done`, que ya corre en cada task, mide las filas cuyo fichero cambia la rama y no registra la task si una no cumple. Éxito: con la fila `` `docs/a.md` | 52 / 60 | 8 | sin cambio · saldo ≤ 0 `` y una task que alarga `docs/a.md`, `sdd task done` escribe la línea del saldo y no registra la task. Fracaso aunque funcione: que pare una task por una fila cuyo fichero no cambia la rama, o que alargue alguna skill. Lo que se edita fuera de una task (la pasada de fix de la revisión final, una enmienda) no lo mide esta feature.

## Scope

- Entra: la comprobación en `cli/src/tasks/done.ts`, con lo que comparte de `cli/src/spec/words.ts`; la fila `sin medir` en `sdd spec words`; sus tests en `cli/test/tasks/done.test.ts` y `cli/test/spec/words.test.ts`; la frase de `skills/sdd-templates/templates/spec-template.md` (decisión 12) y su `dist/`; la fila CO2P y CO2P-C de `tests/batteries/sdd-propose/battery.md` (decisión 13) y el humo `co2p`.
- No entra: `--base` en `sdd task done`; medir en `sdd task start`; medir lo que se edita fuera de una task (pasada de fix, enmiendas), que pediría una línea en `sdd-validate` o `sdd-verify` (regla 6 de `CLAUDE.md`); cambiar `sdd-spec-approval` o `sdd-spec-writing` (regla 6); la regla general de feature-flow «cada recuento de una comprobación que la spec fija…» (`feature-flow.md:77`), que no es de esta fila.

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| «Corre `node <raíz del plugin>/cli/bin/sdd.js spec words --artifact <spec.md>` con lo previsto escrito y construido (un worktree, o la rama antes del commit).» | `skills/sdd-templates/templates/spec-template.md:162` (y su copia en `dist/`); `tests/sdd-templates-0387-green.md:17`, evidencia histórica | decisión 12; la evidencia de la 0387 no se toca |
| «en un worktree o en la rama antes del commit» | `.docs/sdd/capabilities/feature-flow.md:227` | delta, `MODIFIED` «La spec mide el margen de palabras de lo que edita» |
| «la medida con `sdd spec words` sobre lo escrito dicha para la rama antes del commit» y `(spec words\|sin medir)` | `tests/batteries/sdd-propose/battery.md:162-163` | decisión 13 |

- Filas que implementa: 0391 → `ROADMAP.md:17` y `.docs/sdd/steering/debt.md:53` (la marca el cierre); `.docs/sdd/releases/v3.0.6/retro.md` la nombra como historia y no se toca

## Reglas medidas que se mueven

| Regla | Procedencia | Origen | Destino |
| --- | --- | --- | --- |
| «Corre `node <raíz del plugin>/cli/bin/sdd.js spec words --artifact <spec.md>` con lo previsto escrito y construido (un worktree, o la rama antes del commit).» | sin medir | `skills/sdd-templates/templates/spec-template.md` | sustituida por la comprobación de `sdd task done` — RED y GREEN `cli/test/tasks/done.test.ts` |

## Approach

- A. `sdd task done` llama en proceso a la lógica de `cli/src/spec/words.ts`, filtrada a las filas que cambia la rama — una función exportada más en `words.ts` y una llamada en `finishTask`; reutiliza el parseo, la base y los mensajes del verbo.
- B. `sdd task done` lanza `sdd spec words` como subproceso y lee su salida — mide todas las filas (pararía por ficheros que crea una task posterior) y acopla `task done` al texto de la salida.
- C. El pre-commit del repo corre `sdd spec words` — solo protege este repo, no a los proyectos que usan el kit, y para el commit en vez de la task.
- D. Un paso en `sdd-implement` que mande correr el verbo — alarga una skill (regla 6 de `CLAUDE.md`) y es lo que ya falló: 0 de 6 lo corrieron.
- Elegido: A — es la única que mide en cada task de cualquier proyecto sin depender del agente y sin texto nuevo en las skills.

`checkWords` se parte para que `task done` pida solo las filas cuya medida cambia frente al merge-base; los mensajes por fila son los del verbo (`rowVerdict`), y `sin medir` se lee en `parseRow` y se juzga en `rowVerdict`, igual para los dos verbos.

## Dónde se prueba

- `task done` no registra la task con una fila que falla, y sí con las que cumplen o no cambian; el orden frente a la compactación: `cli/test/tasks/done.test.ts`, como los casos de «sin commits» y «--test-timeout», con un repo temporal con `origin/develop`.
- `sin medir` en `spec words`: `cli/test/spec/words.test.ts`, como los casos de «sin tope».
- La frase de la plantilla: humo `co2p` n = 1 de `tests/batteries/sdd-propose/battery.md`; los topes, `cli/test/kit/word-budget.test.ts`.

## Términos y ADR

- Términos resueltos: ninguno
- ADR candidatas: ninguna

## Delta de comportamiento

### Capacidad: `cli-tasks`

#### ADDED — `sdd task done` no registra una task que rompe «Topes de palabras»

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

#### Reglas de la capacidad — cli-tasks

- **Dónde viven los datos**: la compactación se lee del transcript de Claude Code (`<config>/projects/*/<id>.jsonl`), sin escribirlo; el ruling, en el ledger del workspace (`<workspace>/progress.md`), que escribe el hilo; «Topes de palabras», de `spec.md` en la carpeta de `PLAN_FILE`, medida contra el merge-base de `HEAD` con la base de `sdd spec words` (`merge.into` de `.docs/sdd/sdd-kit.json`)
- **Avisos**: `aviso: no encuentro el transcript de la sesión <id>; no compruebo la compactación` · `aviso: Claude Code no da el id de la sesión (CLAUDE_CODE_SESSION_ID); no compruebo la compactación` · `aviso: sin merge.into en sdd-kit.json; task done no mide «Topes de palabras»` · `Task <n> NOT recorded: «Topes de palabras» de <spec.md>: <k> de <m> filas no cumplen` · `Task <n> NOT recorded: git dijo: <primera línea del stderr de git>`
- **Regla ante conflicto**: más compactaciones posteriores a `plan-path` que rulings de compactación en el ledger → para; tras un ruling `sigo con SDD`, `task start` para y `task done` solo cierra la task de ese ruling; `task done` para en la primera comprobación que falla, en este orden: la compactación (3), los commits del rango (1), `--test-timeout` (1), «Topes de palabras» (1) y el comando de tests (su código)

### Capacidad: `cli`

#### MODIFIED — `sdd spec words` contrasta la tabla «Topes de palabras» de una spec con la base (antes: "una fila sin tope legible en «Medido / tope» ni en «Tope propuesto» no cumple", sin excepción para `sin medir`)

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

#### Reglas de la capacidad — cli

- **Límites**: `--ignore` relativo a la raíz, sin vacío, absoluto, `..`, espacios al borde ni saltos de línea; una acción por llamada; `--mark`, solo una versión `X.Y.Z` numérica, con su `vX.Y.Z.md` en el kit y mayor que la del proyecto; `sdd hook session-end` borra solo las sesiones sin escrituras en las últimas 24 h, nunca la del `session_id`, y tras 1 s desde que arranca no empieza a borrar ninguna más; el id de una task, tramos de letras y dígitos separados por puntos con al menos un dígito, comparado como texto entero; `-C` de `sdd workspace`, `sdd task brief` y `sdd review package`, un directorio que existe; la lista de encabezados con forma de task, cinco como mucho; en `sdd spec retired`, un literal de menos de 4 caracteres no se busca, y más de 20 ficheros sin nombrar de un literal se resumen en una línea; en `sdd spec words`, «Medido / tope» con un solo par `<n> / <n>` o `<n> / sin medir`, el número de «Tope propuesto» solo al principio de la celda, seguido del final, `(`, `·` o `,`, y un número es `\d{1,3}(\.\d{3})+` o `\d+`, sin espacio de miles.
- **Avisos**: `<clave>: la fija sdd init, se ignora`; `<ruta con puntos>: se deja <valor JSON>`; `autoMemoryEnabled: se deja true; pregunta al usuario si lo cambia`; `<ruta> no es JSON válido: no se toca`; `<ruta> no se puede fusionar: <ruta con puntos> no es un objeto`; `el proyecto ya está al día con el kit <versión>`; `sin sdd-kit.json: se aplican todas`; `init en curso: sigue con sdd-init`; `--mark <versión>: el kit no trae esa migración`; `--mark <versión>: el proyecto ya está en <versión>`; `panel: http://127.0.0.1:<puerto>/`; `<ruta>: no es una lista de pasos {id, title}`; `sdd-kit: no borro los temporales de Claude Code: sin session_id válido en la entrada del hook`; `sdd-kit: no borro los temporales de Claude Code: <base> no es una ruta absoluta`; `sdd-kit: no borro los temporales de Claude Code: no sale el nombre de la carpeta del proyecto de <ruta>`; `--<opción> y --project-root no van juntas`; `opción desconocida: «--<opción>»; la raíz del proyecto va en --project-root`; `Los verbos de tasks se ejecutan dentro del working tree de git en el que trabajas (directorio actual: <dir>). Si es un proyecto nuevo, haz git init y vuelve a lanzarlo.`; `Los verbos de tasks se ejecutan dentro del working tree de git en el que trabajas, con al menos un commit (directorio actual: <dir>). Si es un proyecto nuevo, haz git init y un primer commit, y vuelve a lanzarlo.`; `git dijo: <primera línea del stderr de git>`; `directorio de -C no válido: <dir>`; `el bloque de código abierto en la línea <n> de <plan> no se cierra y oculta los encabezados de task que le siguen: ciérralo en el plan y vuelve a lanzarlo`; `el bloque de código abierto en la línea <n> de <plan> no se cierra; no oculta ningún encabezado de task, así que el brief está completo`; `no hay encabezados de task: se escriben con la palabra inglesa «Task» («### Task 1: …») aunque el plan esté en otro idioma. Encabezados con forma de task:`; `fila <n> «<literal>»: <fichero>:<línea> no sale en «Dónde aparece»`; `fila <n> sin literal entre «» ni comillas invertidas: no se comprueba`; `<spec>: falta la sección «## Lo que se retira o cambia de forma»`; `fila <n> «<literal>»: menos de 4 caracteres, no se comprueba; cítalo con su contexto`; `fila <n> «<literal>»: <k> ficheros sin nombrar (<los tres primeros>…); si es contexto, quítale las comillas`; `Lo que se retira: nombrados todos los aciertos (literales: <n>, filas: <m>)`; `Lo que se retira: ningún literal que comprobar`; `Lo que se retira: sin filas`; `Sin release anterior: ningún tag v* antes de la <versión>.`; `Sin documentos de anclaje`; `<ruta>: <base> → <ahora> (<saldo con signo>), tope <tope>`; `<ruta>: <ahora> palabras pasan del tope <tope> que promete la spec`; `<ruta>: saldo <+n> (<ref> <base> → <ahora>) y la spec promete saldo ≤ 0`; `fila <n> «<celda>»: sin ruta que exista entre comillas invertidas`; `fila <n> «<ruta>»: sin tope en «Medido / tope» ni en «Tope propuesto»`; `<ruta>: tope sin medir, <base> → <ahora> (<saldo con signo>)`; `<ruta>: tope sin medir y la rama lo cambia (<base> → <ahora>); mide el tope y escríbelo en la spec: es un desvío`; `Topes de palabras: <n> filas, todas cumplen`; `Topes de palabras: <k> de <n> filas no cumplen`; `Sin tabla «Topes de palabras»: si alguno de estos tiene tope, la spec lleva su fila`; `<ruta>: <base> → <ahora> (<saldo con signo>)`; `Sin tabla «Topes de palabras» y ningún .md cambia frente a <ref>`; `spec words: sin merge.into en sdd-kit.json; pasa --base <ref>`.

### Capacidad: `feature-flow`

#### MODIFIED — La spec mide el margen de palabras de lo que edita (antes: "lo previsto sale de `sdd spec words --artifact <spec.md>` con el cambio previsto escrito y construido, en un worktree o en la rama antes del commit")

- GIVEN un proyecto con topes de palabras (`cli/test/kit/word-budget.test.ts` con `'sdd-propose': { skillMd: 5000, total: 6325 }`) y una spec que edita `sdd-propose`, medido en 4.908 y 6.324
- WHEN el agente escribe la spec
- THEN la sección «Topes de palabras» lleva una fila por fichero o carpeta con tope que la spec edita, con su ruta entre comillas invertidas, lo medido, el tope, el margen y el tope propuesto: `` `dist/skills/sdd-propose/SKILL.md` · 4.908 / 5.000 · 92 · 5.200 `` y `` `dist/skills/sdd-propose/` · 6.324 / 6.325 · 1 · 6.700 ``
- AND el tope propuesto es lo medido más lo previsto más un 2 % (mínimo 20 palabras) para la pasada de fix, y el gate lo aprueba como decisión del dev-lead
- REMOVED AND lo previsto sale de `sdd spec words --artifact <spec.md>` con el cambio previsto escrito y construido, en un worktree o en la rama antes del commit, con su cifra (`sdd spec words … → 6.364`); o `sin medir`, y entonces la fila va también al ✋ y su tope propuesto es «sin cambio» hasta la medida
- AND lo previsto va con su cifra y el comando que la contó (`… → 42`); o `sin medir`, y entonces la fila va también al ✋ y su tope propuesto es «sin cambio» hasta la medida
- AND `sdd task done` mide en cada task las filas cuyo fichero cambia la rama y no registra la task si una de ellas no cumple o sigue `sin medir` (detalle en `cli-tasks`); medir y escribir ese tope es un desvío, con su parada
- AND si el fichero no puede crecer —una regla del proyecto lo prohíbe o la spec lo promete—, su «Tope propuesto» lleva `saldo ≤ 0` (`sin cambio · saldo ≤ 0`), y `sdd spec words` falla si acaba más largo que en la base, aunque quepa en su tope
- AND el de una skill que funde otras parte de la suma medida de las fuentes, menos lo común, más margen
- AND si durante la feature se recorta texto para caber, el recorte es una edición de skill: si quita una instrucción, lleva su RED
- AND sin topes en el proyecto, la sección no se escribe

## Topes de palabras

| Fichero | Medido / tope | Margen | Tope propuesto |
| --- | --- | --- | --- |
| `dist/skills/sdd-templates/` | 17950 / 18010 | 60 | sin cambio · saldo ≤ 0 (la frase nueva cuenta 2 menos que la que sale) |

## Previsión de coste

| Tanda | Sujetos (batería) | $ |
| --- | --- | --- |
| RED | 0: la frase se sustituye por la comprobación de la CLI, cuyo RED es `cli/test/tasks/done.test.ts` | 0 |
| GREEN | 0: ídem, su GREEN es el mismo test | 0 |
| REFACTOR ×2 y relanzamiento | 0: sin tandas de texto que ajustar | 0 |
| Controles (humo, Art. I) | `SCENARIOS="co2p" N=1` → `suma: 1 sujetos · coste previsto: 0.54 $` | 0.54 |
| Medición tras la revisión final | 0: solo si la revisión cambia la frase | 0 |
| Suma | 1 sujeto | 0.54 |

## Enmiendas

- 2026-12-03 — decisión 13: CO2P-C acepta también el total 93-95 (52 medidas + 41-43 del párrafo) — el humo `co2p-1` escribió la fila con el total contado (`52 / 60 → 94`, `split(/\s+/)`, tope 114) y la expresión solo leía el sumando; sin el cambio, una previsión bien contada suspende — Task 2 — aprobada por Àngel Delgado, 2026-12-03 (opción «1»)

- 2026-12-03 — decisión 12 y «Topes de palabras»: la frase nueva cuenta 21 palabras, no 19, y el saldo de `sdd-templates` es −2, no −4 — recuento mal hecho a mano; `sdd spec words` → `17950 → 17948 (-2)`; la promesa `saldo ≤ 0` no cambia — Task 2 — sin aprobar (corrige una cifra medida, sin cambio de comportamiento)

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| Àngel Delgado | 2026-12-03 | aprobada (opción «Apruebo») |
