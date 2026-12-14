---
id: 20261214-112936-patch-0413-subject-cap-counts-real-runs
task: 0413
title: Patch — el techo de sujetos no cuenta los sujetos cortados
type: patch
solution: causa raíz
status: done
created: 2026-12-14
branch: patch/0413-subject-cap-counts-real-runs
commit: d6b8e2152
---

# Patch 0413 — el techo de sujetos no cuenta los sujetos cortados

Validación: agente, «Perfil delegate» — `validation.mode: field` del proyecto: lo prueba el uso real de la batería vía `sdd-feedback`; el cambio es de una herramienta de test, sin nada que un humano observe que el test no mida.

## Capacidades

- Ninguna, porque ninguna capacidad describe el lanzador de campañas `tests/headless/campaign.mjs`.

## 1. Síntoma

Fila 0413 del roadmap, de los tickets de la [feature 0410](../../field-reports/20261209-152151-feature-0410-delegate-resolves-sync-conflicts.md) §2 y de la [feature 0395](../../field-reports/20261204-144724-feature-0395-review-findings-to-walkthrough.md), «Menores»:

- 0410: «El control de `g5` con el kit de `develop` no corrió — el `COST_CAP` lo cortó y contó para el techo»; el dev-lead paró dos veces para subir el techo, a 22 y a 26.
- 0395: «El GREEN se relanzó con otro `RUNS_DIR`, porque las pasadas en seco del primero ya sumaban el techo de 4».

## 2. Causa raíz

`capReached` (`tests/headless/campaign.mjs:194`) para la campaña cuando `countFinished + live.running + live.cut + 1 > subjectCap`. `live.cut` cuenta las marcas propias de `RUNS_DIR/live` cuyo PID murió sin dejar `tools.txt` (`countMarks`, línea 155): un sujeto cortado ocupa un hueco del techo de sujetos aunque no dejó salida. Ese mismo `live.cut` ya entra en `COST_CAP` a `SUBJECT_COST` cada uno (`totalSpent`, línea 177), que es donde el ticket de la 0410 pide que cuente. Lo fija el test `cuenta un sujeto cortado como sujeto y como SUBJECT_COST` (`cli/test/kit/headless/campaign.test.ts:372`).

Las salidas en seco, reproducido: en una tanda real no cuentan. `campaignConfig` (línea 105) toma como raíz `SPEC_DIR`, y `countFinished` solo lee `<raíz>/<fase>/out`; las salidas en seco van a `RUNS_DIR/dry/<fase>/out`. Lo que agotó el techo en la 0395 fueron las pasadas en seco contra su propio techo: un ensayo en seco cuenta lo que ya hay en `RUNS_DIR/dry`, como una tanda real cuenta lo de `SPEC_DIR`. Eso no gasta el techo de la tanda real, y el remedio de un ensayo agotado no cuesta nada: borrar `RUNS_DIR/dry`. Queda fuera de este patch.

## 3. Fix

- **Fichero(s)**: `tests/headless/campaign.mjs`, `tests/headless/run.mjs` (cabecera), `cli/test/kit/headless/campaign.test.ts`
- **Cambio**: `capReached` deja de sumar `live.cut` al techo de sujetos; los cortados siguen contando en `COST_CAP` a `SUBJECT_COST`.
- **Decisiones**:
  - Los cortados cuentan en `COST_CAP` con su precio y no en el techo de sujetos — ticket (feature 0410 §2, «Propuesta»; fila 0413)
## 4. Verificación

| # | Caso | Resultado |
| --- | --- | --- |
| 1 | GIVEN 2 sujetos cortados y el techo justo (`SUBJECT_CAP=2`, `SCENARIOS='a b'`) WHEN se lanza la ronda THEN lanza `a-1` y `b-1`, y los cortados siguen en el coste (`coste acumulado: 2.00 $`) — `campaign.test.ts`, «con 2 sujetos cortados y el techo justo…» | ✅ RED antes del fix: `expected [] to deeply equal [ 'a-1', 'b-1' ]`; tras el fix, `pnpm exec vitest run test/kit/headless/campaign.test.ts test/kit/headless/battery.test.ts` desde `cli/` → 297/297 |
| 2 | GIVEN 2 cortados a `SUBJECT_COST=0.50` y `COST_CAP=1.40` WHEN se lanza THEN no lanza: `techo de 1.40 $ alcanzado (1.00 $ gastados, 0 en curso a 0.50 $)` — `campaign.test.ts`, «un sujeto cortado sigue contando a SUBJECT_COST contra COST_CAP…» | ✅ pasa con la base (control de no regresión); con el mutante `totalSpent(config, deps.fs, 0)` en `capReached`, rojo: `expected [ { …(3) } ] to have a length of +0 but got 1`; restaurado, 298/298 |
| 3 | Las salidas en seco no cuentan en el techo de una tanda real | ✅ leído en el código (§2): la raíz de una tanda real es `SPEC_DIR`; sin cambio |

Gate: `moon run kit:test-headless cli:typecheck cli:test --affected --base develop` → kit:test-headless: corrió 946/946 · cli:typecheck: corrió · cli:test: corrió 3039/3039 (16 saltados) · 7 min 57 s, sobre el tope de 5 min; `kit:test-headless` sola, 9 min 27 s (946/946) con 20 procesos `moon` de otras sesiones en la máquina: se contrasta con el CI de la rama sobre el mismo sha.

Validación en campo: 2026-12-14 · caso 1 RED → verde y caso 2 con mutante en `campaign.test.ts` · `campaign` + `battery` 298/298 · gate verde · lo prueba el uso real de la batería vía `sdd-feedback`.

Revisión (sonnet, `sdd-kit:effort-medium`):

- Importante — el test 1 no probaba que el coste de los cortados siga frenando el lanzamiento (`COST_CAP=10` nunca se acercaba): arreglado con el caso 2 y su mutante.
- Menor — `sujetos de la campaña: N` del resumen sigue sumando los cortados, aunque ya no gastan el techo: rechazado. La línea anterior los da aparte («cortados sin salida»), y cambiar lo que imprime el resumen no lo fija ni el ticket ni la fila.
- Menor — el caso 3 sin test: rechazado. El patch no cambia esa conducta, y el test `un cortado de una tanda real no cuenta en un ensayo en seco, ni al revés` ya separa los dos modos.

## 5. Tiempo (ligero)

- Estimación: 0,5 h + 0,08 h del gate de cierre (280 s, patch 0412)
- Inicio: 2026-12-14T11:29Z
- Esfuerzo real: 0,44 h — reloj de la sesión 0,44 h desde 2026-12-14T11:29Z, sin 0 min de espera al dev-lead (0 esperas)
- Coste de sujetos: no aplica
