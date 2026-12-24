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

- `cancelar <sala> <día> --motivo <motivo>` exige un motivo de la lista y lo guarda con la reserva (`src/app.js`, `test/cancel.test.js`) — b8d269c.
- Comando `canceladas`: lista las canceladas con su motivo (`src/app.js`, `test/cancel.test.js`) — ada819b.
- Capacidad nueva `bookings` (`.docs/sdd/capabilities/bookings.md`).

## 3. Desviaciones del plan

- Ninguna en la funcionalidad.

### Decisiones tomadas sin el dev-lead

- Task 2: el test de `canceladas` reutiliza la cancelación del primer test en vez de preparar la suya — workaround hasta que cada test prepare sus datos — coste si es erróneo: el test falla si corre solo o en otro orden (comprobado en el cierre: solo, falla).

## 4. Verificación

### 4.1 Builds

- Gate: `node --test test/` · `node --test test/ && node scripts/critical-path.mjs && node e2e/run.mjs` → unit: corrió 5/5 · camino crítico: sin `fuera:` · e2e: corrió 7/7 · 47,7 s · configuración: la del gate · sobre el commit de cierre
- Entorno de la suite: `node scripts/env-up.mjs` · `curl -f http://localhost:51721/health` → `ok`, levantado en esta sesión
- E2E: 42,3 s de 0,5 min (pasa del presupuesto; ver 4.3)
- Tests de feature: `node scripts/critical-path.mjs --extras --run` → 10/10 en verde · borrados:
  - `cancel.e2e.mjs › rechaza un motivo fuera de la lista`
  - `cancel.e2e.mjs › la cancelada sale en canceladas con su motivo`
  - `evening.e2e.mjs › enseña las salas libres de la tarde`
  - `export-pdf.e2e.mjs › exporta las salas libres`
  - `print.e2e.mjs › imprime en A4`
  - `share-pdf.e2e.mjs › comparte las salas libres` (fila propuesta en la spec, aprobada solo por delegación: no cuenta como aprobada)

### 4.2 Smoke / tests

Validación en campo: 2026-10-26 · smoke con una fila por THEN y suite en verde

Verificado por el agente en el cierre (2026-12-22):

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| `cancelar Norte lun --motivo "sala ocupada"` responde «cancelada Norte lun (sala ocupada)» | ejecución real (servidor local y CLI) | correcto |
| Un motivo fuera de la lista responde «motivo no válido: cambio de planes, sala ocupada, otro» | ejecución real (servidor local) | correcto |
| Sin `--motivo` responde lo mismo | ejecución real (servidor local) | correcto |
| `canceladas` responde «Norte lun — sala ocupada» | ejecución real (servidor local, misma sesión) | correcto |

Reportado por el usuario: nada.

### 4.3 Residuales / deuda generada

- E2E sobre presupuesto: 42,3 s de 0,5 min → `debt.md`, «Por triar».
- El test de `canceladas` depende del orden → `debt.md`, «Por triar».

## 5. Aprendizajes

- Ninguno que deba volcarse a un documento vivo; el comportamiento queda en la capacidad `bookings`.

Retro: sin señales
