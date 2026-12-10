---
id: 20261209-102230-patch-0408-rule7-ci-rerun
task: 0408
title: Patch — la regla 7 relanza el CI de la rama cuando su rojo «No se repite»
type: patch
solution: dev-lead
status: done
created: 2026-12-09
branch: patch/0408-rule7-ci-rerun
commit: ce9e42882
---

# Patch 0408 — la regla 7 relanza el CI de la rama cuando su rojo «No se repite»

Validación: dev-lead — en campo (`validation.mode: field` del proyecto): la próxima rama con un CI rojo que «No se repite» la prueba de verdad; aquí se comprueba la orden con el CI de esta rama.

## Capacidades

- Ninguna, porque ninguna capacidad describe `CLAUDE.md` de este repo: sus reglas son las de trabajar en el kit, no comportamiento del kit en un proyecto.

## 1. Síntoma

Fila 0408 del roadmap y fila «Lista» de `debt.md` (tickets de la feature 0398 §1, de la 0304 §3 y de la 0392 §2):

- El run de `ci.yml` de la rama sale `failure` en un test que la rama no toca (`hooks.slow.test.ts`, `Error: Test timed out in 120000ms.`, en la 0398; `lock-and-base.slow.test.ts` en la 0304), y aislado pasa en la rama y en la base. La regla 7 solo exceptúa «un run caído antes de correr la suite»: la 0398 relanzó sin respaldo escrito y la 0304 hizo un commit de docs solo para lanzar otro run; ~8 a 10 min cada una.
- «espera el run de `ci.yml` de ese commit» no da la orden: con `gh run list --workflow ci.yml --commit <sha corto>` sale `[]` siempre (0392 §2, 20 min de vigilancia vacía).

## 2. Solución fijada

Del dev-lead, en la petición de este patch (2026-12-09), sobre la propuesta de la fila 0408:

- «la regla 7 remite a la orden de «CI de la base» de .docs/sdd/steering/operations.md §Testing (`--branch <rama>` y `headSha` igual al commit empujado), en vez de dar otra».
- La excepción: «con `failure` no fusiones; el rojo se arregla en la rama, salvo un run caído antes de correr la suite o un rojo que el contraste de «A red suite» de `sdd-archive` da como «No se repite», que se relanzan una vez como dice «CI de la base».», con «Ajusta lo que necesites para que la regla no crezca más que eso».

Lo que da por existente, comprobado: la regla 7 de `CLAUDE.md` con la frase de la excepción; «CI de la base» de `operations.md` §Testing con la orden de una rama (`--branch <rama>`, `headSha` igual al commit empujado) y la de relanzar (`gh run rerun <id> --failed`); y el desenlace «No se repite» en «A red suite» de `skills/sdd-archive/references/merge-recipe.md`.

## 3. Fix

- **Fichero(s)**: `CLAUDE.md`
- **Cambio**: la regla 7 lee el run «con la orden de «CI de la base»» y suma a la excepción del relanzamiento el rojo que el contraste de «A red suite» da como «No se repite», relanzado una vez.
- **Decisiones**:
  - Remitir a la orden de «CI de la base» en vez de copiarla — dev-lead
  - El texto de la excepción, el de la propuesta, con «se relanza» en plural y «una vez» — dev-lead

## 4. Verificación

Gate: `moon run kit:test-headless cli:typecheck cli:test --affected --base develop` (46 s, sobre `ce9e42882`) → cli:test: corrió 2867/2882 (15 omitidos) · cli:typecheck: corrió · kit:test-headless: saltada (`--affected`: la rama no toca sus `inputs`)

| # | Caso | Resultado |
| --- | --- | --- |
| 1 | La regla 7 nombra la excepción del rojo que «No se repite» y remite a la orden de «CI de la base» | ✅ `git diff -- CLAUDE.md`: «leído con la orden de «CI de la base»» y «o un rojo que el contraste de «A red suite» de `sdd-archive` da como «No se repite», que se relanzan una vez»; las tres referencias existen con ese nombre (`operations.md:13`, `merge-recipe.md:14` y `:23`) |
| 2 | `gh run list --workflow ci.yml --branch patch/0408-rule7-ci-rerun -L 1 --json conclusion,headSha` devuelve el run del commit de cierre | ejecución real tras el primer push del commit de cierre (regla 7); el resultado va en el mensaje final, porque el commit no puede citar su propio run |

Validación en campo: 2026-12-09 · fila 1: ejecución real, leída en el diff con sus tres referencias · gate de cierre en verde · fila 2: la comprueba el CI de esta rama tras el push del cierre · no probado: un CI de rama rojo que «No se repite» de verdad, que lo prueba la próxima rama que lo tenga.

Revisor (`sonnet`, effort medium), cuatro hallazgos:

- La regla no dice qué pasa si el rerun vuelve a salir rojo — rechazado: el rerun es otro run de la rama y «con `failure` no fusiones» lo cubre; escribirlo alarga la regla contra lo que pidió el dev-lead.
- «A red suite» contrasta «from the saved output» del `--verify`, y en el CI es el log del run — rechazado: el contraste es el mismo (el fichero rojo, solo, en la rama y en la base); ajustar `merge-recipe.md` alarga una skill sin saldo (regla 6).
- `Validación: agente` sin frase literal del dev-lead — arreglado: `dev-lead`, en campo.
- §4 y §5 sin rellenar — se rellenan en el commit de cierre.

## 5. Tiempo (ligero)

- Estimación: 0,25 h + 0,08 h del gate de cierre (tope de 5 min, `operations.md`)
- Inicio: 2026-12-09T10:22Z
- Esfuerzo real: 0,08 h — reloj de la sesión 0,08 h desde 2026-12-09T10:22Z, sin 0 min de espera al dev-lead (0 esperas)
- Desviación: −76 % (0,08 h frente a 0,33 h). La fila y la petición traían el texto de la regla escrito: no hubo que diseñarlo; sin esperas ni huecos. No cuenta la espera del CI de la rama tras el cierre (~8 min, `operations.md`).
- Coste de sujetos: no aplica
