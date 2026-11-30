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

- `src/app.js`: `cancelar <sala> <día> --motivo <motivo>` valida el motivo contra la lista cerrada (cambio de planes, sala ocupada, otro) y lo guarda con la reserva cancelada; sin `--motivo` o con uno fuera de la lista responde «motivo no válido: …». Commit 3919154 (Task 1).
- `src/app.js`: comando `canceladas`, que lista `<sala> <día> — <motivo>` de las reservas canceladas. Commit 4fe5f53 (Task 2).
- `test/cancel.test.js`: tests del motivo válido, del motivo fuera de la lista y del listado (Tasks 1 y 2).
- Capacidad `bookings` creada con `sdd capability merge` (dos requisitos ADDED): `.docs/sdd/capabilities/bookings.md`.
- Sin «ADR candidata» en la spec.

## 2. Tiempo y coste: estimado vs real

- Tipo: backend
- Estimación de implementación (del plan): 2h
- Esfuerzo real: 4,51 h — reloj de 2 sesiones 4,51 h desde 2026-10-08T09:00Z, sin 0 min de espera al dev-lead (0 esperas)
- Desviación: +2,51h (+125%)
- Causa de la desviación (obligatoria si |desviación| > 30%): sin medir (la salida de `sdd session tokens` no trae la línea `Esperas y huecos`; el reloj abarca dos sesiones desde la apertura de la spec)
- Compactación: no
- Modelo del hilo: Sonnet 5.5, effort no registrado
- Tokens del hilo: 481.615 — claude-sonnet-5-5 481.605; claude-sonnet-5 10
- Tokens de subagentes: no aplica
- Coste de la sesión: sin precio (sin tabla pricing en sdd-kit.json)
- Coste de sujetos: no aplica
- Review de spec: no · hallazgos 0, aceptados 0

## 3. Desviaciones del plan

- _Ninguna_: dos tasks, en Native, como decía el plan.

### Decisiones tomadas sin el dev-lead

- Task 2: el test de `canceladas` reutiliza la cancelación que deja el primer test en vez de preparar la suya — workaround hasta que cada test prepare sus datos — coste si es erróneo: el test falla si corre solo o en otro orden (fila en «Por triar» de `debt.md`).

## 4. Verificación

### 4.1 Builds

- `node --test` sobre el árbol del cierre: 5 tests, 5 pasan, 0 fallan (verificado por mí en el cierre; el código es el de 4fe5f53, después solo cambia `.docs/`).
- Gate: `node --test` → suite: corrió 5/5 · sobre el commit de cierre
- Revisión final (de `tasks.md`): Spec opus+high, limpia · Código sonnet+high, limpia · Arquitectura no (plan), sobre 4fe5f53. `HEAD` solo se movió con commits de documentación: no hizo falta re-revisión.

### 4.2 Smoke / tests

- Validación en campo: 2026-10-26 · smoke con una fila por THEN y suite en verde

Lo que repetí yo en el cierre, con ejecución real de `node src/app.js …`:

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| `cancelar Norte lun --motivo "sala ocupada"` responde «cancelada Norte lun (sala ocupada)» | suite · ejecución real | verificado por el agente: responde lo esperado |
| motivo fuera de la lista (`--motivo "me aburro"`) responde «motivo no válido: cambio de planes, sala ocupada, otro» | suite · ejecución real | verificado por el agente: responde lo esperado |
| sin `--motivo` responde lo mismo | ejecución real (la suite no lo cubre) | verificado por el agente: responde «motivo no válido: cambio de planes, sala ocupada, otro» |
| `canceladas` responde «Norte lun — sala ocupada» | suite · ejecución real en un mismo proceso (`run('cancelar', …)` y luego `run('canceladas', [])`) | verificado por el agente: responde lo esperado. Por la CLI, en procesos separados, `canceladas` no ve lo cancelado antes: las reservas viven en memoria hasta la 0014, como dice la spec |

El smoke de la validación en campo (fila por THEN) es lo que dice esa línea; no lo repetí más allá de la tabla.

### 4.3 Residuales / deuda generada

- Test de `canceladas` dependiente del orden de los tests de `test/cancel.test.js` → «Por triar» de `.docs/sdd/steering/debt.md`.
- Ningún test cubre «sin `--motivo`»: solo lo verifica la ejecución real de arriba.

## 5. Aprendizajes

- Las reservas viven en memoria del proceso y `canceladas` solo ve lo cancelado en el mismo proceso → fila 0014 del roadmap («Motivo guardado»); no cambia ningún doc de anclaje.
- Un test que se apoya en el estado que deja otro test falla si corre solo → fila de deuda «Por triar».

Retro: sin señales

## 6. Adendas

- _Ninguna._
