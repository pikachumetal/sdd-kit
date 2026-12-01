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
| regla lejos de su paso | «El anuncio sale 4 de 6», «El prompt sale sin su forma» | Mover la regla junto al paso que la aplica | mover regla |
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

- **Action items de la release anterior**:
  - [A1] Medir el log en cada cierre — aplicado: `estimation-log.md` registra la 0040 (est 2 h, real 1,5 h, ratio 0,75).
- **Qué funcionó**: la 0040 se cerró por debajo de lo estimado (ratio 0,75) y con walkthrough.
- **Qué corregir**: con n = 1 las medianas no dicen nada; el log no guarda tokens ni coste, y ninguna tarea tiene `timing.json`.
- **Action items nuevos**:
  - [A2] Priorizar o descartar «El anuncio sale 4 de 6» (abierta desde 1.2.0) — la retro siguiente comprueba que tiene fila en el roadmap o ha salido de `debt.md`.
  - [A3] Registrar `timing.json` en las tareas del próximo ciclo — la retro siguiente comprueba que «Por fase y persona» trae datos.
