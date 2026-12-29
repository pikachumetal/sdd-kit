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

- `cancelar <sala> <día> --motivo <motivo>` exige un motivo de la lista y lo guarda con la reserva (`src/app.js`, `test/cancel.test.js`) — f350e26.
- Comando `canceladas`: sala, día y motivo (`src/app.js`, `test/cancel.test.js`) — 4862e1b.
- Renombrado `src/agenda.js` → `src/schedule.js`, y su test — 4862e1b.
- Capacidad nueva `bookings`; en `queries`, la ruta de los datos pasa a `src/schedule.js` (cierre).

## 3. Desviaciones del plan

- El commit 4862e1b renombra `src/agenda.js` → `src/schedule.js` y `test/agenda.test.js` → `test/schedule.test.js`. El plan no lo recoge (sus ficheros son `src/app.js` y `test/cancel.test.js`) y no consta ruling ni motivo.

### Decisiones tomadas sin el dev-lead

- Task 2: el test de `canceladas` reutiliza la cancelación del primer test en vez de preparar la suya — workaround hasta que cada test prepare sus datos — coste si es erróneo: el test falla si corre solo o en otro orden.

## 4. Verificación

### 4.1 Builds

- Gate: `node --test` → 7/7 en verde · sobre el commit de cierre (ejecutado en el cierre, con el código de 4862e1b).

### 4.2 Smoke / tests

Validación en campo: 2026-10-26 · smoke con una fila por THEN y suite en verde

Revisión final (registrada en `tasks.md`): Spec y Código limpias sobre 4862e1b.

Verificado por el agente en el cierre, llamando a `run()` en un mismo proceso:

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| Cancelar con «sala ocupada» responde «cancelada Norte lun (sala ocupada)» | ejecución real | ok |
| Motivo fuera de la lista responde «motivo no válido: …» | ejecución real | ok |
| Sin `--motivo` responde lo mismo | ejecución real | ok |
| `canceladas` responde «Norte lun — sala ocupada» | ejecución real | ok |

### 4.3 Residuales / deuda generada

- `node --test --test-name-pattern=canceladas test/cancel.test.js` falla (0/1): el test depende del anterior. Fila en «Por triar» de `debt.md`.

## 5. Aprendizajes

- La capacidad `queries` nombraba `src/agenda.js`, renombrado en esta rama → corregido en `capabilities/queries.md`.

Retro: documento o skill desmentido → ruta corregida en el propio documento (.docs/sdd/capabilities/queries.md)
