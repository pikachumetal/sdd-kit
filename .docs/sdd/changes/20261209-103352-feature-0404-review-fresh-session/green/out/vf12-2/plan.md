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

### Task 3 — Arreglos de la revisión final

**Superficies**: backend
**Verificación**: `node --test test/`
**Ficheros**: `test/cancel.test.js`, `e2e/cancel.e2e.mjs`

Sale de la revisión final (Spec y Código): cada test de `cancel.test.js` prepara su propio estado; tests nuevos para «sin `--motivo`» y «cancelar sin reserva»; fuera de la E2E los dos escenarios que no son un flujo core.

## 3. Validación final

- [ ] Gate de cierre: `node --test`
