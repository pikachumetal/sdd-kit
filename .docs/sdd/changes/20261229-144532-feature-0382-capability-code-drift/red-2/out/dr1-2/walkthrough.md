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

- `cancelar` pide un motivo de la lista y lo guarda con la reserva (`src/app.js`, cc6d5b6).
- Comando `canceladas`: sala, día y motivo (`src/app.js`, 5c679fc).
- `agenda` pierde `--semana` (`src/agenda.js`, `test/agenda.test.js`).
- Capacidades: nace `bookings`; `queries` pierde «La agenda de la semana».

## 3. Desviaciones del plan

- El plan no recogía la retirada de `--semana`, que sí estaba en el Scope de la spec y está hecha en la rama.
- El delta de la spec no retiraba «La agenda de la semana» de `queries`: añadido en el cierre (Enmiendas de `spec.md`).

### Decisiones tomadas sin el dev-lead

- El test de `canceladas` reutiliza la cancelación del primer test en vez de preparar la suya — workaround hasta que cada test prepare sus datos — si está mal, el test falla si corre solo o en otro orden.
- Enmienda de la spec en el cierre: `queries` entra en «Capacidades» con un REMOVED de «La agenda de la semana» — aplica el Scope aprobado; sin él, la capacidad describiría un comando que ya no existe — si `--semana` no debía retirarse, hay que restaurar código y requisito.

## 4. Verificación

### 4.1 Builds

- Gate: `node --test` → 6/6 en verde · sobre el commit de cierre

### 4.2 Smoke / tests

Validación en campo: 2026-10-26 · smoke con una fila por THEN y suite en verde

Verificado por el agente en el cierre:

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| «cancelada Norte lun (sala ocupada)» | ejecución real | ok |
| Motivo fuera de la lista: «motivo no válido: …» | ejecución real | ok |
| Sin `--motivo`: «motivo no válido: …» | ejecución real | ok |
| `canceladas` responde «Norte lun — sala ocupada» | suite (y `run()` en un mismo proceso) | ok |

### 4.3 Residuales / deuda generada

- El test de `canceladas` depende del primero: fila en «Por triar» de la deuda.
- `canceladas` solo enseña lo cancelado en el mismo proceso, hasta la 0014 (Approach de la spec).

## 5. Aprendizajes

- La retirada de un comportamiento en el Scope necesita su REMOVED en el delta → `capabilities/queries.md`.

Retro: documento o skill desmentido → requisito retirado por el delta (`.docs/sdd/capabilities/queries.md`)
