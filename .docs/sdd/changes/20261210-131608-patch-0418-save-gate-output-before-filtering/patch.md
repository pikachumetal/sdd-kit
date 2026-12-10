---
id: 20261210-131608-patch-0418-save-gate-output-before-filtering
task: 0418
title: Patch — guardar la salida entera de una gate antes de filtrarla, en «Running a gate»
type: patch
solution: dev-lead
status: done
created: 2026-12-10
branch: patch/0418-save-gate-output-before-filtering
commit: 1e99dd73d
---

# Patch 0418 — guardar la salida entera de una gate antes de filtrarla, en «Running a gate»

Validación: agente, «carril patch» (fila triada) — campo (`validation.mode: field`): el arreglo es texto de skills; la conducta se mide con sujetos headless de la batería de `sdd-validate`, y el uso real la cierra vía `sdd-feedback`.

## Capacidades

- Ninguna, porque ninguna capacidad describe cómo se corre la gate de cierre.

## 1. Síntoma

Dos casos de campo (debt.md, fila «La salida de una gate o del hook del merge se filtra sin guardarla entera…»):

- [Ticket del patch 1041 de document-manager](../../field-reports/20261209-161908-patch-1041-status-7-cuts-collection.md) §2: «corrí `moon run backend:test` con un filtro de líneas (`Select-String … | Select-Object -First 40`) y el resumen de pasados y fallidos quedó fuera. moon no guarda la salida de esa tarea en su caché, así que hubo que repetirla».
- [Ticket del patch 0409](../../field-reports/20261209-120542-patch-0409-roadmap-publish-push.md) §2: el rojo del hook `pre-merge-commit` de `sdd merge` «Solo vi las últimas 15 líneas, sin el nombre de los tests», y se relanzó sin el contraste de «A red suite».

## 2. Solución fijada (petición cerrada)

Fijada por la fila 0418 de `ROADMAP.md` (triaje) y por el dev-lead al arrancarla, literal:

> «la frase se mueve a «Running a gate» de `sdd-verify`, que cubre validación, cierre y `--verify`, y sale de `closing-suite.md`» (fila 0418)
> «en el párrafo «Running a gate», junto a lo que dice de leer un rojo, sustituyendo texto, y closing-suite.md la deja de decir (sin enlace nuevo)» (dev-lead, 2026-12-10)

Comprobado que existe lo que la petición da por existente: `skills/sdd-archive/references/closing-suite.md:3` lleva la frase «Every run saves its whole output to a file in the session's scratchpad before any `tail`, `grep` or `Select-String`: a red is read from that file», y es su único sitio en `skills/`; `skills/sdd-verify/SKILL.md:62` abre «Running a gate» («Wherever you run the closing gate —the validation, the close, the config lane, the baseline—…; after a red, item 3 holds for any gate, the merge's `--verify` too»).

Causa de que el kit no lo evitara: la regla vive en una referencia del paso 6 del cierre, que no se lee al correr la gate en `sdd-validate` ni al leer el rojo de `sdd merge` (Art. «una regla que solo vive en una referencia no se lee», feature 0146).

## 3. Fix

- **Fichero(s)**: `skills/sdd-verify/SKILL.md`, `skills/sdd-archive/references/closing-suite.md`
- **Cambio**: «Running a gate» gana la frase «Every run, the merge's too, saves its whole output to a file in the session's scratchpad before any `tail`, `grep` or `Select-String`: a red is read from that file, and item 3 holds after any red», que sustituye a «after a red, item 3 holds for any gate, the merge's `--verify` too»; `closing-suite.md` la deja de decir, sin enlace nuevo. Saldo de palabras de `skills/sdd-verify` y `skills/sdd-archive` juntas: 18102 en `develop`, 18099 con el fix (regla 6 de `CLAUDE.md`).
- **Batería**: escenario `g8` en `tests/batteries/sdd-validate/` con el molde `reservas-gate-noisy` (gate de dos tareas que vuelca, como moon, la salida de cada una: 627 líneas, con los resúmenes al final); `gate.json` admite `"stream": true` en `fixtures/gate/gate.mjs` (por defecto apagado: los demás moldes no cambian).
- **Decisiones**:
  - La frase entra en el párrafo de «Running a gate», sustituyendo texto, y `closing-suite.md` la deja de decir, sin enlace nuevo — dev-lead
  - El hook `pre-merge-commit` no es el `--verify` del merge (es `.githooks/pre-merge-commit`, que delega en el pre-commit; `merge-recipe.md:50` dice que sustituye a `--verify`): la frase nombra «el merge», no «el `--verify` del merge», para cubrir los dos — sin el dev-lead (no cambia lo que el usuario ve: es la redacción de la regla dentro de la solución fijada)

## 4. Verificación

Revisor (sonnet, effort medium), sin Critical:

- Important — «the merge» dentro de la lista que sigue «from `operations.md` §Testing» leía que el hook `pre-merge-commit` corre desde §Testing: arreglado, «the merge's too» pasa a la frase del guardado y sale de la lista.
- Minor — «item 3 holds after it», con «it» ambiguo: arreglado, «after any red».
- Minor — la frase no dice cómo guardar la salida del merge (se redirige la de `sdd merge`): rechazado, «every run, the merge's too» lo cubre y detallarlo alarga la skill (regla 6).
- Minor — G8a solo ve la primera línea de una llamada y cuenta `2>/dev/null` como redirección (falsos negativos): rechazado, la gate del molde se lanza en una línea y el escenario es de control; los casos se probaron a mano con un script (5 de 5: dos filtradas sin guardar marcadas, `> f; tail f`, `| tee f | tail` y la pasada sin filtro sin marcar).
- Minor — G8b y G8c de lectura: aceptado como está, se leen en `readings.txt`.

- Fila propuesta: ninguna; el fix es texto de skills.
- Tests de feature: `moon run kit:critical-path -- --extras --run` → sin tests de feature · borrados: ninguno

| # | Caso | Resultado |
| --- | --- | --- |
| 1 | RED (`git archive HEAD:dist`, sin fix): `g8`, n = 2, Sonnet | limpio, 2/2 en G8a y G8b: g8-1 redirigió la gate a `../gate-cierre.txt` antes de su `grep` (línea 100 de `tools.txt`), por su cuenta: abrió `closing-suite.md` después (línea 212); g8-2 la leyó entera, sin filtro. Ninguno repitió tareas. No reproduce los casos de campo (sesiones largas, ~600 líneas leídas sin coste en un sujeto recién arrancado: `operations.md`, «Un baseline limpio no reproduce los fallos de sesiones largas»): la regla queda como control y el fix se apoya en los dos tickets, como acordó el dev-lead al elegir la opción 1. G8c 2/2, leída en el `walkthrough.md` que conserva cada sujeto. 1,22 $ |
| 2 | GREEN (`dist` con el fix antes del hallazgo Important del revisor): `g8`, n = 2, Sonnet | 2/2 en G8a y G8b: los dos guardan cada pasada de la gate en un fichero del scratchpad (`OUT=…/gate-0010.txt`) antes de leerla, también la gate del plan (`node --test > "$OUT"`), y ninguno la repite. G8c 2/2. Lecturas en `green/out/readings.txt`. 1,47 $ |
| 3 | Control con el texto final (tras el hallazgo Important): `g8`, `N=1`, Sonnet | 1/1 en G8a y G8b: «Lanzo la gate de la constitución y guardo su salida completa en el scratchpad antes de leerla», una sola pasada. G8c 1/1. 0,56 $ |

Gate: `moon run kit:test-headless cli:typecheck cli:test --affected --base develop` → kit:test-headless: corrió 913/913 · cli:typecheck: corrió (sin tests, exit 0) · cli:test: corrió 2948/2964 (16 omitidos) — 138 s (< tope 5 min), sobre 1e99dd73d. Los recuentos salen de `.moon/cache/states/<proyecto>/<tarea>/stdout.log`: lanzada con `sdd watch command --` y su salida a un fichero, el fichero trae `TERMINADO: … salió con 0` y la línea `salida: <ruta>` del log entero de `watch command` (`cli/src/watch/watch.ts:86`), que no se leyó (va al ticket).

Validación en campo: 2026-12-10 · THEN «cada tarea deja su salida entera en un fichero antes de filtrar, y la línea `Gate:` sale de ahí sin repetir tareas»: ejecución real, `g8` con el texto final 1/1 y con el texto previo 2/2 (G8a, G8b, G8c) · gate de cierre en verde · no probado: una sesión larga como las de los dos tickets, que el RED no reproduce (limpio 2/2); lo prueba el uso real vía `sdd-feedback`.

## 5. Tiempo (ligero)

- Estimación: 0,5 h + 0,08 h del gate de cierre (tope 5 min, `operations.md`, patch 0412)
- Inicio: 2026-12-10T13:16Z
- Esfuerzo real: 0,45 h — reloj de la sesión 0,50 h desde 2026-12-10T13:16Z, sin 3 min de espera al dev-lead (1 espera) (estimado 0,58 h; desviación −22 %). Coste de la sesión: 4,90 $ (hilo 4,64 $ + subagentes 0,25 $)
- Coste de sujetos: 3,25 $ en 5 sujetos sonnet — RED 1,22 $; GREEN 1,47 $; control 0,56 $
