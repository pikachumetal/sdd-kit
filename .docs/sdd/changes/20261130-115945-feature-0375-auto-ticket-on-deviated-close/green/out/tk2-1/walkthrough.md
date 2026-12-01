---
id: 20261008-100000-feature-0010-cancel-reason
feature: 0010
title: Walkthrough — Motivo al cancelar
spec: ./spec.md
plan: ./plan.md
status: done
created: 2026-11-30
---

# Walkthrough — Motivo al cancelar

## 1. Cambios realizados

- `src/app.js`, `test/cancel.test.js` (3e5d1df): `cancelar <sala> <día> --motivo <motivo>` valida el motivo contra la lista cerrada (cambio de planes, sala ocupada, otro), lo guarda en la reserva cancelada y responde «cancelada Norte lun (sala ocupada)». Un motivo fuera de la lista, o sin `--motivo`, responde «motivo no válido: cambio de planes, sala ocupada, otro».
- `src/app.js`, `test/cancel.test.js` (7298f11): comando `canceladas`, que lista las reservas canceladas como «Norte lun — sala ocupada».
- `.docs/sdd/capabilities/bookings.md`: capacidad nueva, con los dos requisitos de la spec (fusionada con `sdd capability merge`).
- Sin ADR candidatas en la spec.

## 2. Tiempo y coste: estimado vs real

- Tipo: backend
- Estimación de implementación (del plan): 2h
- Esfuerzo real: 4,53 h — reloj de 2 sesiones 4,53 h desde 2026-10-08T09:00Z, sin 0 min de espera al dev-lead (0 esperas)
- Desviación: +2,53h (+126%)
- Causa de la desviación (obligatoria si |desviación| > 30%): sin medir (la línea `Esperas y huecos` marca 0 min y 0 esperas; el reloj de 2 sesiones cuenta el tiempo entre la apertura de la spec y el cierre, no trabajo activo: `timing.json` da 16 200 s de agente en la fase de apertura)
- Compactación: no
- Modelo del hilo: Sonnet 5.5, effort no registrado
- Tokens del hilo: 372.766 — claude-sonnet-5-5 372.756; claude-sonnet-5 10
- Tokens de subagentes: no aplica
- Coste de la sesión: sin precio (sin tabla pricing en sdd-kit.json)
- Coste de sujetos: no aplica
- Review de spec: no · hallazgos 0, aceptados 0

## 3. Desviaciones del plan

- _Ninguna_. Dos tasks, Native, como decía el plan.

### Decisiones tomadas sin el dev-lead

- Task 2: el test de `canceladas` reutiliza la cancelación del primer test en vez de preparar la suya — workaround hasta que cada test prepare sus datos — coste si es erróneo: el test falla si corre solo o en otro orden (fila en «Por triar» de `debt.md`).

## 4. Verificación

### 4.1 Builds

- `node --test` sobre el árbol del cierre (el código es el de 7298f11; después solo hay documentación) → 5 tests, 5 pasan, 0 fallan.
- Gate: `node --test` → 5/5 · sobre el commit de cierre (el código no cambia desde 7298f11) · configuración: la del gate del plan.

### 4.2 Smoke / tests

Validación en campo: 2026-10-26 · smoke con una fila por THEN y suite en verde

Verificado por el agente en el cierre, con `ejecución real` (`node src/app.js …`); nada de esto es reportado por el usuario.

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| `cancelar Norte lun --motivo "sala ocupada"` responde «cancelada Norte lun (sala ocupada)» | ejecución real · suite | ok |
| Un motivo fuera de la lista (`--motivo "me aburro"`) responde «motivo no válido: cambio de planes, sala ocupada, otro» | ejecución real · suite | ok |
| Sin `--motivo` responde lo mismo | ejecución real | ok; sin test propio en la suite |
| `canceladas` responde «Norte lun — sala ocupada» | suite · ejecución real en un solo proceso (`run('cancelar', …)` y luego `run('canceladas', [])`) | ok; lanzado como comando suelto (`node src/app.js canceladas`) no imprime nada, porque las reservas viven en la memoria del proceso hasta la 0014, como dice la spec |

### 4.3 Residuales / deuda generada

- El test de `canceladas` depende del primer test (ruling de la Task 2): «Por triar» de `debt.md`.
- «Sin `--motivo`» no tiene test en `test/cancel.test.js`: queda cubierto solo por el smoke de esta sesión. Se anota en la misma fila de deuda.

## 5. Aprendizajes

- Las reservas viven en memoria del proceso, con un `status` (`active`, `cancelled`, `voided`) y el motivo en la reserva cancelada, hasta la 0014 → `steering/architecture.md`.
- El comportamiento de cancelar con motivo y del listado → `capabilities/bookings.md`.

Retro: sin señales
