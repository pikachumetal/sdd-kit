---
id: 20261228-102530-feature-0473-sync-with-unrelated-changes
feature: 0473
title: "Walkthrough — `sdd merge --sync` integra la base con un fichero ajeno modificado que la base no toca"
spec: ./spec.md
status: done
created: 2026-12-28
---

# Walkthrough — `sdd merge --sync` integra la base con un fichero ajeno modificado que la base no toca

## 1. Cambios realizados

- **La comprobación previa de `--sync`** (`1ec5196ed`, `cli/src/merge/sync.ts` y `steps.ts`): para si hay algo en el índice o un merge a medias, trae la base y cruza los ficheros modificados con los que ella cambia. Si no chocan, los nombra y sigue; si chocan, para y nombra solo esos.
- **Cómo se deshace** (`1ec5196ed`): `--sync` usa `git reset --merge`, que conserva los cambios sin commitear. Si git se niega, no se fuerza y el error dice en qué commit estaba la rama.
- **Lo que metía el cambio en un commit** (`1ec5196ed`, `cleanup.ts` y `cli/src/git/git.ts`): la limpieza de filas repetidas se salta los registros modificados, y refrescar el índice no añade los ficheros modificados.
- **Arreglos de la revisión final** (commit de cierre): el hook que rechaza el merge y ensucia un fichero de la base, el proyecto en una subcarpeta, `merge.autoStash`, `git add -N`, cientos de ficheros modificados y el merge que git no llega a empezar.
- **Requisitos**: `closing-merge` («El merge de sincronización lo hace `sdd merge --sync`») y `merge-records` («Tras fusionar, las filas repetidas de los registros se limpian»).

## 2. Tiempo y coste: estimado vs real

- Tipo: infra/tooling
- Estimación de implementación (del plan): 0,8 h (más 0,4 h de spec: 1,2 h)
- Esfuerzo real: 1,14 h — reloj de la sesión 1,29 h desde 2026-12-28T10:13Z, sin 9 min de espera al dev-lead (3 esperas)
- Desviación: -0,06 h (-5 %) frente a 1,2 h
- Causa de la desviación: sin medir (dentro del ±30 %)
- Compactación: sí, después de la Task 1, con la revisión final en marcha
- Modelo del hilo: Opus 5.6, effort no registrado
- Tokens del hilo: 15.298.909 — claude-opus-5-6 15.298.909
- Tokens de subagentes: 4.293.992 en 5 despachos — Revisión final Código 0473 claude-sonnet-5-6 968.960 / 3 min; Re-revisión 0473 claude-opus-5-6 1.406.909 / 4 min; Revisión final Spec 0473 claude-opus-5-6 1.568.962 / 7 min; Review spec 0473 claude-sonnet-5-6 297.665 / 1 min; Leer docs oficiales de git claude-haiku-5-5 51.496 / 0 min
- Coste de la sesión: 12,70 $ (hilo 9,36 $ + subagentes 3,33 $)
- Coste de sujetos: no aplica
- Review de spec: 1 revisor · hallazgos 9, aceptados 7 → review.md

## 3. Desviaciones del plan

- El Approach decía que `reset --merge` se elegía por `mergedDestination`, que también lleva `--verify`. Lo elige solo `--sync`.

### Decisiones tomadas sin el dev-lead

- **`reset --merge` solo en `--sync`** — con `--verify`, el aviso «no se pudo deshacer» saldría en falso, porque ese camino deshace después con `--hard` — sin coste: `--verify` se comporta como antes.
- **Un fichero que la rama renombró y la base cambia con su nombre viejo no se detecta antes** — git se niega sin tocar nada — la persona lee un mensaje de git en inglés.
- **Con cambios en el índice, el error no nombra los ficheros** — la decisión 4 de la spec fija el mensaje de siempre — la persona mira `git status`.
- **Un hook del proyecto que haga `git add` de todo metería el cambio ajeno en el merge** — lo decide ese hook, igual que con `git merge` a mano — un cambio ajeno en un commit local.
- **Dos fallos anteriores a la 0473 se quedan como estaban y van al ticket** — los `catch` de `cli/src/merge/run.ts` hacen `--hard` aunque el merge no haya empezado, y la limpieza no lee el registro de la rama destino en un proyecto en subcarpeta; la spec deja fuera el merge al destino — una edición hecha en el checkout de `develop` durante el merge se puede perder, como hoy.
- **Sin revisar: el arreglo posterior a la re-revisión** (en el commit de cierre), que evita deshacer con `--hard` un merge que git no llegó a empezar — la re-revisión no abre otra — lo cubren su test, que falló antes del arreglo, y los 148 tests del merge.

## 4. Verificación

### 4.1 Builds

- Gate: `moon run cli:typecheck cli:test --affected --base develop` → cli:typecheck: corrió, sin errores · cli:test: corrió 3288/3303, 15 saltados · 1 min 9 s · configuración: la del gate · sobre `1ec5196ed`. Tras los arreglos, `tsc` sin errores y `cli:test` 3288/3303 en el pre-commit.
- Tests del merge, lentos incluidos, sobre el código final: `vitest run test/merge test/ids/claim.slow.test.ts` → 148/148, 4 min 28 s.
- Tests de feature: `moon run kit:critical-path -- --extras --run` → 18 en verde · borrados, todos de `integración`:
  - `merge/index-lock.slow.test.ts › un merge que git no llega a empezar › no toca lo que alguien edita sin commitear en ese checkout`
  - `merge/sync.slow.test.ts › sdd merge --sync › con ficheros modificados que la base no toca, integra, los nombra y los deja como estaban`
  - `… › si la base %s el fichero modificado, no toca nada`
  - `… › con la base ya integrada y un fichero modificado, está al día y no avisa`
  - `… › si el commit de limpieza falla, deshace el merge y conserva el fichero modificado`
  - `… › si no puede deshacer sin perder un cambio, no lo fuerza y dice dónde estaba la rama`
  - `… › si el hook rechaza el merge, conserva el fichero modificado`
  - `… › con conflicto, avisa del fichero modificado y lo deja como estaba`
  - `… › un registro modificado sin commitear no se limpia ni entra en el commit de limpieza`
  - `… › un fichero borrado sin stagear cuenta como modificado y sigue borrado`
  - `… › un fichero que solo cambia de finales de línea no cuenta, aunque la base lo toque`
  - `… › si el hook rechaza el merge y cambia un fichero de la base, dice que no se deshizo`
  - `… › con el índice bloqueado no dice que quedara un merge por deshacer`
  - `… › en un proyecto en una subcarpeta tampoco commitea el registro modificado`
  - `… › con merge.autoStash y un conflicto, el fichero modificado sigue en su sitio`
  - `… › un fichero nuevo con git add -N para como un cambio en el índice`
  - `… › con cientos de ficheros modificados integra igual`

### 4.2 Smoke / tests

- Validación en campo: 2026-12-28 · tests del merge 148/148 · smoke con la CLI construida, 7 casos · revisión final Spec (opus) y Código (sonnet), los dos «con arreglos» · re-revisión (opus) con los 6 hallazgos resueltos y uno nuevo, ya arreglado, 1 sin revisar

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| Con `prefs.json` modificado que la base no toca, integra, lo nombra y lo deja igual | ejecución real | sale con 0 y ` M prefs.json` |
| Si la base también lo cambia, para y lo nombra | ejecución real | sale con 1; `HEAD` y contenido iguales |
| Si la base lo borra o lo renombra, para | suite | verde |
| Falla la limpieza: la rama vuelve a su commit y el fichero conserva su cambio | ejecución real | sale con 1; `prefs.json` conserva «mio» |
| Si git no puede deshacer, no lo fuerza y dice dónde estaba la rama | ejecución real | `la rama estaba en c7c68df` |
| Con conflicto, el fichero queda igual, también con `merge.autoStash` | ejecución real | `UU README.md` y ` M prefs.json` |
| Un cambio en el índice para, también con `git add -N` | ejecución real (`git add -N`) y suite | sale con 1 |
| Con otro merge a medias, para | suite | verde |
| Con la base ya integrada, está al día y no avisa | suite | verde |
| Un fichero borrado cuenta; uno con otros finales de línea, no | suite | verde |
| Un `CHANGELOG.md` modificado no se limpia ni se commitea | ejecución real, en una subcarpeta | ` M sub/CHANGELOG.md`, con sus dos filas |

### 4.3 Residuales / deuda generada

- Ninguna fila. Los dos fallos anteriores a la 0473 van al ticket.

## 5. Aprendizajes

- Deshacer un merge con cambios sin commitear pide `git reset --merge`, no `--hard` → el requisito de `capabilities/closing-merge.md` y el comentario de `undoKeepingChanges`.

Retro: sin señales

## 6. Adendas

- Ninguna.
