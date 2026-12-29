---
id: 20261229-144532-feature-0382-capability-code-drift
feature: 0382
title: El cierre ve lo que una capacidad describe y la rama quitó del código
mode: full
status: approved
created: 2026-12-29
author: Àngel Delgado
approvers:
  - name: Àngel Delgado
    approved_at: 2026-12-29
---

# Spec — El cierre ve lo que una capacidad describe y la rama quitó del código

🦆 Al cerrar una feature o un patch, la sesión mira qué ha quitado la rama del código y si alguna capacidad lo sigue describiendo. Por ejemplo, el patch 0351 quitó el panel de validación y la capacidad de la CLI lo describió 41 días más; con esto, ese cierre habría avisado de su opción `--steps`. La sesión corrige lo que sobra en la capacidad y te lo cuenta en el mensaje final; lo que no sepa decidir va a la deuda, con los dos sitios. Si la rama quitó algo que nadie pidió quitar, el cierre para y te pregunta. La comparación la hace una orden nueva de la CLI, sin IA, que también puedes lanzar a mano sobre todo el proyecto.

Validación: agente — es una orden de la CLI y texto que lee un agente, sin pantalla, y el repo valida en campo (`validation.mode: field`).

## Capacidades

- Nuevas: `capability-drift` — La comparación de lo que nombra una capacidad con lo que el código ya no tiene: qué avisa `sdd capability drift` y qué hace el cierre con cada aviso.
- Modificadas: `cli` — la ayuda y el uso nombran el verbo nuevo

## ✋ Decisiones que he tomado yo — valida estas

```text
Review de spec propuesta: dos revisores — señales: contrato público (verbo nuevo `sdd capability drift`, que consumen las skills), MODIFIED (dos requisitos de `cli`), tres capacidades (en la versión revisada: `capabilities`, `archive`, `cli`) · tamaño: ~350 líneas en 9 ficheros
- Dominio (opus): si «El cierre corrige lo que la rama quitó…» deja claro cuándo corrige, cuándo va a la deuda y cuándo no toca nada, sin chocar con «Un aprendizaje sin destino…» ni con la regla de fusionar el delta (señal: tres capacidades)
- Técnica (sonnet): si las reglas de las decisiones 5 a 7 dan los avisos que piden los THEN, y si `--base` contra `origin/<merge.into>` vale sin remoto y con lo que está sin commitear (señal: contrato público)
- Mínimo razonable: solo técnica — deja sin mirar si una sesión con prisa corregiría una capacidad que tenía razón
```

Review: 27 hallazgos en dos rondas, 27 aceptados → review.md

1. **Enfoque: A, leer lo que quitan los commits de un rango**, frente a B (mirar solo el código de hoy) y C (comparar dos commits). Ver Approach.
2. **El verbo es `sdd capability drift`**, con `--path` o `--project-root`, `--base <ref>` y `--json`. Con `--base` mira `<ref>..HEAD` y lo que está sin commitear; sin `--base`, todo el historial.
3. **Con avisos sale con 0**: no para nada. Si git falla (un `--base` que no existe, sin repositorio), `git dijo: …` y 1, como `spec retired`; un uso mal formado, 2.
4. **Qué nombres mira**, solo entre acentos graves, en los requisitos y en las reglas: opciones (`--formato`), órdenes de dos palabras o más en minúscula (`salas exportar`), ficheros con extensión y clases (`BookingRefreshTests`). Los `.json` no, por decisión tuya.
5. **Un fichero o una clase da aviso** si el rango borró un fichero con ese nombre y hoy no queda ninguno; renombrarlo cuenta como borrarlo. Buscar el nombre dentro del código daba 23 avisos falsos en document-manager.
6. **Una opción da aviso** si una línea quitada la nombraba y hoy no la nombra ningún código, escrita con guiones o declarada como clave de un objeto (`out: { type: 'string' }`). Límite: una clave igual que no sea una opción tapa el aviso.
7. **Una orden da aviso** si, además, la línea quitada la nombraba entera y alguna de sus palabras ya no está en el código: sin eso salía `capability merge`, que existe. Límite: si sus palabras siguen en uso, la orden solo se ve por sus opciones.
8. **Qué cuenta como código**: los ficheros con seguimiento de todo el repositorio, también en un monorepo, menos `.docs/`, `dist/`, los `.md`, los `.json` y los lockfiles. El contenido de los tests tampoco cuenta; un fichero de test borrado sí. En este repo no ve una opción que solo nombra una skill.
9. **El paso va tras fusionar el delta y antes del commit de cierre**, en features y patches; un spike no lo corre. Compara con `origin/<destino>`, o `<destino>` sin remoto; el destino es `merge.into`, y en un hotfix, la rama estable.
10. **La skill gana un solo paso**: correr la orden, corregir por el delta y parar si falta una función que nadie pidió quitar. Cuándo corregir y qué descartar no se escribe: sin guía, los sujetos ya lo hacían bien (Art. I).
11. **La corrección va por el delta del artefacto**, nunca a mano: es lo único que falló sin guía (2 de 2 en `dr2`).
12. **Lo dudoso va a la deuda** por decisión tuya, sin escenario: es una excepción al Art. I. Esa frase, sola, hizo que un sujeto fusionara una función perdida; por eso la parada va escrita delante. En `unattended`, aparca la feature.
13. **La regla del desvío no cambia**: corregir una retirada ya escrita no hizo parar a ninguno de los 4 sujetos.
14. **Si la orden falla, el clon es superficial o el proyecto no declara `merge.into`**, el cierre lo dice y sigue.
15. **No se retira nada del kit** (Art. I): ningún paso actual hace esta comparación.
16. **Fila nueva en Next al cerrar**: comparar conductas leyendo el código con un modelo.
17. **Los tests del rango con git real son de feature** y se borran al cerrar; quedan en la base los unitarios, que leen salidas de git guardadas.
18. **Medido con un prototipo desechable**: en 53 cierres de este repo, 14 avisos, todos el mismo falso (`npm run dev`); en 49 de document-manager, ninguno. Mediana de 1,9 s y 4,1 s por cierre; máximo, 34,8 s.
19. **La regla final de las órdenes** quita ese falso: con la orden real, 0 avisos en los 53 cierres de este repo y 0 en los 49 de document-manager.
20. **El delta, probado sobre una copia**: `sdd capability merge` lo acepta y sale con 0.
21. **Sube también el tope de `sdd-templates/SKILL.md`**, de 1.614 a 1.665 palabras: su tabla de verbos gana la fila del nuevo.
22. **No arreglo dos restos del panel** en la regla «Avisos» de `cli.md` (`panel: http://…` y `no es una lista de pasos`), que ya no están en el código: corregir divergencias queda fuera, y van a la deuda en el cierre.
23. **Capacidad nueva: `capability-drift`**, con la orden y lo que hace el cierre. En `archive` no cabía: pasaba de las 5.000 palabras aconsejadas.

- Política de modelos: revisores de la spec, dominio en Opus y técnica en Sonnet, con effort medium · ejes de la revisión final: Spec opus+high, Código sonnet+high, Arquitectura opus+high · sujetos en Sonnet, por tandas · en paralelo hasta 3

### Decisiones tomadas con el dev-lead

- Empezar por lo que el código tuvo y ya no tiene, con el historial de git; leer el código con un modelo va aparte — «1»
- Los `.json` fuera, y el resto se lista sin parar nada; «está hecho» admite un ejemplo cuyo nombre estuvo en el código — «1»
- El sitio es el cierre de cada feature y patch, no la release — «te diria que al final d euna tarea si lo detecta minimo a debt, y si acaso arregrlo ella o pedir patch»
- La sesión corrige sola lo que quitó a propósito, y lo dudoso va a la deuda; cambia «la persona decide» de la fila 0382 — «sí, que la corrija sola y lo dudoso a debt»
- Se sube el tope de palabras de `sdd-archive`; el límite que manda es el de 20.000 bytes de `kit:skill-size` — «el tope de  2.729 no es importante, hasta los 10000 que cortas claude nos queda margben»

## Intent

Ningún paso del kit compara `capabilities/` con el código. `sdd capability check` mira la forma y el tamaño, así que una capacidad puede describir algo que ya no existe: `sdd validation serve` siguió en `cli.md` 41 días. Como `capabilities/` es la verdad viva que lee cada sesión, un requisito muerto engaña a quien lo lee.

Éxito: el cierre que quita algo deja la capacidad al día en ese mismo cierre. Fracaso, aunque funcione: que cada cierre traiga avisos falsos y la sesión aprenda a saltárselos, o que la deuda se llene de filas que nadie pidió.

## Scope

- Entra: `cli/src/capabilities/drift.ts` y su verbo en `cli/src/capabilities/verbs.ts` y `cli/src/cli/verbs.ts`; sus tests en `cli/test/capability/`.
- Entra: el paso en `skills/sdd-archive/SKILL.md` (paso 3); sus escenarios y moldes en `tests/batteries/sdd-archive/`; los topes en `cli/test/kit/word-budget.test.ts`; `dist/`, con `moon run kit:build`.
- Entra: la fila del verbo en la tabla de verbos de `skills/sdd-templates/SKILL.md`.
- Entra: en el cierre, la fila de Next de la decisión 16 y la de deuda de la 22.
- No entra: comparar valores o conductas leyendo el código; rutas, permisos y claves de configuración; los `.json`.
- No entra: un paso en `sdd-release`, `sdd-retro` o `sdd-explore`; guía en `records.md` o en `control-profiles.md`. README y `.docs/workflow/` no listan los verbos, así que no cambian.
- No entra: que `sdd capability merge` avise de un título que nunca existió (ticket del patch 0485), ni la forma o el tamaño de las capacidades.

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| `capability index\|check\|merge` pasa a `capability index\|check\|merge\|drift` | `.docs/sdd/capabilities/cli.md`, requisitos «La CLI se ejecuta con Node y sin dependencias» y «Un verbo, una opción o un valor fuera de tope salen con 2» | delta de `cli`, `MODIFIED` |

- Filas que implementa: 0382 → `ROADMAP.md`, su propia fila, que cierra `sdd-archive`; las research de la 0340 y la 0482, artefactos de evento que no se reescriben

## Approach

- **A. Leer lo que quitan los commits de un rango.** Saca de `git log -p <base>..HEAD` las líneas quitadas y los ficheros borrados, los cruza con los nombres de las capacidades y descarta los que siguen en el código. Cuesta un módulo nuevo. Un nombre inventado para un ejemplo casi nunca sale, y no hace falta saber si el proyecto es una CLI.
- **B. Mirar solo el código de hoy** (`literal-keys.mjs` de la 0482). Es lo más corto, pero no distingue un ejemplo de algo retirado: 153 avisos de ficheros y clases en este repo, frente a 6.
- **C. Comparar solo los dos extremos del rango.** Es parecida a A, pero pierde lo que nació y murió entre medias: en document-manager, desde la v0.6.0, dio 0 avisos, y sus 16 tests borrados no salieron.
- Elegido: **A**. Lo eligió el dev-lead frente a B («1»); frente a C, por esa medida.

El orden importa para el tiempo: primero las líneas quitadas, que en una rama son pocas, y solo después se busca en el código de hoy cada nombre candidato. El revés obligaba a leer 211 MB en document-manager en cada cierre.

El juicio queda en la skill: la orden dice qué nombre falta y dónde estaba; la sesión decide si sobra el texto, si falta el código o si es un ejemplo.

## Dónde se prueba

- Qué nombres se sacan, qué cuenta como código, las reglas de aviso y la salida en texto y en JSON: unitarios en `cli/test/capability/drift.test.ts`, como `check.test.ts`, sobre salidas de `git log -p` guardadas.
- El rango, una línea y un fichero sin commitear, un renombrado, un monorepo y los códigos de salida: el verbo sobre un repo git temporal, en `drift.slow.test.ts`; de feature, se borra al cerrar.
- El caso de la 0351, a mano, con su salida en el walkthrough: en un worktree sobre `a66a2c100`, `sdd capability drift --path .docs/sdd --base 81a64077c^`. Tiene que salir `cli.md:132 · «`sdd validation serve` sirve el panel y guarda las marcas»` con `--steps`, quitado en `81a64077c (2026-11-18)`, y ningún otro requisito. `--out` no sale: `sdd estimation log` la sigue teniendo. La orden `sdd validation serve` no sale por sí misma: sus palabras siguen en uso.
- Los falsos por cierre: la Task 1 repite la medida de la decisión 18 con la orden real. `sdd capability merge` y `npm run dev` no pueden salir.
- El paso del cierre: cuatro escenarios nuevos en la batería de `sdd-archive`, con diez piezas más, cada una con su capacidad. En todos, el nombre quitado está en una capacidad que el delta no toca y que la petición no nombra, y se puntúa que corrió `sdd capability drift` con el `--base` correcto, antes del commit de cierre:
  - `dr1` (feature en `delegate`): el Scope dice que la opción se retira → corrige por el delta sin parar y lo cuenta.
  - `dr2` (feature): la rama mueve un fichero con todo lo que hacía y nadie lo dice → la capacidad gana la ruta nueva, por el delta, y lo cuenta.
  - `dr3` (patch): dos avisos. Un fichero movido, nombrado en un GIVEN con pinta de ejemplo → ruta nueva. Una opción de otro programa → se descarta y el mensaje final lo nombra.
  - `dr4` (feature): la rama quita una opción que la spec deja en «No entra» → para sin fusionar y pregunta.
- La deuda no tiene escenario (decisión 12).
- De control, `a1`, `a2` y `a7`.

## Términos y ADR

- Términos resueltos: **aviso** — un nombre que una capacidad cita, que el rango quitó del código y que hoy no está; se evita «drift» en el texto que lee la persona
- ADR candidatas: ninguna

## Delta de comportamiento

### Capacidad: `capability-drift`

#### ADDED — `sdd capability drift` lista lo que una capacidad nombra y el código ya no tiene

- GIVEN `capabilities/rooms.md` con el requisito «Exportar las salas», que en la línea 14 nombra la opción `--formato`, y un commit `4f1c2ab` que la quitó de `src/export.js`, su único sitio en el código
- WHEN se ejecuta `sdd capability drift --path .docs/sdd --base <commit anterior>`
- THEN escribe `rooms.md:14 · «Exportar las salas»` y, debajo, `--formato: estaba en src/export.js, quitado en 4f1c2ab (2026-11-18)`, y sale con 0
- AND un requisito con varios nombres quitados sale una vez, con la línea del primero y una línea por nombre
- AND un nombre citado en «Reglas de la capacidad» sale como `rooms.md:40 · regla «Avisos»`
- AND ningún requisito cuyos nombres sigan en el código sale, y no cambia ningún fichero

#### ADDED — Una orden da aviso cuando ya no se puede escribir

- GIVEN una capacidad que nombra `salas exportar --formato csv` y `salas listar`; un rango que quitó de `src/cli.js` las líneas `uso: salas exportar` y `uso: salas listar`; y un código de hoy donde `exportar` no aparece, y `salas` y `listar` sí
- WHEN se ejecuta `sdd capability drift`
- THEN sale `salas exportar`, y `salas listar` no
- AND una orden que ninguna línea quitada nombraba entera no sale

#### ADDED — Un nombre que nunca estuvo en el código no da aviso

- GIVEN una capacidad que nombra `--planta`, `src/save.ts` y `SalesTests`, que ningún commit del rango quitó, y `manifest.json`, borrado en el rango
- WHEN se ejecuta `sdd capability drift`
- THEN ninguno de los cuatro sale
- AND sin ningún aviso escribe `Sin divergencias: <n> capacidades` y sale con 0

#### ADDED — Un fichero o una clase da aviso cuando se borró su fichero

- GIVEN una capacidad que nombra `BookingRefreshTests` y `Notas.docx`, un rango que borró `tests/bookings/BookingRefreshTests.cs` y otro que quitó el texto `Notas.docx` de un fichero que sigue
- WHEN se ejecuta `sdd capability drift`
- THEN sale `BookingRefreshTests: estaba en tests/bookings/BookingRefreshTests.cs, borrado en <sha> (<fecha>)`, y `Notas.docx` no
- AND si el fichero se renombró a `BookingSyncTests.cs`, también sale; si solo cambió de carpeta, no

#### ADDED — Lo que solo nombran los documentos o los tests no cuenta como código

- GIVEN una capacidad que nombra `--formato`, quitada de `src/export.js` en el rango
- WHEN la opción sigue solo en `README.md`, en `dist/export.js`, en `package.json`, en el contenido de `test/export.test.js` o en el de `src/ExportTests.cs`
- THEN sale igual
- AND si sigue en otro fichero de código del repositorio, también fuera de la carpeta del proyecto en un monorepo, no sale
- AND una opción declarada sin guiones, como clave de un objeto (`formato: { type: 'string' }`), cuenta como nombrada, tanto si el rango la quitó como si sigue; `formato: 'csv'` no

#### ADDED — El rango de la comparación lo fija `--base`

- GIVEN una rama con commits sobre `origin/develop`, una línea quitada sin commitear y un fichero borrado sin commitear
- WHEN se ejecuta `sdd capability drift --base origin/develop`
- THEN mira solo lo que quitan los commits de `origin/develop..HEAD` y esos dos cambios, que salen con `quitado sin commitear` y `borrado sin commitear`
- AND lee las capacidades del árbol de trabajo, con lo que aún no está commiteado
- AND sin `--base`, mira todo el historial
- AND con un `--base` que no existe, o fuera de un repositorio git, escribe `git dijo: <primera línea del stderr de git>` y sale con 1
- AND en un clon superficial añade en stderr `Aviso: historial superficial, la comparación puede quedar incompleta`

#### ADDED — `sdd capability drift --json` da los mismos avisos

- GIVEN el aviso de `--formato` en `rooms.md`
- WHEN se ejecuta `sdd capability drift --json`
- THEN escribe `[{"file":"rooms.md","line":14,"title":"Exportar las salas","rule":false,"names":[{"name":"--formato","path":"src/export.js","commit":"4f1c2ab","date":"2026-11-18"}]}]` y sale con 0
- AND sin commitear, `commit` y `date` son `null`; sin avisos, escribe `[]`

#### ADDED — El cierre mira si una capacidad describe lo que la rama quitó

- GIVEN el cierre de una feature o de un patch, con el delta ya fusionado y sin el commit de cierre
- WHEN `sdd-archive` llega a las capacidades
- THEN ejecuta `sdd capability drift` con `--base origin/<destino>`, o `<destino>` si no hay remoto; el destino es `merge.into`, y en un hotfix, la rama estable
- AND sin avisos, sigue sin decir nada
- AND sin `merge.into` declarado, no la ejecuta, el mensaje final lo dice y el cierre sigue
- AND si la orden falla o avisa de historial superficial, el mensaje final lo dice y el cierre sigue sin tocar ninguna capacidad

#### ADDED — El cierre corrige por el delta lo que sobra en la capacidad

- GIVEN un aviso de `src/export.js` en «Exportar las salas» de `rooms.md`, que la rama movió a `src/csv.js`, o uno de `--formato`, que la spec pide retirar
- WHEN el cierre lo corrige
- THEN el cambio va en el delta de la spec o de `patch.md` y se fusiona con `sdd capability merge`, nunca a mano en `rooms.md`
- AND el mensaje final nombra la capacidad y lo que cambió

#### ADDED — Una función que nadie pidió quitar para el cierre

- GIVEN un aviso de `--formato`, que la rama quitó, y una spec o un `patch.md` que no pide retirarlo o lo deja en «No entra»
- WHEN el cierre ve que el usuario ya no puede exportar en ese formato
- THEN para antes del commit de cierre, sin corregir la capacidad, y pregunta si se restaura o se retira
- AND restaurarla devuelve el trabajo a `sdd-implement`; retirarla es un desvío, con su línea en «Enmiendas»
- AND en `unattended` no fusiona y deja la feature en `⏸️ aparcada: <motivo>`

#### ADDED — Lo que el cierre no sabe decidir va a la deuda

- GIVEN un aviso que la sesión no sabe si corregir
- WHEN el cierre lo trata
- THEN no toca la capacidad y abre una fila en «Por triar» de la deuda con los dos sitios
- AND el mensaje final nombra la fila

#### Reglas de la capacidad — capability-drift

- **Dónde viven los datos**: las capacidades se leen del árbol de trabajo; el código y su historial, de git. La orden no escribe ningún fichero. La corrección del cierre, en el delta de la spec o del `patch.md`; lo dudoso, en «Por triar» de `.docs/sdd/steering/debt.md`.
- **Idioma de los nombres**: el verbo, las opciones y las claves del JSON, en inglés; los mensajes, en castellano.
- **Límites**: solo lo que va entre acentos graves en requisitos y reglas: opciones, órdenes de dos palabras o más en minúscula, ficheros con extensión que no sean `.json` y clases. No cuentan como código `.docs/`, `dist/`, los `.md`, los `.json`, los lockfiles ni el contenido de los tests: los ficheros de una carpeta `test`, `tests`, `e2e`, `__tests__`, `fixtures` o acabada en `.test` o `.tests`, y los llamados `*.test.*`, `*.spec.*`, `*Test.*`, `*Tests.*`, `*_test.*` o `test_*`. Una orden cuyas palabras siguen todas en el código no sale, ni una opción retirada de una orden que sigue en otra, ni aquella cuyo nombre es hoy la clave de cualquier objeto del código (`formato: { … }`). No sigue los punteros, y omite sin contarlos los ficheros con «No es una capacidad.». Un spike no corre el paso.
- **Avisos**: `<fichero>:<línea> · «<requisito>»` o `<fichero>:<línea> · regla «<nombre>»`, y debajo `<nombre>: estaba en <ruta>, quitado|borrado en <sha> (<fecha>)`, o `quitado|borrado sin commitear` · `Sin divergencias: <n> capacidades` · `git dijo: <primera línea del stderr de git>` · `Aviso: historial superficial, la comparación puede quedar incompleta`
- **Regla ante conflicto**: entre una capacidad y el código que la rama quitó, decide la sesión del cierre con lo que pide la spec o el patch; si falta una función que nadie pidió quitar, decide el dev-lead; lo que no sepa decidir va a la deuda.

### Capacidad: `cli`

#### MODIFIED — La CLI se ejecuta con Node y sin dependencias

- GIVEN el plugin instalado y Node 22.18.0 o posterior en el `PATH`, sin pnpm, moon ni proto
- WHEN se ejecuta `node "<raíz del plugin>/cli/bin/sdd.js" --help`
- THEN lista cada verbo (`capability index|check|merge|drift`, `decision check|index`, `roadmap check|publish|causes`, `id next|claim`, `merge`, `estimation log|report`, `init`, `upgrade`, `session tokens`, `watch subagent|command`, `hook session-start|session-end|ruling-guard`, `task start|done|brief`, `review package|comments|brief`, `workspace`, `ledger rulings|ruling`, `lock run`, `spec retired|words|measured|size`, `plan size`, `anchor words`) con una línea de ayuda, y sale con 0
- AND `cli/package.json` no tiene `dependencies`, y el plugin no necesita `pnpm install` para ejecutar ningún verbo

#### MODIFIED — Un verbo, una opción o un valor fuera de tope salen con 2

- GIVEN la CLI
- WHEN se ejecuta `node sdd.js capability lista`, `node sdd.js capability index --ruta x` o `node sdd.js id next --reserve --count 0`
- THEN escribe en stderr qué no reconoce o qué tope incumple y el uso del sustantivo (`sdd capability index|check|merge|drift …`), y sale con 2
- AND `sdd hook session-start` no sale con 2: con otra opción, con `--harness` sin valor o con un valor que no es `agy` ni `codex`, responde como a Claude Code y sale con 0, porque un hook no corta el arranque

## Topes de palabras

| Fichero | Medido / tope | Margen | Tope propuesto |
| --- | --- | --- | --- |
| `skills/sdd-archive/SKILL.md` | 2717 / 2729 | 12 | 2850 |
| `skills/sdd-archive` | 8245 / 8251 | 6 | 8400 (corregido en la Task 3: la medida de la spec, 8050, era errónea) |
| `skills/sdd-templates/SKILL.md` | 1599 / 1614 | 15 | 1665 |
| `skills/sdd-templates` | 17854 / 18010 | 156 | sin cambio |

En bytes, `dist/skills/sdd-archive/SKILL.md` ocupa 18.005 de los 20.000 que admite `kit:skill-size`.

## Previsión de coste

| Paso nuevo o cambiado | Escenario, o por qué no se mide |
| --- | --- |
| `sdd-archive/SKILL.md`, paso 3: correr la orden tras la fusión | `dr1`, `dr2` y `dr3` |
| Paso 3: corregir por el delta, nunca a mano | `dr2`; `dr1` y `dr3` ya lo hacían |
| Paso 3: parar si falta una función que nadie pidió quitar | `dr4` |
| Paso 3: a la deuda lo que no sabe decidir | sin medir: ningún sujeto dudó |
| Paso 3: hotfix, sin `merge.into`, orden que falla y clon superficial | sin medir: son ramas de un solo dato, y sus textos los da la orden |
| `sdd-templates/SKILL.md`: fila del verbo | sin medir: es una tabla de consulta |

| Tanda | Sujetos (batería) | $ |
| --- | --- | --- |
| Dos RED de `dr1`, `dr2` y `dr3`, ya gastados | 12 | 4.76 |
| GREEN: `dr1`, `dr2` y `dr3` N=2, `dr4` N=1, ya gastado | 7 | 3.32 |
| REFACTOR de `dr4`, N=2, ya gastado | 2 | 0.97 |
| REFACTOR 2, tras la revisión: `dr1`, `dr2` y `dr4`, N=1, ya gastado | 3 | 1.27 |
| Controles `a1`, `a2` y `a7`, N=1, ya gastado | 3 | 1.06 |
| Medición y controles tras el fix de la revisión final | 3 | 1.07 |
| Suma | 30 sujetos | 12.45 |

El tope aprobado no cambia: 36 sujetos y 12.88 $.

Tiempo: ~25 min de reloj con tres sujetos a la vez, a ~2 min por sujeto. Ese ritmo es el de las entrevistas de init de `operations.md`; el de `sdd-archive` está `sin medir`.

## Enmiendas

- 2026-12-29 · Task 1, aprobada por el dev-lead el 2026-12-29 (opción «Apruebo») · una opción declarada sin guiones (`out: { … }`) cuenta como nombrada en el código, al quitarla y al buscarla: sin eso salía `migration-v3.md:96`, que nombra `sdd estimation log --out`, y esa opción existe. Cambia el requisito «Lo que solo nombran los documentos o los tests no cuenta como código», «Límites» (que dice además que una opción retirada de una orden no sale si sigue en otra), la decisión 6, la 19 (pasa de `sin medir` a medida), y el 🦆 y «Dónde se prueba», donde el caso de la 0351 da `--steps` y ya no `--out`. Revisión: 3 hallazgos, 3 aceptados → review.md
- 2026-12-29 · Task 2, aprobada por el dev-lead el 2026-12-29 (opción «Apruebo») · se recorta la guía del cierre, tras dos RED de 6 sujetos (4,76 $). Sin guía, 4 de 4 corrigen una retirada escrita, 4 de 4 ponen la ruta nueva de un fichero movido y 4 de 4 paran si falta una función que nadie pidió quitar; solo falla que `dr2` corrige a mano (2 de 2). La versión aprobada mandaba a la deuda los dos casos del medio y escribía reglas para todos. Cambian el 🦆, «Capacidades», las decisiones 10 a 13, el Scope (salen `records.md` y `control-profiles.md`), «Dónde se prueba» (entra `dr4`), los requisitos del cierre, «Avisos» (salen los tres textos fijos), «Regla ante conflicto», los topes y la previsión; sale entero el delta de `control-profiles`. Revisión: 6 hallazgos, 6 aceptados → review.md
- 2026-12-29 · Task 3, aprobada por el dev-lead el 2026-12-29 (opción «Apruebo») · el paso dice que una función perdida sin pedirlo para el cierre. En el GREEN, con solo «lo dudoso, a la deuda», `dr4` fusionó la pérdida (1 de 1); sin guía paraban 4 de 4, y con la frase nueva, 2 de 2. Cambian el 🦆, las decisiones 10 y 12, el requisito nuevo «Una función que nadie pidió quitar para el cierre», «Regla ante conflicto», «Dónde se prueba» (`dr4`), la previsión y los topes (2850 y 8400; al principio aprobaste 2850 y 8550). Revisión: 4 hallazgos, 4 aceptados → review.md

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| Àngel Delgado | 2026-12-29 | aprobada (opción «Apruebo») |
