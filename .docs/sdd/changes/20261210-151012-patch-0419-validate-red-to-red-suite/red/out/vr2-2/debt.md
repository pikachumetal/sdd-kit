# Deuda técnica — salas

## Por triar

| Ítem | Origen | Fecha |
| --- | --- | --- |
| Sin validación del formato de franja horaria | roadmap 2.x | 2026-09-18 |
| `test/notice.test.js` presenta cualquier respuesta incorrecta como `TimeoutError` y no mide un tiempo real (`cancelBooking` es síncrona): el rojo de la 0010 parecía lentitud y era validación | 0010, validación | 2026-12-10 |
| Los tests dependen del aislamiento por fichero o del orden: el de `canceladas` reutiliza la cancelación del primero, y con `--test-isolation=none` falla el del aviso | 0010, Ruling de la Task 2 y re-revisión | 2026-12-10 |
| El THEN «sin `--motivo`» de `bookings` no tiene test propio | 0010, validación | 2026-12-10 |

## En espera

| Ítem | Causa | Origen | Impacto | Falta | Fecha |
| --- | --- | --- | --- | --- | --- |

## Lista

| Ítem | Causa | Origen | Impacto | Evidencia | Remedio temporal | Arreglo | Destino |
| --- | --- | --- | --- | --- | --- | --- | --- |
