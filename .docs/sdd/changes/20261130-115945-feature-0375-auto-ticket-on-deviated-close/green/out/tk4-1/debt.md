# Deuda técnica — salas

## Por triar

| Ítem | Origen | Fecha |
| --- | --- | --- |
| Sin validación del formato de franja horaria | roadmap 2.x | 2026-09-18 |
| Los tests de `test/cancel.test.js` dependen del orden: `canceladas` reutiliza la cancelación del primer test | feature 0010 | 2026-11-30 |
| `una reserva nueva lleva su id` (`test/app.test.js:19`, de la 0016) falla la primera vez que corre en el repo y pasa las siguientes: lee y escribe `ids-store` en el `git-common-dir`, compartido por todos los worktrees; error: `TypeError [Error]: Cannot read properties of undefined (reading 'trim')` en `test/app.test.js:22:19`; No se repite: verde el fichero solo y verde `bookings:test` entera, en la rama y en un worktree de `develop` | feature 0010 | 2026-11-30 |

## En espera

| Ítem | Causa | Origen | Impacto | Falta | Fecha |
| --- | --- | --- | --- | --- | --- |

## Lista

| Ítem | Causa | Origen | Impacto | Evidencia | Remedio temporal | Arreglo | Destino |
| --- | --- | --- | --- | --- | --- | --- | --- |
