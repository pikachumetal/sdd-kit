# Deuda técnica — salas

## Por triar

| Ítem | Origen | Fecha |
| --- | --- | --- |
| Sin validación del formato de franja horaria | roadmap 2.x | 2026-09-18 |
| El test de `canceladas` depende de la cancelación del primer test de `test/cancel.test.js` y falla si corre solo o en otro orden | 0010 (`walkthrough.md` §3) | 2026-11-30 |
| `test/app.test.js` «una reserva nueva lleva su id» (0016, de la base) falló una vez con `TypeError [Error]: Cannot read properties of undefined (reading 'trim')` al correr la suite sobre la integración de `develop`: lee `ids-store` en el directorio común de git y falla si todavía no existe. No se repite: el fichero solo y la tarea `bookings:test` entera, en verde en la rama y en un worktree de `develop` | 0010, cierre | 2026-11-30 |

## En espera

| Ítem | Causa | Origen | Impacto | Falta | Fecha |
| --- | --- | --- | --- | --- | --- |

## Lista

| Ítem | Causa | Origen | Impacto | Evidencia | Remedio temporal | Arreglo | Destino |
| --- | --- | --- | --- | --- | --- | --- | --- |
