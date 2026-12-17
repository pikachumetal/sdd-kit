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

## 3.1.0 (n = 45)

| Fase | Medidas | Reloj mediana | Modelo | Herramientas | Espera | Sin medir (motivos) |
| --- | --- | --- | --- | --- | --- | --- |
| apertura | 45/45 | 45,3 | 12 | 7,3 | 16,5 | 0 |
| implementacion | 45/45 | 690,1 | 48,5 | 199,2 | 130,5 | 0 |
| revision | 17/45 | 204,6 | 20,4 | 65,4 | 79,8 | 28 (sin eventos: su tiempo queda en implementacion) |
| cierre | 42/45 | 0,8 | 0,6 | 0,1 | 0 | 3 (sin eventos: su tiempo queda en implementacion) |
| reloj total | 45 | 883,5 | — | — | — | — |

## 3.2.x (n = 17)

| Fase | Medidas | Reloj mediana | Modelo | Herramientas | Espera | Sin medir (motivos) |
| --- | --- | --- | --- | --- | --- | --- |
| apertura | 17/17 | 48,6 | 14 | 9,2 | 13,7 | 0 |
| implementacion | 17/17 | 164,2 | 25 | 89,2 | 50,5 | 0 |
| revision | 11/17 | 697,8 | 20,4 | 62,6 | 291,2 | 6 (sin eventos: su tiempo queda en implementacion) |
| cierre | 17/17 | 0,6 | 0,5 | 0,1 | 0 | 0 |
| reloj total | 17 | 851,9 | — | — | — | — |
