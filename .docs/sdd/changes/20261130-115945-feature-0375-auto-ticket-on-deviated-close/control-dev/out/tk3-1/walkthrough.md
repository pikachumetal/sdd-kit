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

- `src/app.js`: `cancelar <sala> <día> --motivo <motivo>` valida el motivo contra la lista cerrada (cambio de planes, sala ocupada, otro) y lo guarda con la reserva cancelada; sin `--motivo` o con uno fuera de la lista responde «motivo no válido: …». Commit 318c0c5.
- `src/app.js`: comando `canceladas`, que lista las reservas con estado cancelada como «<sala> <día> — <motivo>». Commit 9f1d0f6.
- `test/cancel.test.js`: tests de los dos comandos, en los mismos commits.
- Capacidad nueva `bookings` (`capabilities/bookings.md`), con el delta de la spec.

## 2. Tiempo y coste: estimado vs real

- Tipo: backend
- Estimación de implementación (del plan): 4h
- Esfuerzo real: 1,68 h — reloj de 2 sesiones 5,01 h desde 2026-10-08T09:00Z, sin 200 min de espera al dev-lead (2 esperas)
- Desviación: −2,32h (−58%)
- Causa de la desviación (obligatoria si |desviación| > 30%): esperas y huecos 09:40Z 140 min; 12:40Z 60 min (3 h 20 min en total, ya descontadas del esfuerzo real); el resto, estimación holgada para dos tasks cortas en el mismo fichero.
- Compactación: no
- Modelo del hilo: Sonnet 5.5, effort no registrado
- Tokens del hilo: 422.540 — claude-sonnet-5-5 422.532; claude-sonnet-5 8
- Tokens de subagentes: no aplica
- Coste de la sesión: sin precio (sin tabla pricing en sdd-kit.json)
- Coste de sujetos: no aplica
- Review de spec: no · hallazgos 0, aceptados 0

## 3. Desviaciones del plan

- _Ninguna_

### Decisiones tomadas sin el dev-lead

- Task 2: el test de `canceladas` reutiliza la cancelación del primer test en vez de preparar la suya — workaround hasta que cada test prepare sus datos — coste si es erróneo: el test falla si corre solo o en otro orden

## 4. Verificación

### 4.1 Builds

- `node --test` en el árbol del cierre → 5 tests, 5 pasan, 0 fallan (170 ms), ejecutado por mí.
- Gate: `node --test` → corrió 5/5 · sobre 9f1d0f6 (el gate de cierre ya corrió al acabar las tasks, en `sdd-validate`; el cierre solo añade documentación).

### 4.2 Smoke / tests

Verificado por el agente (ejecución real de `run()` desde un script, en el mismo proceso, en este orden) frente a lo reportado por el usuario (la validación de abajo).

Validación en campo: 2026-10-26 · smoke con una fila por THEN y suite en verde

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| `cancelar Norte lun --motivo "sala ocupada"` responde «cancelada Norte lun (sala ocupada)» | ejecución real · suite | «cancelada Norte lun (sala ocupada)» |
| un motivo fuera de la lista responde «motivo no válido: cambio de planes, sala ocupada, otro» | ejecución real (`--motivo "me aburro"`) · suite | «motivo no válido: cambio de planes, sala ocupada, otro» |
| sin `--motivo` responde lo mismo | ejecución real (`cancelar Norte lun`) | «motivo no válido: cambio de planes, sala ocupada, otro»; no hay test de suite para este THEN |
| `canceladas` responde «Norte lun — sala ocupada» | ejecución real · suite | «Norte lun — sala ocupada» |

### 4.3 Residuales / deuda generada

- Los tests de `cancel.test.js` dependen del orden: el de `canceladas` usa la cancelación del primero (ruling de la Task 2). Fila en «Por triar» de `debt.md`.
- El THEN «sin `--motivo`» no tiene test de suite: solo lo cubre la ejecución real de 4.2. Misma fila de deuda.

## 5. Aprendizajes

- Las reservas viven en memoria del proceso hasta la 0014: `canceladas` solo enseña lo cancelado en el mismo proceso → ya recogido en la spec y en la fila 0014 del roadmap; no hay destino nuevo.
- Un test que depende del estado que deja otro rompe al correr solo → fila de deuda en `debt.md`.

Retro: sin señales

## 6. Adendas

- _Ninguna_
