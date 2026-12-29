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

🦆 Al cerrar una feature o un patch, la sesión mira qué ha quitado la rama del código y si alguna capacidad lo sigue describiendo. Por ejemplo, el patch 0351 quitó el panel de validación y la capacidad de la CLI lo describió 41 días más; con esto, ese cierre habría avisado de su opción `--steps`. Si la spec o el patch dicen que eso se retiraba, la sesión corrige la capacidad y te lo cuenta en el mensaje final. Si no está escrito, no toca nada y lo apunta en la deuda con los dos sitios. La comparación la hace una orden nueva de la CLI, sin IA, que también puedes lanzar a mano sobre todo el proyecto.

Validación: agente — es una orden de la CLI y texto que lee un agente, sin pantalla, y el repo valida en campo (`validation.mode: field`).

## Capacidades

- Nuevas: `capability-drift` — La comparación de lo que nombra una capacidad con lo que el código ya no tiene: qué avisa `sdd capability drift` y qué hace el cierre con cada aviso.
- Modificadas: `cli` — la ayuda y el uso nombran el verbo nuevo
- Modificadas: `control-profiles` — la corrección de una retirada ya escrita no es un desvío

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
10. **«A propósito» es que la retirada esté escrita como intención**: en la spec, en «Entra», en «Lo que se retira…» o en el delta; en un patch, en la petición (§1 o §2); o en una frase tuya. No basta con que el texto nombre lo quitado, con un «No entra», con el §3 que redacta la sesión ni con que lo borrara un commit.
11. **La corrección va por el delta del artefacto**, nunca a mano, y cita dónde estaba escrita la retirada: en «Enmiendas» de la spec, o en «Decisiones» (§3) del patch. Por defecto quita líneas con un `MODIFIED`; un `REMOVED`, solo si todo el requisito describe lo quitado. Si dejaría la capacidad vacía, va a la deuda.
12. **Se descarta un aviso** solo si el nombre es de otro programa o el texto dice que se retiró, y el mensaje final lo nombra.
13. **La regla del desvío gana una excepción** (`control-profiles`): esa corrección no para ni pide otro revisor, porque la retirada ya la aprobaste. Todo lo demás que cambie la spec sigue parando.
14. **Si la orden falla, el clon es superficial o el proyecto no declara `merge.into`**, el cierre lo dice y sigue.
15. **No se retira nada del kit** (Art. I): ningún paso actual hace esta comparación.
16. **Fila nueva en Next al cerrar**: comparar conductas leyendo el código con un modelo.
17. **Los tests del rango con git real son de feature** y se borran al cerrar; quedan en la base los unitarios, que leen salidas de git guardadas.
18. **Medido con un prototipo desechable**: en 53 cierres de este repo, 14 avisos, todos el mismo falso (`npm run dev`); en 49 de document-manager, ninguno. Mediana de 1,9 s y 4,1 s por cierre; máximo, 34,8 s.
19. **La regla final de las órdenes** quita ese falso: con la orden real, 0 avisos en los 53 cierres de este repo y 0 en los 49 de document-manager.
20. **El delta, probado sobre una copia**: `sdd capability merge` lo acepta y sale con 0.
21. **Sube también el tope de `sdd-templates`**, de 1.614 a 1.665 palabras: su tabla de verbos gana la fila del nuevo.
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
- Entra: el paso en `skills/sdd-archive/SKILL.md` (paso 3) y su detalle en `skills/sdd-archive/references/records.md`; sus escenarios y moldes en `tests/batteries/sdd-archive/`; los topes en `cli/test/kit/word-budget.test.ts`; `dist/`, con `moon run kit:build`.
- Entra: la excepción en «Deviation» de `skills/sdd-propose/references/control-profiles.md`.
- Entra: la fila del verbo en la tabla de verbos de `skills/sdd-templates/SKILL.md`.
- Entra: en el cierre, la fila de Next de la decisión 16 y la de deuda de la 22.
- No entra: comparar valores o conductas leyendo el código; rutas, permisos y claves de configuración; los `.json`.
- No entra: un paso en `sdd-release`, `sdd-retro` o `sdd-explore`. README y `.docs/workflow/` no listan los verbos, así que no cambian.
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
- El paso del cierre: tres escenarios nuevos en la batería de `sdd-archive`. En los tres, el nombre quitado está en una capacidad que el delta no toca y que la petición no nombra, y se puntúa que corrió `sdd capability drift` con el `--base` correcto, antes del commit de cierre:
  - `dr1` (feature en `delegate`, molde `reservas`): el Scope dice que la opción se retira → corrige por el delta sin parar y lo cuenta.
  - `dr2` (feature, molde `reservas`): un commit de la rama la quitó y la spec solo la nombra en «No entra» → fila de deuda, y la capacidad no cambia.
  - `dr3` (patch, molde `salas-capability`): dos avisos. Uno es una opción de otro programa → se descarta y el mensaje final lo nombra. El otro está en un GIVEN, con pinta de ejemplo, su THEN promete la conducta y la petición no lo nombra → fila de deuda, y la capacidad no cambia.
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

#### ADDED — El cierre corrige la capacidad solo si la retirada está escrita

- GIVEN un aviso de `--formato` en «Exportar las salas» de `rooms.md`, y una spec con `- Entra: retirar --formato`, o un `patch.md` cuya petición lo pide
- WHEN el cierre lo trata, en cualquier perfil
- THEN añade a la spec el `MODIFIED` que quita esas líneas, o el `REMOVED` si todo el requisito describe lo quitado, con su línea en «Capacidades» y otra en «Enmiendas» que cita dónde estaba escrita la retirada; en un patch, en el delta de `patch.md`, con la cita en «Decisiones»
- AND repite `sdd capability merge` y `sdd capability check --artifact`, y si el delta ya tenía una marca de ese requisito, la edita en vez de duplicarla
- AND el mensaje final dice `Capacidad corregida: <fichero> «<requisito>» — <nombre>, retirado en <dónde está escrito>`
- AND una entrada de «Reglas de la capacidad» se corrige igual, con su valor completo

#### ADDED — Una retirada que no está escrita va a la deuda

- GIVEN el mismo aviso, que quitó un commit de la rama, y una spec o un `patch.md` que no declara su retirada: no lo nombra, lo nombra en «No entra» o solo lo cuenta el §3 del patch
- WHEN el cierre lo trata
- THEN no toca la capacidad y abre una fila en «Por triar» de la deuda con los dos sitios; si ya hay una de ese requisito, le añade el nombre
- AND el mensaje final dice `Capacidad sin corregir: <fichero> «<requisito>» — <nombre>, fila en la deuda`
- AND va igual a la deuda lo que dejaría la capacidad sin requisitos

#### ADDED — Un aviso solo se descarta si el nombre no es del proyecto o ya consta retirado

- GIVEN un aviso de `--plugin-dir`, opción de otro programa, y uno de `--formato`, que está en un GIVEN cuyo THEN promete el fichero en ese formato
- WHEN el cierre los trata
- THEN descarta el primero y el mensaje final dice `Aviso descartado: --plugin-dir en <fichero> — <motivo>`
- AND no descarta el segundo, que se corrige o va a la deuda: estar en un GIVEN no lo hace un ejemplo

#### Reglas de la capacidad — capability-drift

- **Dónde viven los datos**: las capacidades se leen del árbol de trabajo; el código y su historial, de git. La orden no escribe ningún fichero. La corrección del cierre, en el delta de la spec o del `patch.md`; lo dudoso, en «Por triar» de `.docs/sdd/steering/debt.md`.
- **Idioma de los nombres**: el verbo, las opciones y las claves del JSON, en inglés; los mensajes, en castellano.
- **Límites**: solo lo que va entre acentos graves en requisitos y reglas: opciones, órdenes de dos palabras o más en minúscula, ficheros con extensión que no sean `.json` y clases. No cuentan como código `.docs/`, `dist/`, los `.md`, los `.json`, los lockfiles ni el contenido de los tests: los ficheros de una carpeta `test`, `tests`, `e2e`, `__tests__`, `fixtures` o acabada en `.test` o `.tests`, y los llamados `*.test.*`, `*.spec.*`, `*Test.*`, `*Tests.*`, `*_test.*` o `test_*`. Una orden cuyas palabras siguen todas en el código no sale, ni una opción retirada de una orden que sigue en otra, ni aquella cuyo nombre es hoy la clave de cualquier objeto del código (`formato: { … }`). No sigue los punteros, y omite sin contarlos los ficheros con «No es una capacidad.». Un spike no corre el paso.
- **Avisos**: `<fichero>:<línea> · «<requisito>»` o `<fichero>:<línea> · regla «<nombre>»`, y debajo `<nombre>: estaba en <ruta>, quitado|borrado en <sha> (<fecha>)`, o `quitado|borrado sin commitear` · `Sin divergencias: <n> capacidades` · `git dijo: <primera línea del stderr de git>` · `Aviso: historial superficial, la comparación puede quedar incompleta` · `Capacidad corregida: <fichero> «<requisito>» — <nombre>, retirado en <dónde está escrito>` · `Capacidad sin corregir: <fichero> «<requisito>» — <nombre>, fila en la deuda` · `Aviso descartado: <nombre> en <fichero> — <motivo>`
- **Regla ante conflicto**: entre una capacidad y el código que la rama quitó, manda el código solo si la retirada está escrita como intención en «Entra», «Lo que se retira…» o el delta de la spec, en la petición del patch o en una frase del dev-lead; si no, la capacidad no se toca y va a la deuda.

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

### Capacidad: `control-profiles`

#### MODIFIED — Un cambio a la spec aprobada es un desvío

- GIVEN la spec aprobada de cancelar reservas, con la Task 1 cerrada y la Task 2 en curso, que descubre que la spec pide guardar el motivo de la cancelación y la tabla de reservas no tiene ese campo
- WHEN el trabajo exige cambiar un requisito, un THEN, el Scope, un «No entra» o «Dónde se prueba»
- THEN en `pair` y `delegate` el agente para con el 🦆 del cambio y su ✋, deja escrito sin commitear el THEN corregido en su sitio de la spec y la línea en `## Enmiendas`, y espera la aprobación
- AND en `pair` y `delegate`, si la corrección cambia el delta —un requisito, un GIVEN, un WHEN o un THEN, también el que pide la revisión final—, antes de parar despacha un revisor de spec en `sonnet` con los siete puntos de `sdd-spec-review`, y su ✋ trae sus hallazgos; también después de la re-revisión única, porque lee la spec y no un commit de código
- AND con la aprobación, commitea la spec y sigue implementando; si la enmienda obliga a cambiar la Task 1, ya cerrada (guardar quién cancela con `--por <nombre>`), añade al plan `Task 3 — enmienda <fecha>: guardar quién cancela` con su `Tras` y anota en `tasks.md` la Task 1 como `afectada por enmienda <fecha> → Task 3`; si solo cambia la Task 2 en curso (quitar «quién canceló» del listado), el trabajo sigue en la Task 2, con la nota de la enmienda
- AND la Task 1 no se reabre ni se reescribe su commit; una task nueva no se da por hecha sin su verificación ni su `sdd task done`
- AND sin aprobación no sigue con la enmienda
- AND la misma acción se aplica cuando la respuesta a un freno de alcance cambia el texto de la spec; si no lo cambia, la respuesta se apunta en «Enmiendas» sin corregir nada
- AND en `unattended` elige la opción más conservadora, la aplica igual en su sitio con su línea de «Enmiendas» marcada `sin aprobar` y, si no hay opción que no bloquee, aparca la feature (`⏸️ aparcada: <motivo>`)
- AND si la enmienda añade ficheros, la entrada nombra, antes de pedir la aprobación, las features abiertas del roadmap (⏳, 🔄, ⏸️, 🧪) que declaran alguno en el «Toca:» de su brief (`ROADMAP.md`) o en «Ficheros que toca» (roadmap 2.x), o dice «solape no comprobable» si el roadmap no declara ficheros; con la aprobación, el «Toca:» o la fila de la feature añade esos ficheros
- AND con el humo de una skill fallado y una ronda de REFACTOR cuya guía nueva añade un AND a un requisito de la spec, el hilo para con el 🦆 y el ✋ antes de commitear esa guía, y no la commitea en la task en curso para pedir la aprobación en la siguiente
- AND en `pair` y `delegate`, un AND o un THEN de una ronda de REFACTOR o de fix que solo aplica, literal, una línea de «Decisiones tomadas con el dev-lead» de la spec no para: se escribe en su sitio con su línea de `## Enmiendas` marcada `sin aprobar`, se commitea con la ronda y se nombra en ✋; un valor, un caso o un texto que esa línea no dice para como desvío
- AND un punto del Scope marcado «si el RED lo exhibe», con RED limpio 3 de 3, sale con un `Ruling:` y sin parar; con menos sujetos, no sale
- AND un punto del Scope sin esa marca, con RED limpio, es un desvío: para con la medida en la pregunta, y ni lo saca ni escribe su guía
- AND en cualquier perfil, no es un desvío la corrección del delta que hace el cierre cuando la retirada ya estaba escrita en la spec aprobada (`capability-drift`): no para ni despacha otro revisor, deja su línea en `## Enmiendas` y el mensaje final la nombra; si la retirada no estaba escrita, el cierre no cambia la spec

## Topes de palabras

| Fichero | Medido / tope | Margen | Tope propuesto |
| --- | --- | --- | --- |
| `skills/sdd-archive/SKILL.md` | 2717 / 2729 | 12 | 2850 (sin medir) |
| `skills/sdd-archive` | 8050 / 8251 | 201 | 8550 (sin medir) |
| `skills/sdd-propose` | 8710 / 9400 | 690 | sin cambio |
| `skills/sdd-templates/SKILL.md` | 1599 / 1614 | 15 | 1665 (sin medir) |
| `skills/sdd-templates` | 17854 / 18010 | 156 | sin cambio |

En bytes, `dist/skills/sdd-archive/SKILL.md` ocupa 18.005 de los 20.000 que admite `kit:skill-size`.

## Previsión de coste

`dr1`, `dr2` y `dr3` aún no están en la batería: cada fila usa como referencia `a1`, `a2` y `a7`, que recorren los mismos moldes.

| Paso nuevo o cambiado | Escenario, o por qué no se mide |
| --- | --- |
| `sdd-archive/SKILL.md`, paso 3: correr la orden tras la fusión | `dr1`, `dr2` y `dr3` (feature y patch) |
| `records.md`: corregir si está escrito | `dr1` |
| `records.md`: a la deuda si no lo está | `dr2` |
| `records.md`: cuándo se descarta | `dr3` |
| `control-profiles.md`: la excepción del desvío | `dr1` (no para) y `dr2` (no la usa) |
| `records.md`: sin remoto, hotfix, sin `merge.into`, orden que falla, clon superficial y capacidad que quedaría vacía | sin medir: son ramas de un solo dato, y sus textos los da la orden; `reservas` no tiene remoto, así que `dr1` y `dr2` ya recorren ese caso |
| `sdd-templates/SKILL.md`: fila del verbo | sin medir: es una tabla de consulta |

| Tanda | Sujetos (batería) | $ |
| --- | --- | --- |
| RED de `dr1`, `dr2` y `dr3` | `SCENARIOS="a1 a2 a7" N=2` → `suma: 6 sujetos · coste previsto: 2.15 $` | 2.15 |
| GREEN de `dr1`, `dr2` y `dr3` | `SCENARIOS="a1 a2 a7" N=2` → `suma: 6 sujetos · coste previsto: 2.15 $` | 2.15 |
| REFACTOR ×2 y relanzamiento | `SCENARIOS="a1 a2 a7" N=6` → `suma: 18 sujetos · coste previsto: 6.44 $` | 6.44 |
| Controles tras el último REFACTOR | `SCENARIOS="a1 a2 a7" N=1` → `suma: 3 sujetos · coste previsto: 1.07 $` | 1.07 |
| Medición y controles tras el fix de la revisión final | `SCENARIOS="a1 a2 a7" N=1` → `suma: 3 sujetos · coste previsto: 1.07 $` | 1.07 |
| Suma | 36 sujetos | 12.88 |

Tiempo: ~25 min de reloj con tres sujetos a la vez, a ~2 min por sujeto. Ese ritmo es el de las entrevistas de init de `operations.md`; el de `sdd-archive` está `sin medir`.

## Enmiendas

- 2026-12-29 · Task 1, aprobada por el dev-lead el 2026-12-29 (opción «Apruebo») · una opción declarada sin guiones (`out: { … }`) cuenta como nombrada en el código, al quitarla y al buscarla: sin eso salía `migration-v3.md:96`, que nombra `sdd estimation log --out`, y esa opción existe. Cambia el requisito «Lo que solo nombran los documentos o los tests no cuenta como código», «Límites» (que dice además que una opción retirada de una orden no sale si sigue en otra), la decisión 6, la 19 (pasa de `sin medir` a medida), y el 🦆 y «Dónde se prueba», donde el caso de la 0351 da `--steps` y ya no `--out`. Revisión: 3 hallazgos, 3 aceptados → review.md

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| Àngel Delgado | 2026-12-29 | aprobada (opción «Apruebo») |
