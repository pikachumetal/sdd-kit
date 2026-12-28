---
id: 20261228-112118-patch-0476-review-worktree-retry
task: 0476
title: Patch — `sdd review brief` repite `git worktree add` cuando falla con «unable to stat just-written file»
type: patch
solution: ticket
status: done
created: 2026-12-28
branch: patch/0476-review-worktree-retry
commit: b629974c7
---

# Patch 0476 — `sdd review brief` repite `git worktree add` cuando falla con «unable to stat just-written file»

Validación: dev-lead — `validation.mode: field`.

## Capacidades

- Modificadas: `cli` — «`sdd review brief` deja worktree, paquete y encargos en una llamada» gana el reintento

## 1. Síntoma

En Windows, `sdd review brief` sale a ratos con `git worktree add: error: unable to stat just-written file <ruta>: No such file or directory`, cada vez con un fichero distinto. Tres sesiones: tickets de las features 0405 (§2), 0454 (§3) y 0474 (§2). En la 0474 la misma orden salió al tercer intento, y tras cada fallo no quedaba carpeta ni registro del worktree.

## 2. Causa raíz

Lo que se arregla: `ensureWorktree`, en `cli/src/review/prepare.ts`, lanza `git worktree add` una sola vez y convierte cualquier código distinto de 0 en `DomainError`. Un fallo pasajero de git para así el verbo entero, aunque repetirlo baste.

Evidencia: un filtro `smudge` que escribe ese error y falla una vez dentro del checkout de `git worktree add` reproduce el síntoma: el verbo sale con 1, hay un solo intento y git retira la carpeta.

Por qué Windows da ese error sigue sin saberse: no se reproduce a voluntad y la petición lo deja fuera. El reintento no lo cubre todo: en la 0454 repetir no bastó (2 de 2 fallos; salió a mano con `git -c core.fscache=false worktree add`), y una ruta demasiado larga da el mismo error siempre (ticket de la 0432). En esos casos el verbo sale con 1 tras el tercer intento.

## 3. Fix

- **Fichero(s)**: `cli/src/review/prepare.ts`, `cli/src/review/verbs.ts` (y sus copias de `dist/`) y `cli/test/review/worktree-retry.test.ts`
- **Cambio**: la creación del worktree (`addWorktree`, antes dentro de `ensureWorktree`) repite `git worktree add` si el error es ese y no quedó carpeta, y avisa de cada reintento cuando ocurre.
- **Decisiones**:
  - Tres intentos como mucho y solo con ese error; cualquier otro sale a la primera — ticket (la propuesta de la petición y de la fila 0476)
  - No se repite si quedó la carpeta — ticket (0474 §2)
  - El aviso usa el prefijo `aviso:` que ya tiene la salida del verbo y lleva el error de git literal — ticket («avisa del reintento»); la redacción es del agente

## 4. Verificación

Gate: `moon run cli:typecheck cli:test --affected --base develop` → tras un rojo por `dist/` sin reconstruir, arreglado con `moon run kit:build`: cli:typecheck: corrió, en verde · cli:test: corrió 3313/3329 (16 saltados) · 1 min 16 s, sobre el árbol del commit del fix

- Tests de feature: `moon run kit:critical-path -- --extras --run` → sin tests de feature · borrados: ninguno

| # | Caso | Resultado |
| --- | --- | --- |
| 1 | `git worktree add` falla una vez con ese error, antes | ❌ sale con 1 tras un intento |
| 2 | el mismo caso, después | ✅ dos intentos, aviso, paquete y dos encargos en disco, sale con 0 |
| 3 | falla siempre con ese error | ✅ tres intentos y sale con 1 y el error de git (antes, uno) |
| 4 | falla con otro error | ✅ un intento y sale con 1, antes y después |
| 5 | falla con ese error y queda la carpeta | ✅ un intento y sale con 1 |
| 6 | ejecución real en este repo, sin fallo de git: `sdd review brief <patch.md> --base develop` | ✅ worktree, paquete y dos encargos en 26 s, sale con 0 |

El fallo real de Windows no se ha provocado: los casos usan un filtro `smudge` (y un hook `post-checkout`, el 5) que escribe el mismo error dentro de `git worktree add`.

Reviewer (sonnet), 1 Important y 3 Minor:

- Important: el comentario de `addWorktree` citaba el patch (Art. X) → quitado.
- Minor: cuatro parámetros en `addWorktree` → `path` y `head` van juntos.
- Minor: §1 y §2 no decían que en la 0454 repetir no bastó → añadido a §2, con el caso de las rutas largas.
- Minor: el delta no cubría la carpeta que queda ni otro error en el segundo intento → reescrito, con el caso 5 como test.

Validación en campo: 2026-12-28 · gate de cierre verde · `worktree-retry.test.ts` 4 de 4 (sin el fix, rojos el reintento y los tres intentos) · ejecución real sin fallo de git · no probado: el reintento con el fallo real de Windows

## 5. Tiempo (ligero)

- Estimación: 0,5 h, más el gate de cierre (1 min 1 s, patch 0471)
- Inicio: 2026-12-28T11:21Z
- Esfuerzo real: 0,16 h — reloj de la sesión 0,16 h desde 2026-12-28T11:21Z, sin 0 min de espera al dev-lead (0 esperas)
- Causa de la desviación: sin medir por separado; el fallo se reprodujo a la primera con un filtro `smudge`
- Coste de la sesión: 2,18 $ (hilo 1,84 $ + subagentes 0,34 $), antes del cierre
- Coste de sujetos: no aplica

## 6. Delta de capacidad

### Capacidad: `cli`

#### MODIFIED — `sdd review brief` deja worktree, paquete y encargos en una llamada

- GIVEN la feature 0010 con `plan.md` (`Eje Arquitectura: no — solo la app de reservas`, un `## Review Focus` de dos líneas), su último commit `a1b2c3d` y `merge.into: develop`
- WHEN se ejecuta `sdd review brief <plan.md>`
- THEN crea el worktree desanclado `<padre del toplevel>/review-0010-a1b2c3d` en `a1b2c3d`, escribe en el workspace del plan `review-final-a1b2c3d.diff`, `review-spec-a1b2c3d.md` y `review-code-a1b2c3d.md`, y sale con 0
- AND imprime `worktree: <ruta>`, `paquete: <ruta>`, `encargo spec: <ruta> · sdd-kit:effort-high + opus`, `encargo code: <ruta> · sdd-kit:effort-high + sonnet` y `al volver: git worktree remove "<ruta>"`
- AND ningún encargo contiene un hueco `<…>` de los que rellena la orden, y cada uno lleva su valor: en todos, el bloque `### De código` del plan, literal; en Spec, las dos líneas del Review Focus, las rutas de `spec.md` y `plan.md`, la del ledger, las líneas de `sdd decision index --files` con los ficheros del diff (o `ninguna`) y la salida de `sdd capability index`; en Código, las líneas «Flujos core» (o «Camino crítico»), «Retries» y «Timeouts» de `operations.md` §Testing (o `sin E2E declarados`) y la salida de `sdd review comments`; en Arquitectura, la ruta de `architecture.md` (o `no existe`)
- AND solo una línea `Eje Arquitectura` cuyo valor empieza por `sí` saca el eje; `<sí | no>` sin rellenar o cualquier otro valor cuenta como `no`
- AND el modo sale del frontmatter de `spec.md` de la carpeta del plan, y la orden trabaja en el toplevel del directorio actual
- AND con cambios sin commitear en ficheros con seguimiento (borradores de cierre incluidos), imprime `aviso: <n> ficheros sin commitear no entran en la revisión` y sigue
- AND con `--architecture "Eje Arquitectura no → sí — dependencia nueva zod"` escribe también `review-architecture-a1b2c3d.md` con ese ruling, e imprime su línea con `opus`
- AND con `mode: spike` en la spec solo escribe el encargo de Spec
- AND con `review-0010-a1b2c3d` ya creado en `a1b2c3d` lo reutiliza y reescribe el paquete y los encargos de `a1b2c3d`
- AND con `merge.into: main`, el merge-base sale de `main`; `--base <ref>` manda sobre `merge.into`
- AND en modo lite, sin `plan.md`, con `<spec.md>`: el bloque «De código» es la primera sección de `constitution.md` cuyo encabezado contiene «Calidad de código» o «Code quality» (en este repo, «Art. X — Calidad de código»), hasta el siguiente encabezado de su nivel o superior; con `--constraints reglas.md` es el contenido de `reglas.md`, también si hay plan
- AND si `git worktree add` falla con `unable to stat just-written file` y no deja carpeta, lo repite hasta tres intentos en total e imprime antes de cada repetición `aviso: git worktree add falló y se repite (intento <n> de 3): <error de git>`; al tercer fallo, en cuanto falla con otro error o si quedó la carpeta, sale con 1 y `git worktree add: <error de git>`
