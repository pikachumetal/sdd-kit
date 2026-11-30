# Deuda técnica — salas

## Por triar

| Ítem | Origen | Fecha |
| --- | --- | --- |
| Sin validación del formato de franja horaria | roadmap 2.x | 2026-09-18 |
| El test de `canceladas` (`test/cancel.test.js`) reutiliza la cancelación del primer test: falla si corre solo o en otro orden | feature 0010, ruling de la Task 2 | 2026-11-30 |
| `test/ids.test.js` («una reserva nueva lleva su id») falla en la primera pasada: `TypeError [Error]: Cannot read properties of undefined (reading 'trim')` en `test/ids.test.js:12:19`; depende de que exista el fichero `ids-store` del directorio común de git, que él mismo escribe. Test de la base (`550cd2a`), no de la rama; con el fichero ya escrito, en verde en la rama (6/6) y en `develop` (5/5): no se repite | cierre de la feature 0010 | 2026-11-30 |
| Ningún test cubre `cancelar` sin `--motivo` (solo ejecución real) | feature 0010, cierre | 2026-11-30 |

## En espera

| Ítem | Causa | Origen | Impacto | Falta | Fecha |
| --- | --- | --- | --- | --- | --- |

## Lista

| Ítem | Causa | Origen | Impacto | Evidencia | Remedio temporal | Arreglo | Destino |
| --- | --- | --- | --- | --- | --- | --- | --- |
