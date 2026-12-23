# Los dos indicios de la 0441 — document-manager 3.2.1

## La gate en el guion

| Muestra | Features | La esperan más de 6,9 min | Cuáles | Sin guion | Lanzan una gate tras el guion | Cuáles |
| --- | --- | --- | --- | --- | --- | --- |
| 3.2.0 (calibración) | 7 | 2 | 1208, 1224 | 1 | 1 | 1208 |
| nuevas | 19 | 3 | 1225, 1286, 1302 | 3 | 6 | 1267, 1268, 1290, 1293, 1301, 1302 |
| nuevas sin 1254 ni 1284 | 17 | 3 | 1225, 1286, 1302 | 2 | 6 | 1267, 1268, 1290, 1293, 1301, 1302 |
| todas las de la 3.2.1 | 22 | 3 | 1225, 1286, 1302 | 4 | 6 | 1267, 1268, 1290, 1293, 1301, 1302 |

Veredicto: no confirmado.

## La espera por pasada

| Muestra | Pasadas | Mediana (min) | p90 | En 6,9 min o menos |
| --- | --- | --- | --- | --- |
| nuevas | 17 | 16,2 | 30,4 | 23,5 % |
| nuevas sin 1254 ni 1284 | 15 | 16,2 | 31,6 | 20 % |
| todas las de la 3.2.1 | 20 | 14,1 | 28,7 | 35 % |
| nuevas, si las «segundo (sin aviso)» esperaran 0 | 27 | 4,1 | 27,1 | 51,9 % |
| nuevas, gate de hasta 22,5 min | 4 | 3,1 | 10,6 | 75 % |
| nuevas, gate de más de 22,5 min | 13 | 21,6 | 32,7 | 7,7 % |

Veredicto: no confirmado.

## Pasadas apartadas

| Motivo | Pasadas nuevas | Features | Mediana de la espera (min) |
| --- | --- | --- | --- |
| tras integrar la base | 10 | 9 | 25,8 |
| segundo (sin aviso) | 10 | 7 | sin medir |
| primero | 4 | 3 | 5,3 |

## Todas las pasadas

| Feature | Pasada | Cuenta o motivo para apartarla | Duración (min) | Espera (min) | Paso donde arranca |
| --- | --- | --- | --- | --- | --- |
| 1133 | 1 | segundo (sin aviso) | 1185,8 | 0 | gate 1 (espera en gate 1) |
| 1133 | 2 | cuenta | 11,7 | 2,4 | gate 2 (espera en gate 2, revisión final) |
| 1137 | 1 | tras integrar la base | 30,5 | 29,3 | documentos (espera en documentos) |
| 1139 | 1 | primero | 5,7 | 5,7 | task 1 (espera en task 1) |
| 1139 | 2 | cuenta | 22,5 | 6,9 | gate 1 (espera en gate 1, revisión final, re-revisión, guion) |
| 1145 | 1 | segundo (sin aviso) | 130,6 | 0 | gate 1 (espera en gate 1) |
| 1225 | 1 | segundo (sin aviso) | 1000,1 | 0 | task 1 (espera en task 1) |
| 1225 | 2 | cuenta | 31 | 16,2 | gate 1 (espera en gate 1, guion) |
| 1230 | 1 | primero | 5 | 5 | task 1 (espera en task 1) |
| 1230 | 2 | primero | 5,6 | 5,6 | task 1 (espera en task 1) |
| 1230 | 3 | segundo (sin aviso) | 47,6 | 0 | gate 1 (espera en gate 1) |
| 1230 | 4 | cuenta | 33,4 | 24,3 | gate 2 (espera en gate 2, re-revisión) |
| 1248 | 1 | cuenta | 14,7 | 4,3 | gate 1 (espera en gate 1, revisión final) |
| 1248 | 2 | tras integrar la base | 20,5 | 20,4 | documentos (espera en documentos) |
| 1251 | 1 | cuenta | 11,1 | 2,8 | gate 1 (espera en gate 1, guion) |
| 1251 | 2 | tras integrar la base | 13,8 | 13,7 | documentos (espera en documentos) |
| 1254 | 1 | primero | 7,4 | 7,4 | task 1 (espera en task 1) |
| 1254 | 2 | segundo (sin aviso) | 125,6 | 0 | gate 1 (espera en gate 1) |
| 1254 | 3 | cuenta | 6,9 | 3 | gate 2 (espera en gate 2, re-revisión) |
| 1254 | 4 | tras integrar la base | 17,3 | 17,3 | documentos (espera en documentos) |
| 1254 | 5 | tras integrar la base | 8,9 | 8,9 | documentos (espera en documentos) |
| 1266 | 1 | cuenta | 35 | 4,1 | gate 1 (espera en gate 1, guion, re-revisión) |
| 1266 | 2 | tras integrar la base | 43,4 | 22,2 | documentos (espera en documentos) |
| 1267 | 1 | cuenta | 28,2 | 28,1 | gate 1 (espera en gate 1) |
| 1268 | 1 | cuenta | 34,2 | 21,6 | gate 1 (espera en gate 1, guion, re-revisión) |
| 1279 | 1 | cuenta | 49,1 | 40,8 | gate 1 (espera en gate 1, revisión final) |
| 1284 | 1 | cuenta | 28,5 | 20,5 | gate 1 (espera en gate 1, revisión final, re-revisión) |
| 1284 | 2 | tras integrar la base | 33,4 | 33,4 | documentos (espera en documentos) |
| 1286 | 1 | cuenta | 28,6 | 10,5 | gate 1 (espera en gate 1, guion) |
| 1286 | 2 | tras integrar la base | 85,4 | 22 | documentos (espera en documentos) |
| 1290 | 1 | segundo (sin aviso) | 4193,6 | 0 | gate 1 (espera en gate 1) |
| 1290 | 2 | segundo (sin aviso) | 4152,7 | 0 | gate 2 (espera en gate 2) |
| 1290 | 3 | cuenta | 26,5 | 26,5 | gate 3 (espera en gate 3) |
| 1290 | 4 | cuenta | 27,5 | 14,3 | gate 4 (espera en gate 4) |
| 1290 | 5 | tras integrar la base | 34,5 | 34,3 | documentos (espera en documentos) |
| 1293 | 1 | cuenta | 8,3 | 3,1 | gate 1 (espera en gate 1, guion) |
| 1293 | 2 | cuenta | 15,2 | 13,8 | gate 2 (espera en gate 2, re-revisión) |
| 1293 | 3 | tras integrar la base | 30,6 | 30,6 | documentos (espera en documentos) |
| 1301 | 1 | segundo (sin aviso) | 214,1 | 0 | gate 1 (espera en gate 1) |
| 1301 | 2 | segundo (sin aviso) | 150,3 | 0 | gate 2 (espera en gate 2) |
| 1301 | 3 | segundo (sin aviso) | 124,5 | 0 | gate 3 (espera en gate 3) |
| 1302 | 1 | cuenta | 28,5 | 23,1 | gate 1 (espera en gate 1, guion) |
| 1302 | 2 | primero | 0,1 | 0,1 | gate 2 (espera en gate 2) |
| 1311 | 1 | tras integrar la base | 35,3 | 34,6 | documentos (espera en documentos) |
| 1317 | 1 | segundo (sin aviso) | 64,3 | 0 | gate 1 (espera en gate 1) |
| 1317 | 2 | cuenta | 26,6 | 9,6 | gate 2 (espera en gate 2) |
| 1322 | 1 | cuenta | 37,1 | 33,9 | gate 1 (espera en gate 1, revisión final) |
