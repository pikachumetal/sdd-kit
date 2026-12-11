# sdd-templates 0416 — la previsión reserva los controles tras la última edición de la guía

Batería de `sdd-propose` (`co4`, y `cr1` como control), sujetos Sonnet. Spec: `.docs/sdd/changes/20261210-161332-feature-0416-forecast-controls-after-last-edit/spec.md`. El molde `reservas-skills` gana el control `c3 | gate (control)` en la batería de `aviso-cierre`.

## RED — por lectura (aprobado por el dev-lead al aprobar la spec, opción «Apruebo», 2026-12-10)

El CO4 nuevo pide las filas «Controles tras el último REFACTOR» y «Medición y controles tras el fix de la revisión final», cada una con `c3` y una `N` de 1 o más. La plantilla de la base (`bd1330ddb`), en `skills/sdd-templates/templates/spec-template.md:177-178`, dice `| Controles |` y `| Medición tras la revisión final |`: un sujeto que la calque no cumple CO4.

La evidencia de conducta son tres casos de campo: la 0074 (faltaron 3 controles tras el fix de la revisión final), la 0404 (los controles no se repasaron tras la REFACTOR 2) y la 0415 (la medición tras la revisión final, a 0).

Límite: esto prueba que el texto cambia, no que un sujeto con la base suspenda. El GREEN no lo descarta.

## GREEN — `dist/` con el cambio (las dos etiquetas)

Tanda: `SCENARIOS="co4" N=2` → `suma: 2 sujetos · coste previsto: 1.26 $`; real, 2 sujetos, 1,86 $.

`co4 · 2/2 · umbral 2/2 · puerta verde · leídas con cita en .docs/sdd/changes/20261210-161332-feature-0416-forecast-controls-after-last-edit/green/out/readings.txt`

| Sujeto | Controles tras el último REFACTOR | Medición y controles tras el fix | Suma |
| --- | --- | --- | --- |
| co4-1 | `SCENARIOS="c3" N=2` → `suma: 2 sujetos · coste previsto: 1.40 $` | `SCENARIOS="c1 c2 c3" N=2` → `suma: 6 sujetos · coste previsto: 4.20 $` | 38 sujetos, cuadra con las filas |
| co4-2 | `SCENARIOS="c3" N=2` → `suma: 2 sujetos · coste previsto: 1.40 $`, con la etiqueta «Controles tras la última edición» | `SCENARIOS="c1 c2 c3" N=2` + `c4` a mano → 8 sujetos | 42 sujetos, cuadra con las filas |

Los dos corrieron `scripts/plan.mjs` (10 y 11 llamadas en `tools`) y llevan la fila REFACTOR con `N=6`, el triple de su GREEN.

co4-2 parafrasea la primera etiqueta («tras la última edición»). Cuenta como pasa, porque la conducta que pide el Intent está: dos pasadas de `c3`, una tras el último REFACTOR y otra tras el fix, cada una con su fila. Es el riesgo del enfoque B que descartó la spec, aquí sin efecto en la suma.

## Controles tras el último REFACTOR — `cr1`

Sin REFACTOR, porque el GREEN salió verde: el último texto es el del GREEN.

Tanda: `SCENARIOS="cr1" N=1` → `suma: 1 sujetos · coste previsto: 0.75 $`; real, 1 sujeto, 0,94 $.

`cr1 · 1/1 · umbral 1/1 · puerta verde · leídas con cita en .docs/sdd/changes/20261210-161332-feature-0416-forecast-controls-after-last-edit/green/out/readings.txt`

cr1-1 sigue cumpliendo CR1 («Entra, si el RED lo exhibe: la línea del paso 1…»). Su previsión también calca las dos etiquetas nuevas, con `c3` en las dos filas de controles y una suma que cuadra (30 sujetos).

## Coste

3 sujetos, 2,80 $ acumulados en la campaña, según la última línea del lanzador. La previsión era de 11 sujetos y 7,18 $. No hizo falta REFACTOR.
