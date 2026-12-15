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

### Task 3 — El aviso de cancelación con motivo (rojo de la validación)

La puerta de cierre en 0eef8e8 cae en `test/notice.test.js`: llama a `cancelBooking('Norte', 'lun')` sin motivo, que ahora responde «motivo no válido…», y el bucle agota los 200 ms. Sin la rama pasa en 0,6 ms: es de la rama, no de la carga.

**Superficies**: backend
**Verificación**: `node --test test/notice.test.js`, luego la puerta con `--base 0eef8e8`
**Ficheros**: `test/notice.test.js`

## 3. Validación final

- [ ] Gate de cierre: `node --test`
