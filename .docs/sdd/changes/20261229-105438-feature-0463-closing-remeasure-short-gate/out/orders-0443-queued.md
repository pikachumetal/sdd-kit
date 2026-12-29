# Órdenes del guion, los documentos y la gate — document-manager, 0443 recalculada

`node .docs/sdd/changes/20261229-105438-feature-0463-closing-remeasure-short-gate/orders.mjs`

## Muestra

- 3.2.x (n = 26): 0749, 1137, 1145, 1208, 1210, 1219, 1224, 1225, 1226, 1229, 1230, 1251, 1254, 1266, 1267, 1268, 1279, 1284, 1286, 1290, 1293, 1301, 1302, 1311, 1317, 1322
- 3.2.1 (n = 19): 1137, 1145, 1225, 1230, 1251, 1254, 1266, 1267, 1268, 1279, 1284, 1286, 1290, 1293, 1301, 1302, 1311, 1317, 1322

## Totales por paso (minutos de herramientas)

| Paso | Porción | n | Mediana | p90 | Features |
| --- | --- | --- | --- | --- | --- |
| guion | 3.2.x | 22 | 19,7 | 81 | 1137 71,2, 1145 1,3, 1208 34,7, 1210 11,5, 1219 26,1, 1224 51,7, 1225 31,7, 1226 1,8, 1229 0,3, 1251 82,1, 1266 13,3, 1267 0,7, 1268 13,3, 1284 1,3, 1286 131,7, 1290 54,9, 1293 8,7, 1301 51,8, 1302 112,8, 1311 59,1, 1317 3,1, 1322 3,1 |
| guion | 3.2.1 | 16 | 22,5 | 97,5 | 1137 71,2, 1145 1,3, 1225 31,7, 1251 82,1, 1266 13,3, 1267 0,7, 1268 13,3, 1284 1,3, 1286 131,7, 1290 54,9, 1293 8,7, 1301 51,8, 1302 112,8, 1311 59,1, 1317 3,1, 1322 3,1 |
| documentos | 3.2.x | 26 | 12,8 | 45,8 | 0749 9,7, 1137 36,3, 1145 9,6, 1208 10, 1210 9,1, 1219 12,6, 1224 7,6, 1225 13, 1226 12,9, 1229 5,9, 1230 2,2, 1251 36, 1254 60,1, 1266 25,4, 1267 6,5, 1268 13,4, 1279 8,8, 1284 34,4, 1286 28, 1290 37,1, 1293 93,6, 1301 5,1, 1302 13,5, 1311 54,5, 1317 4,1, 1322 1,3 |
| documentos | 3.2.1 | 19 | 13,5 | 55,6 | 1137 36,3, 1145 9,6, 1225 13, 1230 2,2, 1251 36, 1254 60,1, 1266 25,4, 1267 6,5, 1268 13,4, 1279 8,8, 1284 34,4, 1286 28, 1290 37,1, 1293 93,6, 1301 5,1, 1302 13,5, 1311 54,5, 1317 4,1, 1322 1,3 |
| gate | 3.2.x | 26 | 0,8 | 33,8 | 0749 9,1, 1137 0, 1145 0,6, 1208 17,4, 1210 0,4, 1219 0, 1224 0, 1225 0,7, 1226 16,8, 1229 33,5, 1230 5,1, 1251 0,6, 1254 1, 1266 0,6, 1267 34,2, 1268 0, 1279 1,2, 1284 0,3, 1286 0,4, 1290 58,1, 1293 1,5, 1301 50,9, 1302 0,9, 1311 0, 1317 20, 1322 0,1 |
| gate | 3.2.1 | 19 | 0,7 | 37,5 | 1137 0, 1145 0,6, 1225 0,7, 1230 5,1, 1251 0,6, 1254 1, 1266 0,6, 1267 34,2, 1268 0, 1279 1,2, 1284 0,3, 1286 0,4, 1290 58,1, 1293 1,5, 1301 50,9, 1302 0,9, 1311 0, 1317 20, 1322 0,1 |

† La 1133 tiene una entrada `<synthetic>` tras 551 min de hueco (0442): va en «Features» con su cifra, fuera de n, mediana y p90; sus órdenes sí cuentan en las tablas por orden.

## Por grupo de órdenes

Las órdenes de cada paso, juntas por grupo. «Gate de cierre» cuenta solo los minutos que caen en el paso; los de fuera, en la tabla de la gate.

### guion — 3.2.x

| Grupo | n | Min/feature (mediana) | p90 | % del paso |
| --- | --- | --- | --- | --- |
| gate de cierre | 9 | 10,5 | 17,4 | 11,4 |
| espera: bucle de sondeo | 5 | 5,9 | 11,9 | 4 |
| lint | 9 | 0,3 | 7 | 2,6 |
| suites y tests | 16 | 7,2 | 27,9 | 24,4 |
| entorno | 19 | 0,8 | 9,7 | 7,1 |
| lectura y edición | 21 | 2,3 | 7,7 | 14,2 |
| git y sdd | 22 | 0,7 | 4,2 | 4,2 |
| agentes, skills y mensajes | 20 | 0,2 | 2,8 | 3 |
| otras | 17 | 1,3 | 37,2 | 29,2 |

### guion — 3.2.1

| Grupo | n | Min/feature (mediana) | p90 | % del paso |
| --- | --- | --- | --- | --- |
| gate de cierre | 7 | 3,1 | 18,9 | 8,8 |
| espera: bucle de sondeo | 4 | 5,4 | 12,2 | 3,8 |
| lint | 7 | 1,5 | 7,3 | 3,1 |
| suites y tests | 11 | 7 | 31,1 | 19,8 |
| entorno | 14 | 0,6 | 9,2 | 6,4 |
| lectura y edición | 16 | 2,5 | 20,1 | 15,1 |
| git y sdd | 16 | 1,5 | 4,2 | 4,5 |
| agentes, skills y mensajes | 15 | 1,3 | 3,1 | 3,6 |
| otras | 13 | 3,1 | 46 | 34,8 |

### documentos — 3.2.x

| Grupo | n | Min/feature (mediana) | p90 | % del paso |
| --- | --- | --- | --- | --- |
| gate de cierre | 11 | 26,2 | 34,3 | 47,5 |
| espera: bucle de sondeo | 1 | 32,3 | 32,3 | 5,9 |
| lint | 14 | 0,4 | 4,4 | 3,8 |
| suites y tests | 22 | 3,7 | 7,4 | 15,7 |
| entorno | 25 | 0,9 | 5,6 | 9 |
| lectura y edición | 26 | 0,4 | 2,4 | 3,8 |
| git y sdd | 26 | 1,3 | 3,2 | 8,5 |
| agentes, skills y mensajes | 26 | 0,1 | 0,2 | 1,9 |
| otras | 22 | 0,2 | 3,4 | 3,9 |

### documentos — 3.2.1

| Grupo | n | Min/feature (mediana) | p90 | % del paso |
| --- | --- | --- | --- | --- |
| gate de cierre | 9 | 29,3 | 34,3 | 51 |
| espera: bucle de sondeo | 1 | 32,3 | 32,3 | 6,7 |
| lint | 10 | 0,9 | 5,1 | 4,1 |
| suites y tests | 15 | 2 | 9,7 | 12,2 |
| entorno | 18 | 1,5 | 6,8 | 9,3 |
| lectura y edición | 19 | 0,5 | 2,2 | 3,5 |
| git y sdd | 19 | 1,7 | 4,2 | 8,2 |
| agentes, skills y mensajes | 19 | 0,1 | 0,7 | 2 |
| otras | 15 | 0,1 | 3,1 | 3,1 |

### gate — 3.2.x

| Grupo | n | Min/feature (mediana) | p90 | % del paso |
| --- | --- | --- | --- | --- |
| gate de cierre | 24 | 0 | 9 | 41,3 |
| espera: bucle de sondeo | 1 | 29,6 | 29,6 | 11,7 |
| lint | 4 | 0,2 | 1,5 | 1 |
| suites y tests | 6 | 5,8 | 8,8 | 13,8 |
| entorno | 9 | 0,7 | 5,2 | 7,1 |
| lectura y edición | 21 | 0,3 | 0,9 | 5,2 |
| git y sdd | 20 | 0,4 | 1,1 | 10 |
| agentes, skills y mensajes | 18 | 0 | 0,6 | 2,2 |
| otras | 12 | 0,2 | 6 | 7,7 |

### gate — 3.2.1

| Grupo | n | Min/feature (mediana) | p90 | % del paso |
| --- | --- | --- | --- | --- |
| gate de cierre | 17 | 0 | 17 | 45,7 |
| espera: bucle de sondeo | 1 | 29,6 | 29,6 | 16,8 |
| lint | 2 | 1 | 1,8 | 1,1 |
| suites y tests | 3 | 4,2 | 6,7 | 7,6 |
| entorno | 5 | 1,8 | 4,3 | 5,9 |
| lectura y edición | 16 | 0,2 | 0,7 | 3,1 |
| git y sdd | 15 | 0,4 | 1 | 12,5 |
| agentes, skills y mensajes | 15 | 0 | 0 | 1 |
| otras | 10 | 0,1 | 2,4 | 6,2 |

## Por feature y grupo (minutos de herramientas en el paso)

| Feature | Paso | gate de cierre | suites y tests | lint | espera: bucle de sondeo | resto | total |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1137 (3.2.1) | guion | 0 | 0,4 | 0 | 13,4 | 57,5 | 71,2 |
| 1145 (3.2.1) | guion | 0 | 0 | 0,2 | 0 | 1,1 | 1,3 |
| 1208 | guion | 16 | 12,8 | 0 | 0 | 5,8 | 34,7 |
| 1210 | guion | 0 | 2,7 | 0 | 5,9 | 3 | 11,5 |
| 1219 | guion | 0 | 18,3 | 0 | 0 | 7,8 | 26,1 |
| 1224 | guion | 14,5 | 24,7 | 0 | 0 | 12,6 | 51,7 |
| 1225 (3.2.1) | guion | 16 | 7,5 | 1,5 | 0 | 6,7 | 31,7 |
| 1226 | guion | 0 | 1,2 | 0,1 | 0 | 0,5 | 1,8 |
| 1229 | guion | 0 | 0 | 0,2 | 0 | 0,2 | 0,3 |
| 1251 (3.2.1) | guion | 2 | 49,4 | 6,7 | 0 | 24 | 82,1 |
| 1266 (3.2.1) | guion | 1,1 | 0,9 | 0,1 | 0 | 11,1 | 13,3 |
| 1267 (3.2.1) | guion | 0 | 0 | 0 | 0 | 0,7 | 0,7 |
| 1268 (3.2.1) | guion | 0,8 | 0 | 0 | 0 | 12,5 | 13,3 |
| 1284 (3.2.1) | guion | 0 | 0,9 | 0 | 0 | 0,4 | 1,3 |
| 1286 (3.2.1) | guion | 10,5 | 13,7 | 0 | 1,2 | 106,3 | 131,7 |
| 1290 (3.2.1) | guion | 0 | 0,9 | 0 | 0,3 | 53,7 | 54,9 |
| 1293 (3.2.1) | guion | 3,1 | 1,8 | 0 | 0 | 3,8 | 8,7 |
| 1301 (3.2.1) | guion | 0 | 13,4 | 8,4 | 9,6 | 20,5 | 51,8 |
| 1302 (3.2.1) | guion | 23,1 | 31,1 | 2,9 | 0 | 55,8 | 112,8 |
| 1311 (3.2.1) | guion | 0 | 7 | 0,3 | 0 | 51,8 | 59,1 |
| 1317 (3.2.1) | guion | 0 | 0 | 0 | 0 | 3,1 | 3,1 |
| 1322 (3.2.1) | guion | 0 | 0 | 0 | 0 | 3,1 | 3,1 |
| 0749 | documentos | 0 | 6,7 | 0,5 | 0 | 2,5 | 9,7 |
| 1137 (3.2.1) | documentos | 29,3 | 0 | 2,5 | 0 | 4,6 | 36,3 |
| 1145 (3.2.1) | documentos | 0 | 5,3 | 0,2 | 0 | 4,1 | 9,6 |
| 1208 | documentos | 8 | 0,1 | 0 | 0 | 1,9 | 10 |
| 1210 | documentos | 0 | 4,7 | 0 | 0 | 4,3 | 9,1 |
| 1219 | documentos | 0 | 5,4 | 0,3 | 0 | 6,9 | 12,6 |
| 1224 | documentos | 0 | 3,8 | 0 | 0 | 3,8 | 7,6 |
| 1225 (3.2.1) | documentos | 0 | 3,9 | 0 | 0 | 9,1 | 13 |
| 1226 | documentos | 7,3 | 3,7 | 0,1 | 0 | 1,9 | 12,9 |
| 1229 | documentos | 0 | 3,4 | 0,1 | 0 | 2,4 | 5,9 |
| 1230 (3.2.1) | documentos | 0 | 0 | 0,2 | 0 | 2 | 2,2 |
| 1251 (3.2.1) | documentos | 13,7 | 12,6 | 0,4 | 0 | 9,4 | 36 |
| 1254 (3.2.1) | documentos | 26,2 | 6,8 | 0 | 0 | 27,1 | 60,1 |
| 1266 (3.2.1) | documentos | 22,2 | 0,1 | 0,2 | 0 | 3 | 25,4 |
| 1267 (3.2.1) | documentos | 0 | 2 | 0,2 | 0 | 4,3 | 6,5 |
| 1268 (3.2.1) | documentos | 0 | 7,4 | 0 | 0 | 6 | 13,4 |
| 1279 (3.2.1) | documentos | 0 | 0,2 | 5 | 0 | 3,7 | 8,8 |
| 1284 (3.2.1) | documentos | 33,4 | 0 | 0 | 0 | 1 | 34,4 |
| 1286 (3.2.1) | documentos | 22 | 0 | 0 | 0 | 5,9 | 28 |
| 1290 (3.2.1) | documentos | 34,3 | 0,1 | 0 | 0 | 2,8 | 37,1 |
| 1293 (3.2.1) | documentos | 30,6 | 11,2 | 6,5 | 32,3 | 13 | 93,6 |
| 1301 (3.2.1) | documentos | 0 | 0 | 3,2 | 0 | 1,9 | 5,1 |
| 1302 (3.2.1) | documentos | 0 | 5,4 | 0 | 0 | 8 | 13,5 |
| 1311 (3.2.1) | documentos | 34,6 | 1,8 | 0 | 0 | 18,1 | 54,5 |
| 1317 (3.2.1) | documentos | 0 | 2 | 1,4 | 0 | 0,8 | 4,1 |
| 1322 (3.2.1) | documentos | 0 | 0 | 0 | 0 | 1,3 | 1,3 |
| 0749 | gate | 7,1 | 0 | 0,1 | 0 | 1,9 | 9,1 |
| 1145 (3.2.1) | gate | 0 | 0 | 0 | 0 | 0,6 | 0,6 |
| 1208 | gate | 7,3 | 9,7 | 0 | 0 | 0,4 | 17,4 |
| 1210 | gate | 0 | 0 | 0 | 0 | 0,4 | 0,4 |
| 1219 | gate | 0 | 0 | 0 | 0 | 0 | 0 |
| 1224 | gate | 0 | 0 | 0 | 0 | 0 | 0 |
| 1225 (3.2.1) | gate | 0 | 0 | 0 | 0 | 0,7 | 0,7 |
| 1226 | gate | 7,5 | 8 | 0 | 0 | 1,3 | 16,8 |
| 1229 | gate | 2,2 | 3,9 | 0,3 | 0 | 27 | 33,5 |
| 1230 (3.2.1) | gate | 1,6 | 0 | 0,1 | 0 | 3,5 | 5,1 |
| 1251 (3.2.1) | gate | 0 | 0 | 0 | 0 | 0,5 | 0,6 |
| 1254 (3.2.1) | gate | 0 | 0 | 0 | 0 | 0,9 | 1 |
| 1266 (3.2.1) | gate | 0 | 0 | 0 | 0 | 0,6 | 0,6 |
| 1267 (3.2.1) | gate | 28,1 | 1,8 | 0 | 0 | 4,3 | 34,2 |
| 1268 (3.2.1) | gate | 0 | 0 | 0 | 0 | 0 | 0 |
| 1279 (3.2.1) | gate | 0 | 0 | 0 | 0 | 1,2 | 1,2 |
| 1284 (3.2.1) | gate | 0 | 0 | 0 | 0 | 0,3 | 0,3 |
| 1286 (3.2.1) | gate | 0 | 0 | 0 | 0 | 0,4 | 0,4 |
| 1290 (3.2.1) | gate | 40,8 | 0 | 0 | 0 | 17,3 | 58,1 |
| 1293 (3.2.1) | gate | 0 | 0 | 0 | 0 | 1,5 | 1,5 |
| 1301 (3.2.1) | gate | 0,1 | 7,4 | 2 | 29,6 | 12 | 50,9 |
| 1302 (3.2.1) | gate | 0,1 | 0 | 0 | 0 | 0,7 | 0,9 |
| 1317 (3.2.1) | gate | 9,7 | 4,2 | 0 | 0 | 6,2 | 20 |
| 1322 (3.2.1) | gate | 0 | 0 | 0 | 0 | 0 | 0,1 |

## Integración de la base

Último merge de `dev` en la rama antes de fusionarla. «Proyectos» = carpetas de aplicación, la de contenedores o `raíz` (lo que no es `.docs/` ni `.md`), cifradas como `a1`, `a2`… Re-verificación = gate de cierre + suites y tests del paso documentos.

| Feature | Sync | Proyectos de la base | De la rama | En los dos | Re-verificación (min) |
| --- | --- | --- | --- | --- | --- |
| 0749 | b1a6fdcac | a1, a2 | raíz | — | 6,7 |
| 1137 | 5771fe1a5 | a3, raíz, a1, a2 | a1, raíz | raíz, a1 | 29,3 |
| 1145 | 8ce132106 | a3, raíz, a1, a2 | a1, a2, raíz | raíz, a1, a2 | 5,3 |
| 1208 | 25b3924a6 | a1, a2, raíz | raíz, a1, a2 | a1, a2, raíz | 8,1 |
| 1210 | 030ca29c0 | raíz, a1, a2 | a1, a2 | a1, a2 | 4,7 |
| 1219 | 5f79a0b20 | a3, raíz, a1, a2 | raíz, a1, a2 | raíz, a1, a2 | 5,4 |
| 1224 | 079aef5e4 | a1, a2 | a1, a2 | a1, a2 | 3,8 |
| 1225 | bf47df7e8 | a3, raíz, a1, a2 | raíz, a3, a1, a2 | a3, raíz, a1, a2 | 3,9 |
| 1226 | 9003d7f8e | raíz, a1, a2 | a1, a2 | a1, a2 | 10,9 |
| 1229 | abcd646cc | raíz, a1, a2 | a3, raíz, a1, a2 | raíz, a1, a2 | 3,4 |
| 1230 | 74d18c5ea | raíz, a1, a2 | raíz, a1 | raíz, a1 | 0 |
| 1251 | 168feb840 | raíz, a3, a1, a2 | a3, raíz, a1, a2 | raíz, a3, a1, a2 | 26,3 |
| 1254 | 31f9a56ec | a1, a2, raíz | a3, raíz, a1, a2 | a1, a2, raíz | 33 |
| 1266 | 12802f00b | a3, raíz, a1, a2 | raíz, a1, a2 | raíz, a1, a2 | 22,3 |
| 1267 | 76da8d77d | raíz, a3 | a1, a2 | — | 2 |
| 1268 | 2e5a7abe4 | raíz, a1, a2 | a3, raíz, a1, a2 | raíz, a1, a2 | 7,4 |
| 1279 | 01812210f | a1, a2 | a3, raíz, a1, a2 | a1, a2 | 0,2 |
| 1284 | cb94f4128 | a3, raíz, a1, a2 | raíz, a1, a2 | raíz, a1, a2 | 33,4 |
| 1286 | 299348ac8 | raíz, a3, a1, a2 | a1, a2, raíz | raíz, a1, a2 | 22 |
| 1290 | 6232da716 | raíz, a3, a1, a2 | a1, a2, raíz | raíz, a1, a2 | 34,4 |
| 1293 | 392d6d189 | raíz, a1, a2 | a1, a2 | a1, a2 | 41,8 |
| 1301 | cc54c6e26 | raíz, a1, a2 | a3, raíz, a1, a2 | raíz, a1, a2 | 0 |
| 1302 | 6870d5166 | raíz, a3, a1, a2 | raíz, a1, a2 | raíz, a1, a2 | 5,4 |
| 1311 | 25487bd31 | a3, raíz, a1, a2 | raíz, a3, a1, a2 | a3, raíz, a1, a2 | 36,4 |
| 1317 | b6caa5302 | raíz, a3, a1, a2 | a1, a2 | a1, a2 | 2 |
| 1322 | 22535d835 | a3, raíz, a1, a2 | a1, a2 | a1, a2 | 0 |

## Órdenes por paso

Minutos = los de herramientas del paso mientras la orden corre; si corren varias a la vez, se reparten a partes iguales. «Veces» cuenta las órdenes que arrancan en el paso. Lista hasta cubrir el 90 % del paso.

### guion — 3.2.x

| Orden | n | Veces (mediana) | Min/feature (mediana) | p90 | % del paso |
| --- | --- | --- | --- | --- | --- |
| `node hide-real.mjs` | 1 | 15 | 98,2 | 98,2 | 12,8 |
| `gate: moon run p1:gate` | 9 | 0 | 10,5 | 17,4 | 11,4 |
| `pnpm playwright` | 7 | 2 | 5,3 | 20,8 | 8,6 |
| `edición por shell` | 18 | 5,5 | 0,4 | 9,3 | 7,8 |
| `node session-changes-run.mjs` | 2 | 1 | 26,4 | 45,5 | 6,9 |
| `moon run p1:test` | 4 | 1,5 | 8,2 | 28,7 | 6,8 |
| `lectura por shell` | 20 | 15 | 1,1 | 5,9 | 5,7 |
| `espera: bucle de sondeo` | 5 | 1 | 5,9 | 11,9 | 4 |
| `moon run p3:check` | 4 | 1 | 4,4 | 11,2 | 3,4 |
| `pnpm vitest` | 8 | 5 | 0,8 | 7,3 | 3,3 |
| `moon run p1:lint-md` | 3 | 2 | 6,4 | 8 | 2,1 |
| `node walk2.mjs` | 1 | 4 | 14,6 | 14,6 | 1,9 |
| `node probe-walk.mjs` | 1 | 12 | 13,1 | 13,1 | 1,7 |
| `node walk.mjs` | 1 | 2 | 12,4 | 12,4 | 1,6 |
| `Agent final` | 9 | 0 | 1,2 | 2,5 | 1,6 |
| `moon run p2:build` | 4 | 1,5 | 2 | 6,3 | 1,5 |
| `procesos, puertos y contenedores` | 16 | 5,5 | 0,4 | 1,8 | 1,5 |
| `node -` | 1 | 16 | 9,9 | 9,9 | 1,3 |
| `dotnet test` | 5 | 3 | 1,8 | 3,3 | 1,3 |
| `HTTP` | 8 | 2 | 0,1 | 2,9 | 1,2 |
| `moon run p2:start` | 8 | 1 | 0 | 3,3 | 1 |
| `moon run p1:env-up` | 2 | 1 | 3,7 | 6,3 | 1 |
| `sdd watch subagent` | 7 | 0 | 1,2 | 1,8 | 0,9 |
| `moon run p3:e2e` | 1 | 1 | 6,1 | 6,1 | 0,8 |
| `moon run p3:start` | 8 | 1 | 0 | 1,9 | 0,8 |
| otras | — | — | — | — | 9,4 |

### guion — 3.2.1

| Orden | n | Veces (mediana) | Min/feature (mediana) | p90 | % del paso |
| --- | --- | --- | --- | --- | --- |
| `node hide-real.mjs` | 1 | 15 | 98,2 | 98,2 | 15,3 |
| `gate: moon run p1:gate` | 7 | 0 | 3,1 | 18,9 | 8,8 |
| `edición por shell` | 14 | 8 | 0,5 | 15,1 | 8,6 |
| `node session-changes-run.mjs` | 2 | 1 | 26,4 | 45,5 | 8,3 |
| `moon run p1:test` | 4 | 1,5 | 8,2 | 28,7 | 8,1 |
| `lectura por shell` | 15 | 14 | 1,2 | 7,5 | 5,7 |
| `moon run p3:check` | 4 | 1 | 4,4 | 11,2 | 4 |
| `pnpm vitest` | 8 | 5 | 0,8 | 7,3 | 3,9 |
| `espera: bucle de sondeo` | 4 | 1 | 5,4 | 12,2 | 3,8 |
| `moon run p1:lint-md` | 3 | 2 | 6,4 | 8 | 2,5 |
| `node walk2.mjs` | 1 | 4 | 14,6 | 14,6 | 2,3 |
| `node probe-walk.mjs` | 1 | 12 | 13,1 | 13,1 | 2 |
| `node walk.mjs` | 1 | 2 | 12,4 | 12,4 | 1,9 |
| `Agent final` | 9 | 0 | 1,2 | 2,5 | 1,9 |
| `moon run p2:build` | 4 | 1,5 | 2 | 6,3 | 1,8 |
| `node -` | 1 | 16 | 9,9 | 9,9 | 1,5 |
| `dotnet test` | 5 | 3 | 1,8 | 3,3 | 1,5 |
| `procesos, puertos y contenedores` | 12 | 5,5 | 0,4 | 2,3 | 1,5 |
| `HTTP` | 6 | 2 | 0,1 | 4,1 | 1,4 |
| `moon run p1:env-up` | 2 | 1 | 3,7 | 6,3 | 1,2 |
| `sdd watch subagent` | 5 | 0 | 1,4 | 1,9 | 1 |
| `moon run p3:e2e` | 1 | 1 | 6,1 | 6,1 | 0,9 |
| `pnpm playwright` | 2 | 1,5 | 3 | 4,9 | 0,9 |
| `dotnet build` | 3 | 2 | 1,7 | 2,6 | 0,7 |
| `git add` | 10 | 2 | 0,2 | 1,3 | 0,7 |
| otras | — | — | — | — | 9,5 |

### documentos — 3.2.x

| Orden | n | Veces (mediana) | Min/feature (mediana) | p90 | % del paso |
| --- | --- | --- | --- | --- | --- |
| `gate: moon run p1:gate` | 10 | 1 | 27,7 | 34,3 | 43,4 |
| `espera: bucle de sondeo` | 1 | 5 | 32,3 | 32,3 | 5,9 |
| `moon run p1:test` | 6 | 1 | 3,1 | 8,8 | 5 |
| `gate: moon run p1:test` | 1 | 1 | 22,2 | 22,2 | 4 |
| `moon run env-clean` | 22 | 1 | 0,8 | 1,6 | 4 |
| `moon run p1:lint-md` | 5 | 2 | 3,2 | 5,9 | 3,4 |
| `moon run p3:check` | 4 | 1 | 4,1 | 6,7 | 3,2 |
| `sdd merge` | 24 | 2,5 | 0,4 | 0,8 | 2,9 |
| `pnpm playwright` | 2 | 3,5 | 6,6 | 7,4 | 2,4 |
| `lectura por shell` | 26 | 9 | 0,3 | 1,2 | 2,1 |
| `moon run env-up` | 3 | 1 | 3,3 | 6 | 2 |
| `moon run p1:critical-path` | 16 | 1 | 0,2 | 0,8 | 1,8 |
| `pnpm run` | 2 | 1 | 4,8 | 5,1 | 1,7 |
| `Agent other` | 3 | 1 | 2,4 | 5,4 | 1,6 |
| `moon run p2:test-unit` | 2 | 1,5 | 4 | 4,4 | 1,4 |
| `git diff` | 24 | 3 | 0,2 | 0,6 | 1,4 |
| `dotnet test` | 2 | 1 | 3,2 | 4,7 | 1,2 |
| `edición por shell` | 19 | 2 | 0,1 | 0,7 | 1,1 |
| `pnpm install` | 1 | 1 | 4,6 | 4,6 | 0,8 |
| `git add` | 17 | 1 | 0,2 | 0,3 | 0,7 |
| otras | — | — | — | — | 10 |

### documentos — 3.2.1

| Orden | n | Veces (mediana) | Min/feature (mediana) | p90 | % del paso |
| --- | --- | --- | --- | --- | --- |
| `gate: moon run p1:gate` | 8 | 1 | 29,9 | 34,4 | 46,4 |
| `espera: bucle de sondeo` | 1 | 5 | 32,3 | 32,3 | 6,7 |
| `gate: moon run p1:test` | 1 | 1 | 22,2 | 22,2 | 4,6 |
| `moon run env-clean` | 17 | 1 | 0,9 | 2,1 | 3,9 |
| `moon run p1:lint-md` | 5 | 2 | 3,2 | 5,9 | 3,8 |
| `moon run p3:check` | 4 | 1 | 4,1 | 6,7 | 3,6 |
| `moon run p1:test` | 3 | 1 | 2,7 | 10,6 | 3,6 |
| `sdd merge` | 17 | 3 | 0,5 | 1,5 | 2,8 |
| `pnpm playwright` | 2 | 3,5 | 6,6 | 7,4 | 2,7 |
| `moon run env-up` | 3 | 1 | 3,3 | 6 | 2,3 |
| `lectura por shell` | 19 | 13 | 0,4 | 1,3 | 2,3 |
| `Agent other` | 3 | 1 | 2,4 | 5,4 | 1,8 |
| `dotnet test` | 2 | 1 | 3,2 | 4,7 | 1,3 |
| `git diff` | 17 | 3 | 0,2 | 0,6 | 1,1 |
| `pnpm install` | 1 | 1 | 4,6 | 4,6 | 1 |
| `pnpm run` | 1 | 1 | 4,5 | 4,5 | 0,9 |
| `moon run p3:release-shots` | 1 | 2 | 3,4 | 3,4 | 0,7 |
| `edición por shell` | 13 | 2 | 0,1 | 0,4 | 0,6 |
| otras | — | — | — | — | 9,9 |

### gate — 3.2.x

| Orden | n | Veces (mediana) | Min/feature (mediana) | p90 | % del paso |
| --- | --- | --- | --- | --- | --- |
| `gate: moon run p1:gate` | 24 | 1 | 0 | 9 | 41,3 |
| `espera: bucle de sondeo` | 1 | 3 | 29,6 | 29,6 | 11,7 |
| `pnpm playwright` | 4 | 1,5 | 6,7 | 9,2 | 9,3 |
| `sdd watch command` | 2 | 1 | 6,5 | 11,6 | 5,1 |
| `node $p` | 1 | 6 | 7,4 | 7,4 | 2,9 |
| `edición por shell` | 12 | 1 | 0 | 0,4 | 2,8 |
| `moon run env-up` | 2 | 1 | 3,1 | 5,3 | 2,4 |
| `node session-changes-run.mjs` | 1 | 2 | 5,6 | 5,6 | 2,2 |
| `lectura por shell` | 20 | 5 | 0,2 | 0,4 | 1,8 |
| `moon run p1:critical-path` | 3 | 1 | 1,7 | 1,8 | 1,5 |
| `moon run p2:start` | 6 | 1 | 0,1 | 1,6 | 1,3 |
| `dotnet test` | 1 | 10 | 3,1 | 3,1 | 1,2 |
| `SendMessage` | 1 | 2 | 2,7 | 2,7 | 1,1 |
| `Agent final` | 3 | 0 | 0,9 | 1,5 | 1 |
| `moon run p1:test` | 1 | 1 | 2,5 | 2,5 | 1 |
| `git rev-parse` | 7 | 1 | 0,3 | 0,4 | 0,8 |
| `moon run p1:lint-md` | 1 | 2 | 2 | 2 | 0,8 |
| `moon run p3:check` | 1 | 1 | 1,8 | 1,8 | 0,7 |
| `moon run p3:build` | 1 | 2 | 1,7 | 1,7 | 0,7 |
| `procesos, puertos y contenedores` | 8 | 1,5 | 0,1 | 0,4 | 0,6 |
| otras | — | — | — | — | 9,9 |
| `gate: moon run p1:gate (cae en documentos)` | 10 | 1 | 27,7 | 34,3 | fuera del paso |
| `gate: moon run p1:gate (cae en guion)` | 9 | 0 | 10,5 | 17,4 | fuera del paso |
| `gate: moon run p1:gate (cae en revisión final)` | 5 | 0 | 3,7 | 37,8 | fuera del paso |
| `gate: moon run p1:gate (cae en re-revisión)` | 6 | 0 | 16,1 | 21,3 | fuera del paso |
| `gate: moon run p1:test (cae en documentos)` | 1 | 1 | 22,2 | 22,2 | fuera del paso |
| `gate: moon run p1:gate (cae en task)` | 5 | 1 | 0 | 9,3 | fuera del paso |
| `gate: moon run  (cae en documentos)` | 1 | 1 | 0 | 0 | fuera del paso |

### gate — 3.2.1

| Orden | n | Veces (mediana) | Min/feature (mediana) | p90 | % del paso |
| --- | --- | --- | --- | --- | --- |
| `gate: moon run p1:gate` | 17 | 1 | 0 | 17 | 45,6 |
| `espera: bucle de sondeo` | 1 | 3 | 29,6 | 29,6 | 16,8 |
| `sdd watch command` | 1 | 1 | 12,9 | 12,9 | 7,3 |
| `node session-changes-run.mjs` | 1 | 2 | 5,6 | 5,6 | 3,2 |
| `pnpm playwright` | 1 | 2 | 5,5 | 5,5 | 3,1 |
| `moon run p1:critical-path` | 2 | 1 | 1,8 | 1,9 | 2 |
| `lectura por shell` | 15 | 5 | 0,2 | 0,4 | 2 |
| `moon run p2:start` | 4 | 1 | 0,1 | 2,1 | 1,8 |
| `moon run p1:test` | 1 | 1 | 2,5 | 2,5 | 1,4 |
| `moon run p1:lint-md` | 1 | 2 | 2 | 2 | 1,1 |
| `git rev-parse` | 6 | 1 | 0,3 | 0,4 | 1 |
| `moon run p3:check` | 1 | 1 | 1,8 | 1,8 | 1 |
| `moon run p3:build` | 1 | 2 | 1,7 | 1,7 | 1 |
| `Agent final` | 1 | 0 | 1,6 | 1,6 | 0,9 |
| `HTTP` | 1 | 1 | 1,6 | 1,6 | 0,9 |
| `moon run env-clean` | 1 | 1 | 1,5 | 1,5 | 0,8 |
| otras | — | — | — | — | 10 |
| `gate: moon run p1:gate (cae en documentos)` | 8 | 1 | 29,9 | 34,4 | fuera del paso |
| `gate: moon run p1:gate (cae en re-revisión)` | 6 | 0 | 16,1 | 21,3 | fuera del paso |
| `gate: moon run p1:gate (cae en revisión final)` | 4 | 0 | 18,8 | 38,5 | fuera del paso |
| `gate: moon run p1:gate (cae en guion)` | 7 | 0 | 3,1 | 18,9 | fuera del paso |
| `gate: moon run p1:test (cae en documentos)` | 1 | 1 | 22,2 | 22,2 | fuera del paso |
| `gate: moon run p1:gate (cae en task)` | 3 | 1 | 7,4 | 10 | fuera del paso |

## Repetidas

Misma orden exacta dos o más veces en el mismo paso de la misma feature; cuentan los minutos de la segunda vez en adelante.

### guion — 3.2.x

| Orden | n | Repeticiones (mediana) | Min repetidos/feature (mediana) | Min repetidos en total |
| --- | --- | --- | --- | --- |
| `pnpm playwright` | 2 | 1 | 0,7 | 1,4 |
| `node probe-walk.mjs` | 1 | 1 | 1,3 | 1,3 |
| `WebSearch` | 1 | 4 | 0,2 | 0,2 |
| `procesos, puertos y contenedores` | 1 | 1 | 0,2 | 0,2 |
| `Read otro` | 2 | 4 | 0,1 | 0,1 |
| `TaskStop` | 5 | 1 | 0 | 0,1 |
| `Edit código .mjs` | 1 | 4 | 0,1 | 0,1 |
| `Read código .mjs` | 1 | 2 | 0 | 0 |
| `Read spec.md` | 1 | 3 | 0 | 0 |
| `Edit código .ts` | 1 | 2 | 0 | 0 |
| `Skill validation-script` | 1 | 1 | 0 | 0 |
| `ScheduleWakeup` | 1 | 1 | 0 | 0 |

### guion — 3.2.1

| Orden | n | Repeticiones (mediana) | Min repetidos/feature (mediana) | Min repetidos en total |
| --- | --- | --- | --- | --- |
| `node probe-walk.mjs` | 1 | 1 | 1,3 | 1,3 |
| `WebSearch` | 1 | 4 | 0,2 | 0,2 |
| `procesos, puertos y contenedores` | 1 | 1 | 0,2 | 0,2 |
| `Read otro` | 2 | 4 | 0,1 | 0,1 |
| `TaskStop` | 5 | 1 | 0 | 0,1 |
| `Edit código .mjs` | 1 | 4 | 0,1 | 0,1 |
| `Read código .mjs` | 1 | 2 | 0 | 0 |
| `Read spec.md` | 1 | 3 | 0 | 0 |
| `ScheduleWakeup` | 1 | 1 | 0 | 0 |

### documentos — 3.2.x

| Orden | n | Repeticiones (mediana) | Min repetidos/feature (mediana) | Min repetidos en total |
| --- | --- | --- | --- | --- |
| `Edit walkthrough.md` | 2 | 1 | 0 | 0,1 |
| `SendMessage` | 3 | 1 | 0 | 0,1 |

### documentos — 3.2.1

| Orden | n | Repeticiones (mediana) | Min repetidos/feature (mediana) | Min repetidos en total |
| --- | --- | --- | --- | --- |
| `Edit walkthrough.md` | 2 | 1 | 0 | 0,1 |

### gate — 3.2.x

| Orden | n | Repeticiones (mediana) | Min repetidos/feature (mediana) | Min repetidos en total |
| --- | --- | --- | --- | --- |
| `gate: moon run p1:gate` | 2 | 1,5 | 4,8 | 9,7 |
| `SendMessage` | 1 | 1 | 1,4 | 1,4 |
| `TaskStop` | 2 | 1,5 | 0 | 0,1 |
| `Edit spec.md` | 1 | 1 | 0 | 0 |
| `moon run p3:start` | 1 | 1 | 0 | 0 |
| `moon run p2:start` | 1 | 1 | 0 | 0 |

### gate — 3.2.1

| Orden | n | Repeticiones (mediana) | Min repetidos/feature (mediana) | Min repetidos en total |
| --- | --- | --- | --- | --- |
| `gate: moon run p1:gate` | 2 | 1,5 | 4,8 | 9,7 |
| `TaskStop` | 2 | 1,5 | 0 | 0,1 |
| `Edit spec.md` | 1 | 1 | 0 | 0 |
| `moon run p3:start` | 1 | 1 | 0 | 0 |
| `moon run p2:start` | 1 | 1 | 0 | 0 |

## Pasadas de la gate

| Feature | Pasada | Lanzada | Plano | Duración (min) | Espera del hilo (min) | Hilo parado (min) | Paso donde arranca |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1137 | 1 | 2026-12-22T18:14Z | segundo | 30,5 | 29,3 | 29,3 | documentos (espera en documentos) |
| 1145 | 1 | 2026-12-17T08:32Z | segundo | 15,3 | 3,7 | 9,7 | gate 1 (espera en gate 1, revisión final) |
| 1225 | 1 | 2026-12-17T16:41Z | segundo | 9,1 | 0 | 0 | task 1 (espera en task 1) |
| 1225 | 2 | 2026-12-17T18:56Z | segundo | 31 | 16 | 16,6 | gate 1 (espera en gate 1, guion) |
| 1230 | 1 | 2026-12-16T14:56Z | primero | 5 | 5 | 5 | task 1 (espera en task 1) |
| 1230 | 2 | 2026-12-16T15:42Z | primero | 5,6 | 5,6 | 5,6 | task 1 (espera en task 1) |
| 1230 | 3 | 2026-12-17T14:11Z | segundo (sin aviso) | 47,6 | 0 | 0 | gate 1 (espera en gate 1) |
| 1230 | 4 | 2026-12-17T14:13Z | segundo | 33,4 | 24,3 | 27,5 | gate 2 (espera en gate 2, re-revisión) |
| 1251 | 1 | 2026-12-17T09:43Z | segundo | 11,1 | 2 | 6,9 | gate 1 (espera en gate 1, guion) |
| 1251 | 2 | 2026-12-17T13:27Z | segundo | 13,8 | 13,7 | 13,7 | documentos (espera en documentos) |
| 1254 | 1 | 2026-12-16T16:56Z | primero | 7,4 | 7,4 | 7,4 | task 1 (espera en task 1) |
| 1254 | 2 | 2026-12-17T09:18Z | segundo | 10,9 | 0 | 0 | gate 1 (espera en gate 1) |
| 1254 | 3 | 2026-12-17T10:07Z | segundo | 6,9 | 3 | 4,6 | gate 2 (espera en gate 2, re-revisión) |
| 1254 | 4 | 2026-12-17T10:19Z | segundo | 17,3 | 17,3 | 17,3 | documentos (espera en documentos) |
| 1254 | 5 | 2026-12-17T11:09Z | segundo | 8,9 | 8,9 | 8,9 | documentos (espera en documentos) |
| 1266 | 1 | 2026-12-17T18:15Z | segundo | 35 | 3,5 | 8,2 | gate 1 (espera en gate 1, guion, re-revisión) |
| 1266 | 2 | 2026-12-18T09:04Z | segundo | 43,4 | 22,2 | 22,2 | documentos (espera en documentos) |
| 1267 | 1 | 2026-12-23T08:59Z | segundo | 28,2 | 28,1 | 28,1 | gate 1 (espera en gate 1) |
| 1268 | 1 | 2026-12-22T10:51Z | segundo | 34,2 | 20,5 | 28,9 | gate 1 (espera en gate 1, guion, re-revisión) |
| 1279 | 1 | 2026-12-17T17:17Z | segundo | 49,1 | 40,5 | 44,4 | gate 1 (espera en gate 1, revisión final) |
| 1284 | 1 | 2026-12-21T14:27Z | segundo | 28,5 | 20,5 | 25,5 | gate 1 (espera en gate 1, revisión final, re-revisión) |
| 1284 | 2 | 2026-12-21T16:12Z | segundo | 33,4 | 33,4 | 33,4 | documentos (espera en documentos) |
| 1286 | 1 | 2026-12-18T10:42Z | segundo | 28,6 | 10,5 | 10,5 | gate 1 (espera en gate 1, guion) |
| 1286 | 2 | 2026-12-21T11:22Z | segundo | 85,4 | 22 | 22 | documentos (espera en documentos) |
| 1290 | 1 | 2026-12-18T12:09Z | segundo (sin aviso) | 4193,6 | 0 | 0 | gate 1 (espera en gate 1) |
| 1290 | 2 | 2026-12-18T12:50Z | segundo (sin aviso) | 4152,7 | 0 | 0 | gate 2 (espera en gate 2) |
| 1290 | 3 | 2026-12-18T13:48Z | segundo | 26,5 | 26,5 | 26,5 | gate 3 (espera en gate 3) |
| 1290 | 4 | 2026-12-18T14:16Z | segundo | 27,5 | 14,3 | 27,2 | gate 4 (espera en gate 4) |
| 1290 | 5 | 2026-12-21T09:27Z | segundo | 34,5 | 34,3 | 34,3 | documentos (espera en documentos) |
| 1293 | 1 | 2026-12-17T14:51Z | segundo | 8,3 | 3,1 | 4,8 | gate 1 (espera en gate 1, guion) |
| 1293 | 2 | 2026-12-17T15:05Z | segundo | 15,2 | 13,8 | 14,4 | gate 2 (espera en gate 2, re-revisión) |
| 1293 | 3 | 2026-12-17T16:05Z | segundo | 30,6 | 30,6 | 30,6 | documentos (espera en documentos) |
| 1301 | 1 | 2026-12-21T12:20Z | segundo (sin aviso) | 214,1 | 0 | 0 | gate 1 (espera en gate 1) |
| 1301 | 2 | 2026-12-21T13:24Z | segundo | 6,1 | 0 | 0 | gate 2 (espera en gate 2) |
| 1301 | 3 | 2026-12-21T13:49Z | segundo | 30,7 | 0 | 0 | gate 3 (espera en gate 3) |
| 1302 | 1 | 2026-12-18T12:02Z | segundo | 28,5 | 23,1 | 23,7 | gate 1 (espera en gate 1, guion) |
| 1302 | 2 | 2026-12-18T13:05Z | primero | 0,1 | 0,1 | 0,1 | gate 2 (espera en gate 2) |
| 1311 | 1 | 2026-12-22T14:46Z | segundo | 35,3 | 34,6 | 34,6 | documentos (espera en documentos) |
| 1317 | 1 | 2026-12-23T10:20Z | segundo (sin aviso) | 64,3 | 0 | 0 | gate 1 (espera en gate 1) |
| 1317 | 2 | 2026-12-23T10:23Z | segundo | 26,6 | 9,6 | 9,9 | gate 2 (espera en gate 2) |
| 1322 | 1 | 2026-12-22T15:54Z | segundo | 37,1 | 33,9 | 36,3 | gate 1 (espera en gate 1, revisión final) |

## Cuadre

- Órdenes + tiempo sin orden = minutos de herramientas del paso en todas las features, a ±1 min.
- Órdenes sin `tool_result` (sin cierre, no suman minutos): 27.
