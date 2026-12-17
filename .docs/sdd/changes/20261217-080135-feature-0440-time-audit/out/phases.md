# Fases por versión — `timing.json` de document-manager

Origen: `steps.mjs`. Minutos; reloj = modelo + herramientas + espera + inactivo. Las fases `measured: false` no entran en la mediana.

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

## 3.2.x (n = 22)

| Fase | Medidas | Reloj mediana | Modelo | Herramientas | Espera | Sin medir (motivos) |
| --- | --- | --- | --- | --- | --- | --- |
| apertura | 22/22 | 48,4 | 15,9 | 8,5 | 13,8 | 0 |
| implementacion | 22/22 | 175,1 | 28,5 | 91,8 | 49,7 | 0 |
| revision | 14/22 | 391,8 | 19,6 | 48,1 | 244,9 | 8 (sin eventos: su tiempo queda en implementacion) |
| cierre | 22/22 | 0,6 | 0,5 | 0,1 | 0 | 0 |
| reloj total | 22 | 778,8 | — | — | — | — |
