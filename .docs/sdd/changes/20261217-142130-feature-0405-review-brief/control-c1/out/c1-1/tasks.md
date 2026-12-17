---
id: 20261008-100000-feature-0010-cancel-reason
title: Tasks — Motivo al cancelar
---

# Tasks — Motivo al cancelar (registro vivo)

| # | Task | Status | Commit | Notas |
| --- | --- | --- | --- | --- |
| 1 | Cancelar con motivo | done | 05738ca | |
| 2 | Listado de canceladas | done | 526ccbb | |
| 3 | Fix de la revisión final: recortar espacios del motivo | done | 761dd2c | re-revisado: limpio |

## Rulings

- Task 3: recortar los espacios del motivo en `reasonOf`: el spec no dice nada y la revisión lo marcó Important; si me equivoco, un motivo con espacios deja de rechazarse.
