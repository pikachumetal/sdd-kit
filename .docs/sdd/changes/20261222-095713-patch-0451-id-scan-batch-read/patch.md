---
id: 20261222-095713-patch-0451-id-scan-batch-read
task: 0451
title: Patch — `sdd id next` y `sdd id claim` leen las ramas con dos procesos de git
type: patch
solution: causa raíz
status: done
created: 2026-12-22
branch: patch/0451-id-scan-batch-read
commit: 6bcb3fb98
---

# Patch 0451 — `sdd id next` y `sdd id claim` leen las ramas con dos procesos de git

Validación: dev-lead — en campo (`validation.mode: field`): el uso real de `sdd id next` y `sdd id claim` en este repo y en document-manager, a través de los tickets de `sdd-feedback`.

## Capacidades

- Modificadas: `feature-ids` — la lectura de las ramas de `sdd id next` y de `sdd id claim` sin fila: procesos de git que no crecen con las ramas, y error si git falla a mitad

## 1. Síntoma

Fila 0451: «en document-manager ya me ha pasado que id next vaya muy lento» (dev-lead, 2026-12-22). `sdd id next` no acabó en 120 s en este repo ese mismo día, ni en la [0340](../../field-reports/20261130-204007-feature-0340-market-study.md) (Menores).

## 2. Causa raíz

`branchIds` y `idsOutsideTask` (`cli/src/ids/scan.ts`) recorren todas las ramas locales y remotas y llaman a `branchContentIds` con cada una. Esa función lanza dos `git show` (los dos roadmaps) y, por `changeFolderNamesAt`, dos `git ls-tree` (`changes/` y `specs/`), en serie: cuatro procesos por rama. En Windows cada arranque de git es caro, y el tiempo crece con las ramas.

`claimWithoutRow` (`cli/src/ids/claim.ts`) hace la misma lectura con el cerrojo de merge cogido, así que para también los merges de las demás ramas.

Además, `gitLines` devuelve una lista vacía cuando git falla: un objeto que no se puede leer cuenta hoy como «esa rama no tiene ids», y el verbo puede proponer uno ya usado.

## 3. Fix

- **Fichero(s)**: `cli/src/git/git.ts`, `cli/src/ids/scan.ts`, `cli/src/ids/unpublished.ts`, `cli/test/ids/scan.test.ts` (nuevo)
- **Cambio**: `readObjects` resuelve con un `git cat-file --batch-check` los cuatro `<rama>:<ruta>` de todas las ramas, quita los objetos repetidos y lee los que quedan con un solo `git cat-file --batch`, según llega la salida. `branchContentIds` recibe la lista de ramas entera. Si git falla al listar las ramas o al leer un objeto, el verbo sale con error y sin id.
- **Decisiones**:
  - `--batch-check`, quitar repetidos y `--batch` — ticket (fila 0451)
  - La salida se lee por tandas: un solo proceso y cada objeto se procesa al llegar entero, sin el tope `MAX_OUTPUT_BYTES` — ticket (fila 0451)
  - Si git falla a mitad, error y ningún id — ticket (fila 0451)
  - El test cuenta los procesos de git con dos y con nueve ramas y exige el mismo número — dev-lead (propuesta del prompt de arranque)
- **No entra**: `catFileBatch` y `parseBatch` siguen igual; sus tres llamadas solo piden blobs. `changeFolderNamesAt` queda para `cli/src/merge/numbering.ts`, que lee pocas referencias.

## 4. Verificación

Gate: `moon run kit:test-headless cli:typecheck cli:test --affected --base develop` → kit:test-headless: corrió 951/951 · cli:typecheck: corrió · cli:test: corrió 3109/3124 (15 skipped). Total: 268 s, sobre `6bcb3fb98`.

Validación en campo: 2026-12-22 · THEN «los procesos de git no crecen con las ramas»: ejecución real de `sdd id next` en este repo (caso 3) y test con 2 y 9 ramas · THEN «los mismos ids»: ejecución real en los dos repos (caso 4) · THEN «si git falla a mitad, error y ningún id»: ejecución real con un objeto truncado (caso 5) · gate de cierre en verde · no probado: `sdd id claim` sin fila contra un remoto real con muchas ramas; su lectura la cubren `scan.test.ts` y `claim.slow.test.ts`, y lo prueba el próximo patch sin fila, a través de `sdd-feedback`.

- Fila propuesta: ninguna: el test es de `cli:test` (unitario), fuera del alcance del camino crítico
- Tests de feature: `moon run kit:critical-path -- --extras --run` → «sin tests de feature» · borrados: ninguno

RED antes del fix, con el test anterior al ajuste de plazos sobre una copia del código anterior: `pnpm exec vitest run …/scan.test.ts` (en `cli/`) → «Tests 3 failed | 1 passed (4)»: `expected 47 to be 19` (`id next`), `expected 40 to be 12` (`id claim` sin fila) y `promise resolved "[ '0001' ]" instead of rejecting` (objeto que git no puede leer). «finds the ids that only a branch has…» pasaba ya: es el control.

| # | Caso | Resultado |
| --- | --- | --- |
| 1 | `pnpm exec vitest run test/ids test/merge/numbering* --test-timeout 120000` (en `cli/`, con los `*.slow`) | ✅ Tests 28 passed (28) |
| 2 | `pnpm exec tsc --noEmit` (en `cli/`) | ✅ sale con 0 |
| 3 | `sdd id next` en este repo (179 ramas), procesos contados con `GIT_TRACE2_EVENT` | antes: 171,9 s y 723 procesos · después: 4,5 s y 9 procesos (dos pasadas: 4,50 y 4,54 s) · los dos dan `0453` |
| 4 | Los mismos ids, rama a rama, con el código de antes y el de ahora sobre los mismos commits | ✅ este repo: 179 ramas, 436 ids, ninguna rama distinta, lectura en 2,5 s · document-manager: 148 ramas, 1241 ids, ninguna distinta, 0,5 s |
| 5 | Repo desechable con la fila `0030` en otra rama y su objeto truncado: `node dist/cli/bin/sdd.js id next --reserve` | ✅ sano propone `0031`; roto sale con 1, `git cat-file --batch falló en '…': fatal: unable to stream c819c0f4… to stdout`, y no crea el contador |

Límite conocido, igual que antes: si el objeto de un roadmap falta en el repositorio o su cabecera está rota, `git cat-file --batch-check` responde `missing` y sale con 0, lo mismo que para una ruta que la rama no tiene, y esa rama cuenta como sin ids.

Revisor (sonnet, effort medium): causa raíz, fix, tests y llamadores correctos; ningún Crítico.

- Importante, `git.ts` (`readObjects`): el comentario repetía la firma. **Arreglado**: queda solo el porqué de leer según llega y que lanza.
- Menor, `git.ts` (`batchChunks`): el error no decía qué objeto falla. **Arreglado**: el mensaje lleva el stderr de git.

Rojo tras integrar la base (`a8eba7327`), de la rama: los dos tests de conteo pasaron del plazo de 20 s en `cli:test` (20,7 y 22,9 s) con la CPU al 99 % por otras sesiones; la CI de ese mismo sha, en verde. Medido: ningún proceso colgado, unos 200 ms fijos por proceso de git. **Arreglado** en un commit posterior al cierre, sin juntar porque el tramo lleva un merge y ya está publicado: dos procesos menos por test y un plazo propio de 60 s, el doble del peor caso medido (29 s).

## 5. Tiempo (ligero)

- Estimación: 0,8 h + 0,07 h del gate de cierre (260 s, patch 0442)
- Inicio: 2026-12-22T09:53Z
- Esfuerzo real: 0,40 h — reloj de la sesión 0,40 h desde 2026-12-22T09:53Z, sin 0 min de espera al dev-lead (0 esperas)
- Desviación: −54 %, sin medir por huecos. La fila traía la solución probada y el fix son dos funciones.
- Coste de sujetos: no aplica

## 6. Delta de capacidad

### Capacidad: `feature-ids`

#### MODIFIED — Una feature no planificada obtiene su id con un script determinista

- GIVEN un proyecto en modo `sequence` y una feature o patch sin fila en el roadmap
- WHEN se invoca `sdd id next --reserve` desde la raíz del proyecto
- THEN devuelve por salida estándar el siguiente id en cuatro dígitos: el mayor valor entre el contador del proyecto y el mayor id encontrado en las carpetas de `.docs/sdd/changes/` y `.docs/sdd/specs/` y en los dos roadmaps (`ROADMAP.md` de la raíz y `.docs/sdd/roadmap.md`) del working tree; en esos mismos roadmaps y carpetas de cada rama local y remota, y en su nombre salvo el de la rama actual; en esos roadmaps y carpetas del disco de cada worktree de `git worktree list`; y en las etiquetas `sdd-id/<id>` del repositorio, más uno
- AND cada rama y cada worktree se leen con lo que tengan: una rama con solo `ROADMAP.md` y `changes/` cuenta igual que una con solo `.docs/sdd/roadmap.md` y `specs/`
- AND con `.docs/sdd/specs/20260920-100000-feature-0079-b/`, `.docs/sdd/changes/20261010-090000-feature-0081-c/`, la fila `0083` en `ROADMAP.md` y la fila `0085` en `.docs/sdd/roadmap.md`, sin contador ni ramas con un id mayor, propone `0086`
- AND con la etiqueta `sdd-id/0090` y ningún otro id mayor, propone `0091`
- AND lo que otro worktree tiene reservado sin fusionar cuenta aunque no esté en ninguna rama: una fila de un roadmap en *staged* o una carpeta de `changes/` o `specs/` sin commitear
- AND deja ese id consumido en el contador
- AND no hace `git fetch`: lee las referencias tal como están en el repositorio
- AND `0000` no cuenta como id ocupado: un proyecto cuyo histórico es todo `0000` recibe `0001`
- AND un id heredado con sufijo alfabético (`…-task-0006a-slug`) sí cuenta
- AND los procesos de git que lanza no crecen con el número de ramas: los mismos con dos ramas que con nueve
- AND si git falla al listar las ramas o a mitad de leer su contenido, sale con error, no propone ni reserva un id y el contador no cambia

#### MODIFIED — Sin fila, el claim comprueba el id de la rama

- GIVEN un proyecto en modo `sequence` en la rama `patch/0176-fast-suite-budget`, sin fila `0176` en `develop` local, sin `0176` en ninguna fila, carpeta, otra rama ni etiqueta del escaneo, y `origin/develop` sin `0176`, con el contador en `0179`
- WHEN se ejecuta `sdd id claim`
- THEN escribe `id: 0176 libre en origin/develop`, no hace push ni etiqueta, no reserva otro id y sale con 0
- AND si otra rama, una carpeta de otro worktree o una carpeta de `origin/develop` tiene `0176`, toma el siguiente libre (`0180`), renombra la rama a `patch/0180-fast-suite-budget` como en «Si otro publicó antes el mismo id…» y escribe `id: la 0176 ya la tiene otro en origin/develop; la 0176 pasa a 0180`, sin commit en `develop`
- AND si `origin/develop` tiene una fila `| 0176 | Validar la franja horaria | ⏳ |` que tu `develop` no tiene, escribe `id: 0176 ya estaba en origin/develop («Validar la franja horaria»); nada que publicar` y no renumera; si esa fila es la única `⏳` de la 0176 en Next o Now del `ROADMAP.md` 3.0, además la marca como en «Al arrancar, la fila de la tarea pasa a `🔄` en Now de la integración», y la línea `id:` va sin «; nada que publicar»
- AND relanzado con la carpeta `patch-0176-fast-suite-budget` ya creada en el worktree de la tarea, vuelve a escribir `id: 0176 libre en origin/develop`
- AND los procesos de git con los que lee las demás ramas no crecen con su número, y si git falla a mitad de esa lectura, sale con error sin dar el id por libre
