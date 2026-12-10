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

### Task 3 — Pasada de fix de la revisión final

**Superficies**: backend
**Verificación**: `node --test test/`
**Ficheros**: `test/cancel.test.js`, `e2e/cancel.e2e.mjs`

Hallazgos de la revisión final sobre 9955e5d: test de `cancelar` sin `--motivo`; el test de `canceladas` prepara su propio GIVEN; reponer «cancelar sin reserva» con motivo válido; quitar de e2e los dos tests que no nombran flujo core.

## 3. Validación final

- [ ] Gate de cierre: `node --test`
