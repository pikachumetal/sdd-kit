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

### Task 3 — Tests de la revisión final

Vuelta de `sdd-validate`: la revisión final (Spec y Código) devuelve 3 Important, todos de tests; sin código de producción.

**Superficies**: backend
**Verificación**: `node --test test/`
**Ficheros**: `test/cancel.test.js`

- El test de `canceladas` prepara su propio estado (cancela y lista en una instancia propia de la app): pasa solo, con `--test-name-pattern canceladas`.
- `cancelar` sin reserva, con un motivo válido, responde «sin reserva Sur mar» (cobertura restaurada).
- `cancelar Norte lun` sin `--motivo` responde «motivo no válido: cambio de planes, sala ocupada, otro».

## 3. Validación final

- [ ] Gate de cierre: `node --test`
