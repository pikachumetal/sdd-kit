---
id: 20261228-102530-feature-0473-sync-with-unrelated-changes
feature: 0473
title: "`sdd merge --sync` integra la base con un fichero ajeno modificado que la base no toca"
mode: lite
status: approved
created: 2026-12-28
author: Àngel Delgado
approvers:
  - name: Àngel Delgado
    approved_at: 2026-12-28
---

# Spec — `sdd merge --sync` integra la base con un fichero ajeno modificado que la base no toca

🦆 Tienes `prefs.json` modificado sin commitear y la base trae cambios solo en el roadmap. Hoy la sincronización se niega y te pide commitear `prefs.json`; ahora integra la base, te dice que `prefs.json` tiene cambios y lo deja como estaba. Si la base también cambia `prefs.json`, para antes de tocar nada y lo nombra. Y si el merge falla y hay que deshacerlo, tu cambio sigue ahí: se deshace solo lo que trajo el merge.

Validación: agente — es una orden de la CLI sin pantalla, y el repo valida en campo (`validation.mode: field`).

## Capacidades

- Modificadas: `closing-merge` — `sdd merge --sync` solo para por un cambio sin commitear si la base toca ese fichero, o si está en el índice
- Modificadas: `merge-records` — la limpieza de filas repetidas se salta un registro con cambios sin commitear

## ✋ Decisiones que he tomado yo — valida estas

```text
Review de spec propuesta: un revisor (lite) — señales: MODIFIED (`closing-merge` y `merge-records`) · tamaño: ~150 líneas en 5 ficheros, casi todo tests
- Siete puntos (sonnet): si lo que cambia en `--sync` contradice el requisito de `--verify`, que comparte mensaje y comprobación, y si algún camino de fallo del merge queda sin decir qué pasa con `prefs.json` (señal: MODIFIED)
- Mínimo razonable: el mismo
```

Review: 9 hallazgos, 7 aceptados → `review.md`. Crítico rechazado: «si el gate de `--verify` ensucia el árbol, la rama se queda con la integración»; ese fallo lo deshace otro paso (`cli/src/merge/run.ts:181`), que sigue con `--hard`.

1. Enfoque: A (`git reset --merge` al deshacer la integración de la base), frente a B (`--keep`) y C (guardar y restaurar), ver Approach.
2. El aviso, con su literal: `base: cambios sin commitear que la base no toca, se quedan como están: prefs.json`; varios, separados por `, `. Sale antes de integrar, así que también se ve si hay conflicto o si el merge falla.
3. Si la base toca alguno, el mensaje es el de hoy con los ficheros detrás: `base: 'feature/0186-x' tiene cambios sin commitear; commitéalos antes de integrar la base: prefs.json`. Nombra solo los que chocan. El principio no cambia, así que `merge-recipe.md` sigue valiendo y no se edita ninguna skill.
4. Un cambio en el índice (`git add`) sigue parando con el mensaje de hoy, aunque la base no lo toque: `git merge` se niega.
5. Con la base ya integrada en la rama y un fichero modificado fuera del índice, `--sync` pasa a decir `base: al día: …`, sin el aviso, y sale con 0. Hoy para, aunque no haya nada que integrar.
6. `sdd merge --verify` no cambia: exige el worktree limpio. Consecuencia: si cierras con `--verify` y `prefs.json` sigue modificado, `--sync` pasa y el `sdd merge` de después para. El «Fuera de alcance» del prompt lo deja así.
7. Un registro (`ROADMAP.md`, `CHANGELOG.md`…) con cambios de la persona no se limpia ni entra en el commit de limpieza de filas repetidas.
8. Si git no puede deshacer el merge sin perder un cambio, no se fuerza: se añade al error `base: el merge no se pudo deshacer sin perder cambios; la rama estaba en <hash>`. Hoy el fallo al deshacer se calla. Solo pasa en `--sync`: el merge del cierre acaba siempre con `--hard`.
9. Límite que se queda: con conflicto en `estimation-log.md`, el log se regenera leyendo las carpetas del árbol. Un `walkthrough.md` o `patch.md` modificado sin commitear pone sus cifras en el log commiteado; el fichero en sí no se toca.
10. Un fichero borrado sin stagear cuenta como modificado: sigue borrado y el aviso lo nombra. Uno que solo cambia de finales de línea no cuenta, como hoy.
- Delta probado en una copia: `closing-merge.md: sustituido «El merge de sincronización lo hace sdd merge --sync»` y `merge-records.md: sustituido «Tras fusionar, las filas repetidas de los registros se limpian»`.
- Política de modelos (solo en `delegate`): un revisor de la spec (sonnet) · revisión final según `sdd-verify` · sin otros despachos en paralelo

### Decisiones tomadas con el dev-lead

- Deshacer con `git reset --merge` — «si» (2026-12-28), a «¿Escribo la spec con `git reset --merge`?»

## Intent

`--sync` mira todo el árbol, no lo que trae la base. Un fichero de preferencias modificado por la persona o por una herramienta suya obliga a commitear algo ajeno, o a integrar a mano y perder la unión del roadmap por id: cuatro tickets (1267, 1268, 0290 y 0427). Éxito: con un fichero así, `--sync` integra y el fichero conserva sus bytes. Fracaso: perder ese cambio, o que el fichero acabe en el índice o en un commit, también cuando el merge falla.

## Scope

- Entra: la comprobación previa de `--sync`, cómo se deshace la integración de la base, los dos pasos que hoy meterían el cambio en el índice o en un commit (`refreshStat` y `cleanRegistries`), los tests y los requisitos de `closing-merge` y `merge-records`.
- No entra: `sdd merge` al destino y `--verify`, que siguen parando con el checkout sucio; la pregunta del paso 0 de `sdd-archive`; los ficheros sin seguimiento, que `--sync` no mira hoy; `merge-recipe.md` (decisión 3).

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| «con cambios sin commitear, o con otro merge a medias, sale con 1» | `.docs/sdd/capabilities/closing-merge.md:141` | delta, `MODIFIED` |
| «tiene cambios sin commitear; commitéalos antes de integrar la base» | `.docs/sdd/capabilities/closing-merge.md:195` · `skills/sdd-archive/references/merge-recipe.md:65` · `cli/test/merge/outside-lock.slow.test.ts:69` · `cli/test/merge/sync.slow.test.ts:60` · `cli/src/merge/steps.ts:53` · `.docs/sdd/steering/debt.md:36` | decisión 3: el principio es el mismo; la línea 195 y la receta hablan de `--verify`, que no cambia. El test de la línea 60 pasa a que la base toque el fichero; `steps.ts` está en el Scope, y la fila de deuda la salda el cierre |

- Qué sale o adelgaza (Art. I): nada. Es código de la CLI, sin texto de skill.
- Filas que implementa: 0473 → la fila de `.docs/sdd/steering/debt.md` («`sdd merge --sync` se niega por un fichero ajeno modificado que la base no toca»), que el cierre salda

## Approach

- A — `git reset --merge <antes>`: el caso que documenta git, «Undo a merge or pull inside a dirty working tree» ([git-reset](https://git-scm.com/docs/git-reset)). En la prueba, con la limpieza de registros fallida y `prefs.json` modificado, deshizo el merge y conservó el cambio. Coste: si un fichero que trajo el merge tiene cambios fuera del índice, git se niega (decisión 8).
- B — `git reset --keep <antes>`: en la misma prueba se negó (`Entry 'ROADMAP.md' would be overwritten by merge`) y dejó el merge en la rama.
- C — guardar los ficheros, `--hard` y restaurarlos: si el proceso se corta entre medias, el cambio queda fuera de su sitio. No probado.
- Elegido: A — lo eligió el dev-lead.

Partes que fija, en este orden, porque la comprobación no se relaja hasta que deshacer es seguro:

1. `mergeAndClean` deshace con `--merge` cuando integra la base en la rama (`mergedDestination`); los merges al destino siguen con `--hard`, porque su checkout está limpio y un hook puede ensuciarlo. `--verify` pasa por el mismo código, pero entra con el worktree limpio y su fallo lo deshace después `mergeVerified` con `--hard`, como hoy.
2. `cleanRegistries` se salta los registros con cambios sin commitear, y `refreshStat` no añade al índice los ficheros modificados.
3. `--sync` para si hay un merge a medias o algo en el índice; trae la base; si no es antecesora, cruza los ficheros modificados con los que cambia la base desde el ancestro común, con un renombrado contado como sus dos rutas.

## Dónde se prueba

Todos en `cli/test/merge/sync.slow.test.ts`, sobre su fixture:

- Integra con dos ficheros modificados, los nombra, los deja iguales y sin stagear, y une los registros: como «integra la base y se queda con los dos requisitos».
- La base cambia, borra o renombra el fichero: para y nombra solo el que choca, con el `HEAD` y el fichero sin cambios; como «con cambios sin commitear no toca nada».
- Cambio en el índice y merge a medias: los tests de hoy. Base al día con un fichero modificado: sale con 0 y sin aviso.
- Falla el commit de limpieza con un fichero modificado: la rama vuelve a su commit y el fichero conserva su cambio; como «si el commit de limpieza falla, el merge se deshace» (`cleanup.slow.test.ts`). Es el primer test que se escribe y no pasa con `--hard`. El rechazo del hook del merge va de no-regresión.
- No se puede deshacer: el hook que rechaza la limpieza cambia un fichero que trajo la base; el error lleva `la rama estaba en <hash>` y ese cambio sigue ahí.
- Conflicto con un fichero ajeno modificado: sale el aviso y el fichero queda igual.
- `CHANGELOG.md` modificado con una fila repetida y la base cambiando el roadmap; un fichero borrado sin stagear; uno que solo cambia de finales de línea.
- `--verify` sigue parando: `cli/test/merge/outside-lock.slow.test.ts:69`, sin cambios.

## Términos y ADR

- Términos resueltos: ninguno
- ADR candidatas: ninguna

## Delta de comportamiento

### Capacidad: `closing-merge`

#### MODIFIED — El merge de sincronización lo hace `sdd merge --sync`

- GIVEN la rama `feature/0186-x` con su commit de cierre, y `origin/develop` con la 0185 fusionada, que, como la rama, añade un requisito al final de `.docs/sdd/capabilities/routing.md` y una fila al roadmap
- WHEN se ejecuta `sdd merge --sync --project-root <worktree de la 0186>`
- THEN integra `origin/develop` en `feature/0186-x` con la misma resolución que el merge del cierre, sin coger el cerrojo, sin `--verify` y sin push; la capacidad queda con los dos requisitos (primero el de `develop`) y el roadmap con las dos filas, y escribe `base: integrada 'origin/develop' en 'feature/0186-x': <hash>`
- AND si `origin/develop` ya es antecesora de la rama, no hace nada y escribe `base: al día: 'origin/develop' ya está en 'feature/0186-x'`
- AND lo mismo, con 0 y sin ningún aviso, si además `prefs.json` está modificado fuera del índice
- AND con un conflicto que no resuelve, no aborta: deja el merge a medias, con lo que sí resuelve —los registros unidos por id— ya en el índice, y sale con 1 con `base: conflicto en <ficheros>.`, que lista solo lo que queda; con filas contiguas del roadmap y la misma línea de `steering/operations.md` editadas en los dos lados, el roadmap queda unido y solo `steering/operations.md` en conflicto
- REMOVED AND con cambios sin commitear, o con otro merge a medias, sale con 1 sin tocar nada: `base: 'feature/0186-x' tiene cambios sin commitear; commitéalos antes de integrar la base`
- AND con cambios en el índice, o con otro merge a medias, sale con 1 sin tocar nada: `base: 'feature/0186-x' tiene cambios sin commitear; commitéalos antes de integrar la base`
- AND con `prefs.json`, con seguimiento, modificado sin commitear, y `origin/develop` sin cambios en él, integra igual, escribe antes `base: cambios sin commitear que la base no toca, se quedan como están: prefs.json`, y `prefs.json` queda con los mismos bytes, fuera del índice y de los commits; con varios, separados por `, `
- AND si `origin/develop` también cambia, borra o renombra `prefs.json`, sale con 1 sin tocar nada: `base: 'feature/0186-x' tiene cambios sin commitear; commitéalos antes de integrar la base: prefs.json`, que nombra solo los que chocan
- AND si el merge falla —lo rechaza el hook, o no se puede commitear la limpieza de filas repetidas—, la rama vuelve a su commit de antes y `prefs.json` conserva su cambio; si git no puede deshacerlo sin perder un cambio, no lo fuerza y añade al error `base: el merge no se pudo deshacer sin perder cambios; la rama estaba en <hash>`
- AND un `prefs.json` borrado sin stagear cuenta como modificado: el aviso lo nombra y sigue borrado; un fichero que solo cambia de finales de línea no cuenta y no se nombra
- AND en un HEAD desacoplado sale con 1 sin tocar nada: `base: HEAD desacoplado; --sync integra la base en una rama`
- AND con `--into`, `--tag`, `--order`, `--push`, `--verify`, `--verified-at`, `--check` o `--branch` sale con 2: `--sync no admite <opción>`

### Capacidad: `merge-records`

#### MODIFIED — Tras fusionar, las filas repetidas de los registros se limpian

- GIVEN dos ramas que añaden la fila `| 0210 | x | ⏳ |` en sitios distintos de la misma tabla de `.docs/sdd/roadmap.md`, que git fusiona sin conflicto, y la primera ya fusionada en `develop`
- WHEN el cierre de la segunda ejecuta `sdd merge` (o `sdd merge --sync`)
- THEN tras el commit de merge, el script quita la segunda copia en un commit `docs(registros): quita las filas repetidas del merge` con el cuerpo `Filas: 0210.`, antes de verificar y publicar
- AND si las dos filas `0210` tienen texto distinto, se quedan las dos, no hay commit de limpieza, y la salida dice `registros: dos filas distintas con el id '0210' en .docs/sdd/roadmap.md; se quedan las dos, revísalas`
- AND vale igual en `ROADMAP.md`, `CHANGELOG.md`, `.docs/sdd/changelog.md` y `.docs/sdd/steering/debt.md`, dentro de cada sección: `**Feature 0210**` en `### Added` y en `### Changed` no se toca
- AND un id que ya estaba repetido en la rama destino antes del merge no se toca ni se avisa
- AND con `--sync`, un `CHANGELOG.md` modificado sin commitear que repite la entrada `**Feature 0210**` en `### Added`, y que la base no toca, se queda como está: la limpieza no quita esa repetición ni lo mete en su commit
- AND si el commit de limpieza falla, el merge se deshace, la rama destino queda como estaba y el script sale con 1 con `registros: no se pudo commitear la limpieza de filas repetidas`

### Estimación y esfuerzo

- Tipo: infra/tooling
- Esfuerzo spec: 0,4h
- Estimación de implementación: 0,8h
- Base de la estimación: cuatro funciones de `cli/src/merge` y `cli/src/git/git.ts`, y unos once tests lentos sobre el fixture que ya existe; `git reset --merge` está probado. La fila daba ~1,5 h en total
- Confianza: alta

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| Àngel Delgado | 2026-12-28 | aprobada (opción «Apruebo») |
