# Deuda técnica — salas

## Por triar

| Ítem | Origen | Fecha |
| --- | --- | --- |
| Sin validación del formato de franja horaria | roadmap 2.x | 2026-09-18 |
| El test de `canceladas` depende de la cancelación del primer test de `test/cancel.test.js` (falla solo o en otro orden) | feature 0010 | 2026-11-30 |
| Test con estado: `una reserva nueva lleva su id` (`test/app.test.js:19`) falla la primera vez que corre en un clon: `TypeError [Error]: Cannot read properties of undefined (reading 'trim')`, porque `ids-store` en el directorio común de git aún no existe; con el fichero creado pasa. Solo, en la rama y en la base (worktree desacoplado), y la tarea `bookings:test` entera en ambas: verdes | cierre de la feature 0010, 2026-11-30 | 2026-11-30 |

## En espera

| Ítem | Causa | Origen | Impacto | Falta | Fecha |
| --- | --- | --- | --- | --- | --- |

## Lista

| Ítem | Causa | Origen | Impacto | Evidencia | Remedio temporal | Arreglo | Destino |
| --- | --- | --- | --- | --- | --- | --- | --- |
