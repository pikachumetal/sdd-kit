---
id: 20261222-110103-feature-0453-antigravity-install
title: Tasks — El kit se instala en Antigravity (agy) desde dist/
spec: ./spec.md
plan: ./plan.md
created: 2026-12-22
---

# Tasks — El kit se instala en Antigravity (`agy`) desde `dist/` (registro vivo)

- **Spec**: `./spec.md`
- **Plan**: `./plan.md`
- **Rama**: `feature/0453-antigravity-install`

## Estado de las tasks

| # | Task | Status | Commit | Notas |
| --- | --- | --- | --- | --- |
| 1 | El hook responde a Antigravity con `--harness agy` | done | 13d514e8a | |
| 2 | `dist/` se instala en Antigravity | done | 958d45e8c | |
| 3 | La documentación dice cómo se instala | done | — | |

## Verificación por task

- [x] Task 1 — tests del hook y `tsc`
- [x] Task 2 — `dist.test.ts`, `install.mjs` y `claude plugin validate`
- [x] Task 3 — `spec words`, `decision check` y tests de `test/kit`

## Fixes adicionales (trabajo descubierto fuera de scope; el tercero abre el freno de alcance)

| Descubierto | Causa raíz | Decisión | Commit |
| --- | --- | --- | --- |

## Rulings

_Ninguno_
