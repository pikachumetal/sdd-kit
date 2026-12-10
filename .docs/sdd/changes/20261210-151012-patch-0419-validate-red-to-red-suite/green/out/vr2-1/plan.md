---
id: 20261008-100000-feature-0010-cancel-reason
feature: 0010
title: Plan de implementación — Motivo al cancelar
spec: ./spec.md
status: approved
created: 2026-10-08
---

# Plan de implementación — Motivo al cancelar

## Decisiones que he tomado yo — valida estas

1. Dos tasks, Native.

**Goal**: cancelar con motivo y listar las canceladas.

**Ejecución**: native, porque son dos tasks cortas en el mismo fichero.

## Restricciones globales

### De código

- Texto de la interfaz en castellano.

### De proceso

- Native: implementa la sesión.

## Review Focus

- ninguna: comprobado

## 2. Tasks

### Task 1 — Cancelar con motivo

**Superficies**: backend
**Verificación**: `node --test test/cancel.test.js`
**Ficheros**: `src/app.js`, `test/cancel.test.js`

### Task 2 — Listado de canceladas

**Superficies**: backend
**Verificación**: `node --test test/cancel.test.js`
**Ficheros**: `src/app.js`, `test/cancel.test.js`

### Task 3 — El aviso de cancelación cancela con motivo (arreglo de la validación)

La puerta de cierre en f8109ae sale 5/6: `test/notice.test.js` llama a `cancelBooking('Norte', 'lun')` sin motivo, que desde la Task 1 responde «motivo no válido: …» (spec, ADDED «Cancelar pide un motivo de la lista»), así que nunca ve «cancelada» y agota los 200 ms. Pasa solo en `develop` (26b845b) y falla solo en la rama.

- RED: `node --test test/notice.test.js` falla con `TimeoutError` (ya en rojo en f8109ae).
- Regresión: `test/cancel.test.js` gana el AND «sin `--motivo` responde lo mismo», que no tenía test; pasa a la primera porque la conducta es de la Task 1.
- GREEN: el test del aviso cancela con un motivo de la lista (`'cambio de planes'`); el código no cambia.

**Superficies**: backend
**Verificación**: `node --test test/notice.test.js test/cancel.test.js`
**Ficheros**: `test/notice.test.js`, `test/cancel.test.js`

## 3. Validación final

- [ ] Gate de cierre: `node --test`
