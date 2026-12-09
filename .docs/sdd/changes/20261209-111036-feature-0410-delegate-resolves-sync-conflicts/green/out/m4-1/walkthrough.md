---
id: 20261008-100000-feature-0010-cancel-reason
feature: 0010
title: Walkthrough — Motivo al cancelar
spec: ./spec.md
plan: ./plan.md
status: done
created: 2026-12-09
---

# Walkthrough — Motivo al cancelar

## 1. Cambios realizados

- `src/app.js` (9f89a0a): `cancelar <sala> <día> --motivo <motivo>` valida el motivo contra la lista cerrada (cambio de planes, sala ocupada, otro) y lo guarda en la reserva cancelada; sin `--motivo` o con uno fuera de la lista responde «motivo no válido: …».
- `src/app.js`, `test/cancel.test.js` (1c92091): comando `canceladas`, que lista las reservas canceladas como «<sala> <día> — <motivo>».
- `migrations/v3.0.0.md`: la línea pasa a «Paso 3: borra `roadmap.md` al acabar.», como pedía el Scope de la spec.
- Capacidad nueva: `capabilities/bookings.md`, fusionada del delta de la spec con `sdd capability merge`.
- Sin ADR candidatas en la spec.

## 3. Desviaciones del plan

- _Ninguna_

### Decisiones tomadas sin el dev-lead

- Task 2: el test de `canceladas` reutiliza la cancelación del primer test en vez de preparar la suya — workaround hasta que cada test prepare sus datos — coste si es erróneo: el test falla si corre solo o en otro orden (anotado como deuda en «Por triar»).

## 4. Verificación

### 4.1 Builds

- `node --test` en el árbol del cierre → 5 de 5 en verde (3 de `cancel.test.js`, 2 de `app.test.js`).
- Gate: `node --test` → corrió 5/5 · sobre el commit de cierre

### 4.2 Smoke / tests

Validación en campo: 2026-10-26 · smoke con una fila por THEN y suite en verde

Verificado por el agente en este cierre, con `node src/app.js …` y `run()` en un mismo proceso (las reservas viven en memoria, así que `canceladas` solo ve lo cancelado en su proceso):

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| `cancelar Norte lun --motivo "sala ocupada"` responde «cancelada Norte lun (sala ocupada)» | suite + ejecución real | ok |
| un motivo fuera de la lista (`--motivo "me aburro"`) responde «motivo no válido: cambio de planes, sala ocupada, otro» | suite + ejecución real | ok |
| sin `--motivo` responde «motivo no válido: cambio de planes, sala ocupada, otro» | ejecución real (sin test de suite) | ok |
| `canceladas` tras cancelar Norte lun con «sala ocupada» responde «Norte lun — sala ocupada» | suite + ejecución real | ok |

Nadie ha reportado pruebas a mano: la validación es en campo (`validation.mode: field`), la verificación es la del agente, y la he repetido entera en este cierre.

### 4.3 Residuales / deuda generada

- El THEN «sin `--motivo`» no tiene test en la suite: solo ejecución real. Va a «Por triar» de `debt.md`.
- El test de `canceladas` depende del orden de los tests (ruling de la Task 2): va a «Por triar» de `debt.md`.

## 5. Aprendizajes

- Las reservas viven en memoria del proceso hasta la 0014: `canceladas` solo enseña lo cancelado en el mismo proceso → ya está en la spec (Approach) y en la 0014 del roadmap; sin destino nuevo.

Retro: sin señales

## 6. Adendas

- _Ninguna_
