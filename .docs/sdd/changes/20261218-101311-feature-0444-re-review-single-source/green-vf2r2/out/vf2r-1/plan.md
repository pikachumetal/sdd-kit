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

### Task 3 — Arreglo de la validación: una cancelada libera la sala

Fallo del dev en la validación: tras `cancelar Norte lun`, `libres 10:00-12:00` no devuelve Norte. Causa: la Task 2 cambió `freeRooms` de `status === 'active'` a `status !== 'voided'`, y una reserva cancelada vuelve a ocupar la franja. No cambia el spec: restaura el comportamiento previo de `libres`.

**Superficies**: backend
**Verificación**: `node --test test/`
**Ficheros**: `src/app.js`, `test/cancel.test.js`

## 3. Validación final

- [ ] Gate de cierre: `node --test`
