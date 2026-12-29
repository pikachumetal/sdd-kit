# Si el sondeo y las pausas contaran como espera — document-manager

«Aprobada» = la definición de la spec, la de `verdict.md`. «Con sondeo» = una orden que solo mira si la gate ha acabado no cuenta como otra orden, ni en primer ni en segundo plano: esos minutos son espera. «Con pausas» = además, los minutos de la gate en los que el turno está cerrado hasta que escribe el dev, o la sesión inactiva. La primera columna da 16 y no 16,2 porque, al leer los avisos en cola, la 1225 reparte minutos entre sus dos pasadas.

| Lectura | 0443, sus 17 pasadas (min) | 0443, recalculada | gate corta | Veredicto |
| --- | --- | --- | --- | --- |
| aprobada | 16 | 12,2 | 9,9 | faltan datos |
| con sondeo | 20,5 | 14,9 | 10,6 | faltan datos |
| con sondeo y pausas | 20,5 | 17,9 | 10,6 | ha mejorado |

## Pasadas que cambian

| Muestra | Feature | Pasada | aprobada (min) | con sondeo (min) | con sondeo y pausas (min) |
| --- | --- | --- | --- | --- | --- |
| 0443 | 1254 | 2 | 0 | 0 | 2,7 |
| 0443 | 1266 | 1 | 3,5 | 3,5 | 13,3 |
| 0443 | 1290 | 4 | 14,3 | 27,2 | 27,2 |
| 0443 | 1301 | 3 | 0 | 19,8 | 19,8 |
| 0443 | 1317 | 2 | 9,6 | 9,6 | 22,5 |
| gate corta | 0824 | 1 | 9,6 | 9,6 | 9,9 |
| gate corta | 1303 | 1 | 1,5 | 11,5 | 11,5 |
| gate corta | 1351 | 1 | 2,1 | 2,1 | 9,4 |
