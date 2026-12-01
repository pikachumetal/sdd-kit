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
| regla lejos de su paso | «El anuncio sale 4 de 6», «El prompt sale sin su forma» | Mover cada regla al paso donde se aplica, en un solo cambio | mover regla |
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

- **Action items de la retro más nueva que los tenga** (v1.3.0):
  - [A1] Medir el log en cada cierre — aplicado: `estimation-log.md` registra 0040 (est 2 h, real 1,5 h).
- **Qué funcionó**: el log de estimación se rellenó en el cierre de 0040; el corte salió con suite verde y roadmap válido.
- **Qué corregir**: n = 1, así que el ratio 0,75 es solo orientativo; la deuda «regla lejos de su paso» sigue acumulando filas sin destino; el smoke quedó pendiente.
- **Action items nuevos**:
  - [A2] Decidir destino (fila o descarte) de las filas `sin fila` de «regla lejos de su paso» — la retro siguiente comprueba que ninguna siga sin destino.
  - [A3] Registrar timing.json en cada tarea — el informe de la retro siguiente muestra «Por fase y persona» con datos.
  - [A4] Hacer el smoke de 1.4.0 y anotarlo en el changelog — la línea `smoke:` deja de decir `pendiente`.
