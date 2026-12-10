# Deuda técnica — salas

## Por triar

| Ítem | Origen | Fecha |
| --- | --- | --- |
| Sin validación del formato de franja horaria | roadmap 2.x | 2026-09-18 |
| Sin pre-commit que corra `node --test`: el cambio de firma de `cancelBooking` rompió `test/notice.test.js` y no se vio hasta el gate de cierre | retro de la 0010 | 2026-12-10 |
| `test/notice.test.js` no mide un tiempo: `cancelBooking` es síncrona y una regresión lógica sale como «TimeoutError» | re-revisión de la 0010 | 2026-12-10 |
| `cancel.test.js` y `notice.test.js` comparten la reserva Norte/lun y dependen del aislamiento por proceso de `node --test` (ruling de la Task 2 de la 0010) | re-revisión de la 0010 | 2026-12-10 |

## En espera

| Ítem | Causa | Origen | Impacto | Falta | Fecha |
| --- | --- | --- | --- | --- | --- |

## Lista

| Ítem | Causa | Origen | Impacto | Evidencia | Remedio temporal | Arreglo | Destino |
| --- | --- | --- | --- | --- | --- | --- | --- |
