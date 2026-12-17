# Órdenes del guion, los documentos y la gate — document-manager 3.2.x

`node .docs/sdd/changes/20261217-102259-feature-0441-closing-tools-split/orders.mjs`

## Muestra

- 3.2.x (n = 10): 0749, 1133†, 1139, 1208, 1210, 1219, 1224, 1226, 1229, 1248
- 3.2.1 (n = 3): 1133†, 1139, 1248

## Totales por paso (minutos de herramientas)

| Paso | Porción | n | Mediana | p90 | Features |
| --- | --- | --- | --- | --- | --- |
| guion | 3.2.x | 7 | 11,5 | 41,5 | 1133† 52,5, 1139 5,8, 1208 34,7, 1210 11,5, 1219 26,1, 1224 51,7, 1226 1,8, 1229 0,3 |
| guion | 3.2.1 | 1 | 5,8 | 5,8 | 1133† 52,5, 1139 5,8 |
| documentos | 3.2.x | 9 | 10 | 37,3 | 0749 9,7, 1133† 20,1, 1139 41,3, 1208 10, 1210 9,1, 1219 12,6, 1224 7,6, 1226 12,9, 1229 5,9, 1248 36,2 |
| documentos | 3.2.1 | 2 | 38,8 | 40,8 | 1133† 20,1, 1139 41,3, 1248 36,2 |
| gate | 3.2.x | 9 | 1 | 20,6 | 0749 9,1, 1133† 105,3, 1139 0,5, 1208 17,4, 1210 0,4, 1219 0, 1224 0, 1226 16,8, 1229 33,5, 1248 1 |
| gate | 3.2.1 | 2 | 0,7 | 1 | 1133† 105,3, 1139 0,5, 1248 1 |

† La 1133 tiene una entrada `<synthetic>` tras 551 min de hueco (0442): va en «Features» con su cifra, fuera de n, mediana y p90; sus órdenes sí cuentan en las tablas por orden.

## Por grupo de órdenes

Las órdenes de cada paso, juntas por grupo. «Gate de cierre» cuenta solo los minutos que caen en el paso; los de fuera, en la tabla de la gate.

### guion — 3.2.x

| Grupo | n | Min/feature (mediana) | p90 | % del paso |
| --- | --- | --- | --- | --- |
| gate de cierre | 3 | 14,5 | 15,7 | 18,1 |
| espera: bucle de sondeo | 2 | 23,7 | 37,9 | 25,7 |
| lint | 2 | 0,1 | 0,2 | 0,1 |
| suites y tests | 7 | 2,7 | 24,9 | 39,3 |
| entorno | 7 | 0,5 | 0,9 | 2,1 |
| lectura y edición | 7 | 1 | 4,9 | 7,4 |
| git y sdd | 8 | 0,5 | 0,6 | 2,1 |
| agentes, skills y mensajes | 7 | 0 | 0,1 | 0,2 |
| otras | 5 | 0,2 | 5,2 | 5 |

### guion — 3.2.1

| Grupo | n | Min/feature (mediana) | p90 | % del paso |
| --- | --- | --- | --- | --- |
| gate de cierre | 1 | 3 | 3 | 5,1 |
| espera: bucle de sondeo | 1 | 41,5 | 41,5 | 71,2 |
| suites y tests | 2 | 1,3 | 2 | 4,5 |
| entorno | 2 | 0,3 | 0,5 | 1 |
| lectura y edición | 2 | 0,6 | 0,9 | 2 |
| git y sdd | 2 | 0,5 | 0,5 | 1,7 |
| agentes, skills y mensajes | 2 | 0 | 0 | 0,1 |
| otras | 1 | 8,4 | 8,4 | 14,5 |

### documentos — 3.2.x

| Grupo | n | Min/feature (mediana) | p90 | % del paso |
| --- | --- | --- | --- | --- |
| gate de cierre | 3 | 8 | 18 | 21,6 |
| espera: bucle de sondeo | 2 | 10,4 | 14,3 | 12,5 |
| lint | 7 | 0,3 | 6,1 | 8,6 |
| suites y tests | 9 | 3,8 | 10,4 | 32 |
| entorno | 10 | 0,8 | 2,4 | 6,3 |
| lectura y edición | 10 | 0,3 | 1,5 | 4,3 |
| git y sdd | 10 | 1 | 2,6 | 9 |
| agentes, skills y mensajes | 10 | 0,1 | 0,2 | 0,6 |
| otras | 10 | 0,2 | 1,8 | 5,1 |

### documentos — 3.2.1

| Grupo | n | Min/feature (mediana) | p90 | % del paso |
| --- | --- | --- | --- | --- |
| gate de cierre | 1 | 20,4 | 20,4 | 20,9 |
| espera: bucle de sondeo | 2 | 10,4 | 14,3 | 21,3 |
| lint | 3 | 5 | 7,2 | 13,4 |
| suites y tests | 2 | 12,6 | 22,6 | 25,8 |
| entorno | 3 | 2,3 | 3 | 5,6 |
| lectura y edición | 3 | 0,9 | 1,3 | 3,1 |
| git y sdd | 3 | 2,2 | 3,1 | 7,6 |
| agentes, skills y mensajes | 3 | 0,1 | 0,2 | 0,5 |
| otras | 3 | 0,2 | 1,2 | 1,7 |

### gate — 3.2.x

| Grupo | n | Min/feature (mediana) | p90 | % del paso |
| --- | --- | --- | --- | --- |
| gate de cierre | 10 | 0 | 7,3 | 14,5 |
| espera: bucle de sondeo | 1 | 75,7 | 75,7 | 41,2 |
| lint | 3 | 0,3 | 1,2 | 1 |
| suites y tests | 4 | 8,8 | 11,5 | 18,4 |
| entorno | 5 | 0,7 | 5,2 | 5,7 |
| lectura y edición | 8 | 0,3 | 3,4 | 5,4 |
| git y sdd | 8 | 0,6 | 2,4 | 5,1 |
| agentes, skills y mensajes | 6 | 0,1 | 1,1 | 1,3 |
| otras | 4 | 2,6 | 7,4 | 7,4 |

### gate — 3.2.1

| Grupo | n | Min/feature (mediana) | p90 | % del paso |
| --- | --- | --- | --- | --- |
| gate de cierre | 3 | 0 | 0 | 0,1 |
| espera: bucle de sondeo | 1 | 75,7 | 75,7 | 70,9 |
| lint | 1 | 1,4 | 1,4 | 1,3 |
| suites y tests | 1 | 12,2 | 12,2 | 11,5 |
| entorno | 1 | 2,9 | 2,9 | 2,7 |
| lectura y edición | 3 | 0,1 | 1,7 | 2,1 |
| git y sdd | 3 | 0,9 | 4,8 | 6,6 |
| agentes, skills y mensajes | 3 | 0 | 0,1 | 0,1 |
| otras | 2 | 2,5 | 4,5 | 4,8 |

## Por feature y grupo (minutos de herramientas en el paso)

| Feature | Paso | gate de cierre | suites y tests | lint | espera: bucle de sondeo | resto | total |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1133 (3.2.1) | guion | 0 | 0,5 | 0 | 41,5 | 10,5 | 52,5 |
| 1139 (3.2.1) | guion | 3 | 2,1 | 0 | 0 | 0,7 | 5,8 |
| 1208 | guion | 16 | 12,8 | 0 | 0 | 5,8 | 34,7 |
| 1210 | guion | 0 | 2,7 | 0 | 5,9 | 3 | 11,5 |
| 1219 | guion | 0 | 18,3 | 0 | 0 | 7,8 | 26,1 |
| 1224 | guion | 14,5 | 34,9 | 0 | 0 | 2,3 | 51,7 |
| 1226 | guion | 0 | 1,2 | 0,1 | 0 | 0,5 | 1,8 |
| 1229 | guion | 0 | 0 | 0,2 | 0 | 0,2 | 0,3 |
| 0749 | documentos | 0 | 6,7 | 0,5 | 0 | 2,5 | 9,7 |
| 1133 (3.2.1) | documentos | 0 | 0 | 0,3 | 15,2 | 4,5 | 20,1 |
| 1139 (3.2.1) | documentos | 0 | 25,1 | 7,7 | 0 | 8,5 | 41,3 |
| 1208 | documentos | 8 | 0,1 | 0 | 0 | 1,9 | 10 |
| 1210 | documentos | 0 | 4,7 | 0 | 0 | 4,3 | 9,1 |
| 1219 | documentos | 0 | 5,4 | 0,3 | 0 | 6,9 | 12,6 |
| 1224 | documentos | 0 | 3,8 | 0 | 0 | 3,8 | 7,6 |
| 1226 | documentos | 7,3 | 3,7 | 0,1 | 0 | 1,9 | 12,9 |
| 1229 | documentos | 0 | 3,4 | 0,1 | 0 | 2,4 | 5,9 |
| 1248 (3.2.1) | documentos | 20,4 | 0,1 | 5 | 5,5 | 5,1 | 36,2 |
| 0749 | gate | 7,1 | 0 | 0,1 | 0 | 1,9 | 9,1 |
| 1133 (3.2.1) | gate | 0,1 | 12,2 | 1,4 | 75,7 | 15,9 | 105,3 |
| 1139 (3.2.1) | gate | 0 | 0 | 0 | 0 | 0,5 | 0,5 |
| 1208 | gate | 7,3 | 9,7 | 0 | 0 | 0,4 | 17,4 |
| 1210 | gate | 0 | 0 | 0 | 0 | 0,4 | 0,4 |
| 1219 | gate | 0 | 0 | 0 | 0 | 0 | 0 |
| 1224 | gate | 0 | 0 | 0 | 0 | 0 | 0 |
| 1226 | gate | 7,5 | 8 | 0 | 0 | 1,3 | 16,8 |
| 1229 | gate | 4,6 | 3,9 | 0,3 | 0 | 24,6 | 33,5 |
| 1248 (3.2.1) | gate | 0 | 0 | 0 | 0 | 1 | 1 |

## Integración de la base

Último merge de `dev` en la rama antes de fusionarla. «Proyectos» = carpetas de aplicación, la de contenedores o `raíz` (lo que no es `.docs/` ni `.md`), cifradas como `a1`, `a2`… Re-verificación = gate de cierre + suites y tests del paso documentos.

| Feature | Sync | Proyectos de la base | De la rama | En los dos | Re-verificación (min) |
| --- | --- | --- | --- | --- | --- |
| 0749 | b1a6fdcac | a1, a2 | raíz | — | 6,7 |
| 1133 | 26bbc5df7 | a3, raíz, a1, a2 | a1, a2, raíz | raíz, a1, a2 | 0 |
| 1139 | 8f1734b58 | a3, raíz, a2 | a1, a2, raíz | raíz, a2 | 25,1 |
| 1208 | 25b3924a6 | a1, a2, raíz | raíz, a1, a2 | a1, a2, raíz | 8,1 |
| 1210 | 030ca29c0 | raíz, a1, a2 | a1, a2 | a1, a2 | 4,7 |
| 1219 | 5f79a0b20 | a3, raíz, a1, a2 | raíz, a1, a2 | raíz, a1, a2 | 5,4 |
| 1224 | 079aef5e4 | a1, a2 | a1, a2 | a1, a2 | 3,8 |
| 1226 | 9003d7f8e | raíz, a1, a2 | a1, a2 | a1, a2 | 10,9 |
| 1229 | abcd646cc | raíz, a1, a2 | a3, raíz, a1, a2 | raíz, a1, a2 | 3,4 |
| 1248 | 2a3fe1fae | a3, raíz, a1, a2 | a3, raíz, a2 | a3, raíz, a2 | 20,5 |

## Órdenes por paso

Minutos = los de herramientas del paso mientras la orden corre; si corren varias a la vez, se reparten a partes iguales. «Veces» cuenta las órdenes que arrancan en el paso. Lista hasta cubrir el 90 % del paso.

### guion — 3.2.x

| Orden | n | Veces (mediana) | Min/feature (mediana) | p90 | % del paso |
| --- | --- | --- | --- | --- | --- |
| `pnpm playwright` | 6 | 3 | 7,8 | 26,6 | 39,1 |
| `espera: bucle de sondeo` | 2 | 4,5 | 23,7 | 37,9 | 25,7 |
| `gate: moon run p1:gate` | 3 | 0 | 14,5 | 15,7 | 18,1 |
| `lectura por shell` | 7 | 15 | 0,5 | 2,7 | 4,3 |
| `pnpm run` | 1 | 2 | 7,4 | 7,4 | 4 |
| otras | — | — | — | — | 8,8 |

### guion — 3.2.1

| Orden | n | Veces (mediana) | Min/feature (mediana) | p90 | % del paso |
| --- | --- | --- | --- | --- | --- |
| `espera: bucle de sondeo` | 1 | 8 | 41,5 | 41,5 | 71,2 |
| `pnpm run` | 1 | 2 | 7,4 | 7,4 | 12,7 |
| `gate: moon run p1:gate` | 1 | 0 | 3 | 3 | 5,1 |
| `pnpm playwright` | 1 | 2 | 2,1 | 2,1 | 3,6 |
| otras | — | — | — | — | 7,4 |

### documentos — 3.2.x

| Orden | n | Veces (mediana) | Min/feature (mediana) | p90 | % del paso |
| --- | --- | --- | --- | --- | --- |
| `gate: moon run p1:gate` | 3 | 1 | 8 | 18 | 21,6 |
| `espera: bucle de sondeo` | 2 | 2,5 | 10,4 | 14,3 | 12,5 |
| `moon run p1:lint-md` | 2 | 8 | 6,4 | 7,5 | 7,7 |
| `moon run p1:test` | 4 | 1 | 2,6 | 4,6 | 6,3 |
| `pnpm vitest` | 2 | 3 | 5,1 | 7,8 | 6,1 |
| `moon run p3:check` | 1 | 3 | 9,8 | 9,8 | 5,9 |
| `moon run p1:critical-path` | 7 | 1 | 0,3 | 3,1 | 5,2 |
| `moon run p2:test-unit` | 2 | 1,5 | 4 | 4,4 | 4,8 |
| `pnpm run` | 2 | 1 | 3,2 | 4,8 | 3,9 |
| `sdd merge` | 10 | 3 | 0,4 | 0,9 | 3,2 |
| `moon run p3:e2e` | 1 | 1 | 5,2 | 5,2 | 3,1 |
| `moon run env-clean` | 6 | 1 | 0,8 | 1 | 2,7 |
| `pnpm install` | 2 | 1 | 1,9 | 2,7 | 2,3 |
| `lectura por shell` | 10 | 7,5 | 0,2 | 0,8 | 2,2 |
| `git diff` | 10 | 2,5 | 0,2 | 0,5 | 1,9 |
| `edición por shell` | 7 | 2 | 0,1 | 1,1 | 1,7 |
| otras | — | — | — | — | 8,8 |

### documentos — 3.2.1

| Orden | n | Veces (mediana) | Min/feature (mediana) | p90 | % del paso |
| --- | --- | --- | --- | --- | --- |
| `espera: bucle de sondeo` | 2 | 2,5 | 10,4 | 14,3 | 21,3 |
| `gate: moon run p1:gate` | 1 | 1 | 20,4 | 20,4 | 20,9 |
| `moon run p1:lint-md` | 2 | 8 | 6,4 | 7,5 | 13,1 |
| `moon run p3:check` | 1 | 3 | 9,8 | 9,8 | 10,1 |
| `pnpm vitest` | 1 | 4 | 8,4 | 8,4 | 8,6 |
| `moon run p3:e2e` | 1 | 1 | 5,2 | 5,2 | 5,3 |
| `pnpm install` | 2 | 1 | 1,9 | 2,7 | 3,9 |
| `lectura por shell` | 3 | 17 | 0,8 | 1,3 | 2,8 |
| `sdd merge` | 3 | 4 | 0,8 | 1 | 2,8 |
| `pnpm run` | 1 | 1 | 1,4 | 1,4 | 1,4 |
| otras | — | — | — | — | 9,9 |

### gate — 3.2.x

| Orden | n | Veces (mediana) | Min/feature (mediana) | p90 | % del paso |
| --- | --- | --- | --- | --- | --- |
| `espera: bucle de sondeo` | 1 | 11 | 75,7 | 75,7 | 41,2 |
| `gate: moon run p1:gate` | 10 | 1 | 0 | 7,3 | 14,5 |
| `pnpm playwright` | 3 | 1 | 8 | 9,4 | 9,8 |
| `node $p` | 1 | 6 | 7,4 | 7,4 | 4 |
| `edición por shell` | 4 | 5,5 | 0,1 | 4,4 | 3,5 |
| `moon run env-up` | 1 | 1 | 5,9 | 5,9 | 3,2 |
| `moon run p3:test-related` | 2 | 4,5 | 2,8 | 4,7 | 3 |
| `git add` | 2 | 3 | 1,9 | 3,4 | 2,1 |
| `pnpm vitest` | 1 | 19 | 3,3 | 3,3 | 1,8 |
| `dotnet test` | 2 | 6 | 1,6 | 2,8 | 1,8 |
| `lectura por shell` | 7 | 5 | 0,2 | 0,8 | 1,4 |
| `node measure-1133.mjs` | 1 | 2 | 2,5 | 2,5 | 1,4 |
| `node $k` | 1 | 6 | 2,2 | 2,2 | 1,2 |
| `SendMessage` | 2 | 1,5 | 1 | 1,8 | 1,1 |
| `moon run p1:critical-path` | 2 | 1,5 | 1 | 1,7 | 1,1 |
| otras | — | — | — | — | 9 |
| `gate: moon run p1:gate (cae en documentos)` | 3 | 1 | 8 | 18 | fuera del paso |
| `gate: moon run p1:gate (cae en guion)` | 3 | 0 | 14,5 | 15,7 | fuera del paso |
| `gate: moon run p1:gate (cae en revisión final)` | 4 | 0 | 2,6 | 3,8 | fuera del paso |
| `gate: moon run p1:gate (cae en task)` | 3 | 1 | 0 | 4,5 | fuera del paso |
| `gate: moon run p1:gate (cae en re-revisión)` | 1 | 0 | 1,1 | 1,1 | fuera del paso |
| `gate: moon run  (cae en documentos)` | 1 | 1 | 0 | 0 | fuera del paso |

### gate — 3.2.1

| Orden | n | Veces (mediana) | Min/feature (mediana) | p90 | % del paso |
| --- | --- | --- | --- | --- | --- |
| `espera: bucle de sondeo` | 1 | 11 | 75,7 | 75,7 | 70,9 |
| `moon run p3:test-related` | 1 | 8 | 5,2 | 5,2 | 4,9 |
| `git add` | 1 | 5 | 3,8 | 3,8 | 3,5 |
| `pnpm vitest` | 1 | 19 | 3,3 | 3,3 | 3,1 |
| `node measure-1133.mjs` | 1 | 2 | 2,5 | 2,5 | 2,4 |
| `node $k` | 1 | 6 | 2,2 | 2,2 | 2,1 |
| `moon run p1:critical-path` | 1 | 2 | 1,8 | 1,8 | 1,7 |
| `lectura por shell` | 2 | 31 | 0,8 | 1,4 | 1,5 |
| otras | — | — | — | — | 10 |
| `gate: moon run p1:gate (cae en documentos)` | 1 | 1 | 20,4 | 20,4 | fuera del paso |
| `gate: moon run p1:gate (cae en revisión final)` | 3 | 0 | 2,8 | 4 | fuera del paso |
| `gate: moon run p1:gate (cae en task)` | 1 | 1 | 5,7 | 5,7 | fuera del paso |
| `gate: moon run p1:gate (cae en guion)` | 1 | 0 | 3 | 3 | fuera del paso |
| `gate: moon run p1:gate (cae en re-revisión)` | 1 | 0 | 1,1 | 1,1 | fuera del paso |

## Repetidas

Misma orden exacta dos o más veces en el mismo paso de la misma feature; cuentan los minutos de la segunda vez en adelante.

### guion — 3.2.x

| Orden | n | Repeticiones (mediana) | Min repetidos/feature (mediana) | Min repetidos en total |
| --- | --- | --- | --- | --- |
| `espera: bucle de sondeo` | 1 | 1 | 2,6 | 2,6 |
| `pnpm playwright` | 2 | 1 | 0,7 | 1,4 |
| `Edit walkthrough.md` | 1 | 4 | 0,1 | 0,1 |
| `Edit código .ts` | 1 | 2 | 0 | 0 |
| `Read otro` | 1 | 1 | 0 | 0 |
| `Skill validation-script` | 1 | 1 | 0 | 0 |

### guion — 3.2.1

| Orden | n | Repeticiones (mediana) | Min repetidos/feature (mediana) | Min repetidos en total |
| --- | --- | --- | --- | --- |
| `espera: bucle de sondeo` | 1 | 1 | 2,6 | 2,6 |
| `Edit walkthrough.md` | 1 | 4 | 0,1 | 0,1 |
| `Read otro` | 1 | 1 | 0 | 0 |

### documentos — 3.2.x

| Orden | n | Repeticiones (mediana) | Min repetidos/feature (mediana) | Min repetidos en total |
| --- | --- | --- | --- | --- |
| `SendMessage` | 3 | 1 | 0 | 0,1 |

### documentos — 3.2.1

| Orden | n | Repeticiones (mediana) | Min repetidos/feature (mediana) | Min repetidos en total |
| --- | --- | --- | --- | --- |
| ninguna | — | — | — | — |

### gate — 3.2.x

| Orden | n | Repeticiones (mediana) | Min repetidos/feature (mediana) | Min repetidos en total |
| --- | --- | --- | --- | --- |
| `SendMessage` | 1 | 1 | 2 | 2 |
| `Edit código .cs` | 1 | 1 | 0 | 0 |

### gate — 3.2.1

| Orden | n | Repeticiones (mediana) | Min repetidos/feature (mediana) | Min repetidos en total |
| --- | --- | --- | --- | --- |
| `Edit código .cs` | 1 | 1 | 0 | 0 |

## Gate de la 3.2.1

| Feature | Pasada | Plano | Duración (min) | Espera del hilo (min) | Paso donde arranca |
| --- | --- | --- | --- | --- | --- |
| 1133 | 1 | segundo (sin aviso) | 1185,8 | 0 | gate 1 (espera en gate 1) |
| 1133 | 2 | segundo | 11,7 | 2,4 | gate 2 (espera en gate 2, revisión final) |
| 1139 | 1 | primero | 5,7 | 5,7 | task 1 (espera en task 1) |
| 1139 | 2 | segundo | 22,5 | 6,9 | gate 1 (espera en gate 1, revisión final, re-revisión, guion) |
| 1248 | 1 | segundo | 14,7 | 4,3 | gate 1 (espera en gate 1, revisión final) |
| 1248 | 2 | segundo | 20,5 | 20,4 | documentos (espera en documentos) |

## Cuadre

- Órdenes + tiempo sin orden = minutos de herramientas del paso en todas las features, a ±1 min.
- Órdenes sin `tool_result` (sin cierre, no suman minutos): 11.
