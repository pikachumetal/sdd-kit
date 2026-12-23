# Órdenes del guion, los documentos y la gate — document-manager 3.2.x

`node .docs/sdd/changes/20261217-102259-feature-0441-closing-tools-split/orders.mjs`

## Muestra

- 3.2.x (n = 29): 0749, 1133†, 1137, 1139, 1145, 1208, 1210, 1219, 1224, 1225, 1226, 1229, 1230, 1248, 1251, 1254, 1266, 1267, 1268, 1279, 1284, 1286, 1290, 1293, 1301, 1302, 1311, 1317, 1322
- 3.2.1 (n = 22): 1133†, 1137, 1139, 1145, 1225, 1230, 1248, 1251, 1254, 1266, 1267, 1268, 1279, 1284, 1286, 1290, 1293, 1301, 1302, 1311, 1317, 1322

## Totales por paso (minutos de herramientas)

| Paso | Porción | n | Mediana | p90 | Features |
| --- | --- | --- | --- | --- | --- |
| guion | 3.2.x | 23 | 13,3 | 79,9 | 1133† 52,5, 1137 71,2, 1139 5,8, 1145 1,3, 1208 34,7, 1210 11,5, 1219 26,1, 1224 51,7, 1225 31,7, 1226 1,8, 1229 0,3, 1251 82,1, 1266 13,3, 1267 0,7, 1268 13,3, 1284 1,3, 1286 131,7, 1290 54,9, 1293 8,7, 1301 51,8, 1302 112,8, 1311 59,1, 1317 3,1, 1322 3,1 |
| guion | 3.2.1 | 17 | 13,3 | 94,4 | 1133† 52,5, 1137 71,2, 1139 5,8, 1145 1,3, 1225 31,7, 1251 82,1, 1266 13,3, 1267 0,7, 1268 13,3, 1284 1,3, 1286 131,7, 1290 54,9, 1293 8,7, 1301 51,8, 1302 112,8, 1311 59,1, 1317 3,1, 1322 3,1 |
| documentos | 3.2.x | 28 | 13 | 45,3 | 0749 9,7, 1133† 20,1, 1137 36,3, 1139 41,3, 1145 9,6, 1208 10, 1210 9,1, 1219 12,6, 1224 7,6, 1225 13, 1226 12,9, 1229 5,9, 1230 2,2, 1248 36,2, 1251 36, 1254 60,1, 1266 25,4, 1267 6,5, 1268 13,4, 1279 8,8, 1284 34,4, 1286 28, 1290 37,1, 1293 93,6, 1301 5,1, 1302 13,5, 1311 54,5, 1317 4,1, 1322 1,3 |
| documentos | 3.2.1 | 21 | 25,4 | 54,5 | 1133† 20,1, 1137 36,3, 1139 41,3, 1145 9,6, 1225 13, 1230 2,2, 1248 36,2, 1251 36, 1254 60,1, 1266 25,4, 1267 6,5, 1268 13,4, 1279 8,8, 1284 34,4, 1286 28, 1290 37,1, 1293 93,6, 1301 5,1, 1302 13,5, 1311 54,5, 1317 4,1, 1322 1,3 |
| gate | 3.2.x | 28 | 0,8 | 33,7 | 0749 9,1, 1133† 105,3, 1137 0, 1139 0,5, 1145 0,6, 1208 17,4, 1210 0,4, 1219 0, 1224 0, 1225 0,7, 1226 16,8, 1229 33,5, 1230 5,1, 1248 1, 1251 0,6, 1254 1, 1266 0,6, 1267 34,2, 1268 0, 1279 1,2, 1284 0,3, 1286 0,4, 1290 58,1, 1293 1,5, 1301 50,9, 1302 0,9, 1311 0, 1317 20, 1322 0,1 |
| gate | 3.2.1 | 21 | 0,7 | 34,2 | 1133† 105,3, 1137 0, 1139 0,5, 1145 0,6, 1225 0,7, 1230 5,1, 1248 1, 1251 0,6, 1254 1, 1266 0,6, 1267 34,2, 1268 0, 1279 1,2, 1284 0,3, 1286 0,4, 1290 58,1, 1293 1,5, 1301 50,9, 1302 0,9, 1311 0, 1317 20, 1322 0,1 |

† La 1133 tiene una entrada `<synthetic>` tras 551 min de hueco (0442): va en «Features» con su cifra, fuera de n, mediana y p90; sus órdenes sí cuentan en las tablas por orden.

## Por grupo de órdenes

Las órdenes de cada paso, juntas por grupo. «Gate de cierre» cuenta solo los minutos que caen en el paso; los de fuera, en la tabla de la gate.

### guion — 3.2.x

| Grupo | n | Min/feature (mediana) | p90 | % del paso |
| --- | --- | --- | --- | --- |
| gate de cierre | 10 | 6,8 | 16,9 | 11,1 |
| espera: bucle de sondeo | 6 | 7,7 | 27,4 | 8,7 |
| lint | 9 | 0,3 | 7 | 2,5 |
| suites y tests | 18 | 4,8 | 32,2 | 24,2 |
| entorno | 21 | 0,5 | 8,7 | 5,4 |
| lectura y edición | 23 | 2,1 | 7,3 | 13 |
| git y sdd | 24 | 0,5 | 3,8 | 3,6 |
| agentes, skills y mensajes | 22 | 0,1 | 4,1 | 3,4 |
| otras | 18 | 1,9 | 35 | 28,2 |

### guion — 3.2.1

| Grupo | n | Min/feature (mediana) | p90 | % del paso |
| --- | --- | --- | --- | --- |
| gate de cierre | 8 | 3 | 18,3 | 8,8 |
| espera: bucle de sondeo | 5 | 9,6 | 30,2 | 9,4 |
| lint | 7 | 1,5 | 7,3 | 2,9 |
| suites y tests | 13 | 2,1 | 27,6 | 18,5 |
| entorno | 16 | 0,5 | 9 | 5,9 |
| lectura y edición | 18 | 2,2 | 14,3 | 13,5 |
| git y sdd | 18 | 0,7 | 4,2 | 3,9 |
| agentes, skills y mensajes | 17 | 0,4 | 4,9 | 3,9 |
| otras | 14 | 5,1 | 43,8 | 33,2 |

### documentos — 3.2.x

| Grupo | n | Min/feature (mediana) | p90 | % del paso |
| --- | --- | --- | --- | --- |
| gate de cierre | 12 | 24,2 | 34,2 | 43,5 |
| espera: bucle de sondeo | 3 | 15,2 | 28,9 | 8,2 |
| lint | 17 | 0,4 | 5,6 | 5,2 |
| suites y tests | 24 | 3,7 | 10,1 | 17,3 |
| entorno | 28 | 0,9 | 4,9 | 8,5 |
| lectura y edición | 29 | 0,4 | 2,2 | 3,7 |
| git y sdd | 29 | 1,6 | 3,4 | 8,4 |
| agentes, skills y mensajes | 29 | 0,1 | 0,3 | 1,7 |
| otras | 25 | 0,2 | 3,1 | 3,6 |

### documentos — 3.2.1

| Grupo | n | Min/feature (mediana) | p90 | % del paso |
| --- | --- | --- | --- | --- |
| gate de cierre | 10 | 27,7 | 34,3 | 45,9 |
| espera: bucle de sondeo | 3 | 15,2 | 28,9 | 9,1 |
| lint | 13 | 1,4 | 6,2 | 5,6 |
| suites y tests | 17 | 2 | 11,7 | 14,5 |
| entorno | 21 | 1,5 | 6,5 | 8,7 |
| lectura y edición | 22 | 0,5 | 2 | 3,5 |
| git y sdd | 22 | 1,7 | 3,7 | 8,1 |
| agentes, skills y mensajes | 22 | 0,1 | 0,3 | 1,8 |
| otras | 18 | 0,2 | 2,8 | 2,9 |

### gate — 3.2.x

| Grupo | n | Min/feature (mediana) | p90 | % del paso |
| --- | --- | --- | --- | --- |
| gate de cierre | 27 | 0 | 8,4 | 29,8 |
| espera: bucle de sondeo | 2 | 52,6 | 71,1 | 29,2 |
| lint | 5 | 0,3 | 1,7 | 1,1 |
| suites y tests | 7 | 7,4 | 10,7 | 13,1 |
| entorno | 10 | 1,3 | 5 | 5,8 |
| lectura y edición | 24 | 0,3 | 1,1 | 4,3 |
| git y sdd | 23 | 0,4 | 1 | 8,7 |
| agentes, skills y mensajes | 21 | 0 | 0,2 | 1,2 |
| otras | 14 | 0,2 | 6 | 6,8 |

### gate — 3.2.1

| Grupo | n | Min/feature (mediana) | p90 | % del paso |
| --- | --- | --- | --- | --- |
| gate de cierre | 20 | 0 | 11,5 | 28,5 |
| espera: bucle de sondeo | 2 | 52,6 | 71,1 | 37,2 |
| lint | 3 | 1,4 | 1,8 | 1,2 |
| suites y tests | 4 | 5,8 | 10,8 | 9 |
| entorno | 6 | 2,4 | 4,2 | 4,7 |
| lectura y edición | 19 | 0,2 | 1 | 2,7 |
| git y sdd | 18 | 0,4 | 2,4 | 10,3 |
| agentes, skills y mensajes | 18 | 0 | 0,1 | 0,7 |
| otras | 12 | 0,1 | 4,7 | 5,7 |

## Por feature y grupo (minutos de herramientas en el paso)

| Feature | Paso | gate de cierre | suites y tests | lint | espera: bucle de sondeo | resto | total |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1133 (3.2.1) | guion | 0 | 0,5 | 0 | 41,5 | 10,5 | 52,5 |
| 1137 (3.2.1) | guion | 0 | 0,4 | 0 | 13,4 | 57,5 | 71,2 |
| 1139 (3.2.1) | guion | 3 | 2,1 | 0 | 0 | 0,7 | 5,8 |
| 1145 (3.2.1) | guion | 0 | 0 | 0,2 | 0 | 1,1 | 1,3 |
| 1208 | guion | 16 | 12,8 | 0 | 0 | 5,8 | 34,7 |
| 1210 | guion | 0 | 2,7 | 0 | 5,9 | 3 | 11,5 |
| 1219 | guion | 0 | 18,3 | 0 | 0 | 7,8 | 26,1 |
| 1224 | guion | 14,5 | 34,9 | 0 | 0 | 2,3 | 51,7 |
| 1225 (3.2.1) | guion | 16,2 | 7,5 | 1,5 | 0 | 6,5 | 31,7 |
| 1226 | guion | 0 | 1,2 | 0,1 | 0 | 0,5 | 1,8 |
| 1229 | guion | 0 | 0 | 0,2 | 0 | 0,2 | 0,3 |
| 1251 (3.2.1) | guion | 2,7 | 49,4 | 6,7 | 0 | 23,3 | 82,1 |
| 1266 (3.2.1) | guion | 1,7 | 0,9 | 0,1 | 0 | 10,6 | 13,3 |
| 1267 (3.2.1) | guion | 0 | 0 | 0 | 0 | 0,7 | 0,7 |
| 1268 (3.2.1) | guion | 1 | 0 | 0 | 0 | 12,3 | 13,3 |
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
| 1133 (3.2.1) | documentos | 0 | 0 | 0,3 | 15,2 | 4,5 | 20,1 |
| 1137 (3.2.1) | documentos | 29,3 | 0 | 2,5 | 0 | 4,6 | 36,3 |
| 1139 (3.2.1) | documentos | 0 | 25,1 | 7,7 | 0 | 8,5 | 41,3 |
| 1145 (3.2.1) | documentos | 0 | 5,3 | 0,2 | 0 | 4,1 | 9,6 |
| 1208 | documentos | 8 | 0,1 | 0 | 0 | 1,9 | 10 |
| 1210 | documentos | 0 | 4,7 | 0 | 0 | 4,3 | 9,1 |
| 1219 | documentos | 0 | 5,4 | 0,3 | 0 | 6,9 | 12,6 |
| 1224 | documentos | 0 | 3,8 | 0 | 0 | 3,8 | 7,6 |
| 1225 (3.2.1) | documentos | 0 | 3,9 | 0 | 0 | 9,1 | 13 |
| 1226 | documentos | 7,3 | 3,7 | 0,1 | 0 | 1,9 | 12,9 |
| 1229 | documentos | 0 | 3,4 | 0,1 | 0 | 2,4 | 5,9 |
| 1230 (3.2.1) | documentos | 0 | 0 | 0,2 | 0 | 2 | 2,2 |
| 1248 (3.2.1) | documentos | 20,4 | 0,1 | 5 | 5,5 | 5,1 | 36,2 |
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
| 1133 (3.2.1) | gate | 0,1 | 12,2 | 1,4 | 75,7 | 15,9 | 105,3 |
| 1139 (3.2.1) | gate | 0 | 0 | 0 | 0 | 0,5 | 0,5 |
| 1145 (3.2.1) | gate | 0 | 0 | 0 | 0 | 0,6 | 0,6 |
| 1208 | gate | 7,3 | 9,7 | 0 | 0 | 0,4 | 17,4 |
| 1210 | gate | 0 | 0 | 0 | 0 | 0,4 | 0,4 |
| 1219 | gate | 0 | 0 | 0 | 0 | 0 | 0 |
| 1224 | gate | 0 | 0 | 0 | 0 | 0 | 0 |
| 1225 (3.2.1) | gate | 0 | 0 | 0 | 0 | 0,7 | 0,7 |
| 1226 | gate | 7,5 | 8 | 0 | 0 | 1,3 | 16,8 |
| 1229 | gate | 4,6 | 3,9 | 0,3 | 0 | 24,6 | 33,5 |
| 1230 (3.2.1) | gate | 1,6 | 0 | 0,1 | 0 | 3,5 | 5,1 |
| 1248 (3.2.1) | gate | 0 | 0 | 0 | 0 | 1 | 1 |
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
| 1133 | 26bbc5df7 | a3, raíz, a1, a2 | a1, a2, raíz | raíz, a1, a2 | 0 |
| 1137 | 5771fe1a5 | a3, raíz, a1, a2 | a1, raíz | raíz, a1 | 29,3 |
| 1139 | 8f1734b58 | a3, raíz, a2 | a1, a2, raíz | raíz, a2 | 25,1 |
| 1145 | 8ce132106 | a3, raíz, a1, a2 | a1, a2, raíz | raíz, a1, a2 | 5,3 |
| 1208 | 25b3924a6 | a1, a2, raíz | raíz, a1, a2 | a1, a2, raíz | 8,1 |
| 1210 | 030ca29c0 | raíz, a1, a2 | a1, a2 | a1, a2 | 4,7 |
| 1219 | 5f79a0b20 | a3, raíz, a1, a2 | raíz, a1, a2 | raíz, a1, a2 | 5,4 |
| 1224 | 079aef5e4 | a1, a2 | a1, a2 | a1, a2 | 3,8 |
| 1225 | bf47df7e8 | a3, raíz, a1, a2 | raíz, a3, a1, a2 | a3, raíz, a1, a2 | 3,9 |
| 1226 | 9003d7f8e | raíz, a1, a2 | a1, a2 | a1, a2 | 10,9 |
| 1229 | abcd646cc | raíz, a1, a2 | a3, raíz, a1, a2 | raíz, a1, a2 | 3,4 |
| 1230 | 74d18c5ea | raíz, a1, a2 | raíz, a1 | raíz, a1 | 0 |
| 1248 | 2a3fe1fae | a3, raíz, a1, a2 | a3, raíz, a2 | a3, raíz, a2 | 20,5 |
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
| `node hide-real.mjs` | 1 | 15 | 98,2 | 98,2 | 11,9 |
| `gate: moon run p1:gate` | 10 | 0 | 6,8 | 16,9 | 11,1 |
| `pnpm playwright` | 8 | 2 | 4 | 23,3 | 9,5 |
| `espera: bucle de sondeo` | 6 | 1 | 7,7 | 27,4 | 8,7 |
| `edición por shell` | 20 | 4 | 0,4 | 6,4 | 6,8 |
| `node session-changes-run.mjs` | 2 | 1 | 26,4 | 45,5 | 6,4 |
| `moon run p1:test` | 4 | 1,5 | 8,2 | 28,7 | 6,3 |
| `lectura por shell` | 22 | 14,5 | 0,8 | 5,1 | 5,4 |
| `moon run p3:check` | 4 | 1 | 4,4 | 11,2 | 3,1 |
| `pnpm vitest` | 9 | 4 | 0,7 | 5,9 | 3,1 |
| `moon run p1:lint-md` | 3 | 2 | 6,4 | 8 | 1,9 |
| `node walk2.mjs` | 1 | 4 | 15 | 15 | 1,8 |
| `node probe-walk.mjs` | 1 | 12 | 13,1 | 13,1 | 1,6 |
| `Agent final` | 9 | 0 | 1,7 | 2,6 | 1,6 |
| `procesos, puertos y contenedores` | 17 | 5 | 0,4 | 1,7 | 1,5 |
| `node walk.mjs` | 1 | 2 | 11,9 | 11,9 | 1,4 |
| `moon run p2:build` | 4 | 1,5 | 2 | 6,3 | 1,4 |
| `node -` | 1 | 16 | 9,9 | 9,9 | 1,2 |
| `dotnet test` | 5 | 3 | 1,8 | 3,3 | 1,2 |
| `HTTP` | 8 | 2 | 0,1 | 2,9 | 1,1 |
| `pnpm run` | 2 | 1,5 | 3,8 | 6,7 | 0,9 |
| `moon run p1:env-up` | 3 | 1 | 0,6 | 5,6 | 0,9 |
| `SendMessage` | 1 | 1 | 6,4 | 6,4 | 0,8 |
| `moon run p3:e2e` | 1 | 1 | 6,1 | 6,1 | 0,7 |
| otras | — | — | — | — | 9,6 |

### guion — 3.2.1

| Orden | n | Veces (mediana) | Min/feature (mediana) | p90 | % del paso |
| --- | --- | --- | --- | --- | --- |
| `node hide-real.mjs` | 1 | 15 | 98,2 | 98,2 | 14,1 |
| `espera: bucle de sondeo` | 5 | 1 | 9,6 | 30,2 | 9,4 |
| `gate: moon run p1:gate` | 8 | 0 | 3 | 18,3 | 8,8 |
| `node session-changes-run.mjs` | 2 | 1 | 26,4 | 45,5 | 7,6 |
| `edición por shell` | 16 | 7 | 0,4 | 11,9 | 7,4 |
| `moon run p1:test` | 4 | 1,5 | 8,2 | 28,7 | 7,4 |
| `lectura por shell` | 17 | 14 | 1,1 | 6 | 5,3 |
| `moon run p3:check` | 4 | 1 | 4,4 | 11,2 | 3,7 |
| `pnpm vitest` | 9 | 4 | 0,7 | 5,9 | 3,7 |
| `moon run p1:lint-md` | 3 | 2 | 6,4 | 8 | 2,3 |
| `node walk2.mjs` | 1 | 4 | 15 | 15 | 2,2 |
| `node probe-walk.mjs` | 1 | 12 | 13,1 | 13,1 | 1,9 |
| `Agent final` | 9 | 0 | 1,7 | 2,6 | 1,9 |
| `node walk.mjs` | 1 | 2 | 11,9 | 11,9 | 1,7 |
| `moon run p2:build` | 4 | 1,5 | 2 | 6,3 | 1,7 |
| `procesos, puertos y contenedores` | 13 | 5 | 0,4 | 2,2 | 1,4 |
| `node -` | 1 | 16 | 9,9 | 9,9 | 1,4 |
| `dotnet test` | 5 | 3 | 1,8 | 3,3 | 1,4 |
| `HTTP` | 6 | 2 | 0,1 | 4,1 | 1,2 |
| `pnpm playwright` | 3 | 2 | 2,1 | 4,7 | 1,2 |
| `pnpm run` | 2 | 1,5 | 3,8 | 6,7 | 1,1 |
| `moon run p1:env-up` | 3 | 1 | 0,6 | 5,6 | 1,1 |
| `SendMessage` | 1 | 1 | 6,4 | 6,4 | 0,9 |
| `moon run p3:e2e` | 1 | 1 | 6,1 | 6,1 | 0,9 |
| `git add` | 11 | 2 | 0,2 | 1,2 | 0,7 |
| otras | — | — | — | — | 9,8 |

### documentos — 3.2.x

| Orden | n | Veces (mediana) | Min/feature (mediana) | p90 | % del paso |
| --- | --- | --- | --- | --- | --- |
| `gate: moon run p1:gate` | 11 | 1 | 26,2 | 34,3 | 40,1 |
| `espera: bucle de sondeo` | 3 | 3 | 15,2 | 28,9 | 8,2 |
| `moon run p1:lint-md` | 7 | 3 | 5 | 7 | 4,8 |
| `moon run p1:test` | 7 | 1 | 2,7 | 8,1 | 4,3 |
| `moon run p3:check` | 5 | 1 | 5,3 | 8,8 | 4,2 |
| `moon run env-clean` | 23 | 1 | 0,8 | 1,5 | 3,6 |
| `gate: moon run p1:test` | 1 | 1 | 22,2 | 22,2 | 3,4 |
| `sdd merge` | 27 | 3 | 0,5 | 1 | 2,9 |
| `lectura por shell` | 29 | 11 | 0,3 | 1,3 | 2,2 |
| `pnpm playwright` | 3 | 3 | 5,5 | 7,2 | 2,2 |
| `pnpm vitest` | 3 | 2 | 1,8 | 7,1 | 1,8 |
| `moon run env-up` | 3 | 1 | 3,3 | 6 | 1,7 |
| `pnpm run` | 3 | 1 | 4,5 | 5 | 1,7 |
| `moon run p1:critical-path` | 17 | 1 | 0,2 | 0,9 | 1,7 |
| `Agent other` | 3 | 1 | 2,4 | 5,4 | 1,3 |
| `pnpm install` | 3 | 1 | 2,9 | 4,3 | 1,3 |
| `git diff` | 27 | 3 | 0,2 | 0,6 | 1,3 |
| `moon run p2:test-unit` | 2 | 1,5 | 4 | 4,4 | 1,2 |
| `dotnet test` | 2 | 1 | 3,2 | 4,7 | 1 |
| `edición por shell` | 20 | 2 | 0,1 | 0,6 | 0,9 |
| `moon run p3:e2e` | 1 | 1 | 5,2 | 5,2 | 0,8 |
| otras | — | — | — | — | 9,4 |

### documentos — 3.2.1

| Orden | n | Veces (mediana) | Min/feature (mediana) | p90 | % del paso |
| --- | --- | --- | --- | --- | --- |
| `gate: moon run p1:gate` | 9 | 1 | 29,3 | 34,3 | 42,1 |
| `espera: bucle de sondeo` | 3 | 3 | 15,2 | 28,9 | 9,1 |
| `moon run p1:lint-md` | 7 | 3 | 5 | 7 | 5,4 |
| `moon run p3:check` | 5 | 1 | 5,3 | 8,8 | 4,7 |
| `gate: moon run p1:test` | 1 | 1 | 22,2 | 22,2 | 3,8 |
| `moon run env-clean` | 18 | 1 | 0,9 | 1,9 | 3,4 |
| `moon run p1:test` | 4 | 2 | 2,3 | 9,6 | 3 |
| `sdd merge` | 20 | 3 | 0,5 | 1,2 | 2,8 |
| `pnpm playwright` | 3 | 3 | 5,5 | 7,2 | 2,4 |
| `lectura por shell` | 22 | 13 | 0,4 | 1,4 | 2,4 |
| `moon run env-up` | 3 | 1 | 3,3 | 6 | 1,9 |
| `pnpm vitest` | 2 | 2,5 | 5,1 | 7,8 | 1,8 |
| `Agent other` | 3 | 1 | 2,4 | 5,4 | 1,5 |
| `pnpm install` | 3 | 1 | 2,9 | 4,3 | 1,4 |
| `dotnet test` | 2 | 1 | 3,2 | 4,7 | 1,1 |
| `git diff` | 20 | 3,5 | 0,2 | 0,6 | 1 |
| `pnpm run` | 2 | 1 | 2,9 | 4,1 | 1 |
| `moon run p3:e2e` | 1 | 1 | 5,2 | 5,2 | 0,9 |
| `procesos, puertos y contenedores` | 11 | 1 | 0,3 | 0,6 | 0,6 |
| otras | — | — | — | — | 9,6 |

### gate — 3.2.x

| Orden | n | Veces (mediana) | Min/feature (mediana) | p90 | % del paso |
| --- | --- | --- | --- | --- | --- |
| `gate: moon run p1:gate` | 27 | 1 | 0 | 8,4 | 29,7 |
| `espera: bucle de sondeo` | 2 | 7 | 52,6 | 71,1 | 29,2 |
| `pnpm playwright` | 4 | 1,5 | 6,7 | 9,2 | 6,5 |
| `sdd watch command` | 2 | 1 | 6,5 | 11,6 | 3,6 |
| `node $p` | 1 | 6 | 7,4 | 7,4 | 2 |
| `edición por shell` | 14 | 1 | 0 | 0,4 | 2 |
| `moon run env-up` | 2 | 1 | 3,1 | 5,3 | 1,7 |
| `lectura por shell` | 22 | 5 | 0,2 | 0,4 | 1,7 |
| `moon run p1:critical-path` | 4 | 1 | 1,8 | 1,9 | 1,6 |
| `node session-changes-run.mjs` | 1 | 2 | 5,6 | 5,6 | 1,6 |
| `moon run p3:test-related` | 2 | 4,5 | 2,8 | 4,7 | 1,5 |
| `git add` | 4 | 1 | 0,1 | 2,7 | 1,1 |
| `moon run p2:start` | 7 | 1 | 0 | 1,3 | 0,9 |
| `pnpm vitest` | 1 | 19 | 3,3 | 3,3 | 0,9 |
| `dotnet test` | 2 | 6 | 1,6 | 2,8 | 0,9 |
| `node measure-1133.mjs` | 1 | 2 | 2,5 | 2,5 | 0,7 |
| `moon run p1:test` | 1 | 1 | 2,5 | 2,5 | 0,7 |
| `git rev-parse` | 8 | 1 | 0,3 | 0,4 | 0,7 |
| `node $k` | 1 | 6 | 2,2 | 2,2 | 0,6 |
| `procesos, puertos y contenedores` | 9 | 2 | 0,1 | 0,6 | 0,6 |
| `SendMessage` | 2 | 1,5 | 1 | 1,8 | 0,6 |
| `moon run p1:lint-md` | 1 | 2 | 2 | 2 | 0,5 |
| `Agent final` | 3 | 0 | 0,2 | 1,3 | 0,5 |
| `moon run p3:check` | 1 | 1 | 1,8 | 1,8 | 0,5 |
| otras | — | — | — | — | 9,5 |
| `gate: moon run p1:gate (cae en documentos)` | 11 | 1 | 26,2 | 34,3 | fuera del paso |
| `gate: moon run p1:gate (cae en guion)` | 10 | 0 | 6,8 | 16,9 | fuera del paso |
| `gate: moon run p1:gate (cae en revisión final)` | 7 | 0 | 2,8 | 36,6 | fuera del paso |
| `gate: moon run p1:gate (cae en re-revisión)` | 7 | 0 | 13,8 | 21,5 | fuera del paso |
| `gate: moon run p1:gate (cae en task)` | 6 | 1 | 2,8 | 9 | fuera del paso |
| `gate: moon run p1:test (cae en documentos)` | 1 | 1 | 22,2 | 22,2 | fuera del paso |
| `gate: moon run  (cae en documentos)` | 1 | 1 | 0 | 0 | fuera del paso |

### gate — 3.2.1

| Orden | n | Veces (mediana) | Min/feature (mediana) | p90 | % del paso |
| --- | --- | --- | --- | --- | --- |
| `espera: bucle de sondeo` | 2 | 7 | 52,6 | 71,1 | 37,2 |
| `gate: moon run p1:gate` | 20 | 1 | 0 | 11,5 | 28,4 |
| `sdd watch command` | 1 | 1 | 12,9 | 12,9 | 4,6 |
| `node session-changes-run.mjs` | 1 | 2 | 5,6 | 5,6 | 2 |
| `pnpm playwright` | 1 | 2 | 5,5 | 5,5 | 1,9 |
| `moon run p1:critical-path` | 3 | 1 | 1,8 | 1,9 | 1,9 |
| `moon run p3:test-related` | 1 | 8 | 5,2 | 5,2 | 1,8 |
| `lectura por shell` | 17 | 5 | 0,2 | 0,7 | 1,8 |
| `git add` | 3 | 1 | 0,2 | 3 | 1,4 |
| `pnpm vitest` | 1 | 19 | 3,3 | 3,3 | 1,2 |
| `moon run p2:start` | 5 | 1 | 0 | 1,8 | 1,1 |
| `node measure-1133.mjs` | 1 | 2 | 2,5 | 2,5 | 0,9 |
| `moon run p1:test` | 1 | 1 | 2,5 | 2,5 | 0,9 |
| `node $k` | 1 | 6 | 2,2 | 2,2 | 0,8 |
| `git rev-parse` | 7 | 1 | 0,3 | 0,4 | 0,7 |
| `moon run p1:lint-md` | 1 | 2 | 2 | 2 | 0,7 |
| `moon run p3:check` | 1 | 1 | 1,8 | 1,8 | 0,6 |
| `moon run p3:build` | 1 | 2 | 1,7 | 1,7 | 0,6 |
| `Agent final` | 1 | 0 | 1,6 | 1,6 | 0,6 |
| `HTTP` | 1 | 1 | 1,6 | 1,6 | 0,6 |
| `moon run env-clean` | 1 | 1 | 1,5 | 1,5 | 0,5 |
| otras | — | — | — | — | 9,7 |
| `gate: moon run p1:gate (cae en documentos)` | 9 | 1 | 29,3 | 34,3 | fuera del paso |
| `gate: moon run p1:gate (cae en revisión final)` | 6 | 0 | 3,5 | 37,3 | fuera del paso |
| `gate: moon run p1:gate (cae en re-revisión)` | 7 | 0 | 13,8 | 21,5 | fuera del paso |
| `gate: moon run p1:gate (cae en guion)` | 8 | 0 | 3 | 18,3 | fuera del paso |
| `gate: moon run p1:gate (cae en task)` | 4 | 1 | 6,5 | 9,6 | fuera del paso |
| `gate: moon run p1:test (cae en documentos)` | 1 | 1 | 22,2 | 22,2 | fuera del paso |

## Repetidas

Misma orden exacta dos o más veces en el mismo paso de la misma feature; cuentan los minutos de la segunda vez en adelante.

### guion — 3.2.x

| Orden | n | Repeticiones (mediana) | Min repetidos/feature (mediana) | Min repetidos en total |
| --- | --- | --- | --- | --- |
| `espera: bucle de sondeo` | 1 | 1 | 2,6 | 2,6 |
| `pnpm playwright` | 2 | 1 | 0,7 | 1,4 |
| `node probe-walk.mjs` | 1 | 1 | 1,3 | 1,3 |
| `WebSearch` | 1 | 4 | 0,2 | 0,2 |
| `Read otro` | 3 | 3 | 0,1 | 0,2 |
| `procesos, puertos y contenedores` | 1 | 1 | 0,2 | 0,2 |
| `Edit walkthrough.md` | 1 | 4 | 0,1 | 0,1 |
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
| `espera: bucle de sondeo` | 1 | 1 | 2,6 | 2,6 |
| `node probe-walk.mjs` | 1 | 1 | 1,3 | 1,3 |
| `WebSearch` | 1 | 4 | 0,2 | 0,2 |
| `Read otro` | 3 | 3 | 0,1 | 0,2 |
| `procesos, puertos y contenedores` | 1 | 1 | 0,2 | 0,2 |
| `Edit walkthrough.md` | 1 | 4 | 0,1 | 0,1 |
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
| `SendMessage` | 1 | 1 | 2 | 2 |
| `TaskStop` | 2 | 1,5 | 0 | 0,1 |
| `Edit spec.md` | 1 | 1 | 0 | 0 |
| `Edit código .cs` | 1 | 1 | 0 | 0 |
| `moon run p3:start` | 1 | 1 | 0 | 0 |
| `moon run p2:start` | 1 | 1 | 0 | 0 |

### gate — 3.2.1

| Orden | n | Repeticiones (mediana) | Min repetidos/feature (mediana) | Min repetidos en total |
| --- | --- | --- | --- | --- |
| `gate: moon run p1:gate` | 2 | 1,5 | 4,8 | 9,7 |
| `TaskStop` | 2 | 1,5 | 0 | 0,1 |
| `Edit spec.md` | 1 | 1 | 0 | 0 |
| `Edit código .cs` | 1 | 1 | 0 | 0 |
| `moon run p3:start` | 1 | 1 | 0 | 0 |
| `moon run p2:start` | 1 | 1 | 0 | 0 |

## Gate de la 3.2.1

| Feature | Pasada | Plano | Duración (min) | Espera del hilo (min) | Paso donde arranca |
| --- | --- | --- | --- | --- | --- |
| 1133 | 1 | segundo (sin aviso) | 1185,8 | 0 | gate 1 (espera en gate 1) |
| 1133 | 2 | segundo | 11,7 | 2,4 | gate 2 (espera en gate 2, revisión final) |
| 1137 | 1 | segundo | 30,5 | 29,3 | documentos (espera en documentos) |
| 1139 | 1 | primero | 5,7 | 5,7 | task 1 (espera en task 1) |
| 1139 | 2 | segundo | 22,5 | 6,9 | gate 1 (espera en gate 1, revisión final, re-revisión, guion) |
| 1145 | 1 | segundo (sin aviso) | 130,6 | 0 | gate 1 (espera en gate 1) |
| 1225 | 1 | segundo (sin aviso) | 1000,1 | 0 | task 1 (espera en task 1) |
| 1225 | 2 | segundo | 31 | 16,2 | gate 1 (espera en gate 1, guion) |
| 1230 | 1 | primero | 5 | 5 | task 1 (espera en task 1) |
| 1230 | 2 | primero | 5,6 | 5,6 | task 1 (espera en task 1) |
| 1230 | 3 | segundo (sin aviso) | 47,6 | 0 | gate 1 (espera en gate 1) |
| 1230 | 4 | segundo | 33,4 | 24,3 | gate 2 (espera en gate 2, re-revisión) |
| 1248 | 1 | segundo | 14,7 | 4,3 | gate 1 (espera en gate 1, revisión final) |
| 1248 | 2 | segundo | 20,5 | 20,4 | documentos (espera en documentos) |
| 1251 | 1 | segundo | 11,1 | 2,8 | gate 1 (espera en gate 1, guion) |
| 1251 | 2 | segundo | 13,8 | 13,7 | documentos (espera en documentos) |
| 1254 | 1 | primero | 7,4 | 7,4 | task 1 (espera en task 1) |
| 1254 | 2 | segundo (sin aviso) | 125,6 | 0 | gate 1 (espera en gate 1) |
| 1254 | 3 | segundo | 6,9 | 3 | gate 2 (espera en gate 2, re-revisión) |
| 1254 | 4 | segundo | 17,3 | 17,3 | documentos (espera en documentos) |
| 1254 | 5 | segundo | 8,9 | 8,9 | documentos (espera en documentos) |
| 1266 | 1 | segundo | 35 | 4,1 | gate 1 (espera en gate 1, guion, re-revisión) |
| 1266 | 2 | segundo | 43,4 | 22,2 | documentos (espera en documentos) |
| 1267 | 1 | segundo | 28,2 | 28,1 | gate 1 (espera en gate 1) |
| 1268 | 1 | segundo | 34,2 | 21,6 | gate 1 (espera en gate 1, guion, re-revisión) |
| 1279 | 1 | segundo | 49,1 | 40,8 | gate 1 (espera en gate 1, revisión final) |
| 1284 | 1 | segundo | 28,5 | 20,5 | gate 1 (espera en gate 1, revisión final, re-revisión) |
| 1284 | 2 | segundo | 33,4 | 33,4 | documentos (espera en documentos) |
| 1286 | 1 | segundo | 28,6 | 10,5 | gate 1 (espera en gate 1, guion) |
| 1286 | 2 | segundo | 85,4 | 22 | documentos (espera en documentos) |
| 1290 | 1 | segundo (sin aviso) | 4193,6 | 0 | gate 1 (espera en gate 1) |
| 1290 | 2 | segundo (sin aviso) | 4152,7 | 0 | gate 2 (espera en gate 2) |
| 1290 | 3 | segundo | 26,5 | 26,5 | gate 3 (espera en gate 3) |
| 1290 | 4 | segundo | 27,5 | 14,3 | gate 4 (espera en gate 4) |
| 1290 | 5 | segundo | 34,5 | 34,3 | documentos (espera en documentos) |
| 1293 | 1 | segundo | 8,3 | 3,1 | gate 1 (espera en gate 1, guion) |
| 1293 | 2 | segundo | 15,2 | 13,8 | gate 2 (espera en gate 2, re-revisión) |
| 1293 | 3 | segundo | 30,6 | 30,6 | documentos (espera en documentos) |
| 1301 | 1 | segundo (sin aviso) | 214,1 | 0 | gate 1 (espera en gate 1) |
| 1301 | 2 | segundo (sin aviso) | 150,3 | 0 | gate 2 (espera en gate 2) |
| 1301 | 3 | segundo (sin aviso) | 124,5 | 0 | gate 3 (espera en gate 3) |
| 1302 | 1 | segundo | 28,5 | 23,1 | gate 1 (espera en gate 1, guion) |
| 1302 | 2 | primero | 0,1 | 0,1 | gate 2 (espera en gate 2) |
| 1311 | 1 | segundo | 35,3 | 34,6 | documentos (espera en documentos) |
| 1317 | 1 | segundo (sin aviso) | 64,3 | 0 | gate 1 (espera en gate 1) |
| 1317 | 2 | segundo | 26,6 | 9,6 | gate 2 (espera en gate 2) |
| 1322 | 1 | segundo | 37,1 | 33,9 | gate 1 (espera en gate 1, revisión final) |

## Cuadre

- Órdenes + tiempo sin orden = minutos de herramientas del paso en todas las features, a ±1 min.
- Órdenes sin `tool_result` (sin cierre, no suman minutos): 30.
