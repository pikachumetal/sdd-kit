# La espera de la gate con la gate corta — document-manager

En `orders.md`, la porción «gate corta» incluye el patch; aquí va aparte.

«Espera» = minutos en los que el hilo no tiene otra orden y corre la gate; si corre también un revisor, se reparten a partes iguales. «Hilo parado» = los mismos minutos sin repartir.

## La espera por pasada

| Muestra | Pasadas | Features | Mediana (min) | p90 | En 6,9 min o menos | Hilo parado, mediana | Duración, mediana |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 0443, como se publicó | 17 | 15 | 16,2 | 30,4 | 23,5 % | 23,7 | 28,5 |
| 0443, recalculada | 22 | 17 | 12,2 | 27,9 | 40,9 % | 12,5 | 27,9 |
| gate corta | 8 | 8 | 9,9 | 12,6 | 25 % | 13,7 | 15,9 |

Veredicto: faltan datos. Mediana en 6,9 min o menos: no.

## La espera por feature

Suma de todas las pasadas de cada feature, también las apartadas; las que no tienen aviso suman 0.

| Muestra | Features | Con más de una pasada | Con pasada tras integrar la base | Espera, mediana (min) | Hilo parado, mediana (min) |
| --- | --- | --- | --- | --- | --- |
| 0443, como se publicó | 19 | 12 | 9 | 29,3 | 30,4 |
| 0443, recalculada | 19 | 12 | 9 | 29,3 | 30,4 |
| gate corta | 8 | 0 | 0 | 9,9 | 13,7 |

## Pasadas apartadas

| Muestra | Motivo | Pasadas | Features | Mediana de la espera (min) |
| --- | --- | --- | --- | --- |
| 0443, como se publicó | tras integrar la base | 10 | 9 | 25,8 |
| 0443, como se publicó | segundo (sin aviso) | 10 | 7 | sin medir |
| 0443, como se publicó | primero | 4 | 3 | 5,3 |
| 0443, recalculada | tras integrar la base | 10 | 9 | 25,8 |
| 0443, recalculada | primero | 4 | 3 | 5,3 |
| 0443, recalculada | segundo (sin aviso) | 5 | 4 | sin medir |
| gate corta | ninguna | — | — | — |

## Gate corta

| Feature | Pasada | Lanzada | Cuenta o motivo para apartarla | Duración (min) | Espera (min) | Hilo parado (min) | Paso donde arranca |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 0824 | 1 | 2026-12-28T14:50Z | cuenta | 17,9 | 9,6 | 15,9 | gate 1 (espera en gate 1, revisión final, re-revisión) |
| 0842 | 1 | 2026-12-28T21:55Z | cuenta | 15,8 | 8,6 | 14,3 | guion (espera en guion, revisión final, re-revisión) |
| 0912 | 1 | 2026-12-28T13:51Z | cuenta | 18,8 | 12,6 | 14,1 | gate 1 (espera en gate 1, revisión final) |
| 1303 | 1 | 2026-12-28T14:23Z | cuenta | 19,6 | 1,5 | 6,3 | gate 1 (espera en gate 1, revisión final) |
| 1318 | 1 | 2026-12-28T17:07Z | cuenta | 14,5 | 10,1 | 12,9 | gate 1 (espera en gate 1, revisión final) |
| 1325 | 1 | 2026-12-28T09:02Z | cuenta | 15,6 | 12,7 | 14,7 | gate 1 (espera en gate 1, revisión final) |
| 1326 | 1 | 2026-12-28T16:10Z | cuenta | 15,7 | 11,2 | 13,3 | gate 1 (espera en gate 1, revisión final) |
| 1351 | 1 | 2026-12-28T11:36Z | cuenta | 15,9 | 2,1 | 4,8 | gate 1 (espera en gate 1, revisión final) |

## Gate anterior a la 1345, fuera del veredicto

| Feature | Pasada | Lanzada | Cuenta o motivo para apartarla | Duración (min) | Espera (min) | Hilo parado (min) | Paso donde arranca |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1087 | 1 | 2026-12-24T18:07Z | cuenta | 25,5 | 20,1 | 23,4 | gate 1 (espera en gate 1, guion) |
| 1132 | 1 | 2026-12-24T13:54Z | segundo (sin aviso) | 5547,9 | 0 | 0 | otro (espera en otro) |
| 1132 | 2 | 2026-12-24T14:15Z | cuenta | 29,4 | 24,4 | 26,3 | revisión final (espera en revisión final, re-revisión) |

## Patch, fuera del veredicto

| Feature | Pasada | Lanzada | Cuenta o motivo para apartarla | Duración (min) | Espera (min) | Hilo parado (min) | Paso donde arranca |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 0875 | 1 | 2026-12-28T20:10Z | cuenta | 17,2 | 14,3 | 15,7 | gate 1 (espera en gate 1) |
