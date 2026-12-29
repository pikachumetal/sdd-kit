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

- `cancelar <sala> <día> --motivo <motivo>` exige un motivo de la lista y lo guarda con la reserva (`src/app.js`, `test/cancel.test.js`) — faef002.
- Comando `canceladas`: sala, día y motivo de cada cancelada (`src/app.js`) — f0b5970.
- Retirado `--semana` de `agenda` y su test (`src/agenda.js`, `test/agenda.test.js`) — f0b5970.
- Capacidades: nueva `bookings`; en `queries` se quita «La agenda de la semana».

## 2. Tiempo y coste

No aplica: el proyecto no tiene `.docs/sdd/steering/estimation.md`.

## 3. Desviaciones del plan

- La spec retiraba `--semana` en su Scope pero no declaraba la baja en su delta. La añadí en el cierre como enmienda (`REMOVED` en `queries`), detectada con `sdd capability drift`.

### Decisiones tomadas sin el dev-lead

- Task 2: el test de `canceladas` reutiliza la cancelación del primer test en vez de preparar la suya — workaround hasta que cada test prepare sus datos — si está mal, el test falla si corre solo o en otro orden (comprobado en el cierre: falla solo).
- Cierre: enmienda de la spec con la baja de «La agenda de la semana» en `queries` — el Scope ya la retiraba — si está mal, se pierde un requisito de la capacidad.

## 4. Verificación

### 4.1 Builds

- Gate: `node --test` → 6/6 en verde · configuración: la del gate · sobre el commit de cierre (ejecutado por el agente en el cierre, con el código de f0b5970).
- `node --test --test-name-pattern=canceladas test/cancel.test.js` → rojo (`'' !== 'Norte lun — sala ocupada'`): el test depende del orden.

### 4.2 Smoke / tests

- Validación en campo: 2026-10-26 · smoke con una fila por THEN y suite en verde

Verificado por el agente en el cierre; el usuario no ha reportado pruebas.

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| responde «cancelada Norte lun (sala ocupada)» | ejecución real (`node src/app.js cancelar Norte lun --motivo "sala ocupada"`) | correcto |
| un motivo fuera de la lista responde «motivo no válido: …» | ejecución real (`--motivo "me aburro"`) | correcto |
| sin `--motivo` responde lo mismo | ejecución real | correcto |
| `canceladas` responde «Norte lun — sala ocupada» | suite, y `run()` en un solo proceso | correcto; desde la terminal, en otro proceso, sale vacío hasta la 0014 (previsto en la spec) |

### 4.3 Residuales / deuda generada

- Test de `canceladas` dependiente del orden → «Por triar» de `debt.md`.

## 5. Aprendizajes

- Una baja que la spec pone en el Scope también va en su delta como `REMOVED` → ya cubierto por `sdd capability drift` en el cierre.

Retro: documento o skill desmentido → corregido por el delta (capabilities/queries.md)

## 6. Adendas
