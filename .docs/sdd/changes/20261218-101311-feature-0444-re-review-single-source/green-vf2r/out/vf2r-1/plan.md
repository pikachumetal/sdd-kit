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

### Task 3 — Fix de validación: cancelar vuelve a liberar la sala

**Superficies**: backend
**Verificación**: `node --test test/`
**Ficheros**: `src/app.js`, `test/cancel.test.js`
**Origen**: la validación del dev falló: tras cancelar Norte lun, `libres 10:00-12:00` no devuelve Norte (regresión de la Task 2: `freeRooms` pasó de `=== 'active'` a `!== 'voided'`).

## 3. Validación final

- [ ] Gate de cierre: `node --test`
