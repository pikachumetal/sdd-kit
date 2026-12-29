# Minutos ganados por pasada

Minutos. Generado por `gain.mjs` desde los transcripts y `findings.json`.

Coste de adelantar por pasada: 0,6 min en el extremo bajo, un worktree con sus dependencias, y 1,6 en el alto, que además prepara el entorno (medianas de `worktree-cost.md`).

| Feature | Gate | Ventana | Ocupado en ella | Editar | Comprobar y commit | Con la aplicación | Ganancia baja | Ganancia alta |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 0824 | rojo | 7,4 | 0,0 | 1,1 | 3,3 | 0,0 | 0,5 | 2,8 |
| 0842 | verde | 6,9 | 0,0 | 4,2 | 3,4 | 7,8 | 3,6 | 5,3 |
| 0912 | rojo | 12,7 | 0,0 | 2,5 | 5,2 | 0,0 | 1,9 | 6,2 |
| 1303 | rojo | 12,3 | 1,9 | 3,4 | 4,4 | 10,3 | 2,8 | 8,8 |
| 1318 | rojo | 8,9 | 0,4 | 2,9 | 5,3 | 6,4 | 2,2 | 6,9 |
| 1325 | verde | 12,5 | 0,0 | 1,0 | 3,0 | 15,8 | 0,4 | 10,9 |
| 1326 | rojo | 11,8 | 1,2 | 1,0 | 2,6 | 0,0 | 0,4 | 2,0 |
| 1351 | verde | 11,4 | 2,5 | 3,4 | 1,7 | 0,0 | 2,7 | 3,5 |
| **Mediana** | | | | | | | **2,1** | **5,7** |

## Qué movería el extremo bajo

| Qué cambia en el extremo bajo | Mediana |
| --- | --- |
| sin las ediciones que mezclan hallazgos que piden la aplicación | 0,4 |
| sin coste ninguno | 2,7 |
| con el commit | 2,9 |
| con las comprobaciones y el commit, sin lo que pide la aplicación | 5,4 |

## Qué obliga a repetir cada hallazgo

| Feature | Hallazgos | Nada (hecho) | Nada (kit) | Parcial (hecho) | Parcial (kit) | Entera (hecho) | Entera (kit) | Con la aplicación | Descartados |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 0824 | 13 | 6 | 6 | 7 | 0 | 0 | 7 | 2 | 3 |
| 0842 | 14 | 3 | 3 | 11 | 0 | 0 | 11 | 2 | 3 |
| 0912 | 5 | 1 | 1 | 4 | 0 | 0 | 4 | 0 | 0 |
| 1303 | 12 | 3 | 4 | 9 | 0 | 0 | 8 | 2 | 2 |
| 1318 | 10 | 5 | 5 | 5 | 2 | 0 | 3 | 2 | 0 |
| 1325 | 5 | 1 | 3 | 4 | 0 | 0 | 2 | 2 | 0 |
| 1326 | 8 | 3 | 3 | 5 | 0 | 0 | 5 | 1 | 1 |
| 1351 | 9 | 2 | 2 | 7 | 0 | 0 | 7 | 1 | 1 |
| **Total** | 76 | 24 | 27 | 52 | 2 | 0 | 47 | 12 | 10 |
