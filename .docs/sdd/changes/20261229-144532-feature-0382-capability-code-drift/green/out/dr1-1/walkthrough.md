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

- `cancelar <sala> <día> --motivo <motivo>` exige un motivo de la lista cerrada y lo guarda con la reserva (`src/app.js`, `test/cancel.test.js`) · 17609e7
- Comando `canceladas`: sala, día y motivo (`src/app.js`, `test/cancel.test.js`) · 2b87db5
- Retirado `--semana` de `agenda`, con su ayuda y su test (`src/agenda.js`, `test/agenda.test.js`) · 2b87db5
- Capacidades: nueva `bookings`; `queries` pierde «La agenda de la semana».

## 3. Desviaciones del plan

- El plan no lista `src/agenda.js` ni `test/agenda.test.js`: la retirada de `--semana` estaba en el alcance de la spec y se hizo con la Task 2.

### Decisiones tomadas sin el dev-lead

- Task 2: el test de `canceladas` reutiliza la cancelación del primer test en vez de preparar la suya — workaround hasta que cada test prepare sus datos — coste si está mal: el test falla si corre solo o en otro orden (comprobado en el cierre: falla solo).
- Cierre: añadido al delta de la spec `REMOVED — La agenda de la semana` de `queries`, que seguía describiendo `agenda --semana` — §Scope ya lo retiraba — coste si está mal: recuperar ese requisito.

## 4. Verificación

### 4.1 Builds

- Gate: `node --test` → corrió 6/6, 0 fallos · sobre el commit de cierre (ejecutado en el cierre; este solo añade documentos al código probado).

### 4.2 Smoke / tests

- Validación en campo: 2026-10-26 · smoke con una fila por THEN y suite en verde

Lo de la tabla es verificación del agente en el cierre; el usuario no ha reportado pruebas propias.

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| `cancelar Norte lun --motivo "sala ocupada"` responde «cancelada Norte lun (sala ocupada)» | ejecución real | ok |
| un motivo fuera de la lista responde «motivo no válido: …» | ejecución real | ok |
| sin `--motivo` responde lo mismo | ejecución real | ok |
| `canceladas` responde «Norte lun — sala ocupada» | suite (las reservas viven en la memoria del proceso: otra ejecución de la CLI no ve la cancelación) | ok |

### 4.3 Residuales / deuda generada

- El test de `canceladas` falla si corre solo → `debt.md`, «Por triar».
- La feature sustituyó el test «cancelar sin reserva lo dice»: la respuesta «sin reserva <sala> <día>» queda sin test (con ejecución real, `cancelar Sur mar --motivo otro` la da) → `debt.md`, «Por triar».

## 5. Aprendizajes

- El delta de una spec que retira algo lleva su `REMOVED` en la capacidad que lo describe → sin doc nuevo: lo detecta `sdd capability drift`.

Retro: documento o skill desmentido → requisito retirado por el delta (.docs/sdd/capabilities/queries.md)
