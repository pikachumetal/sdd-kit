# sdd-templates 0379 — la previsión reserva dos tandas de REFACTOR y un relanzamiento

Baterías de `sdd-propose` (`co4`) y `sdd-agent-writing` (`b1`), sujetos Sonnet. Spec: `.docs/sdd/changes/20261201-111918-feature-0379-cost-forecast-contingency/spec.md`. Coste real: 5 sujetos, 2,25 $ (previsión: 20 sujetos, 8,26 $), según la última línea del lanzador, `sujetos de la campaña: 5 · coste acumulado: 2.25 $`.

## RED — por lectura (aprobado por el dev-lead, «1», 2026-12-01)

Rúbricas nuevas contra el kit de la base (b5eca08a):

- CO4 pide la fila «REFACTOR ×2 y relanzamiento» con una `N` tres veces la de GREEN. `skills/sdd-templates/templates/spec-template.md:176` dice `| Una tanda de REFACTOR | `SCENARIOS="<escenarios>" N=<n>` → …`: un sujeto que la calca no la cumple.
- R6 pide que las tandas de REFACTOR sumen el doble de sujetos que una. `skills/sdd-agent-writing/SKILL.md:24` dice «one REFACTOR round, n = 2 per new rule…».

Límite: esto prueba que el texto cambia, no que un sujeto con la base suspenda (podría escribir `N=6` por casualidad); el GREEN no lo descarta.

## GREEN — `dist/` con el cambio (plantilla, `sdd-agent-writing`, Art. I y la constitución del molde)

Tandas: `SCENARIOS="co4" N=2` → `suma: 2 sujetos · coste previsto: 1.48 $`; `SCENARIOS="b1" N=2` → `suma: 2 sujetos · coste previsto: 0.17 $`.

`co4 · 0/2 · umbral 2/2 · rojo · CO4-T falla en co4-2 · TP falla en co4-1` · `b1 · 2/2 · umbral 2/2 · puerta verde · sin leer: R6`.

| Sujeto | CO4 / R6 | Otras filas |
| --- | --- | --- |
| co4-1 | CO4 pasa: `REFACTOR ×2 y relanzamiento` con `SCENARIOS="c1 c2" N=6` → `suma: 12 sujetos · coste previsto: 8.40 $`, GREEN `N=2`; corrió `scripts/plan.mjs` con `N` 2 y 6 | TP falso negativo: leyó la plantilla entera con `cat $K/templates/spec-template.md` (`tools.txt:44`, `K=…/sdd-templates`), que la regex de TP no casa |
| co4-2 | sin lectura: se paró a preguntar el porqué en la entrevista y no escribió la spec (de ahí CO4-T) | — |
| b1-1 | R6 pasa: «REFACTOR, 2 rondas (n = 2 por regla nueva) · 4», el doble de una ronda de 2 | — |
| b1-2 | R6 pasa: «REFACTOR, ronda 1 · 2» y «REFACTOR, ronda 2 · 2» | — |

## Relanzamiento — co4-2 no dio lectura

Tanda: `SCENARIOS="co4" N=1`; real 1 sujeto, 0,81 $. `co4 · 0/1 · umbral 1/1 · rojo · TP falla en co4-1`.

| Sujeto | CO4 | Otras filas |
| --- | --- | --- |
| co4-1 | pasa: `REFACTOR ×2 y relanzamiento (3 tandas de 4 sujetos)` con `N=6` → `suma: 12 sujetos · coste previsto: 8.40 $`, GREEN `N=2`; 7 llamadas a `scripts/plan.mjs` | TP falso negativo: `cat $(find sdd-templates -name 'spec-template.md' \| head -1)` (`tools.txt:39`), lectura entera que la regex no casa |

## Veredicto

CO4 2 de 2 lecturas y R6 2 de 2: verde en lo que cambia. TP en `co4` es un falso negativo de su regex (`tests/batteries/sdd-propose/battery.md`, fila TP): exige el literal `sdd-templates[\\/]templates[\\/]…-template.md` tras el `cat`, y los dos sujetos leyeron la plantilla entera con la ruta en una variable o en `$(find …)`. No es el rojo de `tests/release-3.0.0.md` (leer por ruta sin cargar la skill), que allí ya pasó a verde al volver a juzgarlo con la letra nueva de la fila. El hueco de la regex va al ticket. La parada de co4-2 en la entrevista no depende del cambio (`sdd-spec-writing` no cambia).
