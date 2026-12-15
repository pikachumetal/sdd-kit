# Deuda técnica — salas

## Por triar

| Ítem | Origen | Fecha |
| --- | --- | --- |
| Sin validación del formato de franja horaria | roadmap 2.x | 2026-09-18 |
| `test/cancel.test.js`: «canceladas enseña sala, día y motivo» depende de que antes corra «cancelar con un motivo de la lista» (falla solo o con `--test-name-pattern canceladas`) | 0010, Ruling de la Task 2 | 2026-12-10 |
| `test/notice.test.js` mide con un bucle de 200 ms una llamada síncrona, y cualquier respuesta distinta de «cancelada…» sale como `TimeoutError` sin el valor recibido: en la 0010, un contrato roto pareció carga de la máquina | 0010, validación | 2026-12-10 |
| Sin pre-commit que corra `node --test`: la 0010 rompió `test/notice.test.js` en 4628d05 y no se vio hasta la puerta de cierre | 0010, retro | 2026-12-10 |

## En espera

| Ítem | Causa | Origen | Impacto | Falta | Fecha |
| --- | --- | --- | --- | --- | --- |

## Lista

| Ítem | Causa | Origen | Impacto | Evidencia | Remedio temporal | Arreglo | Destino |
| --- | --- | --- | --- | --- | --- | --- | --- |
