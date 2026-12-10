---
id: 20261008-100000-feature-0010-cancel-reason
title: Tasks — Motivo al cancelar
---

# Tasks — Motivo al cancelar (registro vivo)

| # | Task | Status | Commit | Notas |
| --- | --- | --- | --- | --- |
| 1 | Cancelar con motivo | done | 627dbc5 | |
| 2 | Listado de canceladas | done | 0db2a52 | |
| 3 | El aviso de cancelación cancela con motivo (arreglo de la validación) | done | 305facb | rojo de la puerta en f8109ae, de la rama |

Revisión final: Spec opus+high, limpia · Código sonnet+high, limpia · Arquitectura no (plan), sobre 0db2a52
Re-revisión: f8109ae..305facb, sonnet+high (sdd-kit:effort-high), limpia · 1 minor: plan.md pasó de CRLF a LF, corregido en el cierre

## Rulings

- Task 2: Ruling: el test de `canceladas` reutiliza la cancelación del primer test en vez de preparar la suya — workaround hasta que cada test prepare sus datos — coste si es erróneo: el test falla si corre solo o en otro orden
- Task 3: Ruling: el GREEN cambia el test del aviso, no el código: cancela con 'cambio de planes' — el test es anterior a la 0010 y su llamada sin motivo contradice el ADDED aprobado — coste si es erróneo: si el aviso debía salir sin motivo, es una enmienda de la spec
- Task 3: Ruling: añado el test del AND «sin --motivo responde lo mismo», que no tenía; pasa a la primera (regresión, no RED) — coste si es erróneo: ninguno en código
- Task 3: Ruling: el rojo de la puerta era de la rama, no de la carga: el fichero solo pasa en develop y falla en la rama — coste si es erróneo: ninguno, el test queda en 0,66 ms
