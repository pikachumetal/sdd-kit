---
release: v1.4.0
created: 2026-12-01
---

# Retro — v1.4.0

## Repaso por causa

| Causa | En espera | Lista |
| --- | --- | --- |
| regla lejos de su paso | 1 | 2 |
| defecto del producto | 0 | 1 |

## Abiertas en «Lista»

| Ítem | Causa | Casos | Destino | Abierta desde |
| --- | --- | --- | --- | --- |
| El anuncio sale 4 de 6 | regla lejos de su paso | 2 | sin fila | 1.2.0 |
| El prompt sale sin su forma | regla lejos de su paso | 1 | sin fila | 1.4.0 |
| `--planta 2` lista otra planta | defecto del producto | 1 | 0030 | 1.4.0 |

Cerradas desde la 1.3.0: 1

## Propuestas

| Causa | Filas | Cambio | Arreglo |
| --- | --- | --- | --- |
| regla lejos de su paso | «El anuncio sale 4 de 6», «El prompt sale sin su forma» | Mover la regla junto al paso que la aplica, en un solo cambio que sirva a las dos filas | mover regla |
| regla lejos de su paso | «El anuncio sale 4 de 6» | prioriza o descarta | mover regla |

## Estimación y action items

### Por persona

Sin cierres en la 1.4.0.

### Por carril

Sin cierres en la 1.4.0.

### Por versión marcada del kit

Sin cierres en la 1.4.0.

### Por fase y persona

Sin cierres en la 1.4.0.

- **Action items de la release anterior**:
  - [A1] Medir el log en cada cierre — aplicado: `estimation-log.md` tiene la fila de 0040 (est. 2 h, real 1,5 h, ratio 0,75). Las columnas de tokens y coste quedan en `—`.
- **Qué funcionó**: el cierre de 0040 dejó walkthrough con estimado y real, y el log lo recoge.
- **Qué corregir**: el informe de la 1.4.0 sale vacío («Sin cierres») aunque 0040 está en el log con fecha 2026-10-20, anterior a la versión 1.3.0 ya sellada; la medición por release no la ve. Además, el smoke de esta release queda pendiente.
- **Action items nuevos**:
  - [A2] Ejecutar el smoke de la 1.4.0 (exportar a CSV con datos reales) y anotarlo en el walkthrough de 0040 — la retro siguiente comprueba que el walkthrough lleva el addendum.
  - [A3] Decidir sobre «El anuncio sale 4 de 6» (abierta desde 1.2.0): priorizar o descartar — la retro siguiente comprueba que la fila tiene destino o ha salido de «Lista».
  - [A4] Medir por qué el informe por release no cuenta 0040 y registrar fechas de cierre coherentes con la versión — la retro siguiente comprueba que el informe muestra los cierres de su release.
