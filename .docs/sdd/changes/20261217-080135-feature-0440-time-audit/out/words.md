# Verbosidad — spec, plan y walkthrough

Origen: `steps.mjs`. Palabras contadas como `measure.mjs` de la 0383 (separadas por espacios).

| Documento | Versión | n | Mediana | p90 | Máximo |
| --- | --- | --- | --- | --- | --- |
| spec.md | todas | 144 | 3330 | 6428,4 | 37980 |
| spec.md | 3.0.6 | 69 | 3558 | 6565,2 | 13903 |
| spec.md | 3.1.0 | 53 | 3066 | 5343,8 | 11563 |
| spec.md | 3.2.x | 22 | 3444 | 7014,2 | 37980 |
| plan.md | todas | 115 | 2890 | 4285,2 | 7730 |
| plan.md | 3.0.6 | 57 | 2955 | 4491,6 | 7730 |
| plan.md | 3.1.0 | 41 | 2917 | 3878 | 5440 |
| plan.md | 3.2.x | 17 | 2657 | 4017 | 4269 |
| walkthrough.md | todas | 144 | 1424,5 | 2201,6 | 5367 |
| walkthrough.md | 3.0.6 | 69 | 1439 | 2583 | 5367 |
| walkthrough.md | 3.1.0 | 53 | 1349 | 2078,2 | 4579 |
| walkthrough.md | 3.2.x | 22 | 1537 | 1934,2 | 2251 |

## Tiempo del modelo escribiéndolos (features con transcript, n = 38)

Minutos de modelo de las respuestas que hacen `Write` o `Edit` sobre el documento (el hueco desde la entrada anterior), y sus tokens de salida.

| Documento | Min. modelo mediana | p90 | Salida mediana (k tok.) | p90 |
| --- | --- | --- | --- | --- |
| spec.md | 3 | 5,5 | 32,3 | 112,7 |
| plan.md | 1,6 | 2,4 | 12,5 | 18,4 |
| walkthrough.md | 0,6 | 1 | 4,3 | 14 |
