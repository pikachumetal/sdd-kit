# Verbosidad — spec, plan y walkthrough

Origen: `steps.mjs`. Palabras contadas como `measure.mjs` de la 0383 (separadas por espacios).

| Documento | Versión | n | Mediana | p90 | Máximo |
| --- | --- | --- | --- | --- | --- |
| spec.md | todas | 145 | 3332 | 6422,2 | 37980 |
| spec.md | 3.0.6 | 69 | 3558 | 6565,2 | 13903 |
| spec.md | 3.1.0 | 53 | 3066 | 5343,8 | 11563 |
| spec.md | 3.2.x | 23 | 3560 | 6933,4 | 37980 |
| plan.md | todas | 116 | 2903,5 | 4282,5 | 7730 |
| plan.md | 3.0.6 | 57 | 2955 | 4491,6 | 7730 |
| plan.md | 3.1.0 | 41 | 2917 | 3878 | 5440 |
| plan.md | 3.2.x | 18 | 2731 | 4000 | 4269 |
| walkthrough.md | todas | 145 | 1432 | 2200,8 | 5367 |
| walkthrough.md | 3.0.6 | 69 | 1439 | 2583 | 5367 |
| walkthrough.md | 3.1.0 | 53 | 1349 | 2078,2 | 4579 |
| walkthrough.md | 3.2.x | 23 | 1559 | 1940,4 | 2251 |

## Tiempo del modelo escribiéndolos (features con transcript, n = 39)

Minutos de modelo de las respuestas que hacen `Write` o `Edit` sobre el documento (el hueco desde la entrada anterior), y sus tokens de salida.

| Documento | Min. modelo mediana | p90 | Salida mediana (k tok.) | p90 |
| --- | --- | --- | --- | --- |
| spec.md | 3 | 5,5 | 30,8 | 112,5 |
| plan.md | 1,6 | 2,4 | 12,4 | 18,4 |
| walkthrough.md | 0,6 | 1 | 4,6 | 13,7 |
