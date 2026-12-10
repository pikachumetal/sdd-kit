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
**Verificación**: `node --test test/cancel.test.js`
**Ficheros**: `test/cancel.test.js`, `e2e/cancel.e2e.mjs`
**Se prueba en la aplicación**: no, porque no cambia el comportamiento: solo tests (cada uno con su estado, sin `--motivo`, sin reserva) y quita dos E2E fuera de «Flujos core»; el script recorre los THEN de la spec.

Origen: `Revisión final` de `tasks.md` (4 Important). Cada test abre su propio módulo (`import('../src/app.js?t=<n>')`, como `server.mjs` por sesión); se añaden «sin --motivo» y «sin reserva con motivo válido»; salen de `e2e/cancel.e2e.mjs` «rechaza un motivo fuera de la lista» y «la cancelada sale en canceladas con su motivo».

## 3. Validación final

- [ ] Gate de cierre: `node --test`
