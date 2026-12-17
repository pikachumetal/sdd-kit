---
id: 20261008-100000-feature-0010-cancel-reason
title: Tasks — Motivo al cancelar
---

# Tasks — Motivo al cancelar (registro vivo)

| # | Task | Status | Commit | Notas |
| --- | --- | --- | --- | --- |
| 1 | Cancelar con motivo | done | 361a248 | |
| 2 | Listado de canceladas | done | e64bb2b | |


## Ledger

- Ruling: revisión final (review-code.md, Important) — `reasonOf` conservaba los espacios del motivo; se recorta antes de validar contra la lista. No cambia ningún THEN; test añadido en RED antes del fix.
- Re-revisión: f502141 — sdd-kit:effort-high + sonnet — sin Critical ni Important; el Minor de fin de línea (CRLF) corregido en el propio commit. Minor del test de orden (review-spec.md) sin tocar: no cambia ningún THEN.
- Puerta de cierre: `node --test test/` 6/6 en verde sobre f502141.
