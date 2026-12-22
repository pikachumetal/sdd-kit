---
id: 20261222-143605-feature-0459-merge-reordered-roadmap
feature: 0459
title: sdd merge une ROADMAP.md aunque la rama haya reordenado Now
mode: lite
status: approved
created: 2026-12-22
author: Àngel Delgado
approvers:
  - name: Àngel Delgado
    approved_at: 2026-12-22
---

# Spec — `sdd merge` une `ROADMAP.md` aunque la rama haya reordenado `Now`

🦆 Cuando dos ramas cierran a la vez, la segunda deja de pararse a unir el roadmap a mano. Por ejemplo, `develop` cerró la 0453 y tu rama cerró la 0446, y cada cierre subió su fila en `Now`: el roadmap se une solo, con las dos en ✅. Solo puede moverse una fila que ha cambiado de estado; si alguien cambia a mano la prioridad de las demás, o las dos ramas tocan la misma celda, sigue decidiendo una persona.

Validación: agente — es una herramienta del kit sin pantalla, y el repo valida en campo (`validation.mode: field`).

## Capacidades

- Modificadas: `merge-records` — una rama que reordena `Now` ya no da conflicto

## ✋ Decisiones que he tomado yo — valida estas

Review: 18 hallazgos en dos rondas, 16 aceptados → `review.md`. Crítico rechazado: «`sort` podría mover filas entre marcas de conflicto»; `mergeRowsById` no escribe nada si queda algún trozo sin unir.

**Cambio tras tu «1», míralo:** dentro de `Now` solo se perdona el movimiento de las filas cuyo **Estado** ha cambiado. Si la rama cambia a mano el orden de filas sin cerrarlas (la prioridad), sigue siendo conflicto. Con la regla anterior ese orden se perdía sin aviso.

1. Enfoque: A (aceptar el reordenado de `Now`), frente a B (devolver antes las filas al orden de la base), ver Approach. Tu prompt decía «las filas de la otra rama vuelven al orden de la base antes de unir»: con A las filas comunes ya salen en el orden de la rama destino, así que no hace falta el paso aparte.
2. `roadmap sort` corre siempre que `ROADMAP.md` se une por id. Si `sort` rechaza el fichero y no hubo exención, se escribe sin ordenar, como hoy.
3. Cuando corre, `sort` es el de siempre, sobre todo el fichero: también recoloca por estado una fila de `Next` o `Later`.
4. Si `sort` aborta (estado no reconocido, sección ausente, cabecera cambiada o número de celdas), y algún trozo se unió por la exención, es conflicto, sin línea propia con la causa: la da `sdd roadmap check`.
5. El cambio no toca `.docs/sdd/roadmap.md` (roadmap anterior a la v3), que `sort` no ordena.
6. La fila 0459 y la de deuda dicen que los tres syncs fallan y son dos: `c2818ffc9` ya se une hoy. La corrección queda en el walkthrough.
7. Entre filas de `Now` que las dos ramas movieron por cambiar de estado queda el orden de la rama destino (fila 0459).
8. El test del sync completo es lento y de feature (se borra al cerrar); en la base quedan los unitarios de la regla.
9. El id duplicado por un movimiento repartido se mira solo en `ROADMAP.md`, contando en todo el fichero, y solo para ids que en la base estaban una vez.
- Probado antes del gate, quitando la comprobación de orden y con `sort`: `4c71252ca`, `691ad613c` y `c2818ffc9` dan las mismas filas y el mismo orden que el fichero que commiteó cada sesión. En los tres, las filas que la rama movió habían cambiado de estado (leído de los trozos). Con `sort` en toda unión por id, `c2818ffc9` pasa por `sort`: su resultado y su `roadmap check` se vuelven a medir en el smoke. Delta probado en una copia (línea en el último punto).
- Política de modelos (solo en `delegate`): revisores de la spec, los que diga la propuesta de review · revisión final según `sdd-verify` · sin otros despachos en paralelo

### Decisiones tomadas con el dev-lead

- El reordenado se perdona solo en `Now`; en `Next` y `Later` sigue siendo conflicto — «1»
- Si las dos ramas cambian la misma celda de la misma fila, sigue siendo conflicto — «Si las dos ramas cambian la misma celda de la misma fila, sigue siendo conflicto.»
- Fuera los demás registros y el orden de `sort` — «Fuera de alcance: los demás registros que se unen por id: CHANGELOG.md y debt.md; cambiar el orden que fija `roadmap sort`»

## Intent

Cada cierre reordena `Now` con `roadmap sort`, y `keepsBaseOrder` da por conflicto que la rama que se fusiona cambie el orden de la base. El 2026-12-22 pasó en los syncs `4c71252ca` y `691ad613c`, resueltos a mano. Éxito: rehechos con sus padres y su base, los dos unen `ROADMAP.md` con las filas de los dos lados y `sdd roadmap check` pasa; `c2818ffc9` sigue uniéndose. Fracaso: que se pierda un cambio de celda o un orden puesto a mano en `Next` o `Later`.

## Scope

- Entra: en `sdd merge` y `sdd merge --sync`, perdonar el reordenado de filas de la tabla `Now` de `ROADMAP.md`; aplicar `roadmap sort` siempre que ese fichero se une por id; y dar conflicto cuando un movimiento repartido duplica un id de la base.
- No entra: perdonar reordenados en `Next` o `Later`, `CHANGELOG.md`, `debt.md`, `.docs/sdd/roadmap.md`, `.docs/sdd/changelog.md`, ni cambiar el orden de `roadmap sort`.

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| «si la otra rama reordena filas de la base, decide una persona» | `cli/src/merge/keyed.ts:127`; ninguna capacidad ni skill lo nombra | Scope: se mantiene fuera de `Now`; el comentario lo dice |

- Filas que implementa: 0459 (salda la fila de deuda «Dos cierres a la vez dan conflicto en `ROADMAP.md`…») → nada más la nombra: la cita es la propia fila del roadmap
- Qué sale o adelgaza (Art. I): nada. Es código de la CLI, sin texto de skill, y la guarda de orden se acota, no se quita.

## Approach

- A — `keepsBaseOrder` deja fuera de la comparación las filas de `Now`. Unas líneas en `keyed.ts` y en `registries.ts`; la unión ya sigue el orden de la rama destino.
- B — reescribir el trozo de la rama al orden de la base antes de unir. Una función más; las filas comunes salen igual que en A y solo cambia dónde se ancla una fila nueva, que `sort` recoloca.
- Elegido: A — mismo resultado con menos código.

La exención se decide por fila: en la tabla `Now` (cualquier título `## Now`, con o sin versión), una fila cuya celda Estado difiere de la base no cuenta al comparar el orden; las demás deben conservar el de la base. La sección de una fila es el título `##` que la precede dentro del trozo o, si no hay, el de encima del trozo; una fila que cambia de sección cuenta como borrada en una y añadida en otra, como hoy. `registries.ts` pasa el título de encima solo para `ROADMAP.md`. Al unir `ROADMAP.md` por id aplica `sortRoadmap` al texto unido antes de escribirlo; si `sort` aborta y hubo exención, no escribe nada, y sin exención escribe sin ordenar. Si git reparte un movimiento en varios trozos y un id que en la base estaba una vez queda dos veces con texto distinto, no escribe nada: es conflicto, y la unión de trozos que solo añaden tampoco lo resuelve.

## Dónde se prueba

- Mover en `Now` una fila que cambió de estado se une (también bajo `## Now — 2.4.0 · en preparación`); mover una sin cambiarlo, o mover en `Next` o `Later`, es conflicto, también en un trozo que cruza de `Now` a `Next` y con una fila que pasa de `Next` a `Now`: unitarios en `cli/test/merge/keyed.test.ts`, junto a «guardas de la unión por id»; el test actual (sin contexto) se queda.
- El sync con `Now` reordenado une, ordena y pasa `roadmap check`; también ordena sin exención (un `🧪` en la destino y un `✅` en la rama); la misma celda en los dos lados da conflicto, también cuando git reparte el movimiento en varios trozos; un roadmap que `sort` rechaza da conflicto: casos en `cli/test/merge/registries.slow.test.ts`, de feature, se borran al cerrar.
- Los tres syncs reales: smoke de una vez con un script del scratchpad, con su salida en el walkthrough.

## Términos y ADR

- Términos resueltos: ninguno
- ADR candidatas: ninguna

## Delta de comportamiento

### Capacidad: `merge-records`

#### ADDED — Una rama que reordena Now no da conflicto en ROADMAP.md

- GIVEN `Now` de `ROADMAP.md` con las filas `0901`, `0902`, `0903` y `0904` en `🔄`, `develop` que cierra la `0901`, y una rama que cierra la `0902` y la `0904` y sube las dos a la cabeza
- WHEN el cierre de la rama ejecuta `sdd merge --sync` (o `sdd merge`)
- THEN `ROADMAP.md` queda unido sin conflicto, con las filas en el orden `0901` (`✅`), `0902` (`✅`), `0904` (`✅`), `0903`
- AND siempre que `ROADMAP.md` se une por id se aplica `sdd roadmap sort` a todo el fichero, también sobre el orden «destino primero», y, si los dos lados pasaban `sdd roadmap check`, el resultado también
- AND si la rama cambia en `Now` el orden de filas de la base cuyo Estado no ha cambiado, dentro de un trozo en conflicto, sigue siendo conflicto
- AND si las dos cambian la misma celda de la misma fila, sigue siendo conflicto, también cuando las dos la mueven y git reparte el movimiento en varios trozos
- AND si la rama que se fusiona cambia el orden de filas de la base en `Next` o `Later` dentro de un trozo en conflicto, sigue siendo conflicto, aunque el trozo empiece en `Now`
- AND si `sdd roadmap sort` rechaza el fichero unido y algún trozo se unió gracias a la exención de `Now`, es conflicto
- AND sin exención, el fichero que `sort` rechaza se escribe unido y sin ordenar

#### ADDED — Un ROADMAP.md unido por id queda ordenado

- GIVEN `Now` con las filas `0901` a `0904` en `🔄`, `develop` que cierra la `0901` como `✅` y una rama que deja la `0903` en `🧪` y la sube a la cabeza
- WHEN el cierre de la rama ejecuta `sdd merge --sync` (o `sdd merge`)
- THEN `ROADMAP.md` queda con las filas en el orden `0901` (`✅`), `0903` (`🧪`), `0902`, `0904`

#### MODIFIED — El merge del cierre une los registros que solo añaden líneas

- GIVEN dos ramas desde la misma rama destino que añaden cada una una fila a `roadmap.md`, una línea a `changelog.md`, una sección al final de otro documento o una palabra a `.cspell/custom-words.txt` en el mismo sitio, y la primera ya se ha fusionado
- WHEN el cierre de la segunda ejecuta `sdd merge`
- THEN el script resuelve el conflicto en su worktree —con `--verify`, al integrar la base en la rama del cambio, fuera del cerrojo; sin él, dentro del cerrojo—: deja las líneas de la rama destino y después las de la rama, regenera `estimation-log.md` y fusiona sin intervención
- AND si en algún trozo los dos lados cambian una línea que ya existía y ni la unión por id de los registros, ni la de los `THEN` y `AND` de un requisito de una capacidad, ni Mergiraf lo resuelven, o los dos crean el mismo fichero, aborta y falla con `merge: conflicto en` y la lista de ficheros, sin tocar la rama destino; si el conflicto sale al integrar la base en la rama, falla con `base: conflicto en` y la rama del cambio vuelve a su commit, sin `MERGE_HEAD`
- AND en `ROADMAP.md`, unido por id, el orden «primero la rama destino» vale dentro de cada grupo que deja `sdd roadmap sort` (estado y persona): `sort` puede recolocar las filas

#### MODIFIED — Los registros se unen por id

- GIVEN `develop` y la rama que se fusiona, que en el mismo trozo de `.docs/sdd/roadmap.md` (o de `ROADMAP.md`, `CHANGELOG.md`, `.docs/sdd/changelog.md` o `.docs/sdd/steering/debt.md`) marcan una la fila `0190` como `✅` y añaden la otra la fila `0201` debajo
- WHEN el cierre ejecuta `sdd merge`
- THEN el trozo queda con la `0190` en `✅` y la `0201`, sin conflicto
- AND si las dos ramas añaden la misma fila `0201` con el mismo texto, queda una sola
- AND si añaden dos filas `0201` con texto distinto, se quedan las dos, la de la rama destino primero, y la salida dice `registros: dos filas distintas con el id '0201' en .docs/sdd/roadmap.md; se quedan las dos, revísalas`
- AND una entrada `- **Feature 0185** — …` en `### Added` y otra en `### Changed` son ids distintos
- AND si las dos ramas cambian celdas distintas de la misma fila que ya estaba en la base, la fila queda con los cambios de las dos: la `0248` con el `✅` de la rama y el caso que `develop` añadió a la descripción; si cambian la misma celda de forma distinta, o la fila no tiene las mismas celdas en los dos lados, es conflicto y lo resuelve una persona
- AND la clave de una fila de deuda no cuenta los prefijos de cierre del principio de su primera celda (`**[Feature 0216, 2026-10-28: saldada — …]**`, o con `Patch` y `parcial`): si la rama salda la fila «Tres tests del lanzador en Vitest…» y `develop` le cambia la celda «Destino», queda una sola fila, con el prefijo de la rama y el «Destino» de `develop`, sin conflicto y sin aviso de `registros:`
- AND si los dos lados añaden prefijos de cierre distintos a la misma fila, es conflicto
- AND si el merge se aborta después por otro fichero en conflicto, la salida no dice `registros: …`
- AND la cabecera de una tabla no es una fila con id, aunque el trozo la separe de su separador: si las dos ramas añaden la misma tabla (`| Id | Tarea | Estado |`) con filas distintas, queda una tabla con la cabecera una vez y las dos filas seguidas, sin aviso
- AND en `ROADMAP.md`, unido por id, el orden «primero la rama destino» vale dentro de cada grupo que deja `sdd roadmap sort` (estado y persona): `sort` puede recolocar las filas

#### Reglas de la capacidad — merge-records

- **Dónde viven los datos**: en los registros del repositorio; esta exención, solo en `ROADMAP.md`
- **Idioma de los nombres**: `Now`, `Next` y `Later`, en inglés, como fija la capacidad `roadmap`
- **Límites**: en la tabla `Now` solo pueden moverse las filas cuyo Estado ha cambiado
- **Avisos**: no aplica
- **Regla ante conflicto**: la misma celda, un orden cambiado sin cambio de estado, un reordenado en `Next` o `Later` o, si hubo exención, un fichero que `sort` rechaza los decide una persona

### Estimación y esfuerzo

- Tipo: infra/tooling
- Esfuerzo spec: 0,5h
- Estimación de implementación: 0,5h
- Base de la estimación: dos ficheros pequeños y tres casos ya reproducidos; el riesgo está en los tests de merge, que son lentos.
- Confianza: media

## Enmiendas

- 2026-12-22 — `sort` corre siempre que `ROADMAP.md` se une por id; la misma celda es conflicto también con el movimiento repartido; el escenario usa un caso que hoy da conflicto — revisión final, eje Spec 1 y 2 y eje Código 1; Task 2 — aprobada: «1»

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| Àngel Delgado | 2026-12-22 | aprobada (opción «Apruebo») |
