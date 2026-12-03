---
id: 20261203-101331-feature-0344-compaction-rule-in-ledger
title: Tasks — La regla de la compactación en Native la aplican `sdd task start` y `sdd task done`
spec: ./spec.md
plan: ./plan.md
created: 2026-12-03
---

# Tasks — La regla de la compactación en Native la aplican `sdd task start` y `sdd task done` (registro vivo)

- **Spec**: `./spec.md`
- **Plan**: `./plan.md`
- **Rama**: `feature/0344-compaction-rule-in-ledger`

## Estado de las tasks

Status: `pending` → `in_progress` → `done` (o `blocked` / `skipped`).

| # | Task | Status | Commit | Notas |
| --- | --- | --- | --- | --- |
| 1 | `task start` y `task done` paran tras una compactación sin su ruling | done | a50a2b5 | afectada por enmienda 2026-12-03 → Task 4 |
| 2 | Escenario `cm1` y su RED con el kit de `develop` | done | f5531e2 | |
| 3 | La regla sale de la skill y del plan, y el GREEN | done | db885e3 | |
| 4 | Enmienda 2026-12-03: la parada con k ≥ 2 da la línea Native sin `Agent` | in_progress | — | |

## Verificación por task

- [ ] Task 1 — `pnpm exec vitest run test/tasks/compaction.test.ts test/tasks/done.test.ts test/tasks/brief.test.ts test/tasks/rulings.test.ts` y `moon run cli:typecheck`
- [ ] Task 2 — la tanda RED de `cm1` con su veredicto en `tests/sdd-implement-0344-red.md`
- [ ] Task 3 — `moon run kit:build kit:skill-size kit:own kit:copies`, `word-budget` y `measured-rules`, `sdd spec words`, GREEN `cm1` y controles

## Fixes adicionales (trabajo descubierto fuera de scope; el tercero abre el freno de alcance)

| Descubierto | Causa raíz | Decisión | Commit |
| --- | --- | --- | --- |

## Rulings

_Ninguno_
