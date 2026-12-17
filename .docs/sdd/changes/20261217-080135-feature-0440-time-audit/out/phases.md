# Fases por versión — `timing.json` de document-manager

Origen: `steps.mjs`. Minutos; reloj = modelo + herramientas + espera + inactivo. Las fases `measured: false` no entran en la mediana.

Features: 144; con `timing.json`: 143; de ellas, sin medir entero (`measured: false`): 4 (1157, 1174, 1180, 1203: sin transcripts de Claude Code en esta máquina).

## 3.0.6 (n = 69)

| Fase | Medidas | Reloj mediana | Modelo | Herramientas | Espera | Sin medir (motivos) |
| --- | --- | --- | --- | --- | --- | --- |
| apertura | 69/69 | 52 | 16,8 | 8,5 | 26,3 | 0 |
| implementacion | 69/69 | 199,5 | 30,8 | 87,9 | 55,3 | 0 |
| revision | 49/69 | 166,5 | 15 | 25,9 | 95 | 20 (sin eventos: su tiempo queda en implementacion) |
| cierre | 65/69 | 0,8 | 0,5 | 0,3 | 0 | 4 (sin eventos: su tiempo queda en implementacion; sin eventos: su tiempo queda en revision) |
| reloj total | 69 | 561,4 | — | — | — | — |

## 3.1.0 (n = 49)

| Fase | Medidas | Reloj mediana | Modelo | Herramientas | Espera | Sin medir (motivos) |
| --- | --- | --- | --- | --- | --- | --- |
| apertura | 49/49 | 38,2 | 11,8 | 5,5 | 15 | 0 |
| implementacion | 49/49 | 545,9 | 44,7 | 193,7 | 125,9 | 0 |
| revision | 17/49 | 204,6 | 20,4 | 65,4 | 79,8 | 32 (sin eventos: su tiempo queda en implementacion) |
| cierre | 45/49 | 0,8 | 0,6 | 0,2 | 0 | 4 (sin eventos: su tiempo queda en implementacion) |
| reloj total | 49 | 881 | — | — | — | — |

## 3.2.x (n = 21)

| Fase | Medidas | Reloj mediana | Modelo | Herramientas | Espera | Sin medir (motivos) |
| --- | --- | --- | --- | --- | --- | --- |
| apertura | 21/21 | 48,2 | 15,4 | 7,8 | 13,9 | 0 |
| implementacion | 21/21 | 178,9 | 28,4 | 94,3 | 50,5 | 0 |
| revision | 13/21 | 536 | 20,4 | 51,6 | 291,2 | 8 (sin eventos: su tiempo queda en implementacion) |
| cierre | 21/21 | 0,6 | 0,5 | 0,2 | 0 | 0 |
| reloj total | 21 | 797,7 | — | — | — | — |
