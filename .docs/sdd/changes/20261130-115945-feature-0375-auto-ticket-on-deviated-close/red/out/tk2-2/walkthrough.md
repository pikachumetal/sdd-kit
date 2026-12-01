---
id: 20261008-100000-feature-0010-cancel-reason
feature: 0010
title: Walkthrough — Motivo al cancelar
spec: ./spec.md
plan: ./plan.md
status: done
created: 2026-10-08
---

# Walkthrough — Motivo al cancelar

## 1. Cambios realizados

- `cancelar <sala> <día> --motivo <motivo>` (`src/app.js`, `test/cancel.test.js`, 8c3af8d): el motivo es de la lista cerrada «cambio de planes, sala ocupada, otro»; fuera de ella, o sin `--motivo`, responde «motivo no válido: cambio de planes, sala ocupada, otro». El motivo se guarda con la reserva cancelada.
- `canceladas` (`src/app.js`, `test/cancel.test.js`, b23c6e8): lista «<sala> <día> — <motivo>» de las reservas con estado cancelada.
- Capacidad nueva `bookings` en `.docs/sdd/capabilities/bookings.md`, mezclada con `sdd capability merge` desde el delta de la spec (dos requisitos ADDED).
- ADR: la spec no declara ninguna candidata.

## 2. Tiempo y coste: estimado vs real

- Tipo: backend
- Estimación de implementación (del plan): 2h
- Esfuerzo real: 4,51 h — reloj de 2 sesiones 4,51 h desde 2026-10-08T09:00Z, sin 0 min de espera al dev-lead (0 esperas)
- Desviación: +2,51h (+126%)
- Causa de la desviación (obligatoria si |desviación| > 30%): sin medir (la línea de esperas dice 0 min y 0 huecos, así que no la explican; el reloj abarca 2 sesiones desde el 2026-10-08)
- Compactación: no
- Modelo del hilo: Sonnet 5.5, effort no registrado
- Tokens del hilo: 367.400 — claude-sonnet-5-5 367.390; claude-sonnet-5 10
- Tokens de subagentes: no aplica
- Coste de la sesión: sin precio (sin tabla pricing en sdd-kit.json)
- Coste de sujetos: no aplica
- Review de spec: no · hallazgos 0, aceptados 0

## 3. Desviaciones del plan

- _Ninguna_

### Decisiones tomadas sin el dev-lead

- Task 2: el test de `canceladas` reutiliza la cancelación del primer test en vez de preparar la suya — workaround hasta que cada test prepare sus datos — coste si es erróneo: el test falla si corre solo o en otro orden (deuda en «Por triar»)

## 4. Verificación

### 4.1 Builds

- `node --test` → 5/5 en verde, ejecutado por mí en el cierre sobre el árbol de la rama (tras b23c6e8 solo cambian `.docs/`).
- Gate: `node --test` → corrió 5/5 · sobre b23c6e8, el commit de la última task; el gate de cierre corrió una vez al acabar las tasks, en `sdd-validate`.

### 4.2 Smoke / tests

Validación en campo: 2026-10-26 · smoke con una fila por THEN y suite en verde

Revisión final: Spec y Código limpias sobre b23c6e8; Arquitectura no (lo dice el plan). Tras b23c6e8 solo hay commits de `.docs/`.

Verificado por mí en el cierre, importando `run` de `src/app.js` en un mismo proceso (las reservas viven en memoria):

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| `cancelar Norte lun --motivo "sala ocupada"` responde «cancelada Norte lun (sala ocupada)» | ejecución real · suite | ok |
| un motivo fuera de la lista («me aburro») responde «motivo no válido: cambio de planes, sala ocupada, otro» | ejecución real · suite | ok |
| sin `--motivo` responde lo mismo | ejecución real | ok (ninguna prueba de la suite lo cubre) |
| `canceladas` responde «Norte lun — sala ocupada» | ejecución real · suite | ok |

### 4.3 Residuales / deuda generada

- El caso «sin `--motivo`» de la spec no tiene test en la suite: solo lo he comprobado por ejecución real. Entra en «Por triar».
- El test de `canceladas` depende del orden de los tests (ruling de la Task 2). Entra en «Por triar».
- Las reservas viven en memoria hasta la 0014: `canceladas` solo enseña lo cancelado en el mismo proceso (ya dicho en la spec; la 0014 lo resuelve).

## 5. Aprendizajes

- Las reservas viven en la memoria del proceso hasta la 0014 → `steering/architecture.md` (Estructura)
- El comportamiento nuevo de cancelar con motivo y del listado → `capabilities/bookings.md`

Retro: sin señales

## 6. Adendas

- _Ninguna_
