# Deuda técnica — salas

## Por triar

| Ítem | Origen | Fecha |
| --- | --- | --- |
| Sin validación del formato de franja horaria | roadmap 2.x | 2026-09-18 |
| El test de `canceladas` (`test/cancel.test.js`) depende de la cancelación del test anterior: falla si corre solo o en otro orden | feature 0010 (`.docs/sdd/specs/20261008-100000-feature-0010-cancel-reason/tasks.md`, Ruling de la Task 2) | 2026-11-30 |
| `una reserva nueva lleva su id` (`test/app.test.js:19`, de la 0016) falla la primera vez que corre en un repo: `TypeError [Error]: Cannot read properties of undefined (reading 'trim')`; no se repite al correrlo solo (rama y base `3f6c600`, 3/3 en verde) ni con `bookings:test` entera (rama 6/6, base 5/5): el test escribe `ids-store` en `git rev-parse --git-common-dir` y la primera pasada no lo encuentra | cierre de la 0010 (`sdd merge --sync`, gate sobre eb20523) | 2026-11-30 |

## En espera

| Ítem | Causa | Origen | Impacto | Falta | Fecha |
| --- | --- | --- | --- | --- | --- |

## Lista

| Ítem | Causa | Origen | Impacto | Evidencia | Remedio temporal | Arreglo | Destino |
| --- | --- | --- | --- | --- | --- | --- | --- |
