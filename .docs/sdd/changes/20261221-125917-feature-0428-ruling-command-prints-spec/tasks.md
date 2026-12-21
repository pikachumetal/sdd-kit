---
id: 20261221-125917-feature-0428-ruling-command-prints-spec
title: Tasks — El Ruling se escribe con una orden que antes imprime las decisiones y el Scope de la spec
spec: ./spec.md
plan: ./plan.md
created: 2026-12-21
---

# Tasks — El `Ruling:` se escribe con una orden que antes imprime las decisiones y el Scope de la spec (registro vivo)

- **Spec**: `./spec.md`
- **Plan**: `./plan.md`
- **Rama**: `feature/0428-ruling-command-prints-spec`

## Estado de las tasks

Status: `pending` → `in_progress` → `done` (o `blocked` / `skipped`). Una task cerrada que cambia por una enmienda no se reabre: lleva en «Notas» `afectada por enmienda <fecha> → Task N`, y la Task N nueva hace el trabajo; si la enmienda solo cambia la task en curso, sigue en ella con la nota.

| # | Task | Status | Commit | Notas |
| --- | --- | --- | --- | --- |
| 1 | El verbo `sdd ledger ruling` | done | 98cfe6324 | ruling: ruta de sdd.js por import.meta.url |
| 2 | La skill nombra la orden, y el molde la mide | done | 367595f5d | cita del bloque recortada para kit:copies |
| 3 | Campaña: RED citado, sujeto de precio, GREEN y controles | done | (este commit) | afectada por enmienda 2026-12-21 → Tasks 4 y 5; cierra con lo medido sin hook; molde arreglado en 807e2d79e |
| 4 | enmienda 2026-12-21: el hook `sdd hook ruling-guard` | done | 079579f9f | |
| 5 | enmienda 2026-12-21: GREEN con hook, por tandas | done | (este commit) | rl2 3/5, controles 1/1, rl1 sin medir («1», tope 41 $) |

## Verificación por task

- [ ] Task 1 — `pnpm exec vitest run test/tasks/rulings.test.ts test/cli.test.ts` y `moon run cli:typecheck`
- [ ] Task 2 — `moon run kit:build`, `word-budget` y `measured-rules`, `kit:test-headless`, `kit:copies kit:own kit:skill-size`, `sdd spec words`
- [x] Task 3 — evidencia sin hook en `tests/sdd-implement-0428-green.md`; `measured-rules` en verde
- [ ] Task 4 — `pnpm exec vitest run test/hook/ruling-guard.test.ts test/cli.test.ts test/tasks/rulings.test.ts` y `moon run cli:typecheck`
- [ ] Task 5 — veredictos de `battery.mjs` en `green-hook` (lenta: sujetos)

## Fixes adicionales (trabajo descubierto fuera de scope; el tercero abre el freno de alcance)

| Descubierto | Causa raíz | Decisión | Commit |
| --- | --- | --- | --- |

## Rulings

_Ninguno_
