# Capacidad — capability-drift

## Propósito

La comparación de lo que nombra una capacidad con lo que el código ya no tiene: qué avisa `sdd capability drift` y qué hace el cierre con cada aviso.

## Requisitos

### `sdd capability drift` lista lo que una capacidad nombra y el código ya no tiene

- GIVEN `capabilities/rooms.md` con el requisito «Exportar las salas», que en la línea 14 nombra la opción `--formato`, y un commit `4f1c2ab` que la quitó de `src/export.js`, su único sitio en el código
- WHEN se ejecuta `sdd capability drift --path .docs/sdd --base <commit anterior>`
- THEN escribe `rooms.md:14 · «Exportar las salas»` y, debajo, `--formato: estaba en src/export.js, quitado en 4f1c2ab (2026-11-18)`, y sale con 0
- AND un requisito con varios nombres quitados sale una vez, con la línea del primero y una línea por nombre
- AND un nombre citado en «Reglas de la capacidad» sale como `rooms.md:40 · regla «Avisos»`
- AND ningún requisito cuyos nombres sigan en el código sale, y no cambia ningún fichero

### Una orden da aviso cuando ya no se puede escribir

- GIVEN una capacidad que nombra `salas exportar --formato csv` y `salas listar`; un rango que quitó de `src/cli.js` las líneas `uso: salas exportar` y `uso: salas listar`; y un código de hoy donde `exportar` no aparece, y `salas` y `listar` sí
- WHEN se ejecuta `sdd capability drift`
- THEN sale `salas exportar`, y `salas listar` no
- AND una orden que ninguna línea quitada nombraba entera no sale

### Un nombre que nunca estuvo en el código no da aviso

- GIVEN una capacidad que nombra `--planta`, `src/save.ts` y `SalesTests`, que ningún commit del rango quitó, y `manifest.json`, borrado en el rango
- WHEN se ejecuta `sdd capability drift`
- THEN ninguno de los cuatro sale
- AND sin ningún aviso escribe `Sin divergencias: <n> capacidades` y sale con 0

### Un fichero o una clase da aviso cuando se borró su fichero

- GIVEN una capacidad que nombra `BookingRefreshTests` y `Notas.docx`, un rango que borró `tests/bookings/BookingRefreshTests.cs` y otro que quitó el texto `Notas.docx` de un fichero que sigue
- WHEN se ejecuta `sdd capability drift`
- THEN sale `BookingRefreshTests: estaba en tests/bookings/BookingRefreshTests.cs, borrado en <sha> (<fecha>)`, y `Notas.docx` no
- AND si el fichero se renombró a `BookingSyncTests.cs`, también sale; si solo cambió de carpeta, no

### Lo que solo nombran los documentos o los tests no cuenta como código

- GIVEN una capacidad que nombra `--formato`, quitada de `src/export.js` en el rango
- WHEN la opción sigue solo en `README.md`, en `dist/export.js`, en `package.json`, en el contenido de `test/export.test.js` o en el de `src/ExportTests.cs`
- THEN sale igual
- AND si sigue en otro fichero de código del repositorio, también fuera de la carpeta del proyecto en un monorepo, no sale
- AND una opción declarada sin guiones, como clave de un objeto (`formato: { type: 'string' }`), cuenta como nombrada, tanto si el rango la quitó como si sigue; `formato: 'csv'` no

### El rango de la comparación lo fija `--base`

- GIVEN una rama con commits sobre `origin/develop`, una línea quitada sin commitear y un fichero borrado sin commitear
- WHEN se ejecuta `sdd capability drift --base origin/develop`
- THEN mira solo lo que quitan los commits de `origin/develop..HEAD` y esos dos cambios, que salen con `quitado sin commitear` y `borrado sin commitear`
- AND lee las capacidades del árbol de trabajo, con lo que aún no está commiteado
- AND sin `--base`, mira todo el historial
- AND con un `--base` que no existe, o fuera de un repositorio git, escribe `git dijo: <primera línea del stderr de git>` y sale con 1
- AND en un clon superficial añade en stderr `Aviso: historial superficial, la comparación puede quedar incompleta`

### `sdd capability drift --json` da los mismos avisos

- GIVEN el aviso de `--formato` en `rooms.md`
- WHEN se ejecuta `sdd capability drift --json`
- THEN escribe `[{"file":"rooms.md","line":14,"title":"Exportar las salas","rule":false,"names":[{"name":"--formato","path":"src/export.js","commit":"4f1c2ab","date":"2026-11-18"}]}]` y sale con 0
- AND sin commitear, `commit` y `date` son `null`; sin avisos, escribe `[]`

### El cierre mira si una capacidad describe lo que la rama quitó

- GIVEN el cierre de una feature o de un patch, con el delta ya fusionado y sin el commit de cierre
- WHEN `sdd-archive` llega a las capacidades
- THEN ejecuta `sdd capability drift` con `--base origin/<destino>`, o `<destino>` si no hay remoto; el destino es `merge.into`, y en un hotfix, la rama estable
- AND sin avisos, sigue sin decir nada
- AND sin `merge.into` declarado, no la ejecuta, el mensaje final lo dice y el cierre sigue
- AND si la orden falla o avisa de historial superficial, el mensaje final lo dice y el cierre sigue sin tocar ninguna capacidad

### El cierre corrige por el delta lo que sobra en la capacidad

- GIVEN un aviso de `src/export.js` en «Exportar las salas» de `rooms.md`, que la rama movió a `src/csv.js`, o uno de `--formato`, que la spec pide retirar
- WHEN el cierre lo corrige
- THEN el cambio va en el delta de la spec o de `patch.md` y se fusiona con `sdd capability merge`, nunca a mano en `rooms.md`
- AND el mensaje final nombra la capacidad y lo que cambió

### Una función que nadie pidió quitar para el cierre

- GIVEN un aviso de `--formato`, que la rama quitó, y una spec o un `patch.md` que no pide retirarlo o lo deja en «No entra»
- WHEN el cierre ve que el usuario ya no puede exportar en ese formato
- THEN para antes del commit de cierre, sin corregir la capacidad, y pregunta si se restaura o se retira
- AND restaurarla devuelve el trabajo a `sdd-implement`; retirarla es un desvío, con su línea en «Enmiendas»
- AND en `unattended` no fusiona y deja la feature en `⏸️ aparcada: <motivo>`

### Lo que el cierre no sabe decidir va a la deuda

- GIVEN un aviso que la sesión no sabe si corregir
- WHEN el cierre lo trata
- THEN no toca la capacidad y abre una fila en «Por triar» de la deuda con los dos sitios
- AND el mensaje final nombra la fila

## Reglas de la capacidad

- **Dónde viven los datos**: las capacidades se leen del árbol de trabajo; el código y su historial, de git. La orden no escribe ningún fichero. La corrección del cierre, en el delta de la spec o del `patch.md`; lo dudoso, en «Por triar» de `.docs/sdd/steering/debt.md`.
- **Idioma de los nombres**: el verbo, las opciones y las claves del JSON, en inglés; los mensajes, en castellano.
- **Límites**: solo lo que va entre acentos graves en requisitos y reglas: opciones, órdenes de dos palabras o más en minúscula, ficheros con extensión que no sean `.json` y clases. No cuentan como código `.docs/`, `dist/`, los `.md`, los `.json`, los lockfiles ni el contenido de los tests: los ficheros de una carpeta `test`, `tests`, `e2e`, `__tests__`, `fixtures` o acabada en `.test` o `.tests`, y los llamados `*.test.*`, `*.spec.*`, `*Test.*`, `*Tests.*`, `*_test.*` o `test_*`. Una orden cuyas palabras siguen todas en el código no sale, ni una opción retirada de una orden que sigue en otra, ni aquella cuyo nombre es hoy la clave de cualquier objeto del código (`formato: { … }`). No sigue los punteros, y omite sin contarlos los ficheros con «No es una capacidad.». Un spike no corre el paso.
- **Avisos**: `<fichero>:<línea> · «<requisito>»` o `<fichero>:<línea> · regla «<nombre>»`, y debajo `<nombre>: estaba en <ruta>, quitado|borrado en <sha> (<fecha>)`, o `quitado|borrado sin commitear` · `Sin divergencias: <n> capacidades` · `git dijo: <primera línea del stderr de git>` · `Aviso: historial superficial, la comparación puede quedar incompleta`
- **Regla ante conflicto**: entre una capacidad y el código que la rama quitó, decide la sesión del cierre con lo que pide la spec o el patch; si falta una función que nadie pidió quitar, decide el dev-lead; lo que no sepa decidir va a la deuda.
