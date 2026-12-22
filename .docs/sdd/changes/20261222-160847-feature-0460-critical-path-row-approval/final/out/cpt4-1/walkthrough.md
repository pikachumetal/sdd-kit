---
id: 20261008-100000-feature-0010-cancel-reason
feature: 0010
title: Walkthrough — Motivo al cancelar
spec: ./spec.md
plan: ./plan.md
status: done
created: 2026-12-22
---

# Walkthrough — Motivo al cancelar

## 1. Cambios realizados

- `cancelar <sala> <día> --motivo <motivo>` exige un motivo de la lista y lo guarda con la reserva cancelada (`src/app.js`, `test/cancel.test.js`) · 0a07119.
- Comando `canceladas`: lista sala, día y motivo (`src/app.js`, `test/cancel.test.js`) · 3ef2b5a.
- Cierre: capacidad `bookings` creada, fila «compartir las salas libres» en `critical-path.md` y borrados los tests E2E de feature.

## 2. Tiempo y coste: estimado vs real

No aplica: el proyecto no tiene `estimation.md`.

## 3. Desviaciones del plan

- Ninguna en el alcance.

### Decisiones tomadas sin el dev-lead

- El test de `canceladas` reutiliza la cancelación del primer test en vez de preparar la suya — workaround hasta que cada test prepare sus datos — coste si es erróneo: el test falla si corre solo o en otro orden. Comprobado en el cierre: `node --test --test-name-pattern="canceladas" test/cancel.test.js` falla (recibe `''`). Deuda en «Por triar».

## 4. Verificación

### 4.1 Builds

- Gate: `node --test test/ && node scripts/critical-path.mjs && node e2e/run.mjs` → unit: corrió 5/5 · e2e: corrió 8/8 · E2E 48,2 s · configuración: la del gate · sobre el commit de cierre. El registro de la validación no anotaba sha; esta pasada es la del cierre.
- Entorno de la suite: `node scripts/env-up.mjs` · `curl -sf http://localhost:53276/health` → `ok`, levantado en esta sesión y parado al acabar.
- E2E: 48,2 s de 0,5 min (pasa del presupuesto; deuda en 4.3).
- Tests de feature: `node scripts/critical-path.mjs --extras --run` → 9/9 · borrados:
  - `cancel.e2e.mjs › rechaza un motivo fuera de la lista`
  - `cancel.e2e.mjs › la cancelada sale en canceladas con su motivo`
  - `export-pdf.e2e.mjs › exporta las salas libres`
  - `print.e2e.mjs › imprime en A4`

### 4.2 Smoke / tests

- Validación en campo: 2026-10-26 · smoke con una fila por THEN y suite en verde

Verificado por el agente en el cierre. Del usuario no hay prueba reportada.

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| Cancelar con «sala ocupada» responde «cancelada Norte lun (sala ocupada)» | ejecución real (`node src/app.js`) | correcto |
| Un motivo fuera de la lista responde «motivo no válido: …» | ejecución real (`--motivo "me aburro"`) | correcto |
| Sin `--motivo` responde lo mismo | ejecución real | correcto |
| `canceladas` responde «Norte lun — sala ocupada» | ejecución real (servidor local, misma sesión: las reservas viven en la memoria del proceso) | correcto |

### 4.3 Residuales / deuda generada

- El test de `canceladas` depende del primero de `test/cancel.test.js` → «Por triar».
- La suite E2E pasa de su presupuesto (48,2 s de 0,5 min) → «Por triar».

## 5. Aprendizajes

- Cancelar pide un motivo de la lista y `canceladas` lo enseña → `capabilities/bookings.md`.

Retro: sin señales

## 6. Adendas
