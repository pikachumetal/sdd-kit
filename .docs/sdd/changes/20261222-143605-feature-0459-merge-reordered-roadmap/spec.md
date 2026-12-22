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
2. `roadmap sort` corre solo cuando algún trozo se ha unido gracias a la exención; los demás merges quedan como hoy.
3. Cuando corre, `sort` es el de siempre, sobre todo el fichero: también recoloca por estado una fila de `Next` o `Later`.
4. Si `sort` aborta (estado no reconocido, sección ausente, cabecera cambiada o número de celdas), es conflicto, sin línea propia con la causa: la da `sdd roadmap check`.
5. El cambio no toca `.docs/sdd/roadmap.md` (roadmap anterior a la v3), que `sort` no ordena.
6. La fila 0459 y la de deuda dicen que los tres syncs fallan y son dos: `c2818ffc9` ya se une hoy. La corrección queda en el walkthrough.
7. Entre filas de `Now` que las dos ramas movieron por cambiar de estado queda el orden de la rama destino (fila 0459).
8. El test del sync completo es lento y de feature (se borra al cerrar); en la base quedan los unitarios de la regla.
- Probado antes del gate, quitando la comprobación de orden y con `sort`: `4c71252ca`, `691ad613c` y `c2818ffc9` dan las mismas filas y el mismo orden que el fichero que commiteó cada sesión. En los tres, las filas que la rama movió habían cambiado de estado (leído de los trozos). Con la condición nueva, `c2818ffc9` no pasa por `sort`: su `roadmap check` queda sin medir hasta el smoke. Delta probado en una copia (línea en el último punto).
- Política de modelos (solo en `delegate`): revisores de la spec, los que diga la propuesta de review · revisión final según `sdd-verify` · sin otros despachos en paralelo

### Decisiones tomadas con el dev-lead

- El reordenado se perdona solo en `Now`; en `Next` y `Later` sigue siendo conflicto — «1»
- Si las dos ramas cambian la misma celda de la misma fila, sigue siendo conflicto — «Si las dos ramas cambian la misma celda de la misma fila, sigue siendo conflicto.»
- Fuera los demás registros y el orden de `sort` — «Fuera de alcance: los demás registros que se unen por id: CHANGELOG.md y debt.md; cambiar el orden que fija `roadmap sort`»

## Intent

Cada cierre reordena `Now` con `roadmap sort`, y `keepsBaseOrder` da por conflicto que la rama que se fusiona cambie el orden de la base. El 2026-12-22 pasó en los syncs `4c71252ca` y `691ad613c`, resueltos a mano. Éxito: rehechos con sus padres y su base, los dos unen `ROADMAP.md` con las filas de los dos lados y `sdd roadmap check` pasa; `c2818ffc9` sigue uniéndose. Fracaso: que se pierda un cambio de celda o un orden puesto a mano en `Next` o `Later`.

## Scope

- Entra: perdonar el reordenado de filas de la tabla `Now` de `ROADMAP.md` en `sdd merge` y `sdd merge --sync`, y en ese caso aplicar `roadmap sort` al fichero.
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

La exención se decide por fila: en la tabla `Now` (cualquier título `## Now`, con o sin versión), una fila cuya celda Estado difiere de la base no cuenta al comparar el orden; las demás deben conservar el de la base. La sección de una fila es el título `##` que la precede dentro del trozo o, si no hay, el de encima del trozo; una fila que cambia de sección cuenta como borrada en una y añadida en otra, como hoy. `registries.ts` pasa el título de encima solo para `ROADMAP.md`. Si algún trozo se unió gracias a la exención, aplica `sortRoadmap` al texto unido antes de escribirlo; si `sort` aborta, no escribe nada. Un movimiento que git reparte fuera del trozo en conflicto queda como hoy.

## Dónde se prueba

- Mover en `Now` una fila que cambió de estado se une (también bajo `## Now — 2.4.0 · en preparación`); mover una sin cambiarlo, o mover en `Next` o `Later`, es conflicto, también en un trozo que cruza de `Now` a `Next` y con una fila que pasa de `Next` a `Now`: unitarios en `cli/test/merge/keyed.test.ts`, junto a «guardas de la unión por id»; el test actual (sin contexto) se queda.
- El sync con `Now` reordenado une, ordena y pasa `roadmap check`; sin exención no ordena; la misma celda en los dos lados da conflicto; un roadmap que `sort` rechaza da conflicto: casos en `cli/test/merge/registries.slow.test.ts`, de feature, se borran al cerrar.
- Los tres syncs reales: smoke de una vez con un script del scratchpad, con su salida en el walkthrough.

## Términos y ADR

- Términos resueltos: ninguno
- ADR candidatas: ninguna

## Delta de comportamiento

### Capacidad: `merge-records`

#### ADDED — Una rama que reordena Now no da conflicto en ROADMAP.md

- GIVEN `Now` de `ROADMAP.md` con las filas `0901`, `0902` y `0903` en `🔄`, `develop` que cierra la `0902` y la sube a la primera posición, y una rama que cierra la `0903` y la sube por encima de la `0901`
- WHEN el cierre de la rama ejecuta `sdd merge --sync` (o `sdd merge`)
- THEN `ROADMAP.md` queda unido sin conflicto, con las filas en el orden `0902` (`✅`), `0903` (`✅`), `0901`
- AND tras unirlo se aplica `sdd roadmap sort` a todo el fichero y, si los dos lados pasaban `sdd roadmap check`, el resultado también
- AND sin ningún trozo unido gracias a esta regla, el fichero no se ordena
- AND si la rama cambia en `Now` el orden de filas de la base cuyo Estado no ha cambiado, dentro de un trozo en conflicto, sigue siendo conflicto
- AND si las dos cambian la misma celda de la misma fila, sigue siendo conflicto
- AND si la rama que se fusiona cambia el orden de filas de la base en `Next` o `Later` dentro de un trozo en conflicto, sigue siendo conflicto, aunque el trozo empiece en `Now`
- AND si `sdd roadmap sort` rechaza el fichero unido, es conflicto

#### Reglas de la capacidad — merge-records

- **Dónde viven los datos**: en los registros del repositorio; esta exención, solo en `ROADMAP.md`
- **Idioma de los nombres**: `Now`, `Next` y `Later`, en inglés, como fija la capacidad `roadmap`
- **Límites**: en la tabla `Now` solo pueden moverse las filas cuyo Estado ha cambiado
- **Avisos**: no aplica
- **Regla ante conflicto**: la misma celda, un orden cambiado sin cambio de estado, un reordenado en `Next` o `Later` o un fichero que `sort` rechaza los decide una persona

### Estimación y esfuerzo

- Tipo: infra/tooling
- Esfuerzo spec: 0,5h
- Estimación de implementación: 0,5h
- Base de la estimación: dos ficheros pequeños y tres casos ya reproducidos; el riesgo está en los tests de merge, que son lentos.
- Confianza: media

## Enmiendas

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| Àngel Delgado | 2026-12-22 | aprobada (opción «Apruebo») |
