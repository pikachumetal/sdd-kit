# Deuda técnica — salas

## Por triar

| Ítem | Origen | Fecha |
| --- | --- | --- |
| Sin validación del formato de franja horaria | roadmap 2.x | 2026-09-18 |
| Los tests de `canceladas` dependen de la cancelación de otro test (solo pasan en ese orden) | feature 0010, Task 2 | 2026-11-30 |
| Test `una reserva nueva lleva su id` (`test/app.test.js`, de la 0016) falla la primera vez y pasa después: lee un almacén `ids-store` en el git-common-dir que él mismo escribe. Error: `TypeError [Error]: Cannot read properties of undefined (reading 'trim')` en `test/app.test.js:22:19`. No se repite: verde en la rama y en un worktree de `develop`, el fichero solo y la tarea `bookings:test` entera | cierre de la feature 0010 | 2026-11-30 |

## En espera

| Ítem | Causa | Origen | Impacto | Falta | Fecha |
| --- | --- | --- | --- | --- | --- |

## Lista

| Ítem | Causa | Origen | Impacto | Evidencia | Remedio temporal | Arreglo | Destino |
| --- | --- | --- | --- | --- | --- | --- | --- |
