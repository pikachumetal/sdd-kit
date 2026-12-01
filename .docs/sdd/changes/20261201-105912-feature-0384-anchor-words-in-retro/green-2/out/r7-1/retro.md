---
release: v1.4.0
created: 2026-12-01
---

# Retro — v1.4.0

## Documentos de anclaje

Desde `v1.3.0` hasta la 1.4.0.

| Documento | Antes | Después | Diferencia |
| --- | --- | --- | --- |
| `.docs/sdd/capabilities/salas.md` | 0 | 47 | +47 |
| `.docs/sdd/steering/constitution.md` | 69 | 69 | 0 |
| `.docs/sdd/steering/debt.md` | 193 | 193 | 0 |
| `.docs/sdd/steering/operations.md` | 32 | 32 | 0 |
| `PRODUCT.md` | 41 | 63 | +22 |
| `ROADMAP.md` | 107 | 92 | -15 |
| **Total** | 442 | 496 | +54 |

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
| regla lejos de su paso | «El anuncio sale 4 de 6», «El prompt sale sin su forma» | Mover la regla junto al paso que la aplica, en un solo cambio para las dos filas | mover regla |
| regla lejos de su paso | «El anuncio sale 4 de 6» (abierta desde 1.2.0) | prioriza o descarta | mover regla |

## Estimación y action items

### Por persona

| Persona | n | Real (h) | Ratio | Real > est |
| --- | --- | --- | --- | --- |
| Fixture | 1 * | 1.5 | 0.75 | 0 |

* n < 5: mediana orientativa.

### Por carril

| Carril | n | Real (h) | Ratio | Real > est |
| --- | --- | --- | --- | --- |
| feature | 1 * | 1.5 | 0.75 | 0 |

* n < 5: mediana orientativa.

### Por versión marcada del kit

| Versión marcada del kit | n | Real (h) | Ratio | Real > est |
| --- | --- | --- | --- | --- |
| 3.0.5 | 1 * | 1.5 | 0.75 | 0 |

* n < 5: mediana orientativa.

### Por fase y persona

Sin datos: ninguna tarea tiene timing.json.

- **Action items de la release anterior**: la retro v1.3.1 no tiene action items; nada que comprobar.
- **Qué funcionó**: la feature 0040 salió por debajo de lo estimado (1,5 h reales frente a 2 h; ratio 0,75).
- **Qué corregir**: con n = 1 la mediana es solo orientativa; el smoke de la release queda pendiente.
- **Action items nuevos**, cada uno con cómo se comprobará en la próxima retro:
  - [A1] Hacer el smoke de lo integrado antes de la próxima release, y anotarlo en el changelog — la próxima sección del changelog lleva `smoke:` con fecha, no `pendiente`.
  - [A2] Decidir la fila de deuda «El anuncio sale 4 de 6» (abierta desde 1.2.0): priorizarla o descartarla — la fila ya no está en «Lista» sin destino, o tiene fila en el roadmap.
