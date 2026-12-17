---
id: 20261217-114958-feature-0396-spec-plan-size-warning
feature: 0396
title: Aviso de tamaño de la spec y el plan en la CLI
mode: full
profile: delegate
status: approved
created: 2026-12-17
author: Àngel Delgado
approvers:
  - name: Àngel Delgado
    approved_at: 2026-12-17
---

# Spec — Aviso de tamaño de la spec y el plan en la CLI

🦆 Al aprobar una spec, la CLI avisa si se ha pasado de tamaño: p. ej. «Aviso: la spec tiene 7620 palabras; pasa del umbral medido de 4875,5: sus secciones más largas son «Delta de comportamiento» (2100), «✋ Decisiones que he tomado yo — valida estas» (1900) y «Dónde se prueba» (260); recorta dentro de ellas», y marca cada decisión del ✋ de más de 65 palabras. Lo mismo para el plan (umbral 3210, sin contar la cabecera). Lo corren la pasada de coherencia de `sdd-spec-approval` y la comprobación «Proportion» de `sdd-plan-writing`. Los umbrales salen medidos de la research de la 0383, revalidados con las specs de la 3.2.x.

Validación: agente — validación en campo (`validation.mode: field` en `sdd-kit.json`): tests Vitest del verbo, el recalc y los topes de palabras; el uso real la hace a través de los tickets de `sdd-feedback`. Un humano no observaría nada que el agente no haya medido (herramienta de CLI y texto de dos skills).

## Capacidades

- Modificadas: `cli` — dos verbos nuevos de aviso de tamaño (`sdd spec size`, `sdd plan size`) con su salida y su código; el `noun` `plan` es nuevo; el requisito `--help` lista los dos verbos (MODIFIED).

## ✋ Decisiones que he tomado yo — valida estas

Review de spec propuesta: dos revisores — señales: contrato público (los verbos `sdd spec size` y `sdd plan size` los consumen `sdd-spec-approval` y `sdd-plan-writing`; el requisito `--help` enumera los verbos), reglas de capacidad sustituidas (Avisos y Dónde viven los datos de `cli`) · tamaño: ~200 líneas en ~6 ficheros. Hecha: `Review: ronda 1 20 hallazgos (20 aceptados), ronda 2 10 (10 aceptados) → review.md`; ningún Crítico rechazado.

1. Dos verbos, `sdd spec size` y `sdd plan size`, con lógica compartida en `cli/src/spec/size.ts`; `plan` es un `noun` nuevo. Dos sitios de llamada leen mejor que un `--kind`.
2. La spec se mide por el **fichero entero** (su cabecera paga: el 🦆 y «Validación:» los lee la persona en el gate); el plan, **sin la cabecera** (frontmatter y título solo los leen las herramientas). Umbrales constantes en `size.ts`: spec 4875,5, plan 3210, decisión del ✋ 65; se comparan con `>`. Salen de la research; no se calculan en vivo.
3. Siempre sale con **código 0**: es un aviso, no un fallo (como `sizeWarnings` de capacidades). Bajo umbral, línea `Tamaño: …`; por encima, `Aviso: …` con las tres secciones `##` más largas (empate por orden de aparición; con menos de tres, las que haya). Uso mal formado: exit 2; fichero inexistente: exit 1.
4. La comprobación de decisiones del ✋ (>65) solo en `sdd spec size`, independiente del total; sin ninguna decisión larga no escribe nada de decisiones. Una decisión es una línea `N. ` con sus continuaciones sangradas, solo dentro de `## ✋ Decisiones que he tomado yo — valida estas`; el `k` del aviso es el número escrito.
5. Números sin separador de miles y con coma decimal (`4875,5`, `5000`): `anchor words` y `spec words` imprimen así. No se usa una agrupación de miles.
6. Saldo combinado de las dos skills ≤ 0 (CLAUDE.md regla 6): `sdd-plan-writing` sustituye su frase «Proportion» (~40 palabras) por la llamada (~20), y `sdd-spec-approval` gana `sdd spec size` en la tirada de órdenes de la coherencia (~6 palabras); la rebaja del plan cubre el alta de la aprobación. Por fila: `sdd-plan-writing` con `saldo ≤ 0`; `sdd-spec-approval` crece dentro de su tope (1250, margen 70). Lo mide `sdd spec words` por fila en el gate.
7. Humo (Art. I): ninguna de las dos skills tiene batería, así que la edición iría por humo. Paso cambiado en cada una: insertar la llamada a un verbo. **Motivo de no medir con sujeto**: el comportamiento es del verbo, cubierto por sus tests Vitest (los escenarios del delta); el requisito «Las skills solo nombran verbos que existen» ya guarda que la llamada sea válida; un sujeto solo exhibiría que el agente teclea la orden. Previsión: 0 sujetos. Lo comprueba la lente técnica (Art. I). No es una dispensa del artículo.
8. El aviso de decisión usa ordinal («la 1.ª decisión del ✋»): `capability merge` rechaza «decisión N» en el delta. Delta probado en copia: fusiona sin perder líneas.
9. «Proportion» es texto upstream de superpowers: se **sustituye** (no se quita) por la llamada a `sdd plan size`, con la marca `<!-- kit: 0396 · sustituye: «…» -->` (única forma, la que ya usan los marcadores de la skill y acepta `kit:copies`; cuenta en el saldo de palabras). La comprobación relativa (plan vs spec) se retira a propósito: la reemplaza el umbral absoluto medido (3210, decisión R2 de la 0383); evidencia en research 0383 §3.3 (avisa en 4/7 planes). Por ser sustitución, no pide A/B (Art. IX).
10. Ignora `## ` dentro de bloques de código con fences al partir secciones. La validación «4 de 10 specs y 4 de 7 planes» no se commitea como test atado a ficheros vivos: es validación en campo. «Idioma de los nombres» de `cli` no cambia (no se reimprime en el delta).
- Política de modelos: revisores de la spec dos Sonnet (dominio, técnica), hechos; revisión final en ejes (Spec opus+high, Código sonnet+high, Arquitectura según el plan); sin sujetos; en paralelo hasta `control.maxParallelAgents` (3).

### Decisiones tomadas con el dev-lead

- Recalcular los umbrales con las full fusionadas desde la 0395 y adoptar los nuevos si cambian más de un 10 % — «1» (opción 1️⃣, 2026-12-17). Resultado en `research.md`: spec +7,46 %, plan −1,71 %, decisión +0,77 %; los tres ≤ 10 %, así que se fijan los de la 0383.

## Intent

Hoy nada avisa cuando una spec o un plan se pasan del tamaño que paga su ceremonia: la research de la 0383 (§3.3) midió el umbral pero no lo puso a correr. Una spec larga se lee peor en el gate y hace que el agente se salte más reglas (Principio 1, dev-lead 2026-10-27). Se quiere que, al escribir el plan (`sdd-plan-writing`) y al aprobar la spec (pasada de coherencia de `sdd-spec-approval`), la CLI avise del exceso y señale dónde recortar, con un umbral medido y estable. `sdd-spec-writing` no se toca en esta feature.

Éxito: el aviso aparece en las specs y planes grandes de la muestra 0383 y calla por debajo del umbral. El umbral es la suma de medianas (decisión 0383), así que la tasa esperada de aviso es alta por diseño: ~4 de 10 specs y ~4 de 7 planes de la muestra, y por ser 65 la mediana de la decisión, cerca de la mitad de las decisiones del ✋ la pasan. Es aceptable porque es un aviso, no un fallo: señala las secciones más largas para recortar, no bloquea. Anti-objetivo: que el aviso cambie el código de salida o bloquee el flujo. No se pasa el umbral a percentil: eso reabriría la decisión del dev-lead de la 0383.

## Scope

- Entra: el verbo `sdd spec size` (spec entera > 4875,5; tres secciones `##` más largas; decisiones del ✋ > 65) y `sdd plan size` (plan sin cabecera > 3210; tres secciones más largas), ambos con código 0 y el `noun` `plan` nuevo.
- Entra: el `MODIFIED` del requisito `--help` de `cli` para que enumere `spec … size` y `plan size`.
- Entra: la llamada a cada verbo desde `sdd-spec-approval` (pasada de coherencia) y `sdd-plan-writing` (comprobación «Proportion»), con `saldo ≤ 0` en cada skill.
- Entra: el delta de la capacidad `cli` (dos escenarios, el MODIFIED, y las reglas Avisos, Dónde viven los datos, Límites y Regla ante conflicto).
- No entra: que el aviso cambie el código de salida o bloquee el gate.
- No entra: recortar automáticamente, tocar las plantillas de spec/plan, o recalcular el umbral en vivo.
- Contrato de opciones: los dos verbos aceptan solo `--artifact` (no situán un proyecto ni usan git, así que no toman `--project-root`); cualquier otra opción sale con 2 y el uso (lo heredan de los requisitos genéricos de `cli`).

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| «Compare the plan's length to the spec's. A plan several times longer than the spec it implements is a transcript of the program, not a plan.» | `skills/sdd-plan-writing/SKILL.md` (comprobación «5. Proportion») | decisión 9: sustituida (no quitada) por la llamada a `sdd plan size`, marca `<!-- kit: 0396 · sustituye: «…» -->` (Art. IX, `kit:copies`); la comprobación relativa se retira a propósito (ver ✋ 9) |
| La tirada de órdenes de la pasada de coherencia de sdd-spec-approval (hoy retired y measured) gana el verbo de tamaño | skills/sdd-spec-approval/SKILL.md (§1, What is retired or changes form) | decisión 6: gana la llamada a sdd spec size; el saldo de la skill queda ≤ 0 |

- Filas que implementa: ninguna (sale de la research de la 0383, R2; no salda una fila de deuda).
- Reglas medidas que se mueven: ninguna. Evidencia: no existen `tests/batteries/sdd-plan-writing/` ni `tests/batteries/sdd-spec-approval/`, así que ninguna de las dos skills tiene «Procedencia de las reglas» (confirmado también por `sdd spec measured`, que no lista reglas suyas).

## Approach

- A — Verbo CLI que mide y avisa, llamado por las dos skills. Cuesta un módulo `cli/src/spec/size.ts` (funciones puras de partición y conteo, se prueban solas) y un `plan` noun; reusa la partición de secciones de `measure.mjs` de la 0383, con el añadido de ignorar los `## ` dentro de fences.
- B — Avisar desde un test del gate (`word-budget.test.ts`). Descartado: corre en CI, no en la sesión que escribe; el aviso tiene que llegar al agente en la coherencia y el self-review, no en el rojo del cierre.
- C — Umbral calculado en vivo sumando medianas en cada ejecución. Descartado: la muestra cambia cada día, el aviso sería inestable y caro; el umbral es un valor medido que se refija por decisión.
- Elegido: A — es lo que pide la R2 de la 0383, llega al agente cuando puede recortar, y el umbral estable es barato y reproducible.

El elegido fija: dos verbos con lógica compartida; umbrales constantes comparados con `>`; salida sin separador de miles estilo `sizeWarnings`; código 0 siempre; la comprobación del ✋ solo en la spec e independiente del total; `## ` dentro de fences no abre sección.

## Dónde se prueba

- aviso de tamaño y de decisión del ✋ de la spec: unitario en `cli/test/kit/`, con specs sintéticas de recuento conocido, al nivel del verbo (los escenarios ADDED del delta `cli`): bordes de 1 y 2 secciones, empate, spec sin ✋, decisión en continuaciones, lista `1.` en otra sección que no avisa.
- aviso de tamaño del plan: igual, con planes sintéticos, incluidas la cabecera que no cuenta, un fence con `## x` y un plan sin `##`, y plan = 3210 sin aviso.
- registro del `noun` `plan` y `--help` con los dos verbos: unitario en `cli/test/kit/` (el MODIFIED del requisito `--help`).
- tope absoluto de cada skill: `cli/test/kit/word-budget.test.ts`, que mide `dist/skills/<skill>/SKILL.md` (2220 y 1250), como apuntan las filas. El `saldo ≤ 0` de `sdd-plan-writing` lo comprueba `sdd spec words` por su fila en el gate.
- umbrales acertados (4 de 10 specs y 4 de 7 planes de la muestra 0383): validación en campo — se corren los verbos sobre la muestra y se contrasta el conjunto que avisa (research 0383 §3.3); se registra, no se commitea un test atado a ficheros vivos.

## Términos y ADR

- Términos resueltos: ninguno.
- ADR candidatas: ninguna.

## Delta de comportamiento

### Capacidad: `cli`

#### MODIFIED — La CLI se ejecuta con Node y sin dependencias

- GIVEN el plugin instalado y Node 22.18.0 o posterior en el `PATH`, sin pnpm, moon ni proto
- WHEN se ejecuta `node "<raíz del plugin>/cli/bin/sdd.js" --help`
- THEN lista cada verbo (`capability index|check|merge`, `decision check|index`, `roadmap check|publish|causes`, `id next|claim`, `merge`, `estimation log|report`, `init`, `upgrade`, `session tokens`, `watch subagent|command`, `hook session-start|session-end`, `task start|done|brief`, `review package|comments`, `workspace`, `ledger rulings`, `lock run`, `spec retired|words|measured|size`, `plan size`, `anchor words`) con una línea de ayuda, y sale con 0
- AND `cli/package.json` no tiene `dependencies`, y el plugin no necesita `pnpm install` para ejecutar ningún verbo

#### ADDED — `sdd spec size` avisa del tamaño de una spec y de sus decisiones largas

- GIVEN una spec con cabecera (frontmatter, `# título` y 🦆, 300 palabras antes del primer `##`) y las secciones `## Intent` (200), `## Delta de comportamiento` (2.600), `## ✋ Decisiones que he tomado yo — valida estas` (1.800) con las decisiones numeradas `1.` de 80 palabras y `2.` de 40, y `## Dónde se prueba` (100): el fichero entero suma 5.000
- WHEN se ejecuta `node sdd.js spec size --artifact <spec.md>`
- THEN escribe `Aviso: la spec tiene 5000 palabras; pasa del umbral medido de 4875,5: sus secciones más largas son «Delta de comportamiento» (2600), «✋ Decisiones que he tomado yo — valida estas» (1800) y «Intent» (200); recorta dentro de ellas`
- AND escribe `Aviso: la 1.ª decisión del ✋ tiene 80 palabras; pasa de 65: una línea por decisión`, y ninguna para la 2.ª (40 ≤ 65)
- AND sale con 0: es un aviso, no un fallo
- AND con el fichero entero en 4.800 palabras (≤ 4875,5) escribe `Tamaño: la spec tiene 4800 palabras, no pasa de 4875,5`, y aun así avisa de la 1.ª decisión; sale con 0
- AND una spec sin ninguna sección `##` (todo es cabecera) cuenta ese total; si pasa de 4875,5, el `Aviso:` no nombra ninguna sección
- AND una decisión de 70 palabras repartida en una línea `3.` y dos de continuación sangradas cuenta como una (70 > 65, avisa), y una lista `1. …` dentro de `## Dónde se prueba` no es una decisión y no avisa: solo cuentan las `N. ` de dentro de `## ✋ Decisiones que he tomado yo — valida estas`
- AND con una sola sección `##` nombra solo esa; con dos, las dos; en un empate de palabras, el orden es el de aparición en el fichero
- AND sin la sección `## ✋ Decisiones que he tomado yo — valida estas`, no escribe ninguna línea de decisiones
- AND con un artefacto que no existe escribe `no existe el artefacto: <ruta>` y sale con 1; sin `--artifact`, o con una opción desconocida, sale con 2 y el uso

#### ADDED — `sdd plan size` avisa del tamaño de un plan

- GIVEN un plan con `## 2. Tasks` (3.000), `## 4. Self-review` (300) y `## 1. Decisiones técnicas` (200), una cabecera (frontmatter y `# título`, lo anterior al primer `##`) de 400 palabras, y dentro de «2. Tasks» un bloque de código con una línea `## comentario`
- WHEN se ejecuta `node sdd.js plan size --artifact <plan.md>`
- THEN escribe `Aviso: el plan tiene 3500 palabras sin la cabecera; pasa del umbral medido de 3210: sus secciones más largas son «2. Tasks» (3000), «4. Self-review» (300) y «1. Decisiones técnicas» (200); recorta dentro de ellas`, y sale con 0
- AND la cabecera no cuenta (3.500 es la suma de las `##`, no 3.900) y la línea `## comentario` dentro del fence no abre una sección
- AND con las `##` sumando 3.200 palabras (≤ 3210) escribe `Tamaño: el plan tiene 3200 palabras sin la cabecera, no pasa de 3210`, y con exactamente 3.210 escribe esa misma línea y no avisa (`>`); sale con 0
- AND un plan sin ninguna sección `##` cuenta 0 palabras sin la cabecera
- AND `sdd plan size` no comprueba decisiones del ✋
- AND con un artefacto que no existe escribe `no existe el artefacto: <ruta>` y sale con 1; sin `--artifact`, o con una opción desconocida, sale con 2 y el uso

#### Reglas de la capacidad — `cli`

- **Dónde viven los datos**: `sdd init` escribe `.claude/settings.json`, `.claude/hooks/sdd-kit-loaded.mjs`, `.gitignore` y `.docs/sdd/sdd-kit.json` del proyecto; la versión, de `.claude-plugin/plugin.json` del kit; el bloque de settings, de su constante en `cli/src/init/`, y el hook, de `hooks/project/` del kit. `sdd upgrade` lee las migraciones de `skills/sdd-upgrade/references/migrations/` del kit cargado y escribe `.docs/sdd/sdd-kit.json`, o, con `--project-hook`, el hook y su entrada en settings. `sdd hook session-start` escribe la marca de la sesión en la carpeta temporal del sistema. `sdd hook session-end` lee el JSON de stdin, `CLAUDE_CODE_TMPDIR` y `CLAUDE_PROJECT_DIR`, borra esa marca y su `.warned`, y solo borra subcarpetas de `<CLAUDE_CODE_TMPDIR o la carpeta temporal del sistema>/claude/<carpeta del proyecto>/`. `sdd spec retired` lee la spec de `--artifact` y busca con `git grep` en el working tree de la raíz, ficheros sin seguimiento incluidos salvo los de `.gitignore`, y sin los eventos y las ADR de `.docs/sdd/`, los `tests/*.md` de un kit de skills, lo generado ni la propia spec; el atributo `linguist-generated` sale de `git check-attr`. `sdd anchor words` lee los documentos de anclaje de hoy del disco y los de la release anterior del tag `v*` con `git show`. `sdd spec words` lee la tabla «Topes de palabras» de la spec de `--artifact`, `merge.into` de `.docs/sdd/sdd-kit.json`, lo de hoy del disco de `--project-root` y lo de la base, el merge-base de `HEAD` con la ref, con `git ls-tree` y `git cat-file --batch`; `sdd spec measured` lee la spec de `--artifact` (su «Lo que se retira o cambia de forma» y las líneas `- Entra:` y `- Entra, si el RED lo exhibe:` de su `## Scope`), cada `tests/batteries/*/battery.md` del disco de `--project-root` y si existen `skills/<n>/` o `tests/batteries/<n>/`, sin git. `sdd spec size` y `sdd plan size` leen la spec o el plan de `--artifact`, sin git; sus umbrales (spec 4875,5 por el fichero entero, plan 3210 sin la cabecera anterior al primer `##`, decisión del ✋ 65) son constantes en `cli/src/spec/size.ts`, medidos en la research de la 0383 y revalidados con las specs de la 3.2.x (feature 0396).
- **Límites**: `--ignore` relativo a la raíz, sin vacío, absoluto, `..`, espacios al borde ni saltos de línea; una acción por llamada; `--mark`, solo una versión `X.Y.Z` numérica, con su `vX.Y.Z.md` en el kit y mayor que la del proyecto; `sdd hook session-end` borra solo las sesiones sin escrituras en las últimas 24 h, nunca la del `session_id`, y tras 1 s desde que arranca no empieza a borrar ninguna más; el id de una task, tramos de letras y dígitos separados por puntos con al menos un dígito, comparado como texto entero; `-C` de `sdd workspace`, `sdd task brief` y `sdd review package`, un directorio que existe; la lista de encabezados con forma de task, cinco como mucho; en `sdd spec measured`, un literal de menos de 4 caracteres no empareja y el nombre de skill solo se busca en `Regla`, una línea `- No entra:` no cuenta y un nombre entre comillas invertidas sin `/` ni extensión es skill solo si existe su carpeta; de una línea `- Entra:`, con sus líneas de continuación sangradas, solo cuenta lo que va entre comillas invertidas o entre «»; una tabla de «Procedencia de las reglas» sin las columnas `Regla`, `Origen` y `Escenarios` no lista nada; en `sdd spec retired`, un literal de menos de 4 caracteres no se busca, y más de 20 ficheros sin nombrar de un literal se resumen en una línea; en `sdd spec words`, «Medido / tope» con un solo par `<n> / <n>` o `<n> / sin medir`, el número de «Tope propuesto» solo al principio de la celda, seguido del final, `(`, `·` o `,`, y un número es `\d{1,3}(\.\d{3})+` o `\d+`, sin espacio de miles; en `sdd spec size` y `sdd plan size`, el umbral se compara con `>` (igual al umbral no avisa), las tres secciones más largas se rankean solo entre las `##` y con menos de tres se nombran las que haya, por orden de aparición en caso de empate, una línea `## ` dentro de un bloque de código con fences no abre sección, y una decisión del ✋ es una línea `N. ` con sus continuaciones sangradas, el `k` es el número escrito, y solo cuentan las de dentro de `## ✋ Decisiones que he tomado yo — valida estas`; las palabras se cuentan con `split(/\s+/)` sin vacíos (`countWords`, como el resto de la CLI), la línea del `##` cuenta dentro de las palabras de su sección, y la cuenta de una decisión incluye su token `N.`; abren y cierran fences tanto ``` como `~~~`, un fence sin cerrar deja el resto como código y no abre más secciones, y un fichero sin ninguna `##` no tiene secciones que nombrar.
- **Avisos**: `<clave>: la fija sdd init, se ignora`; `<ruta con puntos>: se deja <valor JSON>`; `autoMemoryEnabled: se deja true; pregunta al usuario si lo cambia`; `<ruta> no es JSON válido: no se toca`; `<ruta> no se puede fusionar: <ruta con puntos> no es un objeto`; `el proyecto ya está al día con el kit <versión>`; `sin sdd-kit.json: se aplican todas`; `init en curso: sigue con sdd-init`; `--mark <versión>: el kit no trae esa migración`; `--mark <versión>: el proyecto ya está en <versión>`; `panel: http://127.0.0.1:<puerto>/`; `<ruta>: no es una lista de pasos {id, title}`; `sdd-kit: no borro los temporales de Claude Code: sin session_id válido en la entrada del hook`; `sdd-kit: no borro los temporales de Claude Code: <base> no es una ruta absoluta`; `sdd-kit: no borro los temporales de Claude Code: no sale el nombre de la carpeta del proyecto de <ruta>`; `--<opción> y --project-root no van juntas`; `opción desconocida: «--<opción>»; la raíz del proyecto va en --project-root`; `Los verbos de tasks se ejecutan dentro del working tree de git en el que trabajas (directorio actual: <dir>). Si es un proyecto nuevo, haz git init y vuelve a lanzarlo.`; `Los verbos de tasks se ejecutan dentro del working tree de git en el que trabajas, con al menos un commit (directorio actual: <dir>). Si es un proyecto nuevo, haz git init y un primer commit, y vuelve a lanzarlo.`; `git dijo: <primera línea del stderr de git>`; `directorio de -C no válido: <dir>`; `el bloque de código abierto en la línea <n> de <plan> no se cierra y oculta los encabezados de task que le siguen: ciérralo en el plan y vuelve a lanzarlo`; `el bloque de código abierto en la línea <n> de <plan> no se cierra; no oculta ningún encabezado de task, así que el brief está completo`; `no hay encabezados de task: se escriben con la palabra inglesa «Task» («### Task 1: …») aunque el plan esté en otro idioma. Encabezados con forma de task:`; `fila <n> «<literal>»: <fichero>:<línea> no sale en «Dónde aparece»`; `fila <n> sin literal entre «» ni comillas invertidas: no se comprueba`; `<spec>: falta la sección «## Lo que se retira o cambia de forma»`; `fila <n> «<literal>»: menos de 4 caracteres, no se comprueba; cítalo con su contexto`; `fila <n> «<literal>»: <k> ficheros sin nombrar (<los tres primeros>…); si es contexto, quítale las comillas`; `Lo que se retira: nombrados todos los aciertos (literales: <n>, filas: <m>)`; `Lo que se retira: ningún literal que comprobar`; `Lo que se retira: sin filas`; `sin reglas medidas candidatas`; `<batería> · <escenarios> · «<regla>»`; `Sin release anterior: ningún tag v* antes de la <versión>.`; `Sin documentos de anclaje`; `<ruta>: <base> → <ahora> (<saldo con signo>), tope <tope>`; `<ruta>: <ahora> palabras pasan del tope <tope> que promete la spec`; `<ruta>: saldo <+n> (<ref> <base> → <ahora>) y la spec promete saldo ≤ 0`; `fila <n> «<celda>»: sin ruta que exista entre comillas invertidas`; `fila <n> «<ruta>»: sin tope en «Medido / tope» ni en «Tope propuesto»`; `<ruta>: tope sin medir, <base> → <ahora> (<saldo con signo>)`; `<ruta>: tope sin medir y la rama lo cambia (<base> → <ahora>); mide el tope y escríbelo en la spec: es un desvío`; `Topes de palabras: <n> filas, todas cumplen`; `Topes de palabras: <k> de <n> filas no cumplen`; `Sin tabla «Topes de palabras»: si alguno de estos tiene tope, la spec lleva su fila`; `<ruta>: <base> → <ahora> (<saldo con signo>)`; `Sin tabla «Topes de palabras» y ningún .md cambia frente a <ref>`; `spec words: sin merge.into en sdd-kit.json; pasa --base <ref>`; `no existe el artefacto: <ruta>`; `Tamaño: la spec tiene <n> palabras, no pasa de 4875,5`; `Tamaño: el plan tiene <n> palabras sin la cabecera, no pasa de 3210`; `Aviso: la spec tiene <n> palabras; pasa del umbral medido de 4875,5: sus secciones más largas son «<s1>» (<w1>), «<s2>» (<w2>) y «<s3>» (<w3>); recorta dentro de ellas`; `Aviso: el plan tiene <n> palabras sin la cabecera; pasa del umbral medido de 3210: sus secciones más largas son «<s1>» (<w1>), «<s2>» (<w2>) y «<s3>» (<w3>); recorta dentro de ellas`; `Aviso: la <k>.ª decisión del ✋ tiene <w> palabras; pasa de 65: una línea por decisión`.
- **Regla ante conflicto**: en `settings.json`, la hoja que ya existe manda sobre la de la init, salvo `autoMemoryEnabled` con `--memory-off`; en `sdd-kit.json`, `channel` y `updated` los fija la CLI, `version` la fija la CLI salvo que ya exista (la de un template), y en el resto gana el `--config`; con `sdd upgrade --mark`, `version` es la que se marca y el resto de claves se queda; en `sdd task start` y `sdd task brief`, para la primera comprobación que falla, en este orden: el directorio de `-C`, el repo, `tasks.md`, el bloque sin cerrar y la task no encontrada; un `.temp/sdd/.gitignore` que ya existe manda sobre el de la CLI; en `sdd spec retired`, un «» manda sobre las comillas invertidas que lleva dentro, y lo que va a la derecha de una `→` fuera de las comillas no se busca; en `sdd spec words`, `--base` manda sobre `merge.into`, una fila que incumple tope y saldo escribe dos líneas y cuenta una vez, y dos filas con la misma ruta se comprueban cada una con su promesa; en `sdd spec size`, el aviso de tamaño y el de decisiones del ✋ son independientes (cada uno escribe su línea aunque el total quepa), y `sdd plan size` no mira decisiones; los dos verbos salen siempre con 0 salvo el uso mal formado (sin `--artifact` u opción desconocida, 2; artefacto inexistente, 1).

## Topes de palabras

| Fichero | Medido / tope | Margen | Tope propuesto |
| --- | --- | --- | --- |
| `dist/skills/sdd-plan-writing/SKILL.md` | 2125 / 2220 | 95 | sin cambio · `saldo ≤ 0` |
| `dist/skills/sdd-spec-approval/SKILL.md` | 1180 / 1250 | 70 | sin cambio |

## Enmiendas

- Ninguna.

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| Àngel Delgado | 2026-12-17 | aprobada (opción «Apruebo») |
