# Órdenes del guion, los documentos y la gate — document-manager, posteriores a la 1345

`node .docs/sdd/changes/20261229-105438-feature-0463-closing-remeasure-short-gate/orders.mjs`

## Muestra

- posteriores a la 1345 (n = 11): 0824, 0842, 0875, 0912, 1087, 1132, 1303, 1318, 1325, 1326, 1351
- gate corta (n = 9): 0824, 0842, 0875, 0912, 1303, 1318, 1325, 1326, 1351

## Totales por paso (minutos de herramientas)

| Paso | Porción | n | Mediana | p90 | Features |
| --- | --- | --- | --- | --- | --- |
| guion | posteriores a la 1345 | 11 | 7 | 35,4 | 0824 13,4, 0842 3,7, 0875 1, 0912 7, 1087 46,7, 1132 0,3, 1303 35,4, 1318 12,3, 1325 0,7, 1326 1,2, 1351 11,7 |
| guion | gate corta | 9 | 7 | 17,8 | 0824 13,4, 0842 3,7, 0875 1, 0912 7, 1303 35,4, 1318 12,3, 1325 0,7, 1326 1,2, 1351 11,7 |
| documentos | posteriores a la 1345 | 11 | 4,8 | 16,4 | 0824 4,8, 0842 5, 0875 0,8, 0912 2,3, 1087 4,8, 1132 19, 1303 16,4, 1318 4,3, 1325 6,3, 1326 4,7, 1351 1,2 |
| documentos | gate corta | 9 | 4,7 | 8,4 | 0824 4,8, 0842 5, 0875 0,8, 0912 2,3, 1303 16,4, 1318 4,3, 1325 6,3, 1326 4,7, 1351 1,2 |
| gate | posteriores a la 1345 | 11 | 0,4 | 1,4 | 0824 0,3, 0842 0, 0875 51,8, 0912 1,2, 1087 0,5, 1132 0, 1303 0,5, 1318 0,4, 1325 0,3, 1326 0,4, 1351 1,4 |
| gate | gate corta | 9 | 0,4 | 11,5 | 0824 0,3, 0842 0, 0875 51,8, 0912 1,2, 1303 0,5, 1318 0,4, 1325 0,3, 1326 0,4, 1351 1,4 |

† La 1133 tiene una entrada `<synthetic>` tras 551 min de hueco (0442): va en «Features» con su cifra, fuera de n, mediana y p90; sus órdenes sí cuentan en las tablas por orden.

## Por grupo de órdenes

Las órdenes de cada paso, juntas por grupo. «Gate de cierre» cuenta solo los minutos que caen en el paso; los de fuera, en la tabla de la gate.

### guion — posteriores a la 1345

| Grupo | n | Min/feature (mediana) | p90 | % del paso |
| --- | --- | --- | --- | --- |
| gate de cierre | 2 | 10 | 18 | 15 |
| lint | 1 | 0,1 | 0,1 | 0,1 |
| suites y tests | 8 | 3,8 | 8 | 24,8 |
| entorno | 7 | 1,3 | 3,6 | 9,9 |
| lectura y edición | 10 | 0,4 | 12,9 | 35,8 |
| git y sdd | 9 | 0,3 | 3,3 | 8,4 |
| agentes, skills y mensajes | 10 | 0,2 | 0,7 | 3,1 |
| otras | 6 | 0,6 | 1,3 | 3 |

### guion — gate corta

| Grupo | n | Min/feature (mediana) | p90 | % del paso |
| --- | --- | --- | --- | --- |
| gate de cierre | 1 | 0 | 0 | 0 |
| lint | 1 | 0,1 | 0,1 | 0,1 |
| suites y tests | 7 | 3,3 | 5,2 | 23,5 |
| entorno | 6 | 1,1 | 3,5 | 11,6 |
| lectura y edición | 8 | 0,4 | 16,4 | 49,6 |
| git y sdd | 7 | 0,3 | 2,8 | 8,6 |
| agentes, skills y mensajes | 8 | 0,2 | 0,5 | 2,1 |
| otras | 5 | 0,8 | 1,3 | 4,5 |

### documentos — posteriores a la 1345

| Grupo | n | Min/feature (mediana) | p90 | % del paso |
| --- | --- | --- | --- | --- |
| lint | 8 | 1 | 1,9 | 12,6 |
| suites y tests | 8 | 1,6 | 6,7 | 31,8 |
| entorno | 4 | 0,4 | 0,7 | 2,1 |
| lectura y edición | 9 | 0,3 | 2,1 | 10,8 |
| git y sdd | 11 | 1 | 4,3 | 29,5 |
| agentes, skills y mensajes | 11 | 0,1 | 0,1 | 11,2 |
| otras | 9 | 0,1 | 0,4 | 2 |

### documentos — gate corta

| Grupo | n | Min/feature (mediana) | p90 | % del paso |
| --- | --- | --- | --- | --- |
| lint | 6 | 1 | 1,2 | 10,8 |
| suites y tests | 6 | 1,6 | 3,6 | 22,7 |
| entorno | 3 | 0,4 | 0,7 | 2,6 |
| lectura y edición | 7 | 0,3 | 2,2 | 15,2 |
| git y sdd | 9 | 1 | 2,6 | 29,8 |
| agentes, skills y mensajes | 9 | 0,1 | 1,6 | 16,8 |
| otras | 8 | 0,1 | 0,3 | 2,2 |

### gate — posteriores a la 1345

| Grupo | n | Min/feature (mediana) | p90 | % del paso |
| --- | --- | --- | --- | --- |
| gate de cierre | 9 | 0 | 3,1 | 26 |
| suites y tests | 1 | 24,3 | 24,3 | 42,9 |
| entorno | 1 | 1 | 1 | 1,7 |
| lectura y edición | 5 | 0 | 6,5 | 19,2 |
| git y sdd | 9 | 0,5 | 1 | 8,9 |
| agentes, skills y mensajes | 2 | 0,1 | 0,1 | 0,3 |
| otras | 3 | 0,1 | 0,3 | 1 |

### gate — gate corta

| Grupo | n | Min/feature (mediana) | p90 | % del paso |
| --- | --- | --- | --- | --- |
| gate de cierre | 8 | 0 | 4,5 | 26,2 |
| suites y tests | 1 | 24,3 | 24,3 | 43,2 |
| entorno | 1 | 1 | 1 | 1,7 |
| lectura y edición | 5 | 0 | 6,5 | 19,4 |
| git y sdd | 8 | 0,4 | 1,1 | 8,1 |
| agentes, skills y mensajes | 2 | 0,1 | 0,1 | 0,3 |
| otras | 3 | 0,1 | 0,3 | 1 |

## Por feature y grupo (minutos de herramientas en el paso)

| Feature | Paso | gate de cierre | suites y tests | lint | espera: bucle de sondeo | resto | total |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 0824 (gate corta) | guion | 0 | 4,3 | 0 | 0 | 9,1 | 13,4 |
| 0842 (gate corta) | guion | 0 | 1,1 | 0 | 0 | 2,6 | 3,7 |
| 0875 (gate corta) | guion | 0 | 0 | 0 | 0 | 1 | 1 |
| 0912 (gate corta) | guion | 0 | 5,9 | 0,1 | 0 | 1,1 | 7 |
| 1087 | guion | 20 | 12,9 | 0 | 0 | 13,8 | 46,7 |
| 1132 | guion | 0 | 0 | 0 | 0 | 0,3 | 0,3 |
| 1303 (gate corta) | guion | 0 | 3,3 | 0 | 0 | 32,1 | 35,4 |
| 1318 (gate corta) | guion | 0 | 0 | 0 | 0 | 12,3 | 12,3 |
| 1325 (gate corta) | guion | 0 | 0 | 0 | 0 | 0,7 | 0,7 |
| 1326 (gate corta) | guion | 0 | 0,8 | 0 | 0 | 0,3 | 1,2 |
| 1351 (gate corta) | guion | 0 | 4,8 | 0 | 0 | 6,9 | 11,7 |
| 0824 (gate corta) | documentos | 0 | 2,6 | 1,2 | 0 | 1 | 4,8 |
| 0842 (gate corta) | documentos | 0 | 0 | 0,2 | 0 | 4,9 | 5 |
| 0875 (gate corta) | documentos | 0 | 0 | 0 | 0 | 0,8 | 0,8 |
| 0912 (gate corta) | documentos | 0 | 0 | 0,4 | 0 | 1,8 | 2,3 |
| 1087 | documentos | 0 | 0,3 | 3,5 | 0 | 0,9 | 4,8 |
| 1132 | documentos | 0 | 11,4 | 0,3 | 0 | 7,4 | 19 |
| 1303 (gate corta) | documentos | 0 | 4,6 | 0,9 | 0 | 10,9 | 16,4 |
| 1318 (gate corta) | documentos | 0 | 2,3 | 1,2 | 0 | 0,8 | 4,3 |
| 1325 (gate corta) | documentos | 0 | 1 | 1 | 0 | 4,4 | 6,3 |
| 1326 (gate corta) | documentos | 0 | 0 | 0 | 0 | 4,7 | 4,7 |
| 1351 (gate corta) | documentos | 0 | 0 | 0 | 0 | 1,2 | 1,2 |
| 0824 (gate corta) | gate | 0 | 0 | 0 | 0 | 0,3 | 0,3 |
| 0875 (gate corta) | gate | 14,3 | 24,3 | 0 | 0 | 13,2 | 51,8 |
| 0912 (gate corta) | gate | 0 | 0 | 0 | 0 | 1,1 | 1,2 |
| 1087 | gate | 0 | 0 | 0 | 0 | 0,5 | 0,5 |
| 1303 (gate corta) | gate | 0 | 0 | 0 | 0 | 0,5 | 0,5 |
| 1318 (gate corta) | gate | 0,1 | 0 | 0 | 0 | 0,3 | 0,4 |
| 1325 (gate corta) | gate | 0 | 0 | 0 | 0 | 0,3 | 0,3 |
| 1326 (gate corta) | gate | 0 | 0 | 0 | 0 | 0,3 | 0,4 |
| 1351 (gate corta) | gate | 0,3 | 0 | 0 | 0 | 1,1 | 1,4 |

## Integración de la base

Último merge de `dev` en la rama antes de fusionarla. «Proyectos» = carpetas de aplicación, la de contenedores o `raíz` (lo que no es `.docs/` ni `.md`), cifradas como `a1`, `a2`… Re-verificación = gate de cierre + suites y tests del paso documentos.

| Feature | Sync | Proyectos de la base | De la rama | En los dos | Re-verificación (min) |
| --- | --- | --- | --- | --- | --- |
| 0824 | 13c2f9df1 | a1, a2 | a1, a2 | a1, a2 | 2,6 |
| 0842 | b280dc1e4 | a3, raíz, a1, a2 | a1, a2 | a1, a2 | 0 |
| 0875 | sin merge de sincronización | — | — | — | 0 |
| 0912 | b2fddeb9b | — | a1, a2 | — | 0 |
| 1087 | fe3220377 | a1, raíz | a1 | a1 | 0,3 |
| 1132 | f1a810d0d | a1 | — | — | 11,4 |
| 1303 | 972abd6d0 | — | a1, a2 | — | 4,6 |
| 1318 | a0a0e62a0 | raíz, a1, a2 | raíz, a1 | raíz, a1 | 2,3 |
| 1325 | 13c976803 | a1, a2, raíz | a1 | a1 | 1 |
| 1326 | 02ba5943f | a1, a2 | a1 | a1 | 0 |
| 1351 | sin merge de sincronización | — | — | — | 0 |

## Órdenes por paso

Minutos = los de herramientas del paso mientras la orden corre; si corren varias a la vez, se reparten a partes iguales. «Veces» cuenta las órdenes que arrancan en el paso. Lista hasta cubrir el 90 % del paso.

### guion — posteriores a la 1345

| Orden | n | Veces (mediana) | Min/feature (mediana) | p90 | % del paso |
| --- | --- | --- | --- | --- | --- |
| `edición por shell` | 2 | 7,5 | 12,3 | 19,5 | 18,4 |
| `gate: moon run p3:gate` | 2 | 0,5 | 10 | 18 | 15 |
| `lectura por shell` | 9 | 2 | 0,2 | 3 | 9,8 |
| `moon run p3:critical-path` | 6 | 1 | 1,4 | 3,4 | 8,3 |
| `Read otro` | 5 | 8 | 0,4 | 5 | 7,4 |
| `moon run p3:test` | 3 | 1 | 2,3 | 5,2 | 6,1 |
| `pnpm playwright` | 1 | 5 | 6,7 | 6,7 | 5 |
| `procesos, puertos y contenedores` | 5 | 3 | 0,3 | 1,8 | 2,7 |
| `moon run p2:release-shots` | 4 | 3 | 0,6 | 1,1 | 2,2 |
| `moon run p2:e2e workiva-journey` | 1 | 2 | 2,7 | 2,7 | 2 |
| `git add` | 4 | 1 | 0,3 | 1,5 | 2 |
| `moon run p1:build` | 2 | 0,5 | 1,3 | 2,2 | 1,9 |
| `moon run p2:check` | 1 | 2 | 2,4 | 2,4 | 1,8 |
| `sdd grep` | 2 | 1 | 1,2 | 2 | 1,7 |
| `moon run p2:start` | 2 | 1 | 1 | 1,6 | 1,5 |
| `dotnet test` | 1 | 3 | 1,9 | 1,9 | 1,4 |
| `sdd watch subagent` | 2 | 0 | 0,9 | 1,6 | 1,3 |
| `moon run p1:start` | 2 | 0,5 | 0,9 | 0,9 | 1,3 |
| otras | — | — | — | — | 9,9 |

### guion — gate corta

| Orden | n | Veces (mediana) | Min/feature (mediana) | p90 | % del paso |
| --- | --- | --- | --- | --- | --- |
| `edición por shell` | 1 | 11 | 21,2 | 21,2 | 24,6 |
| `lectura por shell` | 7 | 2 | 0,2 | 4,7 | 14,1 |
| `Read otro` | 4 | 7,5 | 1 | 5,6 | 10,9 |
| `moon run p3:critical-path` | 5 | 1 | 1,1 | 3,6 | 10,9 |
| `moon run p3:test` | 3 | 1 | 2,3 | 5,2 | 9,5 |
| `procesos, puertos y contenedores` | 4 | 3 | 0,3 | 2 | 4,1 |
| `moon run p2:release-shots` | 4 | 3 | 0,6 | 1,1 | 3,4 |
| `git add` | 3 | 1 | 0,3 | 1,6 | 2,9 |
| `moon run p2:check` | 1 | 2 | 2,4 | 2,4 | 2,8 |
| `sdd grep` | 2 | 1 | 1,2 | 2 | 2,7 |
| `moon run p2:start` | 2 | 1 | 1 | 1,6 | 2,4 |
| `moon run p1:start` | 2 | 0,5 | 0,9 | 0,9 | 2,1 |
| otras | — | — | — | — | 9,7 |

### documentos — posteriores a la 1345

| Orden | n | Veces (mediana) | Min/feature (mediana) | p90 | % del paso |
| --- | --- | --- | --- | --- | --- |
| `moon run p1:test-unit` | 4 | 1 | 2,3 | 3,4 | 12,1 |
| `moon run p3:lint-md` | 6 | 1 | 1,1 | 2,4 | 11,6 |
| `lectura por shell` | 9 | 4 | 0,3 | 2,1 | 10,3 |
| `moon run p3:test` | 1 | 1 | 5,4 | 5,4 | 7,7 |
| `moon run p2:check` | 2 | 1 | 2,3 | 4,2 | 6,7 |
| `git status` | 7 | 2 | 0,1 | 1,6 | 5,3 |
| `git fetch` | 5 | 1 | 0,1 | 1,7 | 5,2 |
| `Agent other` | 1 | 1 | 3,4 | 3,4 | 4,9 |
| `git add` | 4 | 1,5 | 0,6 | 1,7 | 4,8 |
| `Skill sdd-archive` | 11 | 1 | 0 | 0,1 | 4,4 |
| `dotnet test` | 1 | 2 | 2,1 | 2,1 | 3 |
| `git reflog` | 1 | 1 | 2 | 2 | 2,9 |
| `git diff` | 9 | 1 | 0,1 | 0,4 | 2,4 |
| `moon run p3:critical-path` | 5 | 1 | 0,3 | 0,7 | 2,3 |
| `sdd sed` | 2 | 2 | 0,7 | 1 | 2,1 |
| `Agent final` | 1 | 1 | 0,9 | 0,9 | 1,3 |
| `git rev-parse` | 4 | 1 | 0,2 | 0,4 | 1,2 |
| `sdd node` | 3 | 1 | 0 | 0,6 | 1,1 |
| `pnpm markdownlint-cli2` | 2 | 1 | 0,3 | 0,4 | 1 |
| otras | — | — | — | — | 9,9 |

### documentos — gate corta

| Orden | n | Veces (mediana) | Min/feature (mediana) | p90 | % del paso |
| --- | --- | --- | --- | --- | --- |
| `lectura por shell` | 7 | 4 | 0,3 | 2,1 | 14,8 |
| `moon run p2:check` | 2 | 1 | 2,3 | 4,2 | 10,1 |
| `moon run p3:lint-md` | 5 | 1 | 1 | 1,2 | 9,9 |
| `moon run p1:test-unit` | 3 | 1 | 2,3 | 2,3 | 9,8 |
| `git status` | 5 | 2 | 0,1 | 1,7 | 7,6 |
| `Agent other` | 1 | 1 | 3,4 | 3,4 | 7,4 |
| `Skill sdd-archive` | 9 | 1 | 0 | 0,6 | 6,6 |
| `git add` | 3 | 1 | 0,5 | 1,9 | 5,9 |
| `git fetch` | 4 | 1 | 0,1 | 1,2 | 4 |
| `sdd sed` | 2 | 2 | 0,7 | 1 | 3,1 |
| `moon run p3:critical-path` | 4 | 1 | 0,2 | 0,8 | 2,8 |
| `git diff` | 7 | 1 | 0,1 | 0,2 | 2,3 |
| `Agent final` | 1 | 1 | 0,9 | 0,9 | 1,9 |
| `git rev-parse` | 3 | 1 | 0,3 | 0,4 | 1,7 |
| `moon run env-clean` | 2 | 1 | 0,3 | 0,6 | 1,5 |
| `moon run p2:release-shots` | 1 | 1 | 0,5 | 0,5 | 1 |
| otras | — | — | — | — | 9,6 |

### gate — posteriores a la 1345

| Orden | n | Veces (mediana) | Min/feature (mediana) | p90 | % del paso |
| --- | --- | --- | --- | --- | --- |
| `pnpm playwright` | 1 | 5 | 17,6 | 17,6 | 31 |
| `gate: moon run p3:gate` | 9 | 1 | 0 | 3,1 | 26 |
| `edición por shell` | 1 | 8 | 10,4 | 10,4 | 18,4 |
| `moon run p2:e2e probe-0875` | 1 | 1 | 5,1 | 5,1 | 9 |
| `moon run p3:test` | 1 | 0 | 1,4 | 1,4 | 2,5 |
| `git status` | 2 | 1,5 | 0,6 | 0,8 | 2,3 |
| `sdd review brief` | 1 | 2 | 0,9 | 0,9 | 1,5 |
| otras | — | — | — | — | 9,3 |
| `gate: moon run p3:gate (cae en revisión final)` | 8 | 0 | 5,9 | 12,6 | fuera del paso |
| `gate: moon run  (cae en re-revisión)` | 1 | 1 | 24,4 | 24,4 | fuera del paso |
| `gate: moon run p3:gate (cae en guion)` | 2 | 0,5 | 10 | 18 | fuera del paso |
| `gate: moon run p3:gate (cae en re-revisión)` | 2 | 0,5 | 8,2 | 8,7 | fuera del paso |
| `gate: moon run  (cae en otro)` | 1 | 1 | 0 | 0 | fuera del paso |
| `gate: moon run  (cae en revisión final)` | 1 | 1 | 0 | 0 | fuera del paso |

### gate — gate corta

| Orden | n | Veces (mediana) | Min/feature (mediana) | p90 | % del paso |
| --- | --- | --- | --- | --- | --- |
| `pnpm playwright` | 1 | 5 | 17,6 | 17,6 | 31,2 |
| `gate: moon run p3:gate` | 8 | 1 | 0 | 4,5 | 26,2 |
| `edición por shell` | 1 | 8 | 10,4 | 10,4 | 18,5 |
| `moon run p2:e2e probe-0875` | 1 | 1 | 5,1 | 5,1 | 9,1 |
| `moon run p3:test` | 1 | 0 | 1,4 | 1,4 | 2,5 |
| `git status` | 2 | 1,5 | 0,6 | 0,8 | 2,3 |
| `sdd review brief` | 1 | 2 | 0,9 | 0,9 | 1,5 |
| otras | — | — | — | — | 8,5 |
| `gate: moon run p3:gate (cae en revisión final)` | 8 | 0 | 5,9 | 12,6 | fuera del paso |
| `gate: moon run p3:gate (cae en re-revisión)` | 2 | 0,5 | 8,2 | 8,7 | fuera del paso |
| `gate: moon run p3:gate (cae en guion)` | 1 | 1 | 0 | 0 | fuera del paso |

## Repetidas

Misma orden exacta dos o más veces en el mismo paso de la misma feature; cuentan los minutos de la segunda vez en adelante.

### guion — posteriores a la 1345

| Orden | n | Repeticiones (mediana) | Min repetidos/feature (mediana) | Min repetidos en total |
| --- | --- | --- | --- | --- |
| `Read otro` | 4 | 2,5 | 0,2 | 0,8 |
| `moon run p2:start` | 1 | 1 | 0 | 0 |
| `moon run env-up` | 1 | 1 | 0 | 0 |
| `TaskStop` | 1 | 1 | 0 | 0 |

### guion — gate corta

| Orden | n | Repeticiones (mediana) | Min repetidos/feature (mediana) | Min repetidos en total |
| --- | --- | --- | --- | --- |
| `Read otro` | 4 | 2,5 | 0,2 | 0,8 |
| `moon run p2:start` | 1 | 1 | 0 | 0 |
| `moon run env-up` | 1 | 1 | 0 | 0 |
| `TaskStop` | 1 | 1 | 0 | 0 |

### documentos — posteriores a la 1345

| Orden | n | Repeticiones (mediana) | Min repetidos/feature (mediana) | Min repetidos en total |
| --- | --- | --- | --- | --- |
| `TaskStop` | 1 | 1 | 0 | 0 |
| `SendMessage` | 1 | 1 | 0 | 0 |

### documentos — gate corta

| Orden | n | Repeticiones (mediana) | Min repetidos/feature (mediana) | Min repetidos en total |
| --- | --- | --- | --- | --- |
| `TaskStop` | 1 | 1 | 0 | 0 |
| `SendMessage` | 1 | 1 | 0 | 0 |

### gate — posteriores a la 1345

| Orden | n | Repeticiones (mediana) | Min repetidos/feature (mediana) | Min repetidos en total |
| --- | --- | --- | --- | --- |
| ninguna | — | — | — | — |

### gate — gate corta

| Orden | n | Repeticiones (mediana) | Min repetidos/feature (mediana) | Min repetidos en total |
| --- | --- | --- | --- | --- |
| ninguna | — | — | — | — |

## Pasadas de la gate

| Feature | Pasada | Lanzada | Plano | Duración (min) | Espera del hilo (min) | Hilo parado (min) | Paso donde arranca |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 0824 | 1 | 2026-12-28T14:50Z | segundo | 17,9 | 9,6 | 15,9 | gate 1 (espera en gate 1, revisión final, re-revisión) |
| 0842 | 1 | 2026-12-28T21:55Z | segundo | 15,8 | 8,6 | 14,3 | guion (espera en guion, revisión final, re-revisión) |
| 0875 | 1 | 2026-12-28T20:10Z | segundo | 17,2 | 14,3 | 15,7 | gate 1 (espera en gate 1) |
| 0912 | 1 | 2026-12-28T13:51Z | segundo | 18,8 | 12,6 | 14,1 | gate 1 (espera en gate 1, revisión final) |
| 1087 | 1 | 2026-12-24T18:07Z | segundo | 25,5 | 20,1 | 23,4 | gate 1 (espera en gate 1, guion) |
| 1132 | 1 | 2026-12-24T13:54Z | segundo (sin aviso) | 5547,9 | 0 | 0 | otro (espera en otro) |
| 1132 | 2 | 2026-12-24T14:15Z | segundo | 29,4 | 24,4 | 26,3 | revisión final (espera en revisión final, re-revisión) |
| 1303 | 1 | 2026-12-28T14:23Z | segundo | 19,6 | 1,5 | 6,3 | gate 1 (espera en gate 1, revisión final) |
| 1318 | 1 | 2026-12-28T17:07Z | segundo | 14,5 | 10,1 | 12,9 | gate 1 (espera en gate 1, revisión final) |
| 1325 | 1 | 2026-12-28T09:02Z | segundo | 15,6 | 12,7 | 14,7 | gate 1 (espera en gate 1, revisión final) |
| 1326 | 1 | 2026-12-28T16:10Z | segundo | 15,7 | 11,2 | 13,3 | gate 1 (espera en gate 1, revisión final) |
| 1351 | 1 | 2026-12-28T11:36Z | segundo | 15,9 | 2,1 | 4,8 | gate 1 (espera en gate 1, revisión final) |

## Cuadre

- Órdenes + tiempo sin orden = minutos de herramientas del paso en todas las features, a ±1 min.
- Órdenes sin `tool_result` (sin cierre, no suman minutos): 12.
