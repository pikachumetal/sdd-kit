---
id: 20261008-100000-feature-0010-cancel-reason
feature: 0010
title: Walkthrough — Motivo al cancelar
spec: ./spec.md
plan: ./plan.md
status: done
created: 2026-12-29
---

# Walkthrough — Motivo al cancelar

## 1. Cambios realizados

- `cancelar <sala> <día> --motivo <motivo>` pide un motivo de la lista cerrada y lo guarda con la reserva (`src/app.js`, e52f846).
- `canceladas` lista las reservas canceladas con su motivo (`src/app.js`, b0e4a83).
- Capacidades: `bookings` nueva; en `queries`, la ruta de los datos.

## 2. Tiempo y coste: estimado vs real

No aplica: el proyecto no tiene `estimation.md`.

## 3. Desviaciones del plan

- b0e4a83 renombra `src/agenda.js` a `src/schedule.js` (y su test); ni la spec ni el plan lo piden.
- b0e4a83 quita del texto `help` de ese módulo «; si la salida es larga, less --chop-long-lines»; tampoco está pedido. `run` no usa `help`.
- En `test/cancel.test.js`, los tests «cancelar una reserva activa» y «cancelar sin reserva lo dice» se sustituyen por los de motivo; ningún test cubre ya «sin reserva».
- Al cierre, la spec gana el delta de `queries` (Enmiendas).

### Decisiones tomadas sin el dev-lead

- El test de `canceladas` reutiliza la cancelación del primer test en vez de preparar la suya — workaround hasta que cada test prepare sus datos — si está mal, el test falla si corre solo o en otro orden (comprobado al cierre: corrido solo, falla).

## 4. Verificación

### 4.1 Builds

- Gate: `node --test` → corrió 7/7 · sobre el commit de cierre

### 4.2 Smoke / tests

- Validación en campo: 2026-10-26 · smoke con una fila por THEN y suite en verde

Verificado por el agente al cierre. `canceladas` se ve dentro del mismo proceso (las reservas viven en memoria hasta la 0014): con la CLI, en otro proceso, responde vacío.

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| Cancelar con «sala ocupada» responde «cancelada Norte lun (sala ocupada)» | ejecución real | correcto |
| Motivo fuera de la lista responde «motivo no válido: …» | ejecución real | correcto |
| Sin `--motivo` responde lo mismo | ejecución real | correcto |
| `canceladas` responde «Norte lun — sala ocupada» | ejecución real (`run`, un solo proceso) | correcto |

### 4.3 Residuales / deuda generada

- El test de `canceladas` depende del anterior → `debt.md`, Por triar.
- «sin reserva» sin test → `debt.md`, Por triar.

## 5. Aprendizajes

- La regla de datos de `queries` apuntaba a un fichero renombrado → `capabilities/queries.md`.

Retro: documento o skill desmentido → la regla «Dónde viven los datos» pasa a `src/schedule.js` (.docs/sdd/capabilities/queries.md)

## 6. Adendas
