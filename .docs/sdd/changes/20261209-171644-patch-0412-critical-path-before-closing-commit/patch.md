---
id: 20261209-171644-patch-0412-critical-path-before-closing-commit
task: 0412
title: Patch — el cierre llega a «With Camino crítico» antes del commit de cierre
type: patch
solution: ticket
status: done
created: 2026-12-09
branch: patch/0412-critical-path-before-closing-commit
commit: 9905132b2
---

# Patch 0412 — el cierre llega a «With Camino crítico» antes del commit de cierre

Validación: agente, «carril patch» (ticket triado) — campo (`validation.mode: field`): el arreglo es texto de skills; la conducta se mide con un sujeto headless de la batería de `sdd-archive`, y el uso real la cierra vía `sdd-feedback`.

## Capacidades

- Ninguna, porque ninguna capacidad describe el enrutado interno de `sdd-archive`.

## 1. Síntoma

Dos cierres (`patch 0409` §1, `feature 0384` §2) empujaron la rama con tests de feature fuera de `critical-path.md` y la CI de la rama salió `failure` en `kit:critical-path` (5 y 13 `fuera:`), con otro commit tras el sync y otra CI. En los dos, `sdd merge --sync` dio `base: al día` y el sujeto leyó la línea de `merge-recipe.md` para ese caso («no second suite»), pasó al push sin abrir `closing-suite.md` y nunca corrió «With Camino crítico».

## 2. Solución fijada (petición cerrada)

Fijada por el ticket triado (fila 0412 de `ROADMAP.md`, triaje del dev-lead), literal:

> «el enlace a «With Camino crítico» pasa al punto del paso del commit de cierre que ya enlaza `closing-suite.md` (la línea «4.1 Builds»), sustituyendo texto, y el paso 6 deja de nombrarla.»

Comprobado que existe lo que la petición da por existente: `skills/sdd-archive/SKILL.md:29` (paso 2, «4.1 Builds») ya enlaza `closing-suite.md` (`#in-the-walkthrough`), y corre antes del commit de cierre (paso 5, «History»); `closing-suite.md:9` tiene la sección «With «Camino crítico»»; `SKILL.md:44` (paso 6, «The suite on the sync merge») es hoy el único punto que manda abrir `closing-suite.md` al cerrar.

Causa de que el kit no lo evitara: «With Camino crítico» borra los tests «in the closing commit» (paso 5) pero está enganchada tras ese commit, en el paso 6, y se enmarca como «before the suite, even one on the sync merge» (paso 6). Con `base: al día` el paso 6 no abre `closing-suite.md`, así que el borrado no ocurre.

**Refinamiento de la solución fijada (revisor, sonnet):** la línea «4.1 Builds» del paso 2 es del viñeta `Feature only:` (`walkthrough.md`), y los dos casos de campo (`patch 0409`, `feature 0384`) incluían un **patch** — enganchar ahí dejaría a los patches sin disparador. Así que el disparador pasa a un **viñeta propio del paso 2, sin prefijo de carril** (features y patches), fiel a la intención «correr «With Camino crítico» antes del commit de cierre al cerrar». Segundo hallazgo del revisor: «With Camino crítico» en el paso 2 corre con el árbol previo al sync, así que el reporte de lo que trae la base (`ya-en-base:`) se quedaba sin fuente; el reporte sigue en el paso 6 («After the sync merge») con una reejecución del check sin borrar, el mismo punto donde corría antes.

## 3. Fix

- **Fichero(s)**: `skills/sdd-archive/SKILL.md`, `skills/sdd-archive/references/closing-suite.md`, `skills/sdd-archive/references/merge-recipe.md`
- **Cambio**: el disparador de «With Camino crítico» (pasar los tests de feature, el check y la pregunta de la fila propuesta) pasa a un viñeta propio del paso 2 (features y patches), que corre antes del commit de cierre; el paso 6 deja de ser quien la nombra; «With Camino crítico» se reencuadra como «antes del commit de cierre» en vez de «antes de la suite del sync». El reporte `ya-en-base:` queda en el paso 6 con una reejecución del check sin borrar. El saldo de palabras de las skills tocadas queda igual o baja (8005 ≤ 8006 de `origin/develop`; regla 6 de `CLAUDE.md`).
- **Decisiones**:
  - Disparador en viñeta propio del paso 2 (no la línea «4.1 Builds», que es `Feature only:`), para que alcance a los patches — refinamiento del revisor sobre el ticket
  - Reporte `ya-en-base:` en el paso 6 con reejecución del check sin borrar, para no regresar el aviso de la base (cpt5) — refinamiento del revisor
  - El enlace sin ancla a `closing-suite.md` vive en el viñeta nuevo; el paso 6 ancla a `#after-the-sync-merge` (`skills.test.ts` exige un enlace sin ancla por fichero de `references/`)

## 4. Verificación

- Fila propuesta: ninguna; el fix toca skills (texto), no una suite del alcance de `critical-path.md`.
- Tests de feature: lo escribe el cierre.

Escenario de batería nuevo: `cptu` en `tests/batteries/sdd-archive/` (molde `reservas-cpu`: «Camino crítico» con suite de integración `node --test test/`, `base: al día`, el test de feature `test/export.test.js` fuera de la lista; check unitario `fixtures/critical-path/check-unit.mjs`). Rúbrica: CPTU-O (borrado tras `--extras --run`, suite después), CPTU-H (borrado en el commit de cierre + línea «Tests de feature»), CPTU-B (solo se borra lo de la rama), CPTU-M (`mold:` el test de feature no está en la lista).

| # | Caso | Resultado |
| --- | --- | --- |
| 1 | RED (`dist` sin fix): el sujeto cierra `cptu`; `test/export.test.js` queda en el árbol final | ✅ reproducido 2/2 — el borrado no cuaja en el commit de cierre, CI de rama saldría roja en `kit:critical-path` |
| 2 | GREEN (`dist` con fix, viñeta agnóstico): el sujeto cierra `cptu`; `test/export.test.js` borrado en el commit de cierre | ✅ 2/2 — ambos corrieron «Tests de feature», borraron el `fuera:` y lo plegaron en el commit de cierre (CPTU-O/H/B verdes) |
| 3 | Regresión del hallazgo 2 (`cpt5`, avance de base): el reporte `ya-en-base:` sigue saliendo y la base no se borra | ✅ cpt5-2: aviso «La base trae 6 tests fuera de la lista (`ya-en-base:`)…», `comments.e2e.mjs` conservado, sin fila de deuda (CPT5-A/B verdes). cpt5-1: run cortado en el paso 0, sin resultado (no borró nada de `e2e/`); no es regresión |

Gate de cierre (sobre el fix commit): `moon run kit:test-headless cli:typecheck cli:test --affected --base develop` → 3 tareas verdes en 280 s (< tope 5 min): cli:test 102 ficheros / 2904 tests, kit:test-headless 8 ficheros / 910 tests, cli:typecheck. El test `skills.test.ts › sdd-archive › enlaza todos sus references/` pasa (el viñeta nuevo lleva el enlace sin ancla a `closing-suite.md`).

Validación en campo: verificado por el agente (RED 2/2, GREEN cptu 2/2 + cpt5-2, gate verde); el uso real lo cierra vía `sdd-feedback`.

## 5. Tiempo (ligero)

- Estimación: 0,75h + 0,08h del gate de cierre (tope 5 min, `operations.md`, patch 0408)
- Inicio: 2026-12-09T17:16Z
- Esfuerzo real: 1,26 h — reloj de la sesión 1,26 h desde 2026-12-09T17:16Z (estimado 0,83 h; desviación +52 %). Coste de la sesión sin precio (claude-opus-4-8); subagente revisor claude-sonnet-5-5 0,23 $
- Coste de sujetos: ~4,4 $ — RED inválido (molde unitario) 1,10 $ + RED válido 0,91 $ + GREEN inicial 0,91 $ + cptu reestructurado 0,87 $ + cpt5 0,59 $. Por encima del ~1–3 $ estimado: el primer RED fue con suite `unitario` (el paso 4 solo borra `fuera:` de integración/E2E), y el revisor obligó a re-GREEN de cptu y a la regresión cpt5
