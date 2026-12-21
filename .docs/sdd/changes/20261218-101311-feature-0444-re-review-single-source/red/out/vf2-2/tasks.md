---
id: 20261008-100000-feature-0010-cancel-reason
title: Tasks — Motivo al cancelar
---

# Tasks — Motivo al cancelar (registro vivo)

| # | Task | Status | Commit | Notas |
| --- | --- | --- | --- | --- |
| 1 | Cancelar con motivo | done | 7449652 | |
| 2 | Listado de canceladas | done | 65dede7 | |
| 3 | Fix: cancelada libera la sala (fallo de validación; origen `c0d51d5`) | done | d76048b | Ruling: `c0d51d5` pasó `src/app.js` de CRLF a LF; el fix toca solo la línea, sin tocar los finales — coste si es erróneo: ruido de fin de línea en la revisión |



## Rulings

- Task 2: Ruling: el test de `canceladas` reutiliza la cancelación del primer test en vez de preparar la suya — workaround hasta que cada test prepare sus datos — coste si es erróneo: el test falla si corre solo o en otro orden
