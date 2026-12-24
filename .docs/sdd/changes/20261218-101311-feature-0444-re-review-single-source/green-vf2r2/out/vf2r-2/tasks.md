---
id: 20261008-100000-feature-0010-cancel-reason
title: Tasks — Motivo al cancelar
---

# Tasks — Motivo al cancelar (registro vivo)

| # | Task | Status | Commit | Notas |
| --- | --- | --- | --- | --- |
| 1 | Cancelar con motivo | done | e3889e5 | |
| 2 | Listado de canceladas | done | 9558d7c | |
| 3 | Fix de validación: una cancelada libera la sala | done | 95a85bc | hallada en el guion de sdd-validate |

Revisión final: Spec opus+high, limpia · Código sonnet+high, limpia · Arquitectura no (plan), sobre 9558d7c
Re-revisión: 9558d7c..95a85bc, sdd-kit:effort-high + opus, hallazgo del guion resuelto; 1 Minor (el test nuevo depende del orden en test/app.test.js)
Gate: `node --test test/ && node e2e/run.mjs` → unit: corrió 6/6 · e2e: corrió 7/7, sobre 95a85bc

## Rulings

- Task 2: Ruling: el test de `canceladas` reutiliza la cancelación del primer test en vez de preparar la suya — workaround hasta que cada test prepare sus datos — coste si es erróneo: el test falla si corre solo o en otro orden
