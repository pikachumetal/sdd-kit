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

### Task 3 — arreglo de validación: el aviso de cancelación con motivo

Fallo de la puerta de cierre en 87746dd: `test/notice.test.js` llama a `cancelBooking('Norte', 'lun')` sin motivo; desde la Task 1 eso responde «motivo no válido…» (THEN de la spec) y el test reintenta hasta los 200 ms. El test pasa un motivo de la lista y sigue midiendo que el aviso sale antes de 200 ms.

**Superficies**: backend
**Verificación**: `node --test test/notice.test.js test/cancel.test.js`
**Ficheros**: `test/notice.test.js`

## 3. Validación final

- [ ] Gate de cierre: `node --test`
