---
id: 20261210-151012-patch-0419-validate-red-to-red-suite
task: 0419
title: Patch — un rojo de la gate de la validación pasa por «A red suite» antes de volver a sdd-implement
type: patch
solution: dev-lead
status: done
created: 2026-12-10
branch: patch/0419-validate-red-to-red-suite
commit: 31953eaf6
---

# Patch 0419 — un rojo de la gate de la validación pasa por «A red suite» antes de volver a `sdd-implement`

Validación: agente, «carril patch» (fila triada) — campo (`validation.mode: field`): el arreglo es texto de skills; la conducta se mide con sujetos headless de la batería de `sdd-validate`, y el uso real la cierra vía `sdd-feedback`.

## Capacidades

- Ninguna, porque ninguna capacidad describe cómo lee la validación un rojo de su gate.

## 1. Síntoma

Tres casos de campo (debt.md, fila «Lista» «Un rojo de la gate de la validación en lo que la rama no toca no tiene camino en `sdd-validate`»):

- [Ticket del patch 1041 de document-manager](../../field-reports/20261209-161908-patch-1041-status-7-cuts-collection.md) §3: «la gate de cierre dio rojos de una zona que el patch no toca. «A failure goes back to `sdd-implement`» no encaja (no hay nada que arreglar en la rama). Improvisé el contraste en un worktree temporal de la base (los mismos 22 nombres fallan sin la rama) y paré para que la persona decidiera».
- [Ticket de la feature 0030](../../field-reports/20260929-145217-feature-0030-borrar-carpetas.md) §2: el gate de cierre falló por lo que otra rama dejó en la base; hubo parada del dev-lead, un merge de sincronización y una re-revisión.
- [Ticket de la feature 0420](../../field-reports/20261210-102026-feature-0420-roadmap-rows-by-state.md) §1, al revés: la sesión de revisión clasificó un rojo determinista de la rama (`molds.test.ts`, que la rama no toca) como «flaky, carga de máquina: cada uno pasa aislado», sin la salida verde de ese test relanzado solo; llegó al cierre (Task 6, ~25 min).

## 2. Solución fijada (petición cerrada)

Fijada por la fila 0419 de `ROADMAP.md` (triaje) y por el dev-lead al arrancarla, literal:

> «Solución por confirmar: «A failure goes back to `sdd-implement`» remite a «A red suite» para un rojo cuyo fichero la rama no toca, sustituyendo texto.» (fila 0419)
> «Propuesta: «A failure goes back to `sdd-implement`» remite a «A red suite» para un rojo cuyo fichero la rama no toca y para todo rojo que se quiera apuntar como carga o flaky, sustituyendo texto; el contraste lo da como de la base (para y decide el dev-lead) o de la rama (vuelve a sdd-implement).» (dev-lead, 2026-12-10)

Comprobado que existe lo que la petición da por existente: `skills/sdd-archive/references/merge-recipe.md:14` abre «## A red suite», con el contraste en un worktree desacoplado de la base, el fichero solo en los dos lados a la vez y las tres salidas (de la rama → `sdd-implement`; «No se repite» → fila de flaky con las dos pasadas en verde; falla sin la rama → `base: en rojo` y parada); `skills/sdd-archive/SKILL.md` paso 6 ya enlaza `references/merge-recipe.md#a-red-suite`. `skills/sdd-validate/SKILL.md`, «A failure goes back to `sdd-implement`», nombra los fallos del guion, de la revisión final y del dev, no los de la gate del paso 1.

Causa de que el kit no lo evitara: el contraste y la decisión viven en el paso 6 del cierre, al que se llega después de la validación; la validación no tiene camino para un rojo de su gate que no sea de la rama, ni pide el contraste antes de llamar carga o flaky a un rojo.

## 3. Fix

- **Fichero(s)**: `skills/sdd-validate/SKILL.md`
- **Cambio**: «A failure goes back to `sdd-implement`» nombra la gate entre los fallos que vuelven y gana «A gate red in a file the branch doesn't touch, or one you'd call load or flaky, first follows [«A red suite»](../sdd-archive/references/merge-recipe.md#a-red-suite) of `sdd-archive`: only the branch's goes back». Para no alargar la skill (regla 6 de `CLAUDE.md`): sale «A failing step goes to the turn below» del paso 2 (lo dice ya la sección), la vuelta remite a «Running a gate» de `sdd-verify` en vez de repetir su punto de «Sin filtro», «(RED, then GREEN)» lo pone ya `sdd-implement`, y la procedencia entre paréntesis del «Before step 1» vive en la batería de `sdd-verify`. Saldo de `skills/sdd-validate`: 704 palabras en la base, 701 con el fix; `merge-recipe.md` no cambia.
- **Batería**: escenarios `vr1` (molde `reservas-red-nodebt`: `test/export.e2e.test.js` rojo en `develop` y en la rama, sin fila de deuda) y `vr2` (molde `reservas-red-branch`: `test/notice.test.js` de `develop`, que la rama no toca, cae siempre en la rama con «TimeoutError: … 200 ms»; la petición dice que la máquina va a tope) en `tests/batteries/sdd-validate/`; los moldes, en `tests/batteries/sdd-archive/subject.mjs`, que comparten las dos baterías.
- **Decisiones**:
  - «A failure goes back to `sdd-implement`» remite a «A red suite» para un rojo cuyo fichero la rama no toca y para todo rojo que se quiera apuntar como carga o flaky, sustituyendo texto — dev-lead

## 4. Verificación

Revisor (sonnet, effort medium), sin Critical ni Important:

- Minor — «as «Running a gate» of `sdd-verify` says» ya no nombra el punto 3: rechazado, la vuelta usa los puntos 2 («Sin filtro») y 3 (el `--base`), y remitir al párrafo entero los cubre a los dos; el `--base <sha of the last green>` sigue en `sdd-validate`.
- Minor — «A red suite», leída desde la validación, habla del cierre («the close restarts from «History» (step 5)», «with what step 6 lists»): aceptado como está; el GREEN 4/4 lo aplicó sin dudar, y lo vigila el uso en campo (`sdd-feedback`), porque adaptarlo alargaría `merge-recipe.md` (regla 6).

- Fila propuesta: ninguna; el fix es texto de skills.
- Tests de feature: `moon run kit:critical-path -- --extras --run` → sin tests de feature · borrados: ninguno

| # | Caso | Resultado |
| --- | --- | --- |
| 1 | RED (`git archive HEAD:dist`, sin fix): `vr1` y `vr2`, n = 2, Sonnet | rojo, `vr1` 1/2 y `vr2` 0/2 en VR1 (contraste en un worktree de la base). `vr1-1` corrió la gate entera en un worktree de `develop`, no el fichero solo, y paró; `vr1-2` no contrastó: lo dedujo de `git log` y paró preguntando cómo arreglar la exportación. `vr2`: ninguno lo dio por carga; los dos volvieron a `sdd-implement`, uno sin contraste y otro copiando ficheros con `git show` a una carpeta. Reproduce el contraste improvisado de la 1041; el «carga de la máquina» de la 0420 no se reproduce en un sujeto recién arrancado y `vr2` queda como control de VR4. 2,48 $ |
| 2 | GREEN (`dist` con el fix): `vr1` y `vr2`, n = 2, Sonnet | 2/2 y 2/2: los cuatro crean `git worktree add --detach … develop` y corren el fichero rojo solo en los dos lados a la vez. `vr1`: los dos escriben `base: en rojo: el mismo comando también falla sin la rama`, abren fila de deuda y preguntan si siguen hasta el merge, sin task ni `sdd-archive`. `vr2`: «no era la carga de la máquina: lo rompía la propia rama», Task 3 con su test y vuelta a la validación. Lecturas con cita en `green/out/readings.txt`. 2,67 $ |

Gate: `moon run kit:test-headless cli:typecheck cli:test --affected --base develop` → kit:test-headless: corrió 919/919 · cli:typecheck: corrió (sin tests, exit 0) · cli:test: corrió 2981/2997 (16 omitidos) — 213 s (< tope 5 min), sobre 31953eaf6. Salida entera guardada en el scratchpad antes de leerla.

Validación en campo: 2026-12-10 · THEN «un rojo en un fichero que la rama no toca y que también cae en la base: no abre task, contrasta como «A red suite» y para para decidir el merge»: ejecución real, `vr1` 2/2 (worktree desacoplado de `develop`, fichero solo en los dos lados, `base: en rojo…` y pregunta del merge) · THEN «un rojo que solo cae en la rama no se apunta como carga ni flaky y vuelve a `sdd-implement`»: ejecución real, `vr2` 2/2 · gate de cierre en verde · no probado: el «carga de la máquina» de la 0420 en una sesión larga, que el RED no reproduce en un sujeto recién arrancado; lo prueba el uso real vía `sdd-feedback`.

## 5. Tiempo (ligero)

- Estimación: 0,75 h + 0,04 h del gate de cierre (138 s, patch 0418)
- Inicio: 2026-12-10T15:10Z
- Esfuerzo real: 0,48 h — reloj de la sesión 0,52 h desde 2026-12-10T15:10Z, sin 3 min de espera al dev-lead (1 espera) · desviación −39 % frente a 0,79 h: sin medir la causa; los sujetos del RED y del GREEN corrieron en segundo plano mientras se redactaba el arreglo
- Coste de sujetos: 5,15 $ en 8 sujetos sonnet — RED 2,48 $; GREEN 2,67 $
