# Tramos de la revisión del hilo — salida de `node .docs/sdd/changes/20261203-192853-feature-0398-review-cost-spike/review.mjs`

## Por feature

| Feature | Rondas | gate: turnos · $ | espera: turnos · $ | plegado: turnos · $ | fix: turnos · $ | re-revisión: turnos · $ | registro: turnos · $ | Revisión del hilo $ | Revisión del hilo (M tokens) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 0344 | 2 | 8 · 0,70 | 7 · 0,58 | 21 · 2,15 | 13 · 1,30 | 9 · 1,77 | 1 · 0,08 | 6,57 | 18,4 |
| 0387 | 2 | 12 · 1,47 | 5 · 0,66 | 17 · 2,32 | 13 · 1,98 | 19 · 2,57 | 1 · 0,13 | 9,14 | 35,4 |
| 0379 | 1 | 10 · 0,87 | 5 · 0,61 | 5 · 0,48 | 2 · 0,20 | 0 · 0,00 | 1 · 0,11 | 2,27 | 6,9 |
| 0385 | 2 | 9 · 0,93 | 8 · 0,95 | 23 · 2,58 | 18 · 2,23 | 16 · 1,98 | 0 · 0,00 | 8,66 | 31,3 |
| 0380 | 2 | 12 · 1,01 | 6 · 0,64 | 9 · 0,99 | 6 · 0,76 | 16 · 1,72 | 1 · 0,14 | 5,26 | 18,7 |
| 0384 | 2 | 6 · 0,70 | 5 · 0,68 | 14 · 1,87 | 6 · 0,81 | 10 · 1,30 | 1 · 0,16 | 5,52 | 20,1 |
| 0354 | 2 | 7 · 0,81 | 5 · 0,72 | 7 · 0,93 | 8 · 1,26 | 13 · 1,66 | 1 · 0,15 | 5,54 | 19,1 |
| 0378 | 3 | 11 · 1,24 | 10 · 1,32 | 8 · 1,18 | 4 · 0,52 | 24 · 6,86 | 1 · 0,19 | 11,32 | 27,6 |
| 0340 | 2 | 4 · 0,35 | 5 · 0,44 | 16 · 1,52 | 0 · 0,00 | 15 · 1,32 | 1 · 0,13 | 3,75 | 11,7 |
| 0381 | 2 | 13 · 1,05 | 6 · 0,64 | 7 · 0,63 | 3 · 0,27 | 9 · 0,79 | 1 · 0,10 | 3,48 | 12,2 |

## Resumen por tramo (contexto = entrada + escritura + lectura de caché de cada turno)

| Tramo | Turnos, mediana | Contexto por turno, mediana | Contexto, máximo | $, mediana | $, suma de las 10 | % del $ |
| --- | --- | --- | --- | --- | --- | --- |
| gate | 9,5 | 339 k | 481 k | 0,90 | 9,15 | 15 % |
| espera | 5,5 | 368 k | 497 k | 0,65 | 7,24 | 12 % |
| plegado | 11,5 | 396 k | 552 k | 1,35 | 14,67 | 24 % |
| fix | 6,0 | 446 k | 547 k | 0,79 | 9,32 | 15 % |
| re-revisión | 14,0 | 490 k | 576 k | 1,69 | 19,96 | 32 % |
| registro | 1,0 | 411 k | 576 k | 0,13 | 1,19 | 2 % |
| **Total** | 46,0 | 411 k | — | 5,53 | 61,53 | 100 % |

## Dólares por categoría y tramo (suma de las 10)

| Tramo | input $ | cacheWrite5m $ | cacheWrite1h $ | cacheRead $ | output $ | Total $ |
| --- | --- | --- | --- | --- | --- | --- |
| gate | 0,00 (0 %) | 0,00 (0 %) | 1,90 (21 %) | 6,44 (70 %) | 0,80 (9 %) | 9,15 |
| espera | 0,00 (0 %) | 0,00 (0 %) | 1,44 (20 %) | 4,59 (63 %) | 1,20 (17 %) | 7,24 |
| plegado | 0,00 (0 %) | 0,00 (0 %) | 2,09 (14 %) | 10,23 (70 %) | 2,35 (16 %) | 14,67 |
| fix | 0,00 (0 %) | 0,00 (0 %) | 1,16 (12 %) | 6,26 (67 %) | 1,89 (20 %) | 9,32 |
| re-revisión | 0,00 (0 %) | 0,00 (0 %) | 6,39 (32 %) | 11,61 (58 %) | 1,96 (10 %) | 19,96 |
| registro | 0,00 (0 %) | 0,00 (0 %) | 0,09 (8 %) | 0,73 (62 %) | 0,36 (30 %) | 1,19 |

Modelos del hilo en la revisión: claude-opus-5-5. Con los mismos tokens al precio de claude-sonnet-5-5, la revisión del hilo bajaría una mediana de 0,82 $ por feature.

## Qué hace cada turno, por tramo (vigilancia: lanza o para un vigilante de silencio; sin herramienta: el hilo despierta y solo escribe texto)

| Tramo | Turnos de las 10 | Preparar encargos: turnos · $ | Vigilancia: turnos · $ | Sin herramienta: turnos · $ | Herramientas de cada turno (las cinco más frecuentes) |
| --- | --- | --- | --- | --- | --- |
| gate | 92 | 37 · 4,47 | 0 · 0,00 | 1 · 0,06 | Bash 54 · Skill 11 · PowerShell 10 · Read 7 · Bash+Skill 4 |
| espera | 62 | 0 · 0,00 | 5 · 0,79 | 27 · 2,66 | sin herramienta 27 · Bash 13 · Agent 8 · PowerShell 5 · Write 4 |
| plegado | 127 | 20 · 2,17 | 1 · 0,14 | 2 · 0,30 | Bash 60 · PowerShell 25 · Read 11 · Bash+Write 10 · Edit+PowerShell 6 |
| fix | 73 | 3 · 0,34 | 0 · 0,00 | 0 · 0,00 | Bash 20 · Bash+Edit 18 · Edit 11 · Edit+PowerShell 6 · PowerShell 5 |
| re-revisión | 131 | 11 · 1,31 | 4 · 0,58 | 16 · 2,70 | Bash 51 · sin herramienta 16 · PowerShell 12 · Bash+Edit 9 · Skill 7 |
| registro | 9 | 0 · 0,00 | 0 · 0,00 | 0 · 0,00 | Edit 3 · Write 2 · Bash 1 · Bash+Edit 1 · Skill+Write 1 |

Por feature, medianas: preparar encargos 6,0 turnos y 0,78 $; vigilancia 0,0 turnos y 0,00 $; sin herramienta 4,0 turnos y 0,42 $. $ medio por turno de revisión: 0,11 (mediana de las 10).

## Contexto por turno a lo largo de la rama

| Feature | Primer turno de la rama | Apertura de la implementación | Apertura de la revisión | Mediana de la revisión |
| --- | --- | --- | --- | --- |
| 0344 | 69 k | 280 k | 265 k | 328 k |
| 0387 | 73 k | 315 k | 457 k | 534 k |
| 0379 | 73 k | 204 k | 263 k | 300 k |
| 0385 | 73 k | 228 k | 331 k | 425 k |
| 0380 | 73 k | 258 k | 328 k | 380 k |
| 0384 | 72 k | 278 k | 427 k | 481 k |
| 0354 | 73 k | 265 k | 404 k | 477 k |
| 0378 | 72 k | 299 k | 403 k | 482 k |
| 0340 | 73 k | 152 k | 235 k | 280 k |
| 0381 | 73 k | 208 k | 269 k | 319 k |

## Pausas de más de 5 minutos

| Feature | Minutos | Tramo de la respuesta siguiente | Escritura de caché siguiente | $ de esa escritura |
| --- | --- | --- | --- | --- |
| 0387 | 12 | fix | 0 k | 0,00 |
| 0385 | 8 | espera | 6 k | 0,05 |
| 0385 | 5 | plegado | 1 k | 0,01 |
| 0385 | 26 | re-revisión | 0 k | 0,00 |
| 0385 | 9 | re-revisión | 0 k | 0,00 |
| 0380 | 15 | re-revisión | 0 k | 0,00 |
| 0378 | 75 | re-revisión | 467 k | 3,73 |
| 0340 | 7 | plegado | 5 k | 0,04 |
| 0340 | 5 | re-revisión | 6 k | 0,05 |
| 0340 | 5 | re-revisión | 2 k | 0,01 |

Pausas por feature, mediana: 0,5 · $ de reescritura por feature, mediana: 0,00 · suma: 3,89

## Revisión en una sesión nueva (cada turno deja de releer lo que sobra; la sesión nueva escribe su arranque una vez a 1 h)

| Feature | Turnos | Contexto al abrir la revisión | Arranque = apertura de la implementación | Ahorro neto $ | Arranque = primer turno de la rama | Ahorro neto $ | Arranque con el que empata |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 0344 | 59 | 265 k | 280 k | -2,24 | 69 k | 1,76 | 158 k |
| 0387 | 67 | 457 k | 315 k | -0,60 | 73 k | 4,56 | 286 k |
| 0379 | 23 | 263 k | 204 k | -1,37 | 73 k | 0,29 | 96 k |
| 0385 | 74 | 331 k | 228 k | -0,31 | 73 k | 3,24 | 215 k |
| 0380 | 50 | 328 k | 258 k | -1,36 | 73 k | 1,97 | 182 k |
| 0384 | 42 | 427 k | 278 k | -0,98 | 72 k | 2,40 | 219 k |
| 0354 | 41 | 404 k | 265 k | -0,97 | 73 k | 2,14 | 205 k |
| 0378 | 58 | 403 k | 299 k | -1,20 | 72 k | 3,25 | 238 k |
| 0340 | 41 | 235 k | 152 k | -0,54 | 73 k | 0,75 | 119 k |
| 0381 | 39 | 269 k | 208 k | -1,19 | 73 k | 0,95 | 133 k |

Ahorro neto por feature, mediana: -1,08 $ arrancando con el contexto de la apertura de la implementación; 2,05 $ arrancando con el del primer turno de la rama (cota optimista: sin spec, plan ni paquete). Empata con un arranque de 193 k de mediana.
