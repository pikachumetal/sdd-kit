---
id: 20261228-115219-patch-0477-merge-undo-keeps-edits
task: 0477
title: Patch — `sdd merge` no borra lo que alguien edita en el checkout de la rama destino mientras dura el merge
type: patch
solution: causa raíz
status: done
created: 2026-12-28
branch: patch/0477-merge-undo-keeps-edits
commit: 32d6f19bd
---

# Patch 0477 — `sdd merge` no borra lo que alguien edita en el checkout de la rama destino mientras dura el merge

Validación: dev-lead — `validation.mode: field`.

## Capacidades

- Modificadas: `closing-merge` — «Con la rama destino sacada y con cambios sin commitear, el cierre no fusiona» gana lo que pasa con lo editado después de la comprobación

## 1. Síntoma

Si alguien edita un fichero en el checkout de la rama destino mientras corre `sdd merge`, y la rama cambia ese fichero, git se niega a empezar (`error: Your local changes to the following files would be overwritten by merge`), el verbo sale con 1 y la edición desaparece. Ticket de la feature 0473 §2.

## 2. Causa raíz

`undoFailedMerge` (`cli/src/merge/steps.ts`) deshace con `git merge --abort` y `git reset --hard <antes>`, sin mirar si hay algo que deshacer ni si el checkout tiene cambios que no son del merge. La comprobación de destino limpio (`assertClean`, en `destination.ts`) corre antes del fetch, así que el `--hard` borra todo lo editado después. La llaman los `catch` de `run.ts` y `hotfix.ts`, y también `run.ts` sin error, cuando `develop` cambió o el push llegó tarde.

Evidencia, con `cli/test/merge/undo.slow.test.ts` antes del arreglo (6 de 7 casos en rojo; el séptimo es un control):

- un hook `reference-transaction` que escribe `README.md` en el checkout de `develop` durante el fetch: la edición se pierde, en el merge normal y en la vuelta de un hotfix;
- un hook `pre-push` que edita y rechaza el push, con el merge ya hecho: se pierde también la edición de un fichero que el merge no toca. No basta con «no deshacer si git no empezó».

Los otros `git merge --abort` (`attempt.ts` y `registries.ts`) pierden algo más estrecho: lo que alguien añade al índice mientras corre un hook que acaba rechazando el merge.

`--sync` no lo sufre desde la 0473, porque usa `undoKeepingChanges` (`git reset --merge`). Esa orden aún descarta lo que se añadió al índice.

## 3. Fix

- **Fichero(s)**: `cli/src/merge/steps.ts`, `run.ts`, `hotfix.ts`, `sync.ts`, `cleanup.ts`, `temp-worktree.ts`, `attempt.ts`, `registries.ts` y `abort.ts`, nuevo (y sus copias de `dist/`), y `cli/test/merge/undo.slow.test.ts`
- **Cambio**: `undoFailedMerge` es la única forma de deshacer, también para `--sync` y el hotfix. Si git no empezó, no toca nada; si dejó el merge a medias, `git merge --abort`, que antes saca del índice lo que no es del merge (`abortMerge`); si ya lo commiteó, `git reset --keep <antes>`, que conserva las ediciones y se niega si perdería alguna. Si se niega, el error lleva el aviso que ya daba `--sync`.
- **Decisiones**:
  - Deshacer solo lo que hizo el merge, en el sitio común — dev-lead (la propuesta de la petición)
  - Si no se puede deshacer sin perder una edición, no se fuerza y se dice con el texto que ya usa `--sync` — ticket (la fila 0477 remite a `undoKeepingChanges`)
  - `--keep` en vez del `--merge` de `undoKeepingChanges`: `--merge` descarta lo añadido al índice. No cambia nada más de lo que se ve
  - En el worktree temporal `merge-…`, que crea y retira el propio verbo, sigue `--hard`: ahí nadie edita, y lo que escribe la verificación impediría deshacer `main`
  - La limpieza de filas que no se puede commitear retira ella misma lo que escribió, porque `--keep` lo tomaría por una edición
- **Efectos a saber**:
  - Lo que la verificación escribe en ficheros con seguimiento de un checkout que ya existía (el de la rama, o `main` y `develop` en un hotfix) ya no se borra al fallar: no se distingue de una edición de una persona. Si pisa un fichero que el merge cambió, el merge no se deshace y el error lo dice.
  - En ese caso el error no lleva el contraste con la base (`base: en verde` o `en rojo`), porque el checkout no ha vuelto a ella.
  - Lo añadido al índice durante el merge queda fuera del índice, con el fichero como estaba. Si el índice y el fichero tenían versiones distintas, se conserva la del fichero.

## 4. Verificación

Gate: `moon run cli:typecheck cli:test --affected --base develop` → cli:typecheck: corrió, en verde · cli:test: corrió 3314/3329 (15 saltados) · 57 s, sobre `32d6f19bd`

- Fila propuesta: ninguna: el cierre borra el test
- Tests de feature: `moon run kit:critical-path -- --extras --run` → 14 de 14 en 2 min 10 s · borrados: los 11 de `merge/undo.slow.test.ts` (14 casos con sus variantes); están en `32d6f19bd`

| # | Caso (`undo.slow.test.ts`) | Antes | Después |
| --- | --- | --- | --- |
| 1 | editado durante el fetch un fichero que la rama cambia | ❌ edición perdida | ✅ sale con 1 y la edición sigue |
| 2 | lo mismo en la vuelta de un hotfix | ❌ | ✅ y `main` y la etiqueta se deshacen |
| 3 | push rechazado, fichero ajeno editado sin añadir | ❌ | ✅ y `develop` vuelve atrás |
| 4 | lo mismo, con `git add` | ❌ | ✅ |
| 5 | push rechazado, editado un fichero que el merge cambió, sin `--verify` y con él | ❌ | ✅ la edición sigue, y el aviso sale una vez |
| 6 | hotfix en worktree temporal con una verificación que escribe y falla | ✅ control | ✅ |
| 7 | hook que rechaza el merge mientras se edita un fichero que cambia | ❌ | ✅ |
| 8 | `--sync` rechazado por el hook, y con la limpieza de filas sin commitear | ✅ control | ✅ |
| 9 | hook que rechaza el merge mientras alguien añade al índice un fichero ajeno, o uno que el merge cambia | ❌ | ✅ |
| 10 | hotfix que no se puede deshacer en `main` ni en `develop` | ❌ un solo aviso (primera versión del arreglo) | ✅ uno por rama |
| 11 | `develop` movida en el remoto y merge que no se puede deshacer | sin medir | ✅ sale con 1 y no reintenta |

Reviewer (sonnet), 4 Important y 5 Minor. Confirma la causa raíz:

- Important: `merge --abort` pierde lo añadido al índice durante un hook → arreglado en `abortMerge` (caso 9).
- Important: `--keep` saca del índice lo añadido, y el comentario decía lo contrario → comentario corregido y declarado en §3.
- Important: un hotfix a medias en las dos ramas avisaba una vez → un aviso por rama (caso 10). El aviso sigue sin nombrar la rama: ese texto es el de la 0473 y cambiarlo lo decide el dev-lead.
- Important: filtro duplicado, un nombre que parecía booleano y un comentario que sobraba → arreglados.
- Minor: se pierde el contraste con la base si no se puede deshacer → declarado en §3.
- Minor: «Efecto a saber» corto → reescrito.
- Minor: un registro editado y añadido al índice durante la limpieza se perdía → se compara con lo que escribió la limpieza.
- Minor: nombre `live` → `liveTempWorktrees`.
- Minor: rutas sin test → casos 10 y 11.

Validación en campo: 2026-12-28 · gate de cierre verde · `undo.slow.test.ts` 14 de 14, con repos y hooks de git de verdad · `test/merge` 140 de 140 · no probado: un `sdd merge` real con una persona editando a la vez, ni Linux o macOS con esos 14 casos

## 5. Tiempo (ligero)

- Estimación: 0,5 h, más el gate de cierre (1 min 16 s, patch 0476)
- Inicio: 2026-12-28T11:48Z
- Esfuerzo real: 0,48 h — reloj de la sesión 0,52 h desde 2026-12-28T11:48Z, sin 0 min de espera al dev-lead (0 esperas), sin 0,03 h de espera a procesos (1 espera)
- Coste de la sesión: 4,49 $ (hilo 3,86 $ + subagentes 0,63 $), antes del cierre
- Coste de sujetos: no aplica

## 6. Delta de capacidad

### Capacidad: `closing-merge`

#### MODIFIED — Con la rama destino sacada y con cambios sin commitear, el cierre no fusiona

- GIVEN la rama destino sacada en un worktree con cambios sin commitear
- WHEN el cierre va a fusionar
- THEN no fusiona ahí y sale con 1 con `destino sacado: el checkout de '<into>' en '<ruta>' tiene cambios sin commitear; el merge se haría encima de ellos, así que no se toca.`, el `git diff --stat HEAD` del checkout, `sin seguimiento: <ficheros>` si los hay, y el bloque `Salidas:` (commit de quien los hizo y relanzar, llevarlos a la feature y dejar el merge para luego)
- AND la salida «Llevarlos a la rama de la feature: solo tocan registros (roadmap, changelog, deuda, estimation-log).» solo aparece si todos los ficheros sucios son `.docs/sdd/roadmap.md`, `.docs/sdd/changelog.md`, `ROADMAP.md`, `CHANGELOG.md`, `.docs/sdd/steering/debt.md` o `estimation-log.md`; con `.gitignore` o un `docs/roadmap.md` modificados, las salidas son dos
- AND no hace `stash`, `reset` ni commit de lo ajeno
- AND si alguien edita `app.txt` en ese checkout después de la comprobación, mientras dura el merge, y el merge falla (git no empieza porque la rama cambia `app.txt`, un hook lo rechaza, o el push no sale), sale con 1 y la edición sigue en `app.txt`, fuera del índice; la rama destino vuelve a su commit de antes
- AND si git no puede deshacer el merge sin perder esa edición, no lo fuerza y añade al error `base: el merge no se pudo deshacer sin perder cambios; la rama estaba en <hash>`; en un hotfix, uno por cada rama que no se pudo deshacer
