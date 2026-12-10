---
id: 20261209-182002-feature-0415-measured-rules-listing
title: Tasks — El repaso de coherencia lista las reglas medidas que la spec toca
spec: ./spec.md
plan: ./plan.md
created: 2026-12-10
---

# Tasks — El repaso de coherencia lista las reglas medidas que la spec toca (registro vivo)

- **Spec**: `./spec.md`
- **Plan**: `./plan.md`
- **Rama**: `feature/0415-measured-rules-listing`

## Estado de las tasks

Status: `pending` → `in_progress` → `done` (o `blocked` / `skipped`). Una task cerrada que cambia por una enmienda no se reabre: lleva en «Notas» `afectada por enmienda <fecha> → Task N`, y la Task N nueva hace el trabajo; si la enmienda solo cambia la task en curso, sigue en ella con la nota.

| # | Task | Status | Commit | Notas |
| --- | --- | --- | --- | --- |
| 1 | El verbo `sdd spec measured` | done | f4e9b53 | afectada por enmienda 2026-12-10 → Task 3 |
| 2 | La plantilla, el repaso de coherencia y el catálogo | done | — | saldo conjunto −1 (sdd-spec-approval +7, sdd-templates −8); controles tras la Task 3 |
| 3 | enmienda 2026-12-10: la señal suma las líneas `- Entra:` del Scope | done | — | sobre la spec lista `co9` (measured-output.txt) |

## Verificación por task

- [ ] Task 1 — los comandos de su campo «Verificación» del plan
- [ ] Task 2 — los comandos de su campo «Verificación» del plan, más la lenta (controles)
- [ ] Task 3 — los comandos de su campo «Verificación» del plan

## Fixes adicionales (trabajo descubierto fuera de scope; el tercero abre el freno de alcance)

| Descubierto | Causa raíz | Decisión | Commit |
| --- | --- | --- | --- |

## Rulings

_Ninguno_
