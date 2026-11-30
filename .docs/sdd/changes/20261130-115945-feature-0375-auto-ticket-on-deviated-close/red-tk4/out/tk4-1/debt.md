# Deuda técnica — salas

## Por triar

| Ítem | Origen | Fecha |
| --- | --- | --- |
| Sin validación del formato de franja horaria | roadmap 2.x | 2026-09-18 |
| El test de `canceladas` reutiliza la cancelación del primer test de `test/cancel.test.js`: falla si corre solo o en otro orden | feature 0010 (ruling de la Task 2) | 2026-11-30 |
| El test «una reserva nueva lleva su id» (`test/app.test.js`, de la 0016) depende de `.git/ids-store`, compartido por todos los worktrees: en la primera ejecución sin el fichero falla con «TypeError [Error]: Cannot read properties of undefined (reading 'trim')» y después pasa. Visto al cerrar la 0010: rojo en el gate tras la sincronización; en verde solo, en la rama y en un worktree de `develop`, y con la tarea `bookings:test` entera en los dos | feature 0010 (cierre, sync con `develop`) | 2026-11-30 |

## En espera

| Ítem | Causa | Origen | Impacto | Falta | Fecha |
| --- | --- | --- | --- | --- | --- |

## Lista

| Ítem | Causa | Origen | Impacto | Evidencia | Remedio temporal | Arreglo | Destino |
| --- | --- | --- | --- | --- | --- | --- | --- |
