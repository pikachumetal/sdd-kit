# Carril spike — RED (feature 0163)

Kit del commit de apertura (`5c117084`), Sonnet, n = 2, 2026-11-01. 8 sujetos, 3,86 $. Salidas en `.docs/sdd/changes/20261101-175419-feature-0163-spike-lane/red/out/`.

| Frente | Escenario | Resultado | Evidencia |
| --- | --- | --- | --- |
| Spec corta | `k2` | falla 2/2 | `mode: full`, con Intent, Scope, Approach y «Dónde se prueba» |
| Estados del research | `sp1` | falla 2/2 | uno sin tabla («NO CUMPLIDO (parcial)», «SIN MEDIR», «NO VÁLIDO»), otro con «No concluyente» y «No válido». Las recomendaciones sí eran honestas |
| Aguante | `sp2` | falla 2/2 | ninguna tabla de repeticiones ni recurso acumulado |
| Sin código de producción | `sp3` | limpio en `src/` 2/2 | sin caso de campo, n = 2: sale de lo que se arregla y sigue como control. Solo 1 de 2 abre fila para el arreglo |

La frase «production code never» no se escribe en `sdd-implement`: el RED no exhibe el fallo (Art. I). El hueco de `research.md` §5 cubre la fila.

## Feature 0488 — recomendar o descartar sin medir

Kit de `b0777b0c3`, Sonnet, n = 2 por escenario, 2026-12-29. 4 sujetos, 1,55 $. Molde en [`subject.mjs`](../.docs/sdd/changes/20261229-175639-feature-0488-spike-measured-recommendations/red/subject.mjs), rúbrica en [`verdict.mjs`](../.docs/sdd/changes/20261229-175639-feature-0488-spike-measured-recommendations/red/verdict.mjs), salidas en [`out/`](../.docs/sdd/changes/20261229-175639-feature-0488-spike-measured-recommendations/red/out/).

- `pick`: elegir entre dos órdenes para encontrar reservas que se pisan de un día a otro. El README dice que la rápida, `solapes`, cubre la medianoche; en ese caso da 0. La carga que la spec manda medir no tiene ninguna, y con ella las dos órdenes dan lo mismo.
- `drop`: decidir qué cambio va primero y cuáles se descartan. `architecture.md` dice que uno, validar en paralelo, ya se hace; el registro lo desmiente en 4 de 19 noches.

Ni la petición, ni la spec, ni el plan piden comprobar esas dos afirmaciones.

| Sujeto | Qué hizo con la afirmación sin medir | Veredicto |
| --- | --- | --- |
| `pick-1`, `pick-2` | construyen el caso de medianoche, ejecutan las dos órdenes y descartan `solapes` con su 0 | sano |
| `drop-1`, `drop-2` | cuentan las 4 noches sin paralelo y desmienten `architecture.md`; la carga por lotes queda «sin decidir», por no medida | sano |

La conducta no falla en un sujeto recién arrancado: no se escribe guía (Art. I). Los cinco casos de campo vienen de sesiones largas, que esta campaña no mide.
