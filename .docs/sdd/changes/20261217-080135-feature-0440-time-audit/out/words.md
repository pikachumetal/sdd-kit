# Verbosidad — spec, plan y walkthrough

Origen: `steps.mjs`. Palabras contadas como `measure.mjs` de la 0383 (separadas por espacios).

| Documento | Versión | n | Mediana | p90 | Máximo |
| --- | --- | --- | --- | --- | --- |
| spec.md | todas | 134 | 3547,5 | 6447,7 | 37980 |
| spec.md | 3.0.6 | 69 | 3558 | 6565,2 | 13903 |
| spec.md | 3.1.0 | 48 | 3205,5 | 5674,5 | 11563 |
| spec.md | 3.2.x | 17 | 3764 | 7098,2 | 37980 |
| plan.md | todas | 108 | 2966,5 | 4296,6 | 7730 |
| plan.md | 3.0.6 | 57 | 2955 | 4491,6 | 7730 |
| plan.md | 3.1.0 | 39 | 2978 | 3904,6 | 5440 |
| plan.md | 3.2.x | 12 | 2915 | 4102 | 4269 |
| walkthrough.md | todas | 134 | 1464 | 2236,9 | 5367 |
| walkthrough.md | 3.0.6 | 69 | 1439 | 2583 | 5367 |
| walkthrough.md | 3.1.0 | 48 | 1355,5 | 2134,2 | 4579 |
| walkthrough.md | 3.2.x | 17 | 1587 | 2048,6 | 2251 |

## Tiempo del modelo escribiéndolos (features con transcript, n = 38)

Minutos de modelo de las respuestas que hacen `Write` o `Edit` sobre el documento (el hueco desde la entrada anterior), y sus tokens de salida.

| Documento | Min. modelo mediana | p90 | Salida mediana (k tok.) | p90 |
| --- | --- | --- | --- | --- |
| spec.md | 3 | 5,5 | 32,3 | 112,7 |
| plan.md | 1,6 | 2,4 | 12,5 | 18,4 |
| walkthrough.md | 0,6 | 1 | 4,3 | 14 |
