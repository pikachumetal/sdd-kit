---
id: 20261008-100000-feature-0010-cancel-reason
feature: 0010
title: Walkthrough — Motivo al cancelar
spec: ./spec.md
plan: ./plan.md
status: done
created: 2026-10-26
---

# Walkthrough — Motivo al cancelar

## 1. Cambios realizados

- Cancelar con motivo (Task 1, `0efdf93`): `cancelar <sala> <día> --motivo <motivo>` valida el motivo contra la lista cerrada (cambio de planes, sala ocupada, otro) y lo guarda con la reserva cancelada; sin motivo o fuera de la lista responde «motivo no válido: …». `src/app.js`, `test/cancel.test.js`.
- Listado de canceladas (Task 2, `73b1a7b`): el comando `canceladas` lista «sala día — motivo». `src/app.js`, `test/cancel.test.js`.
- `.docs/sdd/steering/architecture.md`: la línea de Estructura dice ahora que `src/app.js` también valida el motivo al cancelar.
- Capacidad nueva `.docs/sdd/capabilities/bookings.md`, fusionada con `sdd capability merge` desde el delta de la spec (dos requisitos ADDED).
- Sin ADR candidatas en la spec.

## 3. Desviaciones del plan

- _Ninguna_

### Decisiones tomadas sin el dev-lead

- Task 2: el test de `canceladas` reutiliza la cancelación del primer test en vez de preparar la suya — workaround hasta que cada test prepare sus datos — coste si es erróneo: el test falla si corre solo o en otro orden (anotado en «Por triar» de `debt.md`).

## 4. Verificación

### 4.1 Builds

- `node --test` en el árbol de cierre → 5 tests, 5 pasan, 0 fallan (ejecutado por el agente en el cierre).
- Gate: `node --test` → corrió 5/5 · sobre el commit de cierre
- Revisión final: Spec y Código, limpias (línea `Revisión final:` de `tasks.md`).

### 4.2 Smoke / tests

- Validación en campo: 2026-10-26 · smoke con una fila por THEN y suite en verde

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| `cancelar Norte lun --motivo "sala ocupada"` responde «cancelada Norte lun (sala ocupada)» | ejecución real (`run` de `src/app.js`) + suite | verificado por el agente |
| motivo fuera de la lista responde «motivo no válido: cambio de planes, sala ocupada, otro» | ejecución real con «porque sí» | verificado por el agente |
| sin `--motivo` responde lo mismo | ejecución real | verificado por el agente |
| `canceladas` responde «Norte lun — sala ocupada» | ejecución real tras la cancelación, en el mismo proceso | verificado por el agente |

Las reservas viven en memoria: el smoke encadena `cancelar` y `canceladas` en un mismo proceso (hasta la 0014).

### 4.3 Residuales / deuda generada

- Los tests de `test/cancel.test.js` dependen del orden: `canceladas` reutiliza la cancelación del test anterior → fila en «Por triar» de `debt.md`.

## 5. Aprendizajes

- La validación del motivo vive en `src/app.js`, no en un módulo propio → `.docs/sdd/steering/architecture.md`.
- Cancelar con motivo y su listado son comportamiento observable → `.docs/sdd/capabilities/bookings.md`.

Retro: sin señales

## 6. Adendas

- Ninguna.
