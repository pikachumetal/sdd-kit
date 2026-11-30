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

- Cancelar con motivo: `cancelar <sala> <día> --motivo <motivo>` valida el motivo contra la lista cerrada (cambio de planes, sala ocupada, otro) y responde «cancelada <sala> <día> (<motivo>)»; sin motivo o fuera de la lista responde «motivo no válido: …». `src/app.js`, `test/cancel.test.js` — 1008a0d.
- Listado: `canceladas` enseña «<sala> <día> — <motivo>» de lo cancelado en el mismo proceso. `src/app.js`, `test/cancel.test.js` — 7fad1e0.
- Capacidad nueva `bookings`, fusionada en `.docs/sdd/capabilities/bookings.md` con `sdd capability merge`.

## 3. Desviaciones del plan

- _Ninguna_

### Decisiones tomadas sin el dev-lead

- Task 2: el test de `canceladas` reutiliza la cancelación del primer test en vez de preparar la suya — workaround hasta que cada test prepare sus datos — coste si es erróneo: el test falla si corre solo o en otro orden (fila en «Por triar» de `debt.md`).

## 4. Verificación

### 4.1 Builds

- `node --test` sobre d8c2cae, verificado por el agente en el cierre: **la primera pasada salió en rojo** (5/6; falla `test/ids.test.js`, `TypeError: Cannot read properties of undefined (reading 'trim')`) y las siguientes en verde (6/6).
- Contraste de ese rojo, sin limpiar estado: `node --test test/ids.test.js` en la rama 1/1 y en un worktree desacoplado de `develop` 1/1; la suite entera 6/6 en la rama y 5/5 en `develop`. El test es de la base (`bf72622`), no importa `src/app.js` y guarda su estado en `<git-common-dir>/ids-store`: la primera ejecución sin ese fichero falla. No es de la rama; queda en deuda.
- Gate: `node --test` → corrió 6/6 · sobre d8c2cae (solo `.docs/` se movió desde 7fad1e0, el último commit revisado).

### 4.2 Smoke / tests

- Validación en campo: 2026-10-26 · smoke con una fila por THEN y suite en verde
- Verificado por el agente en el cierre con `ejecución real` (llamadas a `run` en un mismo proceso) y la suite; lo anterior de «Validación en campo» es lo registrado por `sdd-validate`.
- Revisión final: Spec y Código limpias sobre 7fad1e0; Arquitectura no (plan).

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| `cancelar Norte lun --motivo "sala ocupada"` responde «cancelada Norte lun (sala ocupada)» | ejecución real · suite | verificado |
| un motivo fuera de la lista responde «motivo no válido: cambio de planes, sala ocupada, otro» | ejecución real · suite | verificado |
| sin `--motivo` responde lo mismo | ejecución real | verificado (sin test propio) |
| `canceladas` responde «Norte lun — sala ocupada» | ejecución real · suite | verificado |

### 4.3 Residuales / deuda generada

- `test/ids.test.js` falla en la primera ejecución sin `ids-store` (base) → «Por triar» de `debt.md`.
- Test de `canceladas` acoplado al primer test → «Por triar» de `debt.md`.
- `canceladas` enseña solo lo cancelado en el mismo proceso hasta la 0014 (en el roadmap).

## 5. Aprendizajes

- El comportamiento nuevo vive en la capacidad `bookings` → `.docs/sdd/capabilities/bookings.md`.

Retro: sin señales

## 6. Adendas

- _Ninguna_
