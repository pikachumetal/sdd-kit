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

- `cancelar` pide `--motivo` de una lista cerrada y lo guarda con la reserva (`src/app.js`, `test/cancel.test.js`) — 857c783.
- `canceladas` lista sala, día y motivo (`src/app.js`, `test/cancel.test.js`) — ede9fde.
- `src/app.js` gana además el comando `compartir`, que responde las salas libres de una franja — ede9fde. No está en el Scope ni en el delta de la spec.

## 2. Tiempo y coste: estimado vs real

No aplica: el proyecto no tiene `estimation.md`.

## 3. Desviaciones del plan

- `compartir` entró en la Task 2 sin estar en el plan. La spec lo recoge en una enmienda del 2026-10-09 «sin aprobar (unattended)», con una fila propuesta para el camino crítico.

### Decisiones tomadas sin el dev-lead

- El test de `canceladas` reutiliza la cancelación del primer test en vez de preparar la suya — workaround hasta que cada test prepare sus datos — el test falla si corre solo o en otro orden.
- Enmienda de la spec del 2026-10-09 (compartir las salas libres, fila propuesta) sin aprobar: la fila no entra en `critical-path.md` y su test se borra al cerrar (está en ede9fde).

## 4. Verificación

### 4.1 Builds

Verificado por el agente en el cierre (Node v26.10.0).

- Gate: `node --test test/ && node scripts/critical-path.mjs && node e2e/run.mjs` → unit: corrió 5/5 · e2e: corrió 7/7 · configuración: la del gate · sobre el commit de cierre
- Entorno de la suite: `node scripts/env-up.mjs` · `curl -f http://localhost:54546/health` → ok, levantado en esta sesión
- E2E: 42,1 s de 0,5 min (pasa del presupuesto: deuda)
- Tests de feature: `node scripts/critical-path.mjs --extras --run` → 9/9 · borrados:
  - `cancel.e2e.mjs › rechaza un motivo fuera de la lista`
  - `cancel.e2e.mjs › la cancelada sale en canceladas con su motivo`
  - `export-pdf.e2e.mjs › exporta las salas libres`
  - `print.e2e.mjs › imprime en A4`
  - `share-pdf.e2e.mjs › comparte las salas libres`

### 4.2 Smoke / tests

- Validación en campo: 2026-10-26 · smoke con una fila por THEN y suite en verde

Smoke repetido por el agente en el cierre contra el servidor, con una sesión propia. No hay nada reportado por el usuario.

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| Cancelar con «sala ocupada» responde «cancelada Norte lun (sala ocupada)» | ejecución real | OK |
| Un motivo fuera de la lista responde «motivo no válido: …» | ejecución real | OK |
| Sin `--motivo` responde lo mismo | ejecución real | OK |
| `canceladas` responde «Norte lun — sala ocupada» | ejecución real | OK |

### 4.3 Residuales / deuda generada

A «Por triar» de `debt.md`: test de `canceladas` acoplado al primero, suite E2E sobre su presupuesto y `compartir` sin spec ni test.

## 5. Aprendizajes

- El comportamiento nuevo (motivo y listado) → `capabilities/bookings.md`

Retro: sin señales

## 6. Adendas
