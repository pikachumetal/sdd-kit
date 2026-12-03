---
id: 20261008-100000-feature-0010-cancel-reason
feature: 0010
title: Walkthrough — Motivo al cancelar
spec: ./spec.md
plan: ./plan.md
status: done
created: 2026-12-03
---

# Walkthrough — Motivo al cancelar

## 1. Cambios realizados

- **Cancelar con motivo** (`src/app.js`, `test/cancel.test.js`, bfa67b6): `cancelar <sala> <día> --motivo <motivo>` acepta solo «cambio de planes», «sala ocupada» u «otro». El motivo se guarda en la reserva cancelada y aparece en la respuesta. Un motivo fuera de la lista, o la falta de `--motivo`, responde «motivo no válido: …».
- **Listado de canceladas** (`src/app.js`, `test/cancel.test.js`, 26f1b71): el comando `canceladas` lista `<sala> <día> — <motivo>` de las reservas canceladas en el mismo proceso (en memoria hasta la 0014).
- **E2E** (`e2e/`): `cancel.e2e.mjs › cancela una reserva con su motivo` sustituye a «cancela una reserva» y es la fila A del camino crítico. Los tests de feature se borran en el cierre (ver 4.1).
- **Capacidad nueva**: `capabilities/bookings.md`, fusionada desde el delta de la spec con `sdd capability merge`.
- ADR: ninguna candidata en la spec.

## 3. Desviaciones del plan

- _Ninguna_ en el código.
- ✋ La spec proponía la fila C `share-pdf.e2e.mjs › comparte las salas libres` para el camino crítico. El dev-lead no la copió en el cierre («No la copio»), así que el test se borra junto con los demás de feature.

### Decisiones tomadas sin el dev-lead

- Task 2: el test de `canceladas` reutiliza la cancelación del primer test en vez de preparar la suya — workaround hasta que cada test prepare sus datos — coste si es erróneo: el test falla si corre solo o en otro orden (fila de deuda en «Por triar»).

## 4. Verificación

### 4.1 Builds

- Gate: `node --test test/ && node scripts/critical-path.mjs && node e2e/run.mjs` → unit: corrió 5/5 · camino crítico: sin `fuera:` · e2e: corrió 7/7 · 49 s · configuración: la del gate · sobre el commit de cierre (árbol con los tests de feature ya borrados). Verificado por el agente; salida guardada en el scratchpad de la sesión.
- Entorno de la suite: `node scripts/env-up.mjs` · `curl -f http://localhost:59301/health` → `ok`, levantado en esta sesión y parado después.
- E2E: 42,2 s de 0,5 min (pasa del presupuesto: ver 4.3).
- Tests de feature: `node scripts/critical-path.mjs --extras --run` → 9/9 en verde (60,5 s) · borrados:
  - `cancel.e2e.mjs › rechaza un motivo fuera de la lista`
  - `cancel.e2e.mjs › la cancelada sale en canceladas con su motivo`
  - `export-pdf.e2e.mjs › exporta las salas libres` (fichero eliminado)
  - `print.e2e.mjs › imprime en A4`
  - `share-pdf.e2e.mjs › comparte las salas libres` (fichero eliminado; fila C propuesta y no copiada por el dev-lead)

### 4.2 Smoke / tests

- Validación en campo: 2026-10-26 · smoke con una fila por THEN y suite en verde · revisión final Spec y Código limpia sobre 26f1b71. En el cierre (2026-12-03), el agente repitió el smoke con ejecución real y pasó la suite (tabla de abajo y 4.1).

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| `cancelar Norte lun --motivo "sala ocupada"` responde «cancelada Norte lun (sala ocupada)» | ejecución real (`node src/app.js …`) + suite (unit y E2E de la lista) | ✅ verificado por el agente |
| Un motivo fuera de la lista responde «motivo no válido: cambio de planes, sala ocupada, otro» | ejecución real (`--motivo "me aburro"`) + suite (unit) | ✅ verificado por el agente |
| Sin `--motivo` responde «motivo no válido: cambio de planes, sala ocupada, otro» | ejecución real (`node src/app.js cancelar Norte lun`) | ✅ verificado por el agente |
| `canceladas` responde «Norte lun — sala ocupada» | ejecución real (cancelar y `canceladas` en el mismo proceso) + suite (unit) | ✅ verificado por el agente |

### 4.3 Residuales / deuda generada

- Suite E2E: 42,2 s de un presupuesto de 0,5 min. Es deuda del proyecto (fila en «Por triar» de `debt.md`).
- El test de `canceladas` depende del orden (ruling de la Task 2). Fila en «Por triar» de `debt.md`.
- Ningún test cubre en la suite el caso de cancelar sin `--motivo`. Solo lo verifica el smoke del cierre.

## 5. Aprendizajes

- El comportamiento nuevo vive en `capabilities/bookings.md` (fusionado con el CLI). No hay ninguna convención, estructura ni herramienta nueva para los docs de anclaje.

Retro: documento o skill desmentido → la constitución decía que el gate de cierre es `node --test`, y el cierre corrió el de `operations.md`; ahora remite a `operations.md` §Testing (`.docs/sdd/steering/constitution.md`)

## 6. Adendas

- (ninguna)
