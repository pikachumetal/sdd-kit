---
id: 20261008-100000-feature-0010-cancel-reason
feature: 0010
title: Walkthrough — Motivo al cancelar
spec: ./spec.md
plan: ./plan.md
status: done
created: 2026-12-28
---

# Walkthrough — Motivo al cancelar

## 1. Cambios realizados

- `src/app.js`: `cancelar` exige `--motivo` de la lista cerrada y lo guarda con la reserva (2c4e6ff).
- `src/app.js`: comando `canceladas`, con sala, día y motivo (be3d53f).
- `test/cancel.test.js`: casos del motivo y del listado (2c4e6ff, be3d53f).
- `.docs/sdd/steering/architecture.md`: el fichero de entrada también valida el motivo.
- `.docs/sdd/capabilities/bookings.md`: capacidad nueva, fusionada en el cierre.

## 2. Tiempo y coste: estimado vs real

- No aplica: el proyecto no tiene `.docs/sdd/steering/estimation.md`.

## 3. Desviaciones del plan

- La línea de `architecture.md` se añadió al Scope de la spec ya aprobada, sin entrada en «Enmiendas».

### Decisiones tomadas sin el dev-lead

- Task 2: el test de `canceladas` reutiliza la cancelación del primer test en vez de preparar la suya — workaround hasta que cada test
  prepare sus datos — coste si es erróneo: el test falla si corre solo o en otro orden.

## 4. Verificación

### 4.1 Builds

- Verificado por el agente en el cierre, sobre el mismo código que el commit de cierre: `node --test` → 5/5 en verde.
- El gate de cierre de la validación consta como «suite en verde», sin línea `Gate:`, duración ni sha.

### 4.2 Smoke / tests

Validación en campo: 2026-10-26 · smoke con una fila por THEN y suite en verde

Las filas de abajo las ha verificado el agente en el cierre; el usuario no ha reportado pruebas propias.

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| Responde «cancelada Norte lun (sala ocupada)» | ejecución real | correcto |
| Motivo fuera de la lista: «motivo no válido: …» | ejecución real | correcto |
| Sin `--motivo`: el mismo mensaje | ejecución real | correcto |
| `canceladas` responde «Norte lun — sala ocupada» | ejecución real (`run()` en un mismo proceso) | correcto |

Desde la terminal, `canceladas` en otro proceso no lista nada: las reservas viven en memoria hasta la 0014, como dice la spec.

### 4.3 Residuales / deuda generada

- El test de `canceladas` depende del primero: con `--test-name-pattern=canceladas` falla (verificado). Fila en `debt.md`, «Por triar».

## 5. Aprendizajes

- El cambio estructural (el motivo se valida en el fichero de entrada) → `steering/architecture.md`.
- El comportamiento del motivo y del listado → `capabilities/bookings.md`.

Retro: sin señales

## 6. Adendas
