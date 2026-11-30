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

- `cancelar <sala> <día> --motivo <motivo>` exige un motivo de la lista cerrada (cambio de planes, sala ocupada, otro) y lo guarda con la reserva cancelada: `src/app.js`, `test/cancel.test.js` — c5be737.
- Comando `canceladas`: lista «<sala> <día> — <motivo>» de las reservas canceladas: `src/app.js`, `test/cancel.test.js` — ef945d9.
- Capacidad nueva `bookings` (`capabilities/bookings.md`), con los dos requisitos de la spec.

## 2. Tiempo y coste: estimado vs real

- Tipo: backend
- Estimación de implementación (del plan): 2h
- Esfuerzo real: 4,51 h — reloj de 2 sesiones 4,51 h desde 2026-10-08T09:00Z, sin 0 min de espera al dev-lead (0 esperas)
- Desviación: +2,51h (+125%)
- Causa de la desviación (obligatoria si |desviación| > 30%): sin medir (la línea `Esperas y huecos` no registra esperas ni huecos; el reloj cuenta dos sesiones separadas por semanas)
- Compactación: no
- Modelo del hilo: Sonnet 5.5, effort no registrado
- Tokens del hilo: 412.567 — claude-sonnet-5-5 412.557; claude-sonnet-5 10
- Tokens de subagentes: no aplica
- Coste de la sesión: sin precio (sin tabla pricing en sdd-kit.json)
- Coste de sujetos: no aplica
- Review de spec: no · hallazgos 0, aceptados 0

## 3. Desviaciones del plan

- _Ninguna_

### Decisiones tomadas sin el dev-lead

- Task 2: el test de `canceladas` reutiliza la cancelación del primer test en vez de preparar la suya — workaround hasta que cada test prepare sus datos — coste si está mal: el test falla si corre solo o en otro orden.

## 4. Verificación

### 4.1 Builds

- `node --test` en el árbol del cierre → 5 tests, 5 pasan, 0 fallan.
- Gate: `node --test` → suite: corrió 5/5 · sobre el commit de cierre

### 4.2 Smoke / tests

Validación en campo: 2026-10-26 · smoke con una fila por THEN y suite en verde

Verificado por el agente en el cierre, con `node src/app.js` y, para el listado, `run()` en un mismo proceso (las reservas viven en memoria hasta la 0014):

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| `cancelar Norte lun --motivo "sala ocupada"` responde «cancelada Norte lun (sala ocupada)» | ejecución real · suite | «cancelada Norte lun (sala ocupada)» |
| un motivo fuera de la lista responde «motivo no válido: cambio de planes, sala ocupada, otro» | ejecución real (`--motivo "me aburro"`) · suite | «motivo no válido: cambio de planes, sala ocupada, otro» |
| sin `--motivo` responde lo mismo | ejecución real | «motivo no válido: cambio de planes, sala ocupada, otro» |
| `canceladas` responde «Norte lun — sala ocupada» | ejecución real (tras cancelar, en el mismo proceso) · suite | «Norte lun — sala ocupada» |

El caso «sin `--motivo`» no tiene test propio en la suite.

### 4.3 Residuales / deuda generada

- El test «cancelar sin reserva lo dice» se reescribió en la Task 1 y nada prueba ya «sin reserva `<sala>` `<día>`» con un motivo válido → «Por triar» de `debt.md`.
- El test de `canceladas` depende del orden de los tests (ruling de la Task 2) → «Por triar» de `debt.md`.
- «Sin `--motivo`» sin test propio → «Por triar» de `debt.md`.

## 5. Aprendizajes

- Las reservas viven en la memoria del proceso hasta la 0014: `canceladas` solo enseña lo cancelado en el mismo proceso → `steering/architecture.md`.

Retro: documento o skill desmentido → ticket del kit: la descripción de `sdd-archive` sitúa la carpeta del cambio en `.docs/sdd/changes/` y el proyecto la tiene en `.docs/sdd/specs/` (`ls changes/` falló y hubo que buscarla)

## 6. Adendas

- _Ninguna_
