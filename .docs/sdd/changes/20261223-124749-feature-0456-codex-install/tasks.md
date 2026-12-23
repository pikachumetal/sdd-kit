---
id: 20261223-124749-feature-0456-codex-install
title: Tasks — El kit funciona instalado en Codex
spec: ./spec.md
plan: ./plan.md
created: 2026-12-23
---

# Tasks — El kit funciona instalado en Codex (registro vivo)

- **Spec**: `./spec.md`
- **Plan**: `./plan.md`
- **Rama**: `feature/0456-codex-install`

## Estado de las tasks

| # | Task | Status | Commit | Notas |
| --- | --- | --- | --- | --- |
| 1 | El hook de sesión responde a Codex | done | 086f548aa | |
| 2 | El build deja `dist/` instalable en Codex | done | 690897389 | |
| 3 | Puerta medida en Codex y documentación | done | — | 9 de 9 y 3 de 3 |

## Verificación por task

- [x] Task 1 — `pnpm exec vitest run test/hook` y `moon run cli:typecheck`
- [x] Task 2 — `test/kit/dist.test.ts`, los dos `plugin validate` y la medida con el modelo falso
- [x] Task 3 — `moon run cli:test-docs`, `spec words` y `decision check`

## Fixes adicionales (trabajo descubierto fuera de scope; el tercero abre el freno de alcance)

| Descubierto | Causa raíz | Decisión | Commit |
| --- | --- | --- | --- |

## Rulings

_Ninguno_
